import { useState } from "react";
import Button from "../../components/Button";
import Input from "../../components/Input";
import type { Product } from "../../types";

export default function NewProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [category, setCategory] = useState("Phones");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const valid =
    name.trim().length >= 3 && typeof price === "number" && price > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setLoading(true);
    setErr(null);
    setOk(null);
    try {
      // "optimistic" UX hint: show success immediately could be implemented here
      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer demo",
        },
        body: JSON.stringify({ name, price, category, description }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const created: Product = await res.json();
      setOk(`✅ Created #${created.id}. Redirecting…`);
      setTimeout(() => {
        window.location.href = `/products/${created.id}`;
      }, 600);
    } catch (e: any) {
      setErr(e?.message ?? "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 16 }}>
      <h1>Create Product</h1>
      <form
        onSubmit={submit}
        style={{ display: "grid", gap: 12, marginTop: 12 }}
      >
        <Input
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={3}
        />
        <Input
          type="number"
          label="Price"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value === "" ? "" : Number(e.target.value))
          }
          required
          min={1}
        />
        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Phones</option>
            <option>Laptops</option>
            <option>Audio</option>
            <option>Accessories</option>
          </select>
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <Button type="submit" disabled={!valid || loading} loading={loading}>
            Create
          </Button>
          <Button
            type="reset"
            variant="secondary"
            onClick={() => {
              setName("");
              setPrice("");
              setDescription("");
            }}
          >
            Reset
          </Button>
        </div>
        {err && (
          <p role="alert" style={{ color: "crimson" }}>
            {err}
          </p>
        )}
        {ok && <p aria-live="polite">{ok}</p>}
      </form>
    </main>
  );
}
