// A made-up shop page and the workflow that reads it.

export const products = [
  { name: "Desk lamp", price: 89, rating: 4.6, stock: "In stock" },
  { name: "Office chair", price: 640, rating: 4.3, stock: "In stock" },
  { name: "Standing desk", price: 1250, rating: 4.8, stock: "Sold out" },
  { name: "Monitor arm", price: 210, rating: 4.1, stock: "In stock" },
  { name: "Desk mat", price: 55, rating: 3.9, stock: "In stock" },
  { name: "Webcam", price: 275, rating: 4.4, stock: "Sold out" },
  { name: "USB hub", price: 130, rating: 4.2, stock: "In stock" },
  { name: "Headphones", price: 480, rating: 4.7, stock: "In stock" },
];
export type Product = (typeof products)[number];
export type Field = keyof Product;

export const fields: { id: Field; label: string }[] = [
  { id: "name", label: "Name" },
  { id: "price", label: "Price" },
  { id: "rating", label: "Rating" },
  { id: "stock", label: "Stock" },
];

export interface Workflow {
  fields: Field[];
  maxPrice: number;
  inStock: boolean;
}
export const MAX_PRICE = 1300;

export const show = (product: Product, field: Field) => (field === "price" ? `AED ${product.price}` : String(product[field]));

export const run = ({ maxPrice, inStock }: Workflow) =>
  products.filter((p) => p.price <= maxPrice && (!inStock || p.stock === "In stock"));

/** The chosen columns, in page order, as a CSV file. */
export function toCsv(rows: Product[], chosen: Field[]) {
  const columns = fields.filter((f) => chosen.includes(f.id));
  return [columns.map((c) => c.label).join(","), ...rows.map((r) => columns.map((c) => r[c.id]).join(","))].join("\r\n");
}
