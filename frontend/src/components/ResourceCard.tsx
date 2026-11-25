import { useNavigate } from "react-router-dom";
import { Download, Eye, Calendar, FileText } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { ResourceTypeBadge, StatusBadge } from "@/components/ui/Badge";
import { formatDate, formatFileSize, SESSION_LABELS } from "@/utils/format";
import type { ResourceSummary } from "@/types";

interface ResourceCardProps {
  resource: ResourceSummary;
  showStatus?: boolean;
}

export function ResourceCard({ resource, showStatus = false }: ResourceCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      hover
      onClick={() => navigate(`/resources/${resource.id}`)}
      className="animate-fade-in"
    >
      <CardBody className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <ResourceTypeBadge type={resource.resource_type} />
          {showStatus && <StatusBadge status={resource.status} />}
          {resource.session !== "n/a" && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {SESSION_LABELS[resource.session]}
            </span>
          )}
        </div>

        <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2 leading-snug">
          {resource.title}
        </h3>

        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {resource.composition_year ?? formatDate(resource.created_at)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {resource.view_count}
            </span>
            <span className="flex items-center gap-1">
              <Download className="h-3.5 w-3.5" />
              {resource.download_count}
            </span>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
