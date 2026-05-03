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
import { ArrowUpDown, Plus, Star } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useApplications, useMoveApplication } from '@/hooks/use-applications'
import { cn } from '@/lib/utils'
import type { Application, ApplicationStatus } from '@/types'

import user1 from '@/assets/images/user-1.jpg'
import user2 from '@/assets/images/user-2.jpg'
import user3 from '@/assets/images/user-3.jpg'
import user4 from '@/assets/images/user-4.jpg'
import user5 from '@/assets/images/user-5.jpg'
import user6 from '@/assets/images/user-6.jpg'
import user7 from '@/assets/images/user-7.jpg'

const userAvatars = [user1, user2, user3, user4, user5, user6, user7]

function getAvatar(id: string): string {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return userAvatars[hash % userAvatars.length]
}

function getRating(id: string): string {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return ([3.5, 4.0, 4.5, 5.0][hash % 4]).toFixed(1)
}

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
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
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
    const targetColumn = columns.find((c) => c.id === overId)
    if (targetColumn && activeApp.status !== targetColumn.id) {
      moveApplication.mutate({ id: activeApp.id, status: targetColumn.id })
      return
    }
    const overApp = applications?.find((a) => a.id === overId)
    if (overApp && activeApp.status !== overApp.status) {
      moveApplication.mutate({ id: activeApp.id, status: overApp.status })
    }
  }

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div key={col.id} className="w-64 shrink-0">
            <Skeleton className="mb-4 h-28 w-full rounded-xl" />
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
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
      <div className="flex h-full gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const columnApps = applications?.filter((a) => a.status === column.id) ?? []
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
    <div className="flex w-64 shrink-0 flex-col">
      {/* Column header */}
      <div className="mb-4 rounded-xl bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-4 rounded border border-border" />
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <div className="flex items-center">
            <Button variant="ghost" size="icon-sm" className="size-7 text-muted-foreground">
              <Plus className="size-3.5" />
            </Button>
            <Button variant="ghost" size="icon-sm" className="size-7 text-muted-foreground">
              <ArrowUpDown className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="mb-3 flex items-end justify-between">
          <div>
            <span className="text-2xl font-bold">{id === 'rejected' ? count : 0}</span>
            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Rejected
            </span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold">{count}</span>
            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Total
            </span>
          </div>
        </div>

        <div className="h-1 rounded-full" style={{ backgroundColor: `var(--status-${id})` }} />
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <SortableContext
          items={applications.map((a) => a.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex min-h-24 flex-col gap-3" data-column-id={id}>
            {applications.map((app) => (
              <SortableApplicationCard key={app.id} application={app} />
            ))}
            {applications.length === 0 && (
              <div className="flex items-center justify-center rounded-xl border border-dashed border-border/40 py-10 text-sm text-muted-foreground">
                Drop here
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}

function SortableApplicationCard({ application }: { application: Application }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: application.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing"
    >
      <ApplicationCard application={application} isDragging={isDragging} />
    </div>
  )
}

interface ApplicationCardProps {
  application: Application
  isDragging?: boolean
}

function ApplicationCard({ application, isDragging }: ApplicationCardProps) {
  const avatar = getAvatar(application.id)
  const rating = getRating(application.id)
  const city = application.location.split(',')[0]
  const isNew = application.status === 'saved' || application.status === 'applied'
  const hasInterview = application.interviews.some((i) => i.status === 'scheduled')

  return (
    <Card
      className={cn(
        'rounded-xl bg-card p-3 shadow-sm transition-shadow hover:shadow-md',
        isDragging && 'shadow-lg ring-2 ring-primary/20'
      )}
    >
      <div className="flex gap-3">
        <Avatar className="size-14 shrink-0 rounded-xl">
          <AvatarImage src={avatar} alt={application.position} className="object-cover" />
          <AvatarFallback className="rounded-xl text-sm">
            {application.companyName[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col gap-1 overflow-hidden">
          <div className="flex min-w-0 items-center gap-1.5">
            <Link
              to="/applications/$id"
              params={{ id: application.id }}
              className="block truncate text-sm font-semibold hover:underline"
            >
              {application.position}
            </Link>
            {isNew && (
              <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                New
              </span>
            )}
          </div>

          <span className="truncate text-xs text-muted-foreground">{city}</span>

          <div className="mt-0.5 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{rating}</span>
            </div>
            {hasInterview && (
              <span className="status-interviewing rounded-md px-1.5 py-0.5 text-[10px] font-medium">
                Scheduled
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
