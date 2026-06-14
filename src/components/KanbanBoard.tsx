'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, ChevronRight, ChevronLeft, Check } from 'lucide-react'
import type { TaskWithAssignee, TaskStatus } from '@/types'

type Props = {
  initialTasks: TaskWithAssignee[]
}

const COLUMNS: { status: TaskStatus; label: string; color: string; bg: string }[] = [
  { status: 'BACKLOG',     label: 'Backlog',       color: 'text-gray-600',    bg: 'bg-gray-100'    },
  { status: 'IN_PROGRESS', label: 'Em andamento',  color: 'text-blue-700',    bg: 'bg-blue-50'     },
  { status: 'IN_REVIEW',   label: 'Em revisão',    color: 'text-violet-700',  bg: 'bg-violet-50'   },
  { status: 'DONE',        label: 'Concluído',     color: 'text-emerald-700', bg: 'bg-emerald-50'  },
]

const NEXT_STATUS: Partial<Record<TaskStatus, TaskStatus>> = {
  BACKLOG:     'IN_PROGRESS',
  IN_PROGRESS: 'IN_REVIEW',
  IN_REVIEW:   'DONE',
  DONE:        'BACKLOG',
}

const PREV_STATUS: Partial<Record<TaskStatus, TaskStatus>> = {
  IN_PROGRESS: 'BACKLOG',
  IN_REVIEW:   'IN_PROGRESS',
  DONE:        'IN_REVIEW',
}

const PRIORITY_BADGE: Record<string, string> = {
  LOW:      'bg-gray-100 text-gray-600',
  MEDIUM:   'bg-amber-100 text-amber-700',
  HIGH:     'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700 font-semibold',
}

const PRIORITY_LABEL: Record<string, string> = {
  LOW: 'Baixa', MEDIUM: 'Média', HIGH: 'Alta', CRITICAL: 'Crítica',
}

const QUADRANT_BADGE: Record<string, string> = {
  DO_NOW:   'bg-red-50 text-red-600',
  SCHEDULE: 'bg-blue-50 text-blue-600',
  DELEGATE: 'bg-amber-50 text-amber-600',
  ELIMINATE:'bg-gray-100 text-gray-500',
}

const QUADRANT_LABEL: Record<string, string> = {
  DO_NOW: 'Fazer agora', SCHEDULE: 'Agendar', DELEGATE: 'Delegar', ELIMINATE: 'Eliminar',
}

function isOverdue(task: TaskWithAssignee): boolean {
  return (
    task.dueDate != null &&
    task.status !== 'DONE' &&
    task.status !== 'CANCELLED' &&
    new Date(task.dueDate) < new Date()
  )
}

function Avatar({ name, color }: { name: string; color: string }) {
  return (
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
      style={{ backgroundColor: color }}
      title={name}
    >
      {name.charAt(0)}
    </div>
  )
}

export function KanbanBoard({ initialTasks }: Props) {
  const [tasks, setTasks] = useState<TaskWithAssignee[]>(initialTasks)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  async function moveTask(taskId: string, newStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    )
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    startTransition(() => router.refresh())
  }

  async function deleteTask(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    startTransition(() => router.refresh())
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status)
        return (
          <div key={col.status} className="flex-1 min-w-[260px] max-w-xs">
            <div className={`flex items-center justify-between px-3 py-2 rounded-lg ${col.bg} mb-3`}>
              <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${col.bg} ${col.color} ring-1 ring-current/20`}>
                {colTasks.length}
              </span>
            </div>
            <div className="space-y-2 kanban-col">
              {colTasks.map((task) => {
                const overdue = isOverdue(task)
                const taskStatus = task.status as TaskStatus
                const nextS      = NEXT_STATUS[taskStatus]
                const prevS      = PREV_STATUS[taskStatus]
                return (
                  <div
                    key={task.id}
                    className={`bg-white rounded-lg p-3 ring-1 ${overdue ? 'ring-red-300' : 'ring-gray-200'} hover:shadow-sm transition-shadow`}
                  >
                    {overdue && (
                      <div className="flex items-center gap-1 text-xs text-red-500 font-medium mb-1.5">
                        <AlertTriangle size={11} />
                        Atrasada
                      </div>
                    )}
                    <p className="text-sm font-medium text-gray-800 leading-snug mb-2">{task.title}</p>

                    <div className="flex flex-wrap gap-1 mb-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_BADGE[task.priority]}`}>
                        {PRIORITY_LABEL[task.priority]}
                      </span>
                      {task.quadrant && (
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${QUADRANT_BADGE[task.quadrant]}`}>
                          {QUADRANT_LABEL[task.quadrant]}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {task.assignee && (
                          <Avatar name={task.assignee.name} color={task.assignee.color} />
                        )}
                        {task.dueDate && (
                          <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                            {new Date(task.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {prevS && (
                          <button
                            onClick={() => moveTask(task.id, prevS)}
                            disabled={pending}
                            title={`Mover para ${COLUMNS.find(c => c.status === prevS)?.label}`}
                            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <ChevronLeft size={14} />
                          </button>
                        )}
                        {nextS && nextS !== 'BACKLOG' && (
                          <button
                            onClick={() => moveTask(task.id, nextS)}
                            disabled={pending}
                            title={nextS === 'DONE' ? 'Concluir' : `Mover para ${COLUMNS.find(c => c.status === nextS)?.label}`}
                            className={`p-1 rounded transition-colors ${
                              nextS === 'DONE'
                                ? 'hover:bg-emerald-100 text-emerald-500 hover:text-emerald-700'
                                : 'hover:bg-blue-100 text-gray-400 hover:text-blue-600'
                            }`}
                          >
                            {nextS === 'DONE' ? <Check size={14} /> : <ChevronRight size={14} />}
                          </button>
                        )}
                        {task.status === 'DONE' && (
                          <button
                            onClick={() => moveTask(task.id, 'BACKLOG')}
                            disabled={pending}
                            title="Reabrir"
                            className="p-1 rounded hover:bg-gray-100 text-gray-300 hover:text-gray-500 transition-colors text-xs font-bold"
                          >
                            ↺
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              {colTasks.length === 0 && (
                <div className="py-8 text-center text-xs text-gray-300 border-2 border-dashed border-gray-100 rounded-lg">
                  Sem tarefas
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
