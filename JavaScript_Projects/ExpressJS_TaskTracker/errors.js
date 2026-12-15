import { z } from 'zod';

// Sends every error in one shape:
// { "error": { "code": "not_found", "message": "Task not found" } }
// with "fields" added only when it is given.
export const sendError = (res, status, code, message, fields) => {
    const error = { code, message };
    if (fields) error.fields = fields;
    res.status(status).json({ error });
};

// A zod error as a 400: its first problem as the message, each field's
// problems in fields.
export const sendInvalid = (res, zodError) =>
    sendError(res, 400, 'invalid_body', zodError.issues[0].message, z.flattenError(zodError).fieldErrors);
