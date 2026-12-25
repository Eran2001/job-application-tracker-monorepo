import { createFileRoute } from '@tanstack/react-router'
import { BoardPage } from '@/components/pages/board-page'

export const Route = createFileRoute('/_app/board')({
  component: BoardPage,
})
