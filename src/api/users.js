
import { api } from "./client";

export async function fetchUsers({
  limit = 12,
  skip = 0,
  signal,
} = {}) {
  const { data } = await api.get("/users", {
    params: { limit, skip },
    signal,
  });

  return data;
}
