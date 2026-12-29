import type { Metadata } from "next";
import { AuthProvider } from "@/features/auth/auth-provider";
import { Header } from "@/components/layout/header";
import "./globals.css";
export const metadata: Metadata = {
  title: "Dar | Good work starts here",
  description:
    "Request services and share quotes across the UAE. Your project, your budget, your choice.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <footer className="site-footer container">
            <span>
              dar.{" "}
              <span className="muted">Made for everyday possibilities.</span>
            </span>
            <span>
              Connecting the UAE <span aria-hidden="true">✦</span>
            </span>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
