"use client";
import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "@/lib/api/client";
import { credentialsSchema, fieldErrors } from "@/lib/validation/schemas";
import { useAuth } from "./auth-provider";
import { Field } from "@/components/ui/field";
import { Feedback, Spinner } from "@/components/ui/feedback";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const { session, signIn, authMessage } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (session) router.replace("/requests");
  }, [session, router]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const result = credentialsSchema.safeParse({
      email: data.get("email"),
      password: data.get("password"),
    });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      signIn(await api.authenticate(mode, result.data));
      router.replace("/requests");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-layout container">
      <section className="auth-story">
        <span className="eyebrow">YOUR NEXT PROJECT STARTS HERE</span>
        <h1>
          A little help.
          <br />A big difference.
        </h1>
        <p>
          Bring your plans to life. Connect with service providers across the
          UAE, one request at a time.
        </p>
        <div className="arch-art" aria-hidden="true">
          <div className="arch arch-one" />
          <div className="arch arch-two" />
          <HouseDrawing />
        </div>
        <div className="story-note">
          <ShieldCheck size={22} />
          <span>Your project. Your budget. Your choice.</span>
        </div>
      </section>
      <section className="auth-panel">
        <span className="eyebrow">WELCOME TO DAR</span>
        <h2>
          {registering
            ? "Make room for possibilities."
            : "Good to see you again."}
        </h2>
        <p className="muted">
          {registering
            ? "Create an account to post requests and share quotes."
            : "Sign in to find your next project or the right help."}
        </p>
        <form
          onSubmit={submit}
          noValidate
          className="form-stack"
          aria-label={registering ? "Registration" : "Login"}
        >
          <Field
            label="Email address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email}
            disabled={busy}
          />
          <div className="password-field">
            <Field
              label="Password"
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={registering ? "new-password" : "current-password"}
              placeholder="At least 8 characters"
              error={errors.password}
              hint="8–72 characters"
              disabled={busy}
            />
            <button
              type="button"
              className="icon-button password-toggle"
              aria-label={visible ? "Hide password" : "Show password"}
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {(error || authMessage) && (
            <Feedback message={error || authMessage} />
          )}
          <button className="button full" disabled={busy}>
            {busy && <Spinner />}
            {busy ? "Please wait…" : registering ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {registering ? "Already part of Dar?" : "New around here?"}{" "}
          <Link href={registering ? "/login" : "/register"}>
            {registering ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <p className="privacy-note">
          A simpler way to connect, from Dubai to every emirate.
        </p>
      </section>
    </div>
  );
}
function HouseDrawing() {
  return (
    <div className="drawing-house">
      <div className="drawing-window" />
      <div className="drawing-door" />
      <span className="drawing-sun" />
    </div>
  );
}
