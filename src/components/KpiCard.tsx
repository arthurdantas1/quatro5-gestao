import type { LucideIcon } from 'lucide-react'

type Status = 'good' | 'warn' | 'bad' | 'neutral'

type Props = {
  title: string
  value: string | number
  unit?: string
  icon: LucideIcon
  status: Status
  description: string
}

const statusStyles: Record<Status, { ring: string; icon: string; badge: string }> = {
  good:    { ring: 'ring-emerald-200', icon: 'text-emerald-600', badge: 'bg-emerald-50 text-emerald-700' },
  warn:    { ring: 'ring-amber-200',   icon: 'text-amber-600',   badge: 'bg-amber-50   text-amber-700'   },
  bad:     { ring: 'ring-red-200',     icon: 'text-red-600',     badge: 'bg-red-50     text-red-700'     },
  neutral: { ring: 'ring-gray-200',    icon: 'text-gray-500',    badge: 'bg-gray-50    text-gray-700'    },
}

export function KpiCard({ title, value, unit, icon: Icon, status, description }: Props) {
  const s = statusStyles[status]
  return (
    <div className={`bg-white rounded-xl p-5 ring-1 ${s.ring} flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{title}</span>
        <div className={`p-2 rounded-lg ${s.badge}`}>
          <Icon size={16} className={s.icon} />
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      <p className="text-xs text-gray-400 leading-relaxed">{description}</p>
    </div>
  )
}
