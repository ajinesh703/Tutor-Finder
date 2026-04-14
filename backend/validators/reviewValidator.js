// validators/reviewValidator.js - Zod schemas for review endpoints
const { z } = require('zod');

const createReviewSchema = z.object({
  tutorId: z.string().min(1, 'Tutor ID is required'),
  rating: z
    .number()
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  comment: z
    .string()
    .max(500, 'Comment must be at most 500 characters')
    .optional(),
});

module.exports = { createReviewSchema };
