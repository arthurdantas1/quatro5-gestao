import { computeKPIs } from '@/lib/kpis'
import { KpiCard } from '@/components/KpiCard'
import { WorkloadBar } from '@/components/WorkloadBar'
import { prisma } from '@/lib/prisma'
import {
  CheckCircle2,
  AlertTriangle,
  Zap,
  Timer,
  TrendingUp,
  Clock,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [kpis, overdueTasks] = await Promise.all([
    computeKPIs(),
    prisma.task.findMany({
      where: {
        status: { notIn: ['DONE', 'CANCELLED'] },
        dueDate: { lt: new Date() },
      },
      include: { assignee: true },
      orderBy: { dueDate: 'asc' },
      take: 5,
    }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Visão geral do time — {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Entrega no prazo"
          value={kpis.onTimeRate != null ? `${kpis.onTimeRate}%` : '—'}
          icon={CheckCircle2}
          status={
            kpis.onTimeRate == null ? 'neutral'
            : kpis.onTimeRate >= 80   ? 'good'
            : kpis.onTimeRate >= 60   ? 'warn'
            : 'bad'
          }
          description="Se < 80%, o time tem problema sistêmico de estimativa ou capacidade — não é caso isolado."
        />
        <KpiCard
          title="Atrasadas agora"
          value={kpis.overdueCount}
          unit="tarefas"
          icon={AlertTriangle}
          status={kpis.overdueCount === 0 ? 'good' : kpis.overdueCount <= 2 ? 'warn' : 'bad'}
          description="Ricardo entra na reunião de segunda sabendo exatamente quais compromissos estão em risco — antes de o cliente ligar."
        />
        <KpiCard
          title="Velocidade semanal"
          value={kpis.weeklyVelocity}
          unit="concluídas"
          icon={Zap}
          status={kpis.weeklyVelocity >= 5 ? 'good' : kpis.weeklyVelocity >= 2 ? 'warn' : 'bad'}
          description="Substitui 'acho que foi uma boa semana' por um número. Comparado à semana anterior, Ricardo vê se o ritmo está caindo."
        />
        <KpiCard
          title="Ciclo médio"
          value={kpis.avgCycleTimeDays != null ? kpis.avgCycleTimeDays : '—'}
          unit={kpis.avgCycleTimeDays != null ? 'dias' : ''}
          icon={Timer}
          status={
            kpis.avgCycleTimeDays == null ? 'neutral'
            : kpis.avgCycleTimeDays <= 3  ? 'good'
            : kpis.avgCycleTimeDays <= 7  ? 'warn'
            : 'bad'
          }
          description="Se aumenta semana a semana, o time acumula mais do que entrega. Sinal de capacidade esgotada — hora de parar de aceitar trabalho novo."
        />
        <KpiCard
          title="Em andamento"
          value={kpis.totalActive}
          unit={`+ ${kpis.totalBacklog} backlog`}
          icon={TrendingUp}
          status={kpis.totalActive <= 10 ? 'good' : kpis.totalActive <= 15 ? 'warn' : 'bad'}
          description="WIP total do time. Se cresce sem que o número 'concluídas' cresça junto, há gargalo escondido."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workload */}
        <WorkloadBar members={kpis.loadPerMember} />

        {/* Overdue alert */}
        <div className="bg-white rounded-xl p-5 ring-1 ring-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} className="text-red-500" />
            <h3 className="text-sm font-semibold text-gray-700">Tarefas atrasadas</h3>
          </div>
          {overdueTasks.length === 0 ? (
            <p className="text-sm text-emerald-600 font-medium">
              Nenhuma tarefa atrasada. Bom trabalho!
            </p>
          ) : (
            <ul className="space-y-2">
              {overdueTasks.map((task) => {
                const daysLate = Math.floor(
                  (Date.now() - new Date(task.dueDate!).getTime()) / (1000 * 60 * 60 * 24)
                )
                return (
                  <li key={task.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                    <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 font-medium truncate">{task.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {task.assignee?.name ?? 'Sem responsável'} · {daysLate === 0 ? 'vence hoje' : `${daysLate}d atrasada`}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-red-500 flex-shrink-0 mt-0.5">
                      {new Date(task.dueDate!).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
