"use client";

import { Badge } from "@/components/ui/badge";

interface VersionBadgeProps {
  version: number;
  className?: string;
}

export function VersionBadge({ version, className }: VersionBadgeProps) {
  return (
    <Badge variant="secondary" className={className}>
      v{version}
    </Badge>
  );
}
