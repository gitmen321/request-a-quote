"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@/types/api";
import { sessionSchema } from "@/lib/api/client";
import { clearSession, SESSION_EVENT, SESSION_KEY } from "@/lib/api/session";

interface AuthContextValue {
  session: Session | null;
  ready: boolean;
  authMessage: string;
  signIn: (session: Session) => void;
  logout: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  useEffect(() => {
    function read(event?: Event) {
      setAuthMessage(
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : "",
      );
      try {
        const value: unknown = JSON.parse(
          sessionStorage.getItem(SESSION_KEY) ?? "null",
        );
        const result = sessionSchema.safeParse(value);
        setSession(result.success ? result.data : null);
      } catch {
        setSession(null);
      }
      setReady(true);
    }
    read();
    window.addEventListener(SESSION_EVENT, read);
    return () => window.removeEventListener(SESSION_EVENT, read);
  }, []);
  function signIn(value: Session) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    } catch {
      throw new Error("Enable browser session storage to sign in.");
    }
    setSession(value);
    setAuthMessage("");
  }
  return (
    <AuthContext.Provider
      value={{
        session,
        ready,
        authMessage,
        signIn,
        logout: () => clearSession(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is required.");
  return value;
}
