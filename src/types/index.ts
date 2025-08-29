export type Product = {
  id: number;
  name: string;
  price: number;
  rating: number;
  category: "phone" | "laptops" | "Audio" | "Accessories";
  createdAt: string;
  description: string;
};

export type Paged<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

export type SortKey = "name" | "price" | "rating" | "createdAt";
export type SortDir = "asc" | "desc";
