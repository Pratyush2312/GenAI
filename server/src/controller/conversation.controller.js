import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { generateTitle } from './../services/ai/ai-title.service.js';
import { createConversation, findConversationByIdAndUser, getAllConversationsByUser } from '../DAO/conversation.dao.js';
import { findMessagesByConversation, createMessage } from '../DAO/message.dao.js';
import { AIMessage, AIMessageChunk, createAgent, HumanMessage, SystemMessage } from "langchain";
import model from "../services/ai/main.service.js";
import { MCPAdapter } from "@langchain/mcp-adapters";
import { getUserContext, setUserContext } from '../services/ai/tools/memory.tool.js'

const adapter = new MCPAdapter({
    servers: {
        tavily: {
            url: config.TAVILY_URL
        }
    }
})

const tools = await adapter.listTools()

/**
 * @POST
 * @route /api/v1/conversation
 * @description handle user's message
 * req.body should contain the user message and conversation ID (conversationId is optional)
 */

export const handleMessage = asyncHandler(async (req, res, next) => {
    const { content, conversation: conversationId } = req.body;
    const user = req.user;
    let conversation = null;
    if (!conversationId) {
        const { title } = await generateTitle(content);

        conversation = await createConversation(user._id, title);
    }
    else {
        conversation = await findConversationByIdAndUser(conversationId, user._id);
        if (!conversation) {
            return next(new AppError(404, 'Conversation not found'));
        }
    }
    const messages = (await findMessagesByConversation(conversation._id)).map(msg => {
        if (msg.role === 'user') {
            return new HumanMessage(msg.content);
        }
        else if (msg.role === 'assistant') {
            return new AIMessage(msg.content);
        }
        return null
    }).filter(Boolean);
    messages.push(new HumanMessage(content));
    // set headers for server sent events(SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive')

    // send conversation details via SSE
    res.write(`data:${JSON.stringify({ conversationId: conversation.id, title: conversation.title })}\n\n`)

    await createMessage({
        role: "user",
        content,
        conversationId: conversation.id
    })

    const agent = createAgent({
        model,
        tools: [setUserContext, getUserContext, ...tools]
    })

    let aiChunk = null;
    const stream = await agent.stream({
        messages: [
            new SystemMessage(`
                - Your name is Downbot
                `),
            ...messages
        ]
    }, {
        streamMode: "messages", configurable: {
            userId: user._id
        }
    });
    for await (const [chunk] of stream) {
        if (AIMessageChunk.isInstance(chunk)) {
            if (aiChunk == null) {
                aiChunk = chunk;
            } else {
                aiChunk = aiChunk.concat(chunk);
            }
            res.write(`data:${JSON.stringify({ chunk: chunk.content })}\n\n`);
        }
    }

    // End of SSE
    res.end();
    await createMessage({
        role: "assistant",
        content: aiChunk.content,
        conversationId: conversation._id
    })
})

/**
 * @GET 
 * @route /api/v1/conversation
 * @description get all conversations of the user
 */

export const getAllConversations = asyncHandler(async (req, res) => {
    const { user } = req;
    const conversations = await getAllConversationsByUser(user.id);
    return sendSuccess(res, 200, "Conversations fetched successfully", { conversations });
})

/**
 * @GET 
 * @route /api/v1/conversation/messages/:conversationId
 * @description get all messages of a specific conversation
 */

export const getMessagesByConversation = asyncHandler(async (req, res, next) => {
    const { conversationId } = req.params;
    const { user } = req;
    const conversation = await findConversationByIdAndUser(conversationId, user.id);
    if (!conversation) {
        return next(new AppError(404, 'Conversation not found'));
    }
    const messages = (await findMessagesByConversation(conversationId)).filter(message => message.role !== 'tool');
    return sendSuccess(res, 200, 'Messages fetched successfully', { messages });
})