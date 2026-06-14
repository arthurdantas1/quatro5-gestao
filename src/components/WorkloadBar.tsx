import type { MemberLoad } from '@/types'
import { AlertTriangle } from 'lucide-react'

type Props = { members: MemberLoad[] }

export function WorkloadBar({ members }: Props) {
  const sorted = [...members].sort((a, b) => b.activeCount - a.activeCount)
  const max = Math.max(...sorted.map((m) => m.activeCount), 1)

  return (
    <div className="bg-white rounded-xl p-5 ring-1 ring-gray-200">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        Carga por pessoa — tarefas ativas
      </h3>
      <div className="space-y-3">
        {sorted.map((m) => {
          const pct    = Math.round((m.activeCount / max) * 100)
          const isHigh = m.activeCount >= 3
          const isIdle = m.activeCount === 0
          return (
            <div key={m.id} className="flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: m.color }}
              >
                {m.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-medium text-gray-700 truncate">
                    {m.name}
                    <span className="text-gray-400 font-normal ml-1">· {m.role}</span>
                  </span>
                  <div className="flex items-center gap-1 ml-2">
                    {m.overdueCount > 0 && (
                      <AlertTriangle size={12} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className={`text-xs font-semibold ${
                      isHigh ? 'text-red-600' : isIdle ? 'text-gray-400' : 'text-gray-700'
                    }`}>
                      {m.activeCount}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isHigh ? 'bg-red-400' : isIdle ? 'bg-gray-200' : 'bg-brand-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-gray-400 mt-4">
        Vermelho = 3 ou mais tarefas ativas (risco de gargalo)
      </p>
    </div>
  )
}
