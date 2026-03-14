import type { Metadata } from "next";

import "@/app/globals.css";

import { SiteShell } from "@/components/site-shell";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = {
  title: "Scholarly",
  description: "Teacher-first NZQA Scholarship preparation platform for New Zealand schools."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <SiteShell user={user}>{children}</SiteShell>
      </body>
    </html>
  );
}
