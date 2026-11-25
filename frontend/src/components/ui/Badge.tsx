import { cn } from "@/utils/cn";
import { RESOURCE_TYPE_COLORS, RESOURCE_TYPE_LABELS } from "@/utils/format";
import type { ResourceType, ResourceStatus } from "@/types";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        className
      )}
    >
      {children}
    </span>
  );
}

export function ResourceTypeBadge({ type }: { type: ResourceType }) {
  return (
    <Badge className={RESOURCE_TYPE_COLORS[type]}>
      {RESOURCE_TYPE_LABELS[type]}
    </Badge>
  );
}

const STATUS_STYLES: Record<ResourceStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};
const STATUS_LABELS: Record<ResourceStatus, string> = {
  pending: "En attente",
  approved: "Publié",
  rejected: "Rejeté",
};

export function StatusBadge({ status }: { status: ResourceStatus }) {
  return (
    <Badge className={STATUS_STYLES[status]}>{STATUS_LABELS[status]}</Badge>
  );
}
