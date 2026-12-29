import Image from "next/image";
import { omluLogo } from "@/lib/publicMedia";

export function OmluBrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <Image
      src={omluLogo.path}
      alt=""
      width={omluLogo.width}
      height={omluLogo.height}
      unoptimized
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
