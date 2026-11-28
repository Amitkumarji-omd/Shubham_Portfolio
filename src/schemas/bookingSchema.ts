import { z } from 'zod';

export const BOOKING_EVENT_TYPES = [
  'College Festival',
  'Corporate Event',
  'Comedy Lineup',
  'Private Show',
  'Collaboration',
  'Other',
] as const;

export const bookingSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be under 100 characters.'),
  sender_email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be under 160 characters.'),
  sender_phone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[+\d\s()-]{7,20}$/.test(val),
      'Please enter a valid phone number (7–20 digits).'
    )
    .optional(),
  event_type: z.enum(BOOKING_EVENT_TYPES, {
    errorMap: () => ({ message: 'Please select an event category.' }),
  }),
  event_date: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^\d{4}-\d{2}-\d{2}$/.test(val),
      'Please pick a valid event date.'
    )
    .optional(),
  location: z
    .string()
    .trim()
    .max(150, 'City or venue must be under 150 characters.')
    .optional(),
  message: z
    .string()
    .trim()
    .min(5, 'Please enter your event details (at least 5 characters).')
    .max(2000, 'Message must be under 2000 characters.'),
});

export type BookingSchemaValues = z.infer<typeof bookingSchema>;
