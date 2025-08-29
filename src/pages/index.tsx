import Link from "next/link";

export async function getStaticProps() {
  return {
    props: {},
    revalidate: 60,
  };
}

export default function Home() {
  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 16 }}>
      <h1>ProductHub</h1>
      <p>Browse, search, sort, and create products.</p>
      <ul>
        <li>
          <Link href="/products">Products</Link>
        </li>
        <li>
          <Link href="/products/new">Create Product</Link>
        </li>
      </ul>
    </main>
  );
}
