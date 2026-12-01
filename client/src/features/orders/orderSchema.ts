import { z } from "zod";

export const orderSchema = z.object({
  pickupAddress: z.string().trim().min(1, "Pickup address is required"),
  dropAddress: z.string().trim().min(1, "Drop-off address is required"),
  itemDescription: z.string().trim().min(1, "Describe the item"),
});

export type OrderFormValues = z.infer<typeof orderSchema>;
