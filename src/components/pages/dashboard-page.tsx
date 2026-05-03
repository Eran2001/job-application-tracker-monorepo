import { Link } from "@tanstack/react-router";
import {
  Briefcase,
  TrendingUp,
  Calendar,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/status-badge";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useApplications } from "@/hooks/use-applications";
import { formatDate, formatRelativeDate } from "@/lib/utils";
import type { ApplicationStatus } from "@/types";

const statusOrder: ApplicationStatus[] = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "withdrawn",
];

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: applications, isLoading: appsLoading } = useApplications();

  const recentApplications = applications
    ?.sort(
      (a, b) =>
        new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={stats?.totalApplications ?? 0}
          icon={Briefcase}
          loading={statsLoading}
        />
        <StatCard
          title="Active Applications"
          value={stats?.activeApplications ?? 0}
          icon={TrendingUp}
          loading={statsLoading}
        />
        <StatCard
          title="Interviews This Week"
          value={stats?.interviewsThisWeek ?? 0}
          icon={Calendar}
          loading={statsLoading}
        />
        <StatCard
          title="Response Rate"
          value={`${stats?.responseRate ?? 0}%`}
          icon={CheckCircle}
          loading={statsLoading}
        />
      </div>

      {/* Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Application Pipeline</CardTitle>
          <CardDescription>Your applications by status</CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <Skeleton className="h-8 w-full" />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex h-4 overflow-hidden rounded-full">
                {statusOrder.map((status) => {
                  const count = stats?.statusBreakdown[status] ?? 0;
                  const total = stats?.totalApplications ?? 1;
                  const percentage = (count / total) * 100;
                  if (percentage === 0) return null;
                  return (
                    <div
                      key={status}
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: `var(--status-${status})`,
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-4">
                {statusOrder.map((status) => {
                  const count = stats?.statusBreakdown[status] ?? 0;
                  if (count === 0) return null;
                  return (
                    <div key={status} className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: `var(--status-${status})` }}
                      />
                      <span className="text-sm text-muted-foreground capitalize">
                        {status}: {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Recent Applications */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>Your latest job applications</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/applications">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {appsLoading ? (
              <div className="flex flex-col gap-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div
                className="flex flex-col gap-4 overflow-y-auto"
                style={{ maxHeight: recentApplications && recentApplications.length > 5 ? '22rem' : undefined }}
              >
                {recentApplications?.map((app) => (
                  <Link
                    key={app.id}
                    to="/applications/$id"
                    params={{ id: app.id }}
                    className="flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-muted/50"
                  >
                    <Avatar className="size-10">
                      <AvatarImage
                        src={app.companyLogo}
                        alt={app.companyName}
                      />
                      <AvatarFallback>{app.companyName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                      <span className="truncate font-medium">
                        {app.position}
                      </span>
                      <span className="truncate text-sm text-muted-foreground">
                        {app.companyName}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={app.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(app.lastActivity)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Interviews */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
            <CardDescription>Your scheduled interviews</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="flex flex-col gap-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : stats?.upcomingInterviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                <Calendar className="size-10 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No upcoming interviews
                </p>
              </div>
            ) : (
              <div
                className="flex flex-col gap-4 overflow-y-auto"
                style={{ maxHeight: stats && stats.upcomingInterviews.length > 4 ? '22rem' : undefined }}
              >
                {stats?.upcomingInterviews.map((interview) => {
                  const app = applications?.find(
                    (a) => a.id === interview.applicationId,
                  );
                  return (
                    <div
                      key={interview.id}
                      className="flex items-center gap-4 rounded-lg border p-3"
                    >
                      <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                        <Clock className="size-5 text-muted-foreground" />
                      </div>
                      <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                        <span className="truncate font-medium capitalize">
                          {interview.type} Interview
                        </span>
                        <span className="truncate text-sm text-muted-foreground">
                          {app?.companyName} - {app?.position}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-sm font-medium">
                          {formatDate(interview.date)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {interview.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  loading?: boolean;
}

function StatCard({ title, value, icon: Icon, loading }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-6 text-muted-foreground" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">{title}</span>
          {loading ? (
            <Skeleton className="h-7 w-16" />
          ) : (
            <span className="text-2xl font-bold">{value}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
