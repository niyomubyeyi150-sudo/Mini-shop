
import { useEffect, useRef, useState } from "react";
import axios from "axios";

import {
  fetchProducts,
  fetchProductsByCategory,
  fetchCategories,
} from "../api/products";

export function useProducts({
  category = "",
  limit = 12,
  skip = 0,
} = {}) {
  const categoriesRef = useRef(null);

  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: null,
    categories: [],
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setState((current) => ({
        ...current,
        status: "loading",
        error: null,
      }));

      try {
        const productRequest = category
          ? fetchProductsByCategory(category, {
              limit,
              skip,
              signal: controller.signal,
            })
          : fetchProducts({
              limit,
              skip,
              signal: controller.signal,
            });

        let result;
        let categories = categoriesRef.current;

        if (categories === null) {
          const [productsResult, categoriesResult] =
            await Promise.all([
              productRequest,
              fetchCategories({
                signal: controller.signal,
              }),
            ]);

          result = productsResult;
          categories = categoriesResult;
          categoriesRef.current = categoriesResult;
        } else {
          result = await productRequest;
        }

        setState({
          status: "success",
          data: result,
          error: null,
          categories,
        });
      } catch (error) {
        if (
          axios.isCancel(error) ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setState((current) => ({
          ...current,
          status: "error",
          error,
        }));
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [category, limit, skip]);

  return state;
}
