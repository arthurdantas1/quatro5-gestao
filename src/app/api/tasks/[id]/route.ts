import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import type { UpdateTaskInput } from '@/types'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body: UpdateTaskInput = await req.json()

  const current = await prisma.task.findUnique({ where: { id: params.id } })
  if (!current) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const now = new Date()
  const autoFields: { startedAt?: Date; completedAt?: Date | null } = {}

  if (body.status === 'IN_PROGRESS' && current.status !== 'IN_PROGRESS') {
    autoFields.startedAt = current.startedAt ?? now
  }
  if (
    (body.status === 'DONE' || body.status === 'CANCELLED') &&
    current.status !== 'DONE' &&
    current.status !== 'CANCELLED'
  ) {
    autoFields.completedAt = now
  }
  // Reopen: clear completedAt
  if (
    body.status &&
    body.status !== 'DONE' &&
    body.status !== 'CANCELLED' &&
    (current.status === 'DONE' || current.status === 'CANCELLED')
  ) {
    autoFields.completedAt = null
  }

  const task = await prisma.task.update({
    where: { id: params.id },
    data: {
      ...autoFields,
      ...(body.status     ? { status:    body.status              } : {}),
      ...(body.title      ? { title:     body.title.trim()        } : {}),
      ...(body.priority   ? { priority:  body.priority            } : {}),
      ...(body.quadrant !== undefined ? { quadrant: body.quadrant ?? null } : {}),
      ...(body.assigneeId !== undefined ? { assigneeId: body.assigneeId || null } : {}),
      ...(body.dueDate    !== undefined
        ? { dueDate: body.dueDate ? new Date(body.dueDate) : null }
        : {}),
      ...(body.description !== undefined
        ? { description: body.description?.trim() || null }
        : {}),
    },
    include: { assignee: true },
  })

  return NextResponse.json(task)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.task.delete({ where: { id: params.id } }).catch(() => null)
  return new NextResponse(null, { status: 204 })
}
