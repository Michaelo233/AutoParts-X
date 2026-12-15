export type GetClerkToken = () => Promise<string | null>;

export async function clerkAuthorizationHeaders(
  getToken: GetClerkToken
): Promise<Record<string, string>> {
  const token = await getToken();
  if (!token) {
    throw new Error("Your sign-in session has expired. Please sign in again.");
  }

  return { Authorization: `Bearer ${token}` };
}

export async function getApiErrorMessage(response: Response): Promise<string> {
  const responseBody = await response.text();
  if (!responseBody) return `API error: ${response.status}`;

  try {
    const body: unknown = JSON.parse(responseBody);
    if (typeof body === "object" && body !== null) {
      const error = "error" in body ? body.error : undefined;
      const message = "message" in body ? body.message : undefined;
      if (typeof error === "string") return error;
      if (typeof message === "string") return message;
    }
  } catch {
    return responseBody;
  }

  return responseBody;
}
