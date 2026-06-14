# Quatro5 Gestão — Desafio Técnico

Ferramenta de gestão de atividades para o Ricardo e seu time de 10 pessoas.

## Como rodar

**Pré-requisitos:** Node.js 18+ e npm instalados.

```bash
# 1. Clone o repositório
git clone <url-do-repo>
cd quatro5-gestao

# 2. Instale as dependências
npm install

# 3. Configure o banco e popule com dados de exemplo (tudo em um comando)
npm run db:setup

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse **http://localhost:3000**. A ferramenta já abre com dados de exemplo do time "Digital Ativa".

> O `db:setup` executa três etapas em sequência: gera o client Prisma, cria o banco SQLite e popula com 10 membros e 25 tarefas com datas reais.

---

## Metodologia escolhida: Kanban + Matriz de Eisenhower

Escolhi duas metodologias com **funções complementares** — não redundantes.

### Kanban

O problema central do Ricardo é visibilidade: *"nunca sei o que está em andamento de verdade."* O Kanban resolve isso diretamente ao tornar o fluxo de trabalho visível em colunas: **Backlog → Em andamento → Em revisão → Concluído**.

Não usei Scrum porque ele adiciona cerimônias (sprints, retrospectivas, planning) que fazem sentido em times de produto, não em operações de PME. Para o Ricardo, o overhead do Scrum seria maior que o benefício.

### Matriz de Eisenhower (Urgente × Importante)

O segundo problema do Ricardo: *"tem gente afogada de tarefa."* O Eisenhower explica *por quê* isso acontece: as pessoas gastam energia com tarefas urgentes-não-importantes (reagindo a demandas alheias) em vez de se concentrar nas importantes-não-urgentes (que constroem resultado).

Cada tarefa pode ser classificada em um dos quatro quadrantes:
- 🔴 **Fazer agora** — Urgente + Importante
- 🔵 **Agendar** — Importante, não urgente
- 🟡 **Delegar** — Urgente, não importante
- ⚪ **Eliminar** — Não urgente, não importante

O Eisenhower não substitui o Kanban — ele entra *antes* do fluxo, na hora de decidir o que vale entrar no quadro.

Não usei OKR/SMART porque ambos são sobre *definir metas*, não sobre *gerenciar o fluxo diário* — seriam uma camada a mais sem resolver as dores concretas do Ricardo no prazo de 48h.

---

## Indicadores (KPIs) e suas decisões

> Cada indicador precisa gerar uma decisão. Indicador sem decisão é enfeite.

### 1. Taxa de entrega no prazo
**O que é:** percentual de tarefas concluídas antes do prazo, nos últimos 30 dias.

**Decisão:** se fica abaixo de 80%, Ricardo sabe que o problema é sistêmico — não é um colaborador ou um projeto específico. É o sinal para revisar as estimativas do time ou para redistribuir capacidade antes de aceitar novos compromissos com clientes.

### 2. Tarefas atrasadas agora
**O que é:** contagem de tarefas com prazo vencido que ainda não foram concluídas.

**Decisão:** Ricardo entra na reunião de segunda-feira sabendo exatamente quais compromissos estão em risco — e com quem conversar — antes que o cliente ligue reclamando. Zero atrasadas é o único número aceitável.

### 3. Velocidade semanal
**O que é:** número de tarefas concluídas na semana corrente (segunda a hoje).

**Decisão:** substitui o *"acho que foi uma boa semana"* por um número concreto. Comparando com semanas anteriores, Ricardo vê se o ritmo está caindo antes que isso vire problema. Queda de 2+ semanas seguidas é sinal de alerta.

### 4. Tempo médio de ciclo
**O que é:** média de dias entre uma tarefa ser iniciada e concluída, nos últimos 30 dias.

**Decisão:** se esse número aumenta semana a semana, o time está acumulando mais trabalho do que entrega. É o sinal para parar de aceitar novas demandas e resolver o que está em andamento — antes que o gargalo vire crise.

### 5. Carga por pessoa
**O que é:** número de tarefas ativas (em andamento + em revisão) por colaborador.

**Decisão:** se alguém tem 3+ tarefas ativas, Ricardo redistribui antes de alocar trabalho novo para essa pessoa. Se alguém está com 0 tarefas ativas, Ricardo sabe quem tem capacidade disponível — sem precisar perguntar em reunião.

---

## O que foi cortado (e o que faria com mais tempo)

### Cortado para caber no prazo
- **Drag-and-drop no Kanban:** implementei botões de avançar/voltar status. Funciona, mas a experiência seria melhor com arrastar. Adicionaria com `@dnd-kit/sortable` (sem overhead do react-beautiful-dnd, que está descontinuado).
- **Edição inline de tarefas:** atualmente é possível criar e excluir; para editar, seria necessário um modal de edição similar ao de criação.
- **Histórico de atividades:** log de "quem moveu para qual status e quando" em cada tarefa — útil para auditar atrasos.
- **Autenticação:** sem login. Em produção, cada membro do time teria acesso próprio e o Ricardo teria perfil de gestor.
- **Notificações proativas:** alertas por e-mail quando uma tarefa atrasa ou quando o WIP de alguém passa de 3. Resolveria diretamente a fala *"ninguém me avisa antes"*.
- **Comparação semanal de velocidade:** o KPI mostra a velocidade da semana atual, mas não compara com a semana anterior. Adicionaria um sparkline simples.

### Com mais tempo
- Gráfico de burndown semanal para acompanhar ritmo ao longo do tempo
- Filtro por quadrante Eisenhower no Kanban (ex: mostrar só as DO_NOW)
- Exportação do relatório semanal em PDF/e-mail para o Ricardo ter números antes da reunião de segunda
- Integração com Slack/WhatsApp para notificações — onde o time já vive

---

## Stack e decisões técnicas

| Escolha | Por quê |
|---|---|
| **Next.js 14 (App Router)** | Full-stack TypeScript sem infraestrutura separada. Server Components para leitura direta no banco; Client Components só onde há interatividade. |
| **Prisma + SQLite** | Zero configuração — roda de primeira com `npm run db:setup`. SQLite é suficiente para uma PME de 10 pessoas; a troca para PostgreSQL (produção) exige apenas mudar uma linha no schema. |
| **Tailwind CSS** | Design consistente sem biblioteca de componentes externa. Reduz dependências e tempo de setup. |
| **date-fns** | Manipulação de datas sem o peso do moment.js. Usada para cálculos de prazo e ciclo. |
| **Sem autenticação** | Decisão de escopo consciente para 48h. Documentado acima. |

---

*Quatro5 Gestão — Arthur Dantas · 2026*
