"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider basePath="/changemaker/api/auth">
      {children}
      <Toaster position="top-right" />
    </SessionProvider>
  );
}
