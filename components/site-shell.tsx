import Link from "next/link";

import type { User } from "@prisma/client";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/subjects", label: "Subjects" },
  { href: "/knowledge-base", label: "Knowledge Base" },
  { href: "/builder", label: "Exam Builder" },
  { href: "/marking", label: "Marking Studio" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/admin", label: "Admin" }
];

export function SiteShell({
  user,
  children
}: {
  user: User | null;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="no-print border-b border-black/5 bg-white/70 backdrop-blur">
        <div className="shell flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-display text-2xl tracking-tight text-ink">
              Scholarly
            </Link>
            <span className="pill hidden sm:inline-flex">Teacher-first Scholarship preparation</span>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {user ? (
              <>
                <nav className="flex flex-wrap gap-2 text-sm text-ink/70">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">{user.name}</p>
                    <p className="text-xs uppercase tracking-[0.16em] text-ink/50">{user.role}</p>
                  </div>
                  <form action="/api/auth/logout" method="post">
                    <button className="button-secondary py-2" type="submit">
                      Log out
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="button-secondary py-2">
                  Demo login
                </Link>
                <Link href="/dashboard" className="button-primary py-2">
                  Enter demo
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
