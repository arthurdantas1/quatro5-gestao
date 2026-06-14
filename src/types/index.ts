import type { Task, TeamMember } from '@prisma/client'

export type TaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED'
export type Priority   = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type Quadrant   = 'DO_NOW' | 'SCHEDULE' | 'DELEGATE' | 'ELIMINATE'

export type TaskWithAssignee = Task & {
  assignee: TeamMember | null
}

export type MemberLoad = {
  id: string
  name: string
  color: string
  role: string
  activeCount: number
  overdueCount: number
}

export type KPIs = {
  onTimeRate: number | null
  overdueCount: number
  weeklyVelocity: number
  avgCycleTimeDays: number | null
  loadPerMember: MemberLoad[]
  totalActive: number
  totalBacklog: number
}

export type CreateTaskInput = {
  title: string
  description?: string
  priority: Priority
  quadrant?: Quadrant
  assigneeId?: string
  dueDate?: string
}

export type UpdateTaskInput = {
  status?: TaskStatus
  title?: string
  description?: string
  priority?: Priority
  quadrant?: Quadrant | null
  assigneeId?: string | null
  dueDate?: string | null
}
