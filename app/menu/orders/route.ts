import { saveSlip } from "@/lib/saveSlip";
import { dishes, parseCart } from "../dishes";

export async function POST(request: Request) {
  const reject = (message: string) => Response.json({ message }, { status: 400 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return reject("Invalid order.");
  const { requestId, name, phone, notes, items } = body;
  if (typeof requestId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(requestId)) {
    return reject("Invalid order reference.");
  }
  if (typeof name !== "string" || !name.trim() || name.length > 90 ||
      typeof phone !== "string" || !/^[+\d ()-]{7,25}$/.test(phone) || phone.replace(/\D/g, "").length < 7 ||
      typeof notes !== "string" || notes.length > 500) {
    return reject("Check your pickup name, phone number and notes.");
  }
  const cart = parseCart(items);
  if (!Object.keys(cart).length || Object.keys(cart).length !== Object.keys(items).length) {
    return reject("Check the dishes and quantities in your basket.");
  }
  const lines = dishes.filter(dish => cart[dish.id]).map(dish => ({
    dish: dish.id, quantity: cart[dish.id], unitPrice: dish.price,
  }));
  const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const reference = `SO-${requestId.slice(0, 8).toUpperCase()}`;
  try {
    await saveSlip("orders", requestId, { name: name.trim(), phone: phone.trim(), notes: notes.trim(), lines, total, reference });
    return Response.json({ reference, total }, { status: 201 });
  } catch {
    return Response.json({ message: "We could not save your order. Your basket is still here; please try again." }, { status: 503 });
  }
}
