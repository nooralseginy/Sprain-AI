import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Sprain.AI — your pocket ankle physical therapist",
  description:
    "Evidence-based ankle rehabilitation. Tell it your injury type and week, get your phase-appropriate plan and tests.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0fa362",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bone text-ink antialiased">
        <main className="mx-auto max-w-2xl px-4 py-4 pb-nav sm:py-8">
          {children}
        </main>
        <Nav />
        <footer className="mx-auto max-w-2xl px-4 pb-6 pt-2 text-center text-xs text-ink/50">
          Sprain.AI is an educational tool, not a substitute for in-person
          medical care. If you have new red-flag symptoms, see a clinician.
        </footer>
      </body>
    </html>
  );
}
