import { PropsWithChildren } from "react";

interface AppLayoutProps {
  params: Promise<{ locale: string }>;
}

export default async function AppLayout({
  children,
  params,
}: PropsWithChildren<AppLayoutProps>) {
  const { locale } = await params;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <main className="flex-1">{children}</main>
    </div>
  );
}
