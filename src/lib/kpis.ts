import { prisma } from './prisma'
import type { KPIs, MemberLoad } from '@/types'

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day // Monday = 1
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export async function computeKPIs(): Promise<KPIs> {
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const weekStart = getWeekStart(now)

  const [
    completedWithDueDate,
    overdueCount,
    weeklyVelocity,
    recentlyCompleted,
    members,
    totalActive,
    totalBacklog,
  ] = await Promise.all([
    prisma.task.findMany({
      where: {
        status: 'DONE',
        completedAt: { gte: thirtyDaysAgo },
        dueDate: { not: null },
      },
      select: { completedAt: true, dueDate: true },
    }),

    prisma.task.count({
      where: {
        status: { notIn: ['DONE', 'CANCELLED'] },
        dueDate: { lt: now },
      },
    }),

    prisma.task.count({
      where: {
        status: 'DONE',
        completedAt: { gte: weekStart },
      },
    }),

    prisma.task.findMany({
      where: {
        status: 'DONE',
        completedAt: { gte: thirtyDaysAgo },
        startedAt: { not: null },
      },
      select: { startedAt: true, completedAt: true },
    }),

    prisma.teamMember.findMany({
      include: {
        tasks: {
          where: { status: { in: ['IN_PROGRESS', 'IN_REVIEW'] } },
          select: { id: true, dueDate: true },
        },
      },
    }),

    prisma.task.count({
      where: { status: { in: ['IN_PROGRESS', 'IN_REVIEW'] } },
    }),

    prisma.task.count({
      where: { status: 'BACKLOG' },
    }),
  ])

  const onTimeCount = completedWithDueDate.filter(
    (t) => t.completedAt != null && t.dueDate != null && t.completedAt <= t.dueDate
  ).length
  const onTimeRate =
    completedWithDueDate.length > 0
      ? Math.round((onTimeCount / completedWithDueDate.length) * 100)
      : null

  const avgCycleTimeDays =
    recentlyCompleted.length > 0
      ? Math.round(
          (recentlyCompleted.reduce((sum, t) => {
            const days =
              (t.completedAt!.getTime() - t.startedAt!.getTime()) /
              (1000 * 60 * 60 * 24)
            return sum + days
          }, 0) /
            recentlyCompleted.length) *
            10
        ) / 10
      : null

  const loadPerMember: MemberLoad[] = members.map((m) => ({
    id: m.id,
    name: m.name,
    color: m.color,
    role: m.role,
    activeCount: m.tasks.length,
    overdueCount: m.tasks.filter(
      (t) => t.dueDate != null && t.dueDate < now
    ).length,
  }))

  return {
    onTimeRate,
    overdueCount,
    weeklyVelocity,
    avgCycleTimeDays,
    loadPerMember,
    totalActive,
    totalBacklog,
  }
}
