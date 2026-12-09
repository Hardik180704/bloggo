import { cookies } from "next/headers";
import {
  API_BASE,
  ApiError,
  type Post,
  type User,
} from "@/lib/api";

/**
 * Server-side fetch that forwards the browser's session cookie to the Go API.
 * CORS does not apply here, and no API auth middleware expects headers from us.
 */
async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const cookieStore = await cookies();

  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Cookie: cookieStore.toString(),
      ...init.headers,
    },
    cache: "no-store",
  });
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const body = await response.json();
    if (body && typeof body.error === "string") {
      return new ApiError(response.status, body.error);
    }
  } catch {
    // fall through to the default message
  }
  return new ApiError(
    response.status,
    `Request failed with status ${response.status}`,
  );
}

/** Returns the logged-in user, or null when there is no valid session. */
export async function getSessionUser(): Promise<User | null> {
  let response: Response;

  try {
    response = await apiFetch("/api/auth/me");
  } catch {
    // API unreachable — treat as logged out so pages degrade gracefully.
    return null;
  }

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as User;
}

/**
 * Posts owned by the current session's user (drafts included).
 * Returns null when the visitor is not logged in; throws when the API fails.
 */
export async function fetchMyPosts(): Promise<Post[] | null> {
  const response = await apiFetch("/api/me/posts");

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as Post[];
}

/** Public feed of published posts. */
export async function fetchPublishedPosts(): Promise<Post[]> {
  const response = await apiFetch("/api/posts");

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as Post[];
}

/** A single published post, or null when it does not exist / is a draft. */
export async function fetchPostById(
  id: string,
): Promise<Post | null> {
  const response = await apiFetch(`/api/posts/${id}`);

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as Post;
}
