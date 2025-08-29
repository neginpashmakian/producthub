type Props = {
  page: number;
  total: number;
  limit: number;
  onPage: (p: number) => void;
};
export default function Pagination({ page, total, limit, onPage }: Props) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const canPrev = page > 1;
  const canNext = page < pages;
  return (
    <div
      style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}
    >
      <button
        onClick={() => onPage(page - 1)}
        disabled={!canPrev}
        aria-label="Previous page"
      >
        Prev
      </button>
      <span aria-live="polite">
        Page {page} / {pages}
      </span>
      <button
        onClick={() => onPage(page + 1)}
        disabled={!canNext}
        aria-label="Next page"
      >
        Next
      </button>
    </div>
  );
}
