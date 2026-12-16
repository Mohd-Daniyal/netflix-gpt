import { auth } from "./firebase";
import { API_URL } from "./constants";

export class ApiError extends Error {
  constructor(message, status, retryAfter = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

const request = async (path, { method = "GET", body, signal } = {}, forceRefresh) => {
  const user = auth.currentUser;
  if (!user) throw new ApiError("Please sign in to continue.", 401);

  const token = await user.getIdToken(forceRefresh);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  if (!response.ok) {
    let detail = "Something went wrong. Please try again.";
    try {
      const data = await response.json();
      if (typeof data.detail === "string") detail = data.detail;
    } catch {
      // response body wasn't JSON, keep the default message
    }
    const retryAfter = Number(response.headers.get("Retry-After")) || null;
    throw new ApiError(detail, response.status, retryAfter);
  }

  return response.json();
};

const RETRYABLE_STATUSES = [0, 502, 503, 504];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const apiFetch = async (path, options = {}) => {
  const isGet = (options.method ?? "GET") === "GET";
  const maxAttempts = isGet ? 3 : 1; // never auto-retry a POST like /recommend
  let forceRefresh = false;

  for (let attempt = 1; ; attempt++) {
    try {
      return await request(path, options, forceRefresh);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error; // includes AbortError

      // expired token: refresh once and try again
      if (error.status === 401 && auth.currentUser && !forceRefresh) {
        forceRefresh = true;
        continue;
      }

      // transient server or network failure on a read: wait briefly and retry
      if (
        isGet &&
        attempt < maxAttempts &&
        RETRYABLE_STATUSES.includes(error.status) &&
        !options.signal?.aborted
      ) {
        await sleep(500 * attempt);
        continue;
      }

      throw error;
    }
  }
};