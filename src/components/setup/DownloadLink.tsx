import type { ReactNode } from "react";
import { trackFileDownload } from "@/lib/analytics";

interface DownloadLinkProps {
  href: string;
  className: string;
  children: ReactNode;
}

export function DownloadLink({ href, className, children }: DownloadLinkProps) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackFileDownload(href)}
    >
      {children}
    </a>
  );
}
