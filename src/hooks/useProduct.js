import { useEffect, useState } from "react";
import axios from "axios";

import { fetchProduct } from "../api/products";

export function useProduct(id) {
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      setState({
        status: "error",
        data: null,
        error: new Error("Product ID is required."),
      });
      return;
    }

    const controller = new AbortController();

    async function loadProduct() {
      setState({
        status: "loading",
        data: null,
        error: null,
      });

      try {
        const product = await fetchProduct(id, {
          signal: controller.signal,
        });

        setState({
          status: "success",
          data: product,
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

    loadProduct();

    return () => controller.abort();
  }, [id]);

  return state;
}
