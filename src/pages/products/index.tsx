import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Pagination from "../../components/Pagination";
import type { Paged, Product, SortDir, SortKey } from "../../types";

const LIMIT = 10;

export default function ProductsPage() {
  const router = useRouter();
  const [q, setQ] = useState(() => String(router.query.q ?? ""));
  const [sort, setSort] = useState<SortKey>(() =>
    ["name", "price", "rating", "createdAt"].includes(String(router.query.sort))
      ? (router.query.sort as SortKey)
      : "createdAt"
  );
  const [dir, setDir] = useState<SortDir>(() =>
    router.query.dir === "asc" ? "asc" : "desc"
  );
  const [page, setPage] = useState(
    () => parseInt(String(router.query.page ?? "1"), 10) || 1
  );

  const [data, setData] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    if (dir) params.set("dir", dir);
    if (page !== 1) params.set("page", String(page));
    const qs = params.toString();
    router.replace(`/products${qs ? `?${qs}` : ""}`, undefined, {
      shallow: true,
    });
  }, [q, sort, dir, page]);

  const acRef = useRef<AbortController | null>(null);
  useEffect(() => {
    acRef.current?.abort(); // cancel previous
    const ac = new AbortController();
    acRef.current = ac;

    const load = async () => {
      setLoading(true);
      setErr(null);
      try {
        const qs = new URLSearchParams({
          q,
          sort,
          dir,
          page: String(page),
          limit: String(LIMIT),
        });
        const res = await fetch(`/api/products?${qs.toString()}`, {
          signal: ac.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as Paged<Product>;
        setData(json.data);
        setTotal(json.total);
      } catch (e: any) {
        if (e?.name === "AbortError") return; // expected
        setErr(e?.message ?? "Error");
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    };
    load();

    return () => ac.abort();
  }, [q, sort, dir, page]);

  const toggleDir = useCallback(
    () => setDir((d) => (d === "asc" ? "desc" : "asc")),
    []
  );

  const rows = useMemo(
    () =>
      data.map((p) => (
        <tr key={p.id}>
          <td>{p.name}</td>
          <td>{p.category}</td>
          <td>${p.price.toFixed(2)}</td>
          <td>{p.rating}</td>
          <td>
            <a href={`/products/${p.id}`} aria-label={`Open ${p.name}`}>
              View
            </a>
          </td>
        </tr>
      )),
    [data]
  );

  return (
    <main style={{ maxWidth: 920, margin: "0 auto", padding: 16 }}>
      <h1>Products</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto auto auto",
          gap: 12,
          alignItems: "end",
        }}
      >
        <Input
          label="Search"
          placeholder="name or category…"
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
        />
        <label>
          Sort&nbsp;
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort key"
          >
            <option value="createdAt">createdAt</option>
            <option value="name">name</option>
            <option value="price">price</option>
            <option value="rating">rating</option>
          </select>
        </label>
        <Button
          variant="secondary"
          onClick={toggleDir}
          aria-label="Toggle sort direction"
        >
          {dir === "asc" ? "↑ asc" : "↓ desc"}
        </Button>
        <Button
          onClick={() => {
            setQ("");
            setSort("createdAt");
            setDir("desc");
            setPage(1);
          }}
          variant="secondary"
        >
          Reset
        </Button>
      </div>

      {loading && (
        <p role="status" aria-live="polite">
          Loading…
        </p>
      )}
      {err && (
        <p role="alert" style={{ color: "crimson" }}>
          Error: {err}
        </p>
      )}

      {!loading && !err && (
        <>
          <table
            style={{ width: "100%", marginTop: 12, borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Rating</th>
                <th />
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
          <Pagination
            page={page}
            total={total}
            limit={LIMIT}
            onPage={setPage}
          />
        </>
      )}
    </main>
  );
}
