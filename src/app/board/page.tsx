import { prisma } from '@/lib/prisma'
import { KanbanBoard } from '@/components/KanbanBoard'

export const dynamic = 'force-dynamic'

export default async function BoardPage() {
  const tasks = await prisma.task.findMany({
    where: { status: { notIn: ['CANCELLED'] } },
    include: { assignee: true },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
  })

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Quadro Kanban</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Visualize e mova tarefas pelo fluxo de trabalho
        </p>
      </div>
      <KanbanBoard initialTasks={tasks} />
    </div>
  )
}
