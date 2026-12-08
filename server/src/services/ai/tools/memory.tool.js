import { tool } from 'langchain';
import { getContextByUserId, upsertContext } from '../../../DAO/context.dao.js'
import * as z from 'zod';


/**
 * @tool getUserContext
 * @description Retrieves context for a user
 */

export const getUserContext = tool(
    async (_args, config) => {
        const { userId } = config.configurable;
        const context = await getContextByUserId(userId);
        return context.context;
    },
    {
        name: "getUserContext",
        description: "Use this tool to get the current user context",
        schema: z.object({})
    }
)

/**
 * @tool setUserContext
 * @description upsert the context for current user
 */

export const setUserContext = tool(
    async ({ context }, config) => {
        const { userId } = config.configurable;
        const updatedContext = upsertContext(context, userId);
        return updatedContext.context;
    },
    {
        name: "setUserContext",
        description:`
        Use this tool to create or update current user context
        use this tool:
        - When you know something new about the user that will last long for days/weeks/months/years
        `,
        schema: z.object({
            context: z.string()
        })
    }
)
