import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import type { CreateTaskInput } from '@/types'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status     = searchParams.get('status')     ?? undefined
  const assigneeId = searchParams.get('assigneeId') ?? undefined
  const priority   = searchParams.get('priority')   ?? undefined

  const tasks = await prisma.task.findMany({
    where: {
      ...(status     ? { status     } : {}),
      ...(assigneeId ? { assigneeId } : {}),
      ...(priority   ? { priority   } : {}),
    },
    include: { assignee: true },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  const body: CreateTaskInput = await req.json()

  if (!body.title?.trim()) {
    return NextResponse.json({ error: 'title is required' }, { status: 400 })
  }

  const task = await prisma.task.create({
    data: {
      title:       body.title.trim(),
      description: body.description?.trim() ?? null,
      priority:    body.priority ?? 'MEDIUM',
      quadrant:    body.quadrant ?? null,
      assigneeId:  body.assigneeId ?? null,
      dueDate:     body.dueDate ? new Date(body.dueDate) : null,
    },
    include: { assignee: true },
  })

  return NextResponse.json(task, { status: 201 })
}
