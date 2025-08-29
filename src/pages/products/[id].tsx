import type { GetServerSideProps } from "next";
import Link from "next/link";
import type { Product } from "../../types";

type Props = { product: Product | null };

export default function ProductPage({ product }: Props) {
  if (!product) return <main style={{ padding: 16 }}>Not found</main>;

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 16 }}>
      <h1>{product.name}</h1>
      <p>
        <b>Category:</b> {product.category}
      </p>
      <p>
        <b>Price:</b> ${product.price.toFixed(2)}
      </p>
      <p>
        <b>Rating:</b> {product.rating}
      </p>
      <p style={{ marginTop: 12 }}>{product.description}</p>
      <Link href="/products">← Back</Link>
    </main>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const id = ctx.params?.id as string;
  const base = `http://${ctx.req.headers.host}`;
  const res = await fetch(`${base}/api/products/${id}`);
  if (!res.ok) return { props: { product: null } };
  const product: Product = await res.json();
  return { props: { product } };
};
