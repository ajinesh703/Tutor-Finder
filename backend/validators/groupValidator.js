// validators/groupValidator.js - Zod schemas for group endpoints
const { z } = require('zod');

const createGroupSchema = z.object({
  name: z
    .string()
    .min(2, 'Group name must be at least 2 characters')
    .max(100, 'Group name must be at most 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be at most 500 characters')
    .optional(),
});

module.exports = { createGroupSchema };
