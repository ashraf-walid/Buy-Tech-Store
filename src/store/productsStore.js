"use client";

import { create } from "zustand";

// Module-level singleton: only one fetch can ever be in-flight at once
let fetchPromise = null;

const useProductsStore = create((set, get) => ({
  products: [],
  newProducts: [],
  bestSellerProducts: [],
  loading: false,
  hasLoaded: false,
  error: null,

  // Delete product
  deleteProduct: async (_id) => {
    const res = await fetch(`/api/products/${_id}`, { method: "DELETE" });
    if (res.ok) {
      set((state) => {
        const updatedProducts = state.products.filter((p) => p._id !== _id);

        return {
          products: updatedProducts,
          newProducts: updatedProducts.filter((p) =>
            p.tags?.some((tag) => tag.includes("new"))
          ),
          bestSellerProducts: updatedProducts.filter((p) =>
            p.tags?.some((tag) => tag.includes("bestseller"))
          ),
        };
      });
    }
  },

  // --- Fetch products from API ---
  fetchProducts: async () => {
    try {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();

      const newProducts = data.filter((p) =>
        p.tags?.some((tag) => tag.includes("new"))
      );
      const bestSellerProducts = data.filter((p) =>
        p.tags?.some((tag) => tag.includes("bestseller"))
      );

      set({
        products: data,
        newProducts,
        bestSellerProducts,
        loading: false,
        hasLoaded: true,
        error: null,
      });
    } catch (error) {
      set({ loading: false, hasLoaded: true, error: error.message });
    } finally {
      fetchPromise = null; // Reset so a manual refresh can work later
    }
  },

  // Ensure loaded only once — safe against concurrent calls
  ensureProductsLoaded: () => {
    const { hasLoaded, fetchProducts } = get();

    // Already loaded (even if empty) — do nothing
    if (hasLoaded) return;

    // A fetch is already in-flight — all callers share it
    if (fetchPromise) return fetchPromise;

    // First caller: kick off fetch and store the promise
    set({ loading: true });
    fetchPromise = fetchProducts();
    return fetchPromise;
  },

  getBestSellerProducts: () => get().bestSellerProducts,
  getNewProducts: () => get().newProducts,
}));

export default useProductsStore;
