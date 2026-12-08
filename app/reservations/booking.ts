export const initialBooking = {
  date: "", time: "", guests: "2", name: "", email: "", phone: "", requests: "",
};
export type Booking = typeof initialBooking;
export type BookingErrors = Partial<Record<keyof Booking, string>>;

export const times = Array.from({ length: 22 }, (_, i) => {
  const hour = 11 + Math.floor(i / 2);
  return `${hour}:${i % 2 === 0 ? "00" : "30"}`;
});

export function timeLabel(time: string) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "am" : "pm"}`;
}

// Pampanga uses Philippine Standard Time (Asia/Manila), UTC+8 year-round.
export function restaurantNow(now = new Date()) {
  const stamp = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString();
  return { date: stamp.slice(0, 10), time: stamp.slice(11, 16) };
}

export function isClosed(date: string) {
  return new Date(date + "T12:00:00Z").getUTCDay() === 1;
}

export function validateBooking(booking: Booking): BookingErrors {
  const errors: BookingErrors = {};
  const now = restaurantNow();
  const day = new Date(booking.date + "T12:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== booking.date || booking.date < now.date) {
    errors.date = "Choose today or a future date.";
  } else if (isClosed(booking.date)) {
    errors.date = "Our kitchen rests on Mondays. Choose another day.";
  }
  if (!times.includes(booking.time) || (booking.date === now.date && booking.time <= now.time)) {
    errors.time = "Choose an upcoming seating time.";
  }
  if (!/^(?:[1-9]|1[0-2])$/.test(booking.guests)) errors.guests = "Choose between 1 and 12 guests.";
  if (!booking.name.trim() || booking.name.trim().length > 100) errors.name = "Enter your name (up to 100 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email.trim()) || booking.email.length > 254) errors.email = "Enter a valid email address.";
  if (!/^[+\d()\s.\-]+$/.test(booking.phone) || !/^\d{7,15}$/.test(booking.phone.replace(/\D/g, "")) || booking.phone.length > 40) errors.phone = "Enter a phone number with 7–15 digits.";
  if (booking.requests.length > 600) errors.requests = "Keep special requests under 600 characters.";
  return errors;
}
