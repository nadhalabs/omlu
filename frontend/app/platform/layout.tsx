import type { ReactNode } from "react";
import { connection } from "next/server";
import PlatformShell from "./PlatformShell";

export default async function PlatformLayout({ children }: { children: ReactNode }) {
  // Console HTML must be rendered per request behind the server auth gate.
  await connection();
  return <PlatformShell>{children}</PlatformShell>;
}
