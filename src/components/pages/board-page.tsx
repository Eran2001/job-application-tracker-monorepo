import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MoreHorizontal, GripVertical } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge, getStatusLabel } from '@/components/status-badge'
import { useApplications, useMoveApplication } from '@/hooks/use-applications'
import { cn, currencyFormat, formatRelativeDate } from '@/lib/utils'
import type { Application, ApplicationStatus } from '@/types'

const columns: { id: ApplicationStatus; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'interviewing', label: 'Interviewing' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' },
]

export function BoardPage() {
  const { data: applications, isLoading } = useApplications()
  const moveApplication = useMoveApplication()
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  )

  const activeApplication = activeId
    ? applications?.find((a) => a.id === activeId)
    : null

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event

    if (!over) return

    const activeApp = applications?.find((a) => a.id === active.id)
    const overId = over.id as string

    if (!activeApp) return

    // Check if we dropped on a column
    const targetColumn = columns.find((c) => c.id === overId)
    if (targetColumn && activeApp.status !== targetColumn.id) {
      moveApplication.mutate({ id: activeApp.id, status: targetColumn.id })
      return
    }

    // Check if we dropped on another card
    const overApp = applications?.find((a) => a.id === overId)
    if (overApp && activeApp.status !== overApp.status) {
      moveApplication.mutate({ id: activeApp.id, status: overApp.status })
    }
  }

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div key={col.id} className="w-72 shrink-0">
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-8" />
            </div>
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-[calc(100vh-8rem)] gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const columnApps =
            applications?.filter((a) => a.status === column.id) ?? []
          return (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.label}
              count={columnApps.length}
              applications={columnApps}
            />
          )
        })}
      </div>

      <DragOverlay>
        {activeApplication ? (
          <ApplicationCard application={activeApplication} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

interface KanbanColumnProps {
  id: ApplicationStatus
  title: string
  count: number
  applications: Application[]
}

function KanbanColumn({ id, title, count, applications }: KanbanColumnProps) {
  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusBadge status={id} />
          <span className="text-sm text-muted-foreground">({count})</span>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <SortableContext
          items={applications.map((a) => a.id)}
          strategy={verticalListSortingStrategy}
        >
          <div
            className="flex min-h-[200px] flex-col gap-3 rounded-lg border border-dashed border-border/50 bg-muted/30 p-2"
            data-column-id={id}
          >
            {applications.map((app) => (
              <SortableApplicationCard key={app.id} application={app} />
            ))}
            {applications.length === 0 && (
              <div className="flex flex-1 items-center justify-center py-8 text-sm text-muted-foreground">
                Drop here
              </div>
            )}
          </div>
        </SortableContext>
      </ScrollArea>
    </div>
  )
}

interface SortableApplicationCardProps {
  application: Application
}

function SortableApplicationCard({ application }: SortableApplicationCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <ApplicationCard
        application={application}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

interface ApplicationCardProps {
  application: Application
  isDragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>
}

function ApplicationCard({
  application,
  isDragging,
  dragHandleProps,
}: ApplicationCardProps) {
  return (
    <Card
      className={cn(
        'cursor-default bg-card p-3 shadow-sm transition-shadow hover:shadow-md',
        isDragging && 'shadow-lg ring-2 ring-primary/20'
      )}
    >
      <div className="flex items-start gap-3">
        {dragHandleProps && (
          <button
            {...dragHandleProps}
            className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </button>
        )}
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={application.companyLogo} alt={application.companyName} />
          <AvatarFallback>{application.companyName[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-1 flex-col gap-1 overflow-hidden">
          <Link
            to="/applications/$id"
            params={{ id: application.id }}
            className="truncate font-medium hover:underline"
          >
            {application.position}
          </Link>
          <span className="truncate text-sm text-muted-foreground">
            {application.companyName}
          </span>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{application.location}</span>
            {application.salary && (
              <>
                <span>-</span>
                <span>
                  {currencyFormat(application.salary.min)} - {currencyFormat(application.salary.max)}
                </span>
              </>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="shrink-0">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to="/applications/$id" params={{ id: application.id }}>
                View Details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{formatRelativeDate(application.lastActivity)}</span>
        {application.interviews.filter((i) => i.status === 'scheduled').length > 0 && (
          <span className="status-interviewing rounded px-1.5 py-0.5">
            {application.interviews.filter((i) => i.status === 'scheduled').length} interview
            {application.interviews.filter((i) => i.status === 'scheduled').length > 1 ? 's' : ''}
          </span>
        )}
      </div>
    </Card>
  )
}
