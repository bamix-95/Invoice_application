import { z } from "zod";

const lineItemSchema = z.object({
  description: z
    .string({ required_error: "Description is required" })
    .min(1, "Description is required")
    .trim(),
  quantity: z
    .number({ required_error: "Quantity is required" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  unitPrice: z
    .number({ required_error: "Unit price is required" })
    .min(0, "Unit price cannot be negative"),
});

export const createInvoiceSchema = z.object({
  client: z
    .string({ required_error: "Client is required" })
    .min(1, "Client is required"),
  lineItems: z
    .array(lineItemSchema)
    .min(1, "At least one line item is required"),
  dueDate: z
    .string({ required_error: "Due date is required" })
    .refine((val) => !isNaN(Date.parse(val)), "Invalid due date")
    .refine(
      (val) => new Date(val) > new Date(),
      "Due date must be in the future",
    ),
  notes: z.string().trim().optional(),
  taxRate: z.number().min(0).max(100).default(0),
  status: z.enum(["draft", "sent"]).default("draft"),
});

export const updateInvoiceSchema = z.object({
  client: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1).optional(),
  dueDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), "Invalid due date")
    .optional(),
  notes: z.string().trim().optional(),
  taxRate: z.number().min(0).max(100).optional(),
  status: z.enum(["draft", "sent", "paid"]).optional(),
});

export const clientSchema = z.object({
  name: z
    .string({ required_error: "Client name is required" })
    .min(1, "Client name is required")
    .trim(),
  email: z
    .string({ required_error: "Client email is required" })
    .email("Please provide a valid email")
    .toLowerCase()
    .trim(),
  phone: z.string().trim().optional(),
  address: z
    .object({
      street: z.string().trim().optional(),
      city: z.string().trim().optional(),
      state: z.string().trim().optional(),
    })
    .optional(),
});
