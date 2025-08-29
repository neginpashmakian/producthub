import type { NextApiRequest, NextApiResponse } from "next";
import type { Product } from "../../../types";
import defaultHandler from "./index"; // to init PRODUCTS
let PRODUCTS_REF: any;

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<Product | { error: string }>
) {
  // quick way to ensure dataset exists
  // @ts-ignore
  defaultHandler(
    { ...req, method: "GET", query: {} } as any,
    { status: () => ({ json: () => {} }) } as any
  );
  // @ts-ignore read from module scope in index.ts (same bundle)
  // In interview: I'd share this is a shortcut; normally I'd factor dataset into a module.
  // @ts-ignore
  const PRODUCTS = (global as any).PRODUCTS ?? undefined;

  const id = parseInt(String(req.query.id), 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Bad id" });

  const p = PRODUCTS?.find((x: Product) => x.id === id);
  if (!p) return res.status(404).json({ error: "Not found" });
  res.status(200).json(p);
}
