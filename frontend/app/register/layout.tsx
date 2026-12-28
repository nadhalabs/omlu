import type { ReactNode } from "react";
import { publicPageMetadata } from "@/lib/publicSeo";

export const metadata = publicPageMetadata(
  "/register",
  "Get Started | OMLU",
  "Create an OMLU restaurant account for QR ordering, kitchen workflows, staff access and billing.",
);

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
