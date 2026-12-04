cat > NOTES.md <<'EOF'
# Week 9 Day 1 – Mini-shop Data Layer

## Reflection: Limitations of useEffect Fetching

While building Mivora Market, I learned that fetching data directly inside
useEffect works, but it has some limitations.

### 1. Manual loading and error handling
I had to manage loading, success, and error states using useState.
React does not automatically provide these states when using useEffect.

### 2. Race conditions
When users change categories or pages quickly, requests may finish in
a different order from the order in which they started. This can cause
older results to overwrite newer results.

### 3. Request cancellation
I used AbortController to cancel requests when a component unmounts
or when the request parameters change. This helps prevent unnecessary
requests and outdated updates.

### 4. No automatic caching
useEffect does not automatically cache API responses. I had to use
useRef to keep the categories already fetched instead of requesting
them again unnecessarily.

### 5. Repeated requests
Incorrect dependencies or component re-renders can cause unnecessary
API requests. I learned that dependency arrays and cleanup functions
are important when fetching data.

### 6. Parallel requests
Initially, requests can become slower if one request waits for another.
Using Promise.all allowed the products and categories to load at the
same time.

## Conclusion

This exercise helped me understand how to separate API logic into
service functions, reuse fetching logic with custom hooks, handle
request cancellation, synchronize URL state, and manage API mutations.
EOF