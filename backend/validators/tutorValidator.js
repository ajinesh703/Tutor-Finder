// validators/tutorValidator.js - Zod schemas for tutor endpoints
const { z } = require('zod');

const tutorProfileSchema = z.object({
  subjects: z
    .array(z.string().min(1))
    .min(1, 'At least one subject is required'),
  experience: z.number().min(0, 'Experience cannot be negative').optional(),
  price: z.number().min(0, 'Price cannot be negative'),
  bio: z.string().max(1000, 'Bio must be at most 1000 characters').optional(),
  availability: z
    .array(
      z.object({
        day: z.enum([
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ]),
        startTime: z.string(),
        endTime: z.string(),
      })
    )
    .optional(),
});

module.exports = { tutorProfileSchema };
