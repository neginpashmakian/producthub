import type { NextApiRequest, NextApiResponse } from "next";
import type { Paged, Product, SortDir, SortKey } from "../../../types";

let PRODUCTS: Product[] | null = null;

function generate(): Product[] {
  const cats = ["Phones", "Laptops", "Audio", "Accessories"] as const;
  const now = Date.now();
  const out: Product[] = [];
  for (let i = 1; i <= 60; i++) {
    const category = cats[i % cats.length];
    out.push({
      id: i,
      name: `${category.slice(0, -1)} ${i}`,
      price: 50 + ((i * 37) % 900), // 50..950
      rating: i % 5,
      category,
      createdAt: new Date(now - i * 86400000).toISOString(),
      description: `Great ${category} number ${i}`,
    });
  }
  return out;
}

function sortItems(arr: Product[], key: SortKey, dir: SortDir) {
  const mult = dir === "asc" ? 1 : -1;
  return [...arr].sort((a, b) => {
    const av = a[key] as any,
      bv = b[key] as any;
    if (av < bv) return -1 * mult;
    if (av > bv) return 1 * mult;
    return 0;
  });
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<Paged<Product> | Product | { error: string }>
) {
  PRODUCTS ||= generate();
  if (req.method === "GET") {
    const q = String(req.query.q ?? "").toLocaleLowerCase;
    const sort = String(req.query.sortKey ?? "createdAt") as SortKey;
    const dir = String(req.query.sortDir ?? "desc") as SortDir;
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")), 10);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(String(req.query.limit ?? "10")), 10)
    );

    let filtered = q
      ? PRODUCTS.filter(
          (p) =>
            p.name.toLocaleLowerCase().includes(q) ||
            p.description.toLocaleLowerCase().includes(q)
        )
      : PRODUCTS;

    filtered = sortItems(filtered, sort, dir);
    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    res.status(200).json({ data, total, page, limit });
    return;
  }

  if (req.method === "POST") {
    const auth = req.headers.authorization;
    if (auth !== "Bearer demo")
      return res.status(401).json({ error: "Unauthorized" });

    const { name, price, category, description } = req.body ?? {};
    if (!name || !category || typeof price !== "number") {
      return res.status(400).json({ error: "Invalid payload" });
    }
    const maxId = Math.max(...PRODUCTS.map((p) => p.id));
    const product: Product = {
      id: maxId + 1,
      name,
      price,
      rating: 0,
      category,
      createdAt: new Date().toISOString(),
      description: description ?? "",
    };
    PRODUCTS.push(product);
    res.status(201).json(product);
    return;
  }
  res.status(405).json({ error: "Method not allowed" });
}
