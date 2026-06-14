import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Dates relative to the project's reference date: 2026-06-13
function ago(days: number): Date {
  const d = new Date('2026-06-13T12:00:00.000Z')
  d.setDate(d.getDate() - days)
  return d
}

function ahead(days: number): Date {
  const d = new Date('2026-06-13T12:00:00.000Z')
  d.setDate(d.getDate() + days)
  return d
}

async function main() {
  await prisma.task.deleteMany()
  await prisma.teamMember.deleteMany()

  await prisma.teamMember.createMany({
    data: [
      { id: 'member-1', name: 'Ricardo Silva',  role: 'CEO',       color: '#f59e0b' },
      { id: 'member-2', name: 'Ana Pereira',    role: 'Comercial', color: '#3b82f6' },
      { id: 'member-3', name: 'Carlos Mendes',  role: 'Financeiro',color: '#10b981' },
      { id: 'member-4', name: 'Mariana Costa',  role: 'Marketing', color: '#8b5cf6' },
      { id: 'member-5', name: 'João Ferreira',  role: 'Operações', color: '#ef4444' },
      { id: 'member-6', name: 'Fernanda Lima',  role: 'Projetos',  color: '#06b6d4' },
      { id: 'member-7', name: 'Bruno Alves',    role: 'TI',        color: '#f97316' },
      { id: 'member-8', name: 'Camila Rocha',   role: 'Design',    color: '#ec4899' },
      { id: 'member-9', name: 'Rafael Souza',   role: 'Compras',   color: '#14b8a6' },
      { id: 'member-10',name: 'Patricia Gomes', role: 'RH',        color: '#84cc16' },
    ],
  })

  await prisma.task.createMany({
    data: [
      // ── DONE (para calcular taxa de entrega e velocidade semanal) ──────────
      {
        title: 'Proposta comercial — Cliente XYZ',
        description: 'Elaborar proposta técnica e financeira com pricing atualizado.',
        status: 'DONE', priority: 'HIGH', quadrant: 'DO_NOW',
        assigneeId: 'member-2',
        dueDate: ago(1), startedAt: ago(5), completedAt: ago(2), createdAt: ago(7),
      },
      {
        title: 'Fechamento financeiro maio/2026',
        status: 'DONE', priority: 'CRITICAL', quadrant: 'DO_NOW',
        assigneeId: 'member-3',
        dueDate: ago(5), startedAt: ago(10), completedAt: ago(5), createdAt: ago(12),
      },
      {
        title: 'Campanha de e-mail marketing — junho',
        status: 'DONE', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-4',
        dueDate: ago(2), startedAt: ago(7), completedAt: ago(3), createdAt: ago(9),
      },
      {
        title: 'Relatório de desempenho Q1',
        status: 'DONE', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-6',
        dueDate: ago(8), startedAt: ago(14), completedAt: ago(9), createdAt: ago(15),
      },
      {
        title: 'Atualização do sistema de controle de estoque',
        description: 'Corrigir regras de lote mínimo e alertas de reposição.',
        status: 'DONE', priority: 'HIGH', quadrant: 'DO_NOW',
        assigneeId: 'member-7',
        dueDate: ago(3), startedAt: ago(8), completedAt: ago(2), createdAt: ago(10),
      },
      {
        title: 'Renovação de contrato — Fornecedor Alfa',
        status: 'DONE', priority: 'HIGH', quadrant: 'DO_NOW',
        assigneeId: 'member-9',
        dueDate: ago(6), startedAt: ago(11), completedAt: ago(4), createdAt: ago(12),
      },
      {
        title: 'Onboarding — novo analista RH',
        status: 'DONE', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-10',
        dueDate: ago(1), startedAt: ago(4), completedAt: ago(1), createdAt: ago(6),
      },
      {
        title: 'Material de apresentação institucional',
        status: 'DONE', priority: 'LOW', quadrant: 'SCHEDULE',
        assigneeId: 'member-8',
        dueDate: ago(9), startedAt: ago(13), completedAt: ago(7), createdAt: ago(14),
      },

      // ── IN_PROGRESS (3 atrasadas para o KPI de prazo) ────────────────────
      {
        title: 'Migração da infraestrutura para cloud (AWS)',
        description: 'Mover todos os serviços para EC2 + RDS. Certificado SSL pendente.',
        status: 'IN_PROGRESS', priority: 'HIGH', quadrant: 'SCHEDULE',
        assigneeId: 'member-7',
        dueDate: ago(2), startedAt: ago(7), createdAt: ago(9),  // ATRASADA
      },
      {
        title: 'Análise de crédito — Cliente ABC',
        status: 'IN_PROGRESS', priority: 'HIGH', quadrant: 'DO_NOW',
        assigneeId: 'member-2',
        dueDate: ahead(2), startedAt: ago(3), createdAt: ago(4),
      },
      {
        title: 'Dashboard financeiro para diretoria',
        description: 'Painel com fluxo de caixa, DRE e projeção 90 dias.',
        status: 'IN_PROGRESS', priority: 'HIGH', quadrant: 'SCHEDULE',
        assigneeId: 'member-7',
        dueDate: ahead(3), startedAt: ago(5), createdAt: ago(6),
      },
      {
        title: 'Campanha redes sociais — Julho',
        description: 'Criação de conteúdo para Instagram, LinkedIn e Google Ads.',
        status: 'IN_PROGRESS', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-4',
        dueDate: ago(1), startedAt: ago(4), createdAt: ago(5),  // ATRASADA
      },
      {
        title: 'Negociação com Fornecedor Beta',
        status: 'IN_PROGRESS', priority: 'MEDIUM', quadrant: 'DO_NOW',
        assigneeId: 'member-9',
        dueDate: ahead(5), startedAt: ago(2), createdAt: ago(3),
      },
      {
        title: 'Revisão do processo de onboarding de clientes',
        status: 'IN_PROGRESS', priority: 'LOW', quadrant: 'SCHEDULE',
        assigneeId: 'member-10',
        dueDate: ahead(7), startedAt: ago(1), createdAt: ago(2),
      },
      {
        title: 'Corrigir bug crítico — emissão de notas fiscais',
        description: 'Bug reportado por 3 clientes: notas com CNPJ duplicado.',
        status: 'IN_PROGRESS', priority: 'CRITICAL', quadrant: 'DO_NOW',
        assigneeId: 'member-7',
        dueDate: ago(1), startedAt: ago(2), createdAt: ago(2),  // ATRASADA + BRUNO
      },
      {
        title: 'Planejamento operacional Q3',
        status: 'IN_PROGRESS', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-5',
        dueDate: ahead(4), startedAt: ago(3), createdAt: ago(4),
      },

      // ── IN_REVIEW ────────────────────────────────────────────────────────
      {
        title: 'Nova política de reembolso de despesas',
        status: 'IN_REVIEW', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-10',
        dueDate: ahead(1), startedAt: ago(5), createdAt: ago(7),
      },
      {
        title: 'Identidade visual — Campanha de Inverno',
        status: 'IN_REVIEW', priority: 'HIGH', quadrant: 'DO_NOW',
        assigneeId: 'member-8',
        dueDate: ahead(1), startedAt: ago(6), createdAt: ago(8),
      },
      {
        title: 'Relatório de satisfação de clientes',
        status: 'IN_REVIEW', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-2',
        dueDate: ahead(3), startedAt: ago(4), createdAt: ago(5),
      },

      // ── BACKLOG ───────────────────────────────────────────────────────────
      {
        title: 'Implementar autenticação em dois fatores',
        description: 'Segurança adicional para o sistema interno via TOTP.',
        status: 'BACKLOG', priority: 'HIGH', quadrant: 'SCHEDULE',
        assigneeId: 'member-7',
        dueDate: ahead(14), createdAt: ago(3),
      },
      {
        title: 'Programa de indicação de clientes',
        description: 'Definir regras, landing page e mecanismo de rastreamento.',
        status: 'BACKLOG', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-4',
        dueDate: ahead(20), createdAt: ago(2),
      },
      {
        title: 'Pesquisa de mercado Q3',
        status: 'BACKLOG', priority: 'LOW', quadrant: 'ELIMINATE',
        assigneeId: null,
        dueDate: ahead(30), createdAt: ago(1),
      },
      {
        title: 'Revisão do plano de benefícios 2026',
        status: 'BACKLOG', priority: 'MEDIUM', quadrant: 'SCHEDULE',
        assigneeId: 'member-10',
        dueDate: ahead(25), createdAt: ago(1),
      },
      {
        title: 'Automatizar relatório mensal de compras',
        status: 'BACKLOG', priority: 'LOW', quadrant: 'DELEGATE',
        assigneeId: 'member-9',
        createdAt: ago(2),
      },
      {
        title: 'Atualizar catálogo de produtos no site',
        status: 'BACKLOG', priority: 'LOW', quadrant: 'DELEGATE',
        assigneeId: 'member-8',
        createdAt: ago(1),
      },
    ],
  })

  const memberCount = await prisma.teamMember.count()
  const taskCount   = await prisma.task.count()
  console.log(`✅ Seed concluído — ${memberCount} membros, ${taskCount} tarefas`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
