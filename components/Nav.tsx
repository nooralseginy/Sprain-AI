"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Today", d: "M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" },
  { href: "/progress", label: "Progress", d: "M3 6c5 0 6 11 11 11h7" },
  { href: "/test", label: "Tests", d: "M12 8v5l3 2M9 2.5h6M20 13.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:static lg:mx-auto lg:max-w-xl lg:border-0 lg:px-6 lg:pt-10">
      <ul className="mx-auto flex max-w-md justify-around lg:max-w-none lg:justify-start lg:gap-8">
        {items.map(({ href, label, d }) => {
          const on = href === "/" ? pathname === "/" || pathname === "/log" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-[60px] min-w-[84px] flex-col items-center justify-center gap-1 text-[13px] font-semibold lg:min-h-[44px] lg:min-w-0 lg:text-[17px] ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 lg:hidden" aria-hidden="true">
                  <path d={d} />
                </svg>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
