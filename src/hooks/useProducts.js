import { useEffect, useState } from "react";
import axios from "axios";

import { fetchProducts, fetchProductsByCategory } from "../api/products";

export function useProducts({ category = "", limit = 12, skip = 0 } = {}) {
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setState({
        status: "loading",
        data: null,
        error: null,
      });

      try {
        const result = category
          ? await fetchProductsByCategory(category, {
              limit,
              skip,
              signal: controller.signal,
            })
          : await fetchProducts({
              limit,
              skip,
              signal: controller.signal,
            });

        setState({
          status: "success",
          data: result,
          error: null,
        });
      } catch (error) {
        if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
          return;
        }

        setState({
          status: "error",
          data: null,
          error,
        });
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [category, limit, skip]);

  return state;
}
