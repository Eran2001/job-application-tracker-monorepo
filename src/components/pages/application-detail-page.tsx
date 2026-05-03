import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  Users,
  FileText,
  Edit,
  Trash2,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import { useApplication } from "@/hooks/use-applications";
import { useContacts } from "@/hooks/use-contacts";
import { useDocuments } from "@/hooks/use-documents";
import { formatDate, currencyFormat, getInitials } from "@/lib/utils";

export function ApplicationDetailPage() {
  const { id } = useParams({ from: "/_app/applications_/$id" });
  const { data: application, isLoading } = useApplication(id);
  const { data: contacts } = useContacts();
  const { data: documents } = useDocuments();

  const relatedContacts = contacts?.filter((c) =>
    application?.contacts.includes(c.id),
  );
  const relatedDocuments = documents?.filter((d) =>
    application?.documents.includes(d.id),
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-32" />
        <div className="flex gap-6">
          <Skeleton className="h-64 flex-1" />
          <Skeleton className="h-64 w-80" />
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-lg text-muted-foreground">Application not found</p>
        <Button asChild>
          <Link to="/applications">Back to Applications</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/applications">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <div className="flex flex-1 items-center gap-4">
          <Avatar className="size-12">
            <AvatarImage
              src={application.companyLogo}
              alt={application.companyName}
            />
            <AvatarFallback>{application.companyName[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold">{application.position}</h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Link
                to="/companies/$id"
                params={{ id: application.companyId }}
                className="hover:underline"
              >
                {application.companyName}
              </Link>
              <StatusBadge status={application.status} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Edit className="size-4" />
            Edit
          </Button>
          <Button variant="outline" size="sm" className="text-destructive">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
        {/* Main content */}
        <div className="flex flex-col gap-6">
          {/* Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                  <MapPin className="size-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-muted-foreground">
                    Location
                  </span>
                  <span className="font-medium">{application.location}</span>
                  <span className="text-xs capitalize text-muted-foreground">
                    {application.locationType}
                  </span>
                </div>
              </div>
              {application.salary && (
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <DollarSign className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">
                      Salary Range
                    </span>
                    <span className="font-medium">
                      {currencyFormat(application.salary.min)} -{" "}
                      {currencyFormat(application.salary.max)}
                    </span>
                  </div>
                </div>
              )}
              {application.appliedDate && (
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <Calendar className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">
                      Applied Date
                    </span>
                    <span className="font-medium">
                      {formatDate(application.appliedDate)}
                    </span>
                  </div>
                </div>
              )}
              {application.url && (
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <ExternalLink className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">
                      Job Posting
                    </span>
                    <a
                      href={application.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      View Posting
                    </a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="timeline">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="interviews">
                Interviews ({application.interviews.length})
              </TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="timeline" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {application.timeline.length === 0 ? (
                    <p className="text-center text-muted-foreground">
                      No activity yet
                    </p>
                  ) : (
                    <div className="relative flex flex-col gap-6 pl-6 before:absolute before:left-1.75 before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-border">
                      {application.timeline.map((event, i) => (
                        <div key={event.id} className="relative flex gap-4">
                          <div className="absolute -left-6 top-1 size-3.5 rounded-full border-2 border-background bg-muted-foreground" />
                          <div className="flex flex-col gap-1">
                            <span className="font-medium">{event.title}</span>
                            {event.description && (
                              <span className="text-sm text-muted-foreground">
                                {event.description}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatDate(event.date)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="interviews" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {application.interviews.length === 0 ? (
                    <p className="text-center text-muted-foreground">
                      No interviews scheduled
                    </p>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {application.interviews.map((interview) => (
                        <div
                          key={interview.id}
                          className="flex items-center gap-4 rounded-lg border p-4"
                        >
                          <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                            <Clock className="size-5 text-muted-foreground" />
                          </div>
                          <div className="flex flex-1 flex-col gap-1">
                            <span className="font-medium capitalize">
                              {interview.type} Interview
                            </span>
                            {interview.notes && (
                              <span className="text-sm text-muted-foreground">
                                {interview.notes}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="font-medium">
                              {formatDate(interview.date)}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {interview.time}
                            </span>
                            <StatusBadge
                              status={
                                interview.status === "scheduled"
                                  ? "interviewing"
                                  : interview.status === "completed"
                                    ? "offer"
                                    : "rejected"
                              }
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="notes" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {application.notes ? (
                    <p className="whitespace-pre-wrap">{application.notes}</p>
                  ) : (
                    <p className="text-center text-muted-foreground">
                      No notes added
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Company Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-4" />
                Company
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                to="/companies/$id"
                params={{ id: application.companyId }}
                className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
              >
                <Avatar className="size-10">
                  <AvatarImage
                    src={application.companyLogo}
                    alt={application.companyName}
                  />
                  <AvatarFallback>{application.companyName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">{application.companyName}</span>
                  <span className="text-sm text-muted-foreground">
                    View company details
                  </span>
                </div>
              </Link>
            </CardContent>
          </Card>

          {/* Contacts Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-4" />
                Contacts ({relatedContacts?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {relatedContacts?.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No contacts linked
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {relatedContacts?.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center gap-3 rounded-lg p-2"
                    >
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(contact.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {contact.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {contact.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4" />
                Documents ({relatedDocuments?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {relatedDocuments?.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No documents attached
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {relatedDocuments?.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-3 rounded-lg p-2"
                    >
                      <div className="flex size-8 items-center justify-center rounded bg-muted">
                        <FileText className="size-4 text-muted-foreground" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{doc.name}</span>
                        <span className="text-xs capitalize text-muted-foreground">
                          {doc.type.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
