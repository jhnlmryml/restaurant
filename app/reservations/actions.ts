"use server";

import { saveSlip } from "@/lib/saveSlip";
import { initialBooking, validateBooking, type Booking, type BookingErrors } from "./booking";

export async function reserveTable(requestId: string, input: Booking): Promise<{
  reference?: string; errors?: BookingErrors; message?: string;
}> {
  const booking = { ...initialBooking };
  for (const key of Object.keys(booking) as Array<keyof Booking>) {
    if (typeof input?.[key] !== "string") return { message: "Please check the booking details." };
    booking[key] = input[key].trim();
  }
  const errors = validateBooking(booking);
  if (Object.keys(errors).length) return { errors };
  try {
    await saveSlip("reservations", requestId, booking);
    return { reference: "SL-" + requestId.slice(0, 8).toUpperCase() };
  } catch {
    return { message: "We couldn’t save your request. Your details are still here — please try again." };
  }
}
