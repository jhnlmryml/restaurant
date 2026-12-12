export const categories = ["All dishes", "Ulam", "Gulay", "Pansit", "Kanin", "Panghimagas", "Inumin"] as const;
export type Category = typeof categories[number];

export type Dish = {
  id: string;
  name: string;
  category: Exclude<Category, "All dishes">;
  price: number;
  flavor: string;
  description: string;
  ingredients: string;
  image: string;
};

export const dishes: Dish[] = [
  {
    id: "chicken-inasal", name: "Chicken Inasal", category: "Ulam", price: 345,
    flavor: "Calamansi, annatto & fire",
    description: "Grilled chicken with garlic rice, calamansi and a soy dipping sauce.",
    ingredients: "Chicken, garlic rice, calamansi, soy sauce, annatto.",
    image: "/menu/inasal.png",
  },
  {
    id: "adobo", name: "Pork Adobo", category: "Ulam", price: 385,
    flavor: "Soy, vinegar & garlic",
    description: "Tender pork simmered in a savory soy and vinegar sauce.",
    ingredients: "Pork, soy sauce, vinegar, garlic, bay leaf, pepper.",
    image: "/menu/adobo.png",
  },
  {
    id: "kare-kare", name: "Kare-Kare", category: "Ulam", price: 445,
    flavor: "Rich peanut sauce",
    description: "A Filipino stew with tender meat and vegetables in peanut sauce.",
    ingredients: "Meat, peanuts, eggplant, greens, shrimp paste.",
    image: "/menu/kare-kare.png",
  },
  {
    id: "sisig", name: "Sizzling Sisig", category: "Ulam", price: 325,
    flavor: "Crisp, tangy & spicy",
    description: "Chopped pork served sizzling with onion, chili and calamansi.",
    ingredients: "Pork, onion, chili, calamansi, soy sauce.",
    image: "/menu/sisig.png",
  },
  {
    id: "lechon-kawali", name: "Lechon Kawali", category: "Ulam", price: 395,
    flavor: "Golden, crisp pork belly",
    description: "Deep-fried pork belly with crisp skin and tender meat.",
    ingredients: "Pork belly, salt, pepper, dipping sauce.",
    image: "/menu/lechon-kawali.png",
  },
  {
    id: "grilled-pork", name: "Grilled Pork", category: "Ulam", price: 365,
    flavor: "Smoky & savory",
    description: "Marinated pork grilled until lightly charred.",
    ingredients: "Pork, soy sauce, calamansi, garlic.",
    image: "/menu/Grilled-Pork.png",
  },
  {
    id: "grilled-pusit", name: "Grilled Pusit", category: "Ulam", price: 395,
    flavor: "Charred & sea-fresh",
    description: "Grilled squid served with a bright calamansi finish.",
    ingredients: "Squid, calamansi, garlic, soy sauce.",
    image: "/menu/Grilled-Pusit.png",
  },
  {
    id: "grilled-tilapia", name: "Grilled Tilapia", category: "Ulam", price: 375,
    flavor: "Smoky & citrusy",
    description: "Whole tilapia grilled and served with calamansi.",
    ingredients: "Tilapia, calamansi, tomato, onion.",
    image: "/menu/Grilled-Tilapia.png",
  },
  {
    id: "sinigang-na-hipon", name: "Sinigang na Hipon", category: "Ulam", price: 395,
    flavor: "Tamarind-sour broth",
    description: "Shrimp and vegetables in a comforting sour soup.",
    ingredients: "Shrimp, tamarind, tomato, radish, greens.",
    image: "/menu/Sinigang-na-Hipon.png",
  },
  {
    id: "tinola", name: "Chicken Tinola", category: "Ulam", price: 335,
    flavor: "Ginger & warm broth",
    description: "Chicken and vegetables simmered in a light ginger broth.",
    ingredients: "Chicken, ginger, green papaya, leafy greens.",
    image: "/menu/Tinola.png",
  },
  {
    id: "chopsuey", name: "Chopsuey", category: "Gulay", price: 285,
    flavor: "Fresh, crisp vegetables",
    description: "A colorful mix of vegetables stir-fried in a savory sauce.",
    ingredients: "Mixed vegetables, garlic, savory sauce.",
    image: "/menu/Chopsuey.png",
  },
  {
    id: "laing", name: "Laing", category: "Gulay", price: 275,
    flavor: "Creamy coconut & chili",
    description: "Taro leaves slowly cooked in coconut milk with chili.",
    ingredients: "Taro leaves, coconut milk, chili, aromatics.",
    image: "/menu/Laing.png",
  },
  {
    id: "pinakbet", name: "Pinakbet", category: "Gulay", price: 285,
    flavor: "Garden vegetables & bagoong",
    description: "A hearty vegetable medley seasoned with shrimp paste.",
    ingredients: "Squash, eggplant, okra, green beans, shrimp paste.",
    image: "/menu/Pinakbet.png",
  },
  {
    id: "pancit-bihon", name: "Pancit Bihon", category: "Pansit", price: 295,
    flavor: "Light rice noodles",
    description: "Thin rice noodles tossed with vegetables and savory seasoning.",
    ingredients: "Rice noodles, mixed vegetables, soy sauce.",
    image: "/menu/Pancit-Bihon.png",
  },
  {
    id: "pancit-canton", name: "Pancit Canton", category: "Pansit", price: 315,
    flavor: "Savory stir-fried noodles",
    description: "Stir-fried egg noodles with vegetables and a savory sauce.",
    ingredients: "Egg noodles, mixed vegetables, soy sauce.",
    image: "/menu/Pancit-Canton.png",
  },
  {
    id: "pancit-palabok", name: "Pancit Palabok", category: "Pansit", price: 325,
    flavor: "Savory shrimp sauce",
    description: "Rice noodles topped with a rich shrimp sauce and classic garnishes.",
    ingredients: "Rice noodles, shrimp sauce, egg, chicharon.",
    image: "/menu/Pancit-Palabok.png",
  },
  {
    id: "steamed-white-rice", name: "Steamed White Rice", category: "Kanin", price: 65,
    flavor: "Warm & fluffy",
    description: "A simple bowl of steamed white rice for any ulam.",
    ingredients: "White rice, water.",
    image: "/menu/Steamed-white-rice.png",
  },
  {
    id: "garlic-fried-rice", name: "Garlic Fried Rice", category: "Kanin", price: 95,
    flavor: "Toasty garlic",
    description: "Filipino-style fried rice with plenty of golden garlic.",
    ingredients: "Rice, garlic, oil, salt.",
    image: "/menu/Garlic-Fried-Rice.png",
  },
  {
    id: "java-fried-rice", name: "Java Fried Rice", category: "Kanin", price: 105,
    flavor: "Savory & warmly spiced",
    description: "Golden fried rice with a gently sweet, savory finish.",
    ingredients: "Rice, garlic, annatto, seasonings.",
    image: "/menu/Java-Fried-Rice.png",
  },
  {
    id: "leche-flan", name: "Leche Flan", category: "Panghimagas", price: 185,
    flavor: "Silky custard & caramel",
    description: "Smooth Filipino custard topped with golden caramel.",
    ingredients: "Eggs, condensed milk, evaporated milk, sugar.",
    image: "/menu/Leche-Flan.png",
  },
  {
    id: "halo-halo", name: "Halo-Halo", category: "Panghimagas", price: 225,
    flavor: "Cool, colorful & sweet",
    description: "Shaved ice layered with sweet treats and milk.",
    ingredients: "Shaved ice, milk, sweetened fruit and beans, ube.",
    image: "/menu/Halo-halo.png",
  },
  {
    id: "turon", name: "Turon", category: "Panghimagas", price: 145,
    flavor: "Crisp caramel & banana",
    description: "Caramelized banana rolls with a crisp wrapper.",
    ingredients: "Banana, spring roll wrapper, brown sugar.",
    image: "/menu/Turon.png",
  },
  {
    id: "ube-halaya", name: "Ube Halaya", category: "Panghimagas", price: 175,
    flavor: "Creamy purple yam",
    description: "A rich, smooth Filipino purple yam dessert.",
    ingredients: "Purple yam, milk, butter, sugar.",
    image: "/menu/Ube-Halaya.png",
  },
  {
    id: "buko-juice", name: "Buko Juice", category: "Inumin", price: 115,
    flavor: "Fresh young coconut",
    description: "A cool, refreshing young coconut drink.",
    ingredients: "Young coconut, coconut water, ice.",
    image: "/menu/Buko-Juice.png",
  },
  {
    id: "calamansi-juice", name: "Calamansi Juice", category: "Inumin", price: 95,
    flavor: "Bright & citrusy",
    description: "Fresh calamansi juice served chilled.",
    ingredients: "Calamansi, water, sugar, ice.",
    image: "/menu/Calamansi-Juice.png",
  },
  {
    id: "iced-tea", name: "Iced Tea", category: "Inumin", price: 95,
    flavor: "Cool & refreshing",
    description: "Chilled tea served over ice.",
    ingredients: "Tea, water, ice, sugar.",
    image: "/menu/Iced-Tea.png",
  },
];

export const peso = (amount: number) => `₱${amount.toLocaleString("en-PH")}`;
export const dishImage = (dish: Dish) => dish.image;
export const dishCardImage = dishImage;
export const dishPreviewImage = (dish: Dish) => dish.image.replace("/menu/", "/menu/previews/").replace(/\.png$/, ".webp");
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
