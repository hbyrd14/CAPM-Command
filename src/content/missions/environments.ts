import type { Environment } from '../../types'

export const ENVIRONMENTS: Environment[] = [
  { id: 'events', name: 'Live event production', summary: 'Hybrid events, broadcast systems, crew, vendors and fixed show dates.' },
  { id: 'software', name: 'Software development', summary: 'Agile, Scrum, Kanban, requirements, sprints and releases.' },
  { id: 'construction', name: 'Construction', summary: 'Predictive planning, schedules, cost, critical path and risk.' },
  { id: 'transformation', name: 'Business transformation', summary: 'Stakeholders, requirements, business analysis and acceptance.' },
]
