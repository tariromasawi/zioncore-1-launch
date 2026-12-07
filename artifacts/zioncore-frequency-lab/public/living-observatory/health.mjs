export async function readHealth(fetchImpl, signal) {
  try {
    const response = await fetchImpl("/api/healthz", {
      cache: "no-store",
      credentials: "omit",
      signal,
    });
    if (!response.ok) return `Unavailable (HTTP ${response.status})`;
    const data = await response.json();
    if (!data || typeof data.status !== "string") return "Unknown: invalid health response";
    if (data.status !== "ok") return "Unknown: API did not report ok";
    return "API reported ok";
  } catch (error) {
    return error?.name === "AbortError" ? "Unavailable: request timed out" : "Unavailable: network or response error";
  }
}
