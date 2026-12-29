"use client";
import Link from "next/link";
import { House, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/auth-provider";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Dar — Request a Quote home">
      <span className="brand-mark">
        <House size={24} strokeWidth={1.8} />
      </span>
      <span>
        dar<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function Header() {
  const { session, ready, logout } = useAuth();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <span className="brand-caption">GOOD WORK STARTS HERE</span>
        <nav aria-label="Main navigation">
          <Link className="nav-link" href="/requests">
            Explore requests
          </Link>
          {ready && session ? (
            <>
              <span className="account-email" title={session.user.email}>
                {session.user.email}
              </span>
              <button
                className="icon-button"
                onClick={logout}
                aria-label="Log out"
              >
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link className="button small secondary" href="/login">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
