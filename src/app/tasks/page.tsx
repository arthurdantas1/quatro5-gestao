'use client'

import { useState, useEffect, useCallback } from 'react'
import { AlertTriangle, Trash2, Plus } from 'lucide-react'
import type { TaskWithAssignee } from '@/types'
import type { TeamMember } from '@prisma/client'
import { TaskForm } from '@/components/TaskForm'

const STATUS_LABEL: Record<string, string> = {
  BACKLOG: 'Backlog', IN_PROGRESS: 'Em andamento',
  IN_REVIEW: 'Em revisão', DONE: 'Concluído', CANCELLED: 'Cancelado',
}
const STATUS_COLOR: Record<string, string> = {
  BACKLOG: 'bg-gray-100 text-gray-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  IN_REVIEW: 'bg-violet-100 text-violet-700',
  DONE: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-gray-100 text-gray-400',
}
const PRIORITY_LABEL: Record<string, string> = {
  LOW: 'Baixa', MEDIUM: 'Média', HIGH: 'Alta', CRITICAL: 'Crítica',
}
const PRIORITY_COLOR: Record<string, string> = {
  LOW: 'text-gray-500', MEDIUM: 'text-amber-600', HIGH: 'text-orange-600', CRITICAL: 'text-red-600 font-semibold',
}
const QUADRANT_LABEL: Record<string, string> = {
  DO_NOW: '🔴 Fazer agora', SCHEDULE: '🔵 Agendar',
  DELEGATE: '🟡 Delegar', ELIMINATE: '⚪ Eliminar',
}

export default function TasksPage() {
  const [tasks, setTasks]     = useState<TaskWithAssignee[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [showForm, setShowForm] = useState(false)

  const [filterStatus,     setFilterStatus]     = useState('')
  const [filterAssigneeId, setFilterAssigneeId] = useState('')
  const [filterPriority,   setFilterPriority]   = useState('')

  const loadData = useCallback(async () => {
    const params = new URLSearchParams()
    if (filterStatus)     params.set('status',     filterStatus)
    if (filterAssigneeId) params.set('assigneeId', filterAssigneeId)
    if (filterPriority)   params.set('priority',   filterPriority)

    const [tasksRes, membersRes] = await Promise.all([
      fetch(`/api/tasks?${params}`),
      fetch('/api/members'),
    ])
    setTasks(await tasksRes.json())
    setMembers(await membersRes.json())
  }, [filterStatus, filterAssigneeId, filterPriority])

  useEffect(() => { loadData() }, [loadData])

  async function deleteTask(id: string) {
    if (!confirm('Remover esta tarefa?')) return
    setTasks((prev) => prev.filter((t) => t.id !== id))
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
  }

  const now = new Date()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tarefas</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tasks.length} tarefas encontradas</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors"
        >
          <Plus size={15} />
          Nova Tarefa
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select
          value={filterAssigneeId}
          onChange={(e) => setFilterAssigneeId(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">Todos os responsáveis</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">Todas as prioridades</option>
          {Object.entries(PRIORITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {(filterStatus || filterAssigneeId || filterPriority) && (
          <button
            onClick={() => { setFilterStatus(''); setFilterAssigneeId(''); setFilterPriority('') }}
            className="text-sm text-gray-400 hover:text-gray-600 px-2 py-1.5"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl ring-1 ring-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">Tarefa</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-3 py-3 hidden md:table-cell">Responsável</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-3 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-3 py-3 hidden lg:table-cell">Prioridade</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-3 py-3 hidden lg:table-cell">Quadrante</th>
              <th className="text-left text-xs font-semibold text-gray-500 px-3 py-3">Prazo</th>
              <th className="px-3 py-3 w-8" />
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const overdue =
                task.dueDate != null &&
                task.status !== 'DONE' &&
                task.status !== 'CANCELLED' &&
                new Date(task.dueDate) < now
              return (
                <tr key={task.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {overdue && <AlertTriangle size={12} className="text-red-400 flex-shrink-0" />}
                      <span className={`font-medium text-gray-800 ${task.status === 'DONE' ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{task.description}</p>
                    )}
                  </td>
                  <td className="px-3 py-3 hidden md:table-cell">
                    {task.assignee ? (
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: task.assignee.color }}
                        >
                          {task.assignee.name.charAt(0)}
                        </div>
                        <span className="text-gray-700 text-xs">{task.assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLOR[task.status] ?? 'bg-gray-100 text-gray-500'}`}>
                      {STATUS_LABEL[task.status] ?? task.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden lg:table-cell">
                    <span className={`text-xs ${PRIORITY_COLOR[task.priority] ?? 'text-gray-500'}`}>
                      {PRIORITY_LABEL[task.priority] ?? task.priority}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden lg:table-cell">
                    <span className="text-xs text-gray-500">
                      {task.quadrant ? (QUADRANT_LABEL[task.quadrant] ?? task.quadrant) : '—'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {task.dueDate ? (
                      <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
                        {new Date(task.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors"
                      title="Remover tarefa"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {tasks.length === 0 && (
          <div className="py-12 text-center text-sm text-gray-400">
            Nenhuma tarefa encontrada com esses filtros.
          </div>
        )}
      </div>

      {showForm && (
        <TaskForm
          members={members}
          onClose={() => {
            setShowForm(false)
            loadData()
          }}
        />
      )}
    </div>
  )
}
