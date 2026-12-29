export const SESSION_KEY = "dar.session";
export const SESSION_EVENT = "dar:session-change";
export function clearSession(message = "") {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Storage may be disabled. */
  }
  window.dispatchEvent(new CustomEvent(SESSION_EVENT, { detail: message }));
}
