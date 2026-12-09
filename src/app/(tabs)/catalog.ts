export const categories = ["All", "Denim", "Jackets", "Hoodies", "Polos", "Sets"] as const;
export type Category = (typeof categories)[number];

export type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  color: string;
  price: number;
  sizes: readonly string[];
  description: string;
  directory?: string;
  alternate?: { file: string; label: string };
  keywords?: string;
};

export const products: readonly Product[] = [
  { id: "meteor-varsity", name: "Meteor Varsity Jacket", category: "Jackets", color: "Petrol Blue / Ivory", price: 4490, sizes: ["S", "M", "L", "XL"], description: "A zip-front varsity jacket with contrast sleeves, Cruise insignia, and a meteor graphic across the back.", directory: "CruiseDenim-L2", alternate: { file: "meteor-varsity-back", label: "Back" }, keywords: "cruise l2 bomber baseball" },
  { id: "signature-jorts", name: "Signature Denim Jorts", category: "Denim", color: "Dark Wash", price: 2690, sizes: ["24", "26", "28", "30", "32", "34"], description: "Wide, knee-length denim shorts with contrast Cruise embroidery and detailed back pockets.", directory: "CruiseDenim-L2", alternate: { file: "signature-jorts-back", label: "Back" }, keywords: "cruise l2 womens women denim jean shorts bermuda" },
  { id: "tipped-polo", name: "Tipped Logo Polo", category: "Polos", color: "Deep Navy", price: 2190, sizes: ["S", "M", "L", "XL"], description: "A dark polo with a button placket, contrast tipping at the collar and sleeves, and an embroidered Cruise insignia.", directory: "CruiseDenim-L2", alternate: { file: "tipped-polo-fit", label: "On model" }, keywords: "cruise l2 top tee t-shirt shirt" },
  { id: "wide-jean", name: "Wide Leg Jean", category: "Denim", color: "Vintage Blue", price: 2990, sizes: ["28", "30", "32", "34", "36"], description: "Wide leg denim with a vintage wash and fading through the front." },
  { id: "indigo-jacket", name: "Zip Denim Jacket", category: "Jackets", color: "Dark Indigo", price: 3490, sizes: ["S", "M", "L", "XL"], description: "Dark indigo denim with a pointed collar, zip front and patch pockets." },
  { id: "wash-hoodie", name: "Washed Denim Hoodie", category: "Hoodies", color: "Washed Black", price: 3290, sizes: ["S", "M", "L", "XL"], description: "Washed black denim with a tonal graphic and a front pouch pocket." },
  { id: "ivory-jean", name: "Ivory Wide Leg Jean", category: "Denim", color: "Ivory", price: 2890, sizes: ["28", "30", "32", "34", "36"], description: "Ivory denim with a wide, straight silhouette." },
  { id: "embroidered-jean", name: "Embroidered Panel Jean", category: "Denim", color: "Dark Blue", price: 3590, sizes: ["28", "30", "32", "34", "36"], description: "Wide leg indigo denim with a patterned outer leg panel." },
  { id: "ombre-jean", name: "Ombre Wide Leg Jean", category: "Denim", color: "Charcoal Fade", price: 3190, sizes: ["28", "30", "32", "34", "36"], description: "Black denim that fades to grey down the leg." },
  { id: "relaxed-jean", name: "Relaxed Blue Jean", category: "Denim", color: "Mid Blue", price: 2890, sizes: ["28", "30", "32", "34", "36"], description: "Relaxed blue denim with fading across the hips and thighs." },
  { id: "olive-set", name: "Olive Denim Set", category: "Sets", color: "Washed Olive", price: 5490, sizes: ["S", "M", "L", "XL"], description: "A matching denim jacket and jeans with contrast graphics." },
  { id: "red-jacket", name: "Graphic Zip Jacket", category: "Jackets", color: "Washed Red", price: 3690, sizes: ["S", "M", "L", "XL"], description: "A washed red zip jacket with contrast lettering." },
  { id: "stripe-jean", name: "Side Stripe Jean", category: "Denim", color: "Faded Grey", price: 3290, sizes: ["28", "30", "32", "34", "36"], description: "Loose grey denim with contrast stripes at the outer seams." },
  { id: "panel-jacket", name: "Contrast Panel Jacket", category: "Jackets", color: "Black", price: 3890, sizes: ["S", "M", "L", "XL"], description: "Black outerwear with light front panels and sleeve details." },
];

export const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function productImage(product: Product, file = product.id) {
  return `/${product.directory ?? "cruise"}/${file}.webp`;
}

export function findProduct(id: string) {
  return products.find(product => product.id === id);
}

export function searchProducts(query: string, category: Category) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return products.filter(product => {
    if (category !== "All" && product.category !== category) return false;
    const searchable = [product.name, product.category, product.color, product.description, product.keywords].join(" ").toLowerCase();
    return terms.every(term => searchable.includes(term));
  });
}
