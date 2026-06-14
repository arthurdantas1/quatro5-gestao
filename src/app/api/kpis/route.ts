import { NextResponse } from 'next/server'
import { computeKPIs } from '@/lib/kpis'

export async function GET() {
  const kpis = await computeKPIs()
  return NextResponse.json(kpis)
}
