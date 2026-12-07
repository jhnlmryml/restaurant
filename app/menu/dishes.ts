export const categories = ["All dishes", "Pampagana", "Ulam", "Panghimagas"] as const;
export type Category = typeof categories[number];

export type Dish = {
  id: string;
  name: string;
  category: Exclude<Category, "All dishes">;
  price: number;
  flavor: string;
  description: string;
  ingredients: string;
};

export const dishes: Dish[] = [
  {
    id: "chicken-inasal", name: "Chicken Inasal", category: "Ulam", price: 345,
    flavor: "Calamansi, annatto & fire",
    description: "Chicken steeped in calamansi and lemongrass, basted with annatto oil over live coals. Garlic rice catches every last drop.",
    ingredients: "Chicken, calamansi, lemongrass, annatto, garlic rice, soy dipping sauce.",
  },
  {
    id: "kinilaw", name: "Kinilaw", category: "Pampagana", price: 285,
    flavor: "Bright, sharp & sea-fresh",
    description: "Tender fish dressed in cane vinegar and calamansi. Ginger and red onion bring a little bite to a cool first plate.",
    ingredients: "Fish, cane vinegar, calamansi, ginger, red onion, chili.",
  },
  {
    id: "smoked-adobo", name: "Smoked Adobo", category: "Ulam", price: 385,
    flavor: "Slow-braised & smoky",
    description: "Our dark, glossy take on the Filipino kitchen staple. A slow braise of soy, vinegar and whole garlic finishes with a kiss of smoke.",
    ingredients: "Pork, soy sauce, vinegar, garlic, bay leaf, black pepper.",
  },
  {
    id: "kare-kare", name: "Kare-Kare", category: "Ulam", price: 445,
    flavor: "Toasted peanuts & bagoong",
    description: "Tender beef and garden vegetables folded into a nutty, toasted-peanut sauce. Spoon a little bagoong alongside for the classic salty finish.",
    ingredients: "Beef, peanuts, annatto, eggplant, greens, shrimp paste.",
  },
  {
    id: "sizzling-sisig", name: "Sizzling Sisig", category: "Pampagana", price: 325,
    flavor: "Crisp edges & chili heat",
    description: "Chopped pork crisped on a sizzling plate, finished with onion, chili and a generous squeeze of calamansi.",
    ingredients: "Pork, red onion, chili, calamansi, soy sauce.",
  },
  {
    id: "pandan-leche-flan", name: "Pandan Leche Flan", category: "Panghimagas", price: 185,
    flavor: "Silky pandan & burnt sugar",
    description: "A silky pandan-scented custard beneath a pool of dark caramel. A soft, sweet finish for the table.",
    ingredients: "Eggs, condensed milk, evaporated milk, pandan, sugar.",
  },
];

export const peso = (amount: number) => `₱${amount.toLocaleString("en-PH")}`;
export const dishImage = (dish: Dish) => `/images/${dish.id}.jpeg`;
const dishCardImages: Record<string, string> = {
  "chicken-inasal": "/images/favorites/inasal.png",
  "smoked-adobo": "/images/favorites/adobo.png",
  "kare-kare": "/images/favorites/kare-kare.png",
  "sizzling-sisig": "/images/favorites/sisig.png",
};
export const dishCardImage = (dish: Dish) => dishCardImages[dish.id] ?? dishImage(dish);
export type Cart = Record<string, number>;
export const maxQuantity = 99;

export function parseCart(value: unknown): Cart {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const entries = value as Record<string, unknown>;
  return Object.fromEntries(dishes.flatMap(({ id }) => {
    const qty = entries[id];
    return typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= maxQuantity
      ? [[id, qty]]
      : [];
  }));
}
