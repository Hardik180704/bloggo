export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const SESSION_COOKIE = "go_blog_session";

export type User = {
  id: number;
  name: string;
  email: string;
};

export type Post = {
  id: number;
  author_id: number;
  title: string;
  body: string;
  /** The Go backend serializes the boolean as the string "true"/"false". */
  published: string;
  created_at: string;
  updated_at: string;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path: string, init: RequestInit): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Is the API running?");
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const body = await response.json();
      if (body && typeof body.error === "string") {
        message = body.error;
      }
    } catch {
      // keep the default message
    }

    throw new ApiError(response.status, message);
  }

  return response;
}

async function json<T>(path: string, init: RequestInit): Promise<T> {
  const response = await request(path, init);
  return (await response.json()) as T;
}

function jsonBody(data: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

export function isPublished(post: Post): boolean {
  return post.published === "true";
}

export type AuthInput = {
  email: string;
  password: string;
};

export type RegisterInput = AuthInput & {
  name: string;
};

export type PostInput = {
  title: string;
  body: string;
};

/** Auth ------------------------------------------------------------ */

export function register(input: RegisterInput): Promise<User> {
  return json<User>("/api/auth/register", jsonBody(input));
}

export function login(input: AuthInput): Promise<User> {
  return json<User>("/api/auth/login", jsonBody(input));
}

export function logout(): Promise<void> {
  return json<{ message?: string }>("/api/auth/logout", {
    method: "POST",
  }).then(() => undefined);
}

/** Posts ------------------------------------------------------------ */

export function fetchPost(id: number | string): Promise<Post> {
  return json<Post>(`/api/posts/${id}`, { method: "GET" });
}

export function fetchPublishedPosts(): Promise<Post[]> {
  return json<Post[]>("/api/posts", { method: "GET" });
}

export function createPost(input: PostInput): Promise<Post> {
  return json<Post>("/api/posts", jsonBody(input));
}

export function updatePost(
  id: number | string,
  input: PostInput,
): Promise<Post> {
  return json<Post>(`/api/posts/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export function setPostPublished(
  id: number | string,
  published: boolean,
): Promise<Post> {
  return json<Post>(`/api/posts/${id}/publish`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ published }),
  });
}

export function deletePost(id: number | string): Promise<void> {
  return request(`/api/posts/${id}`, { method: "DELETE" }).then(
    () => undefined,
  );
}
