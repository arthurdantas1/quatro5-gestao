'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Kanban, ListTodo } from 'lucide-react'

const links = [
  { href: '/',       label: 'Dashboard', icon: LayoutDashboard },
  { href: '/board',  label: 'Kanban',    icon: Kanban          },
  { href: '/tasks',  label: 'Tarefas',   icon: ListTodo        },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-lg text-gray-900">
            <span className="text-brand-500">Quatro</span>5 Gestão
          </span>
          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
        <Link
          href="/tasks?new=1"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium bg-brand-500 text-white hover:bg-brand-600 transition-colors"
        >
          + Nova Tarefa
        </Link>
      </div>
    </header>
  )
}
