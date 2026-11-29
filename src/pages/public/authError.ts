/** The server's error message, or a fallback when there is none. */
export function authErrorMessage(err: any, fallback: string): string {
  // The server's 429 text is technical, so use the friendly one set by the API client
  if (err?.response?.status === 429) return err.message;
  const message = err?.response?.data?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message || fallback;
}
