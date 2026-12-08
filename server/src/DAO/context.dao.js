
import ContextModel from './../models/context.model.js';

/**
 * @function upsertContext
 * @param {String} context
 * @param {String} userId
 * @returns {Promise<Context>}
 */

export async function upsertContext(context, userId) { 
    return ContextModel.findOneAndUpdate(
        { user: userId },
        { context: context },
        { upsert: true, new: true }
    );
};

/**
 * @function getContextByUserId
 * @param {String} userId
 * @returns {Promise<Context>}
 */

export async function getContextByUserId(userId) {
    return ContextModel.findOne({ user: userId });
}