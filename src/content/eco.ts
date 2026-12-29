import type { Domain, DomainId, Objective, Task } from '../types'

/**
 * Curriculum map for the CAPM Exam Content Outline (2023 exam update):
 * 4 domains, 19 tasks, 60 objectives. Numbering follows the outline's order.
 * Wording is paraphrased. PMI's own document is the authority.
 */
export const DOMAINS: Domain[] = [
  { id: 'fundamentals', number: 1, name: 'Project Management Fundamentals and Core Concepts', short: 'Fundamentals', weight: 36 },
  { id: 'predictive', number: 2, name: 'Predictive, Plan-Based Methodologies', short: 'Predictive', weight: 17 },
  { id: 'agile', number: 3, name: 'Agile Frameworks and Methodologies', short: 'Agile', weight: 20 },
  { id: 'ba', number: 4, name: 'Business Analysis Frameworks', short: 'Business analysis', weight: 27 },
]

export const EXAM_FORMAT = { questions: 150, minutes: 180, secondsPerQuestion: 72 }

type Row = [taskName: string, objectives: [name: string, teach: string][]]

const OUTLINE: Record<DomainId, Row[]> = {
  fundamentals: [
    ['Project life cycles and processes', [
      ['Tell projects, programs and portfolios apart', 'A project creates a unique result. A program coordinates related projects to gain benefits they could not deliver separately. A portfolio groups work, related or not, to meet strategic goals.'],
      ['Tell projects and operations apart', 'Projects are temporary and create something unique. Operations are ongoing and repeat to sustain the business. A project often ends by handing its result to operations.'],
      ['Tell predictive and adaptive approaches apart', 'Predictive work fixes scope early and controls change against a baseline. Adaptive work expects scope to evolve and delivers in short cycles with frequent feedback. Hybrid mixes both.'],
      ['Tell issues, risks, assumptions and constraints apart', 'A risk might happen. An issue is happening now. An assumption is taken as true without proof. A constraint limits your options, such as a fixed date.'],
      ['Review and critique project scope', 'Good scope says what is included, what is excluded, and how acceptance will be judged. Vague words such as "modern" or "user friendly" invite disputes and scope creep.'],
      ['Apply the code of ethics to scenarios', 'PMI’s code rests on four values: responsibility, respect, fairness and honesty. Disclose conflicts of interest, report the truth promptly, and follow laws and policies.'],
      ['Explain how a project can drive change', 'Projects move an organization from a current state to a future state. The deliverable alone is not the change. People have to adopt it before the value appears.'],
    ]],
    ['Project management planning', [
      ['Explain why cost, quality, risk and schedule are planned', 'Each planning area answers a different question: what it costs, how good it must be, what could go wrong and when it happens. They affect each other, so they are planned together.'],
      ['Tell project plan and product plan deliverables apart', 'The project management plan says how the work will be run and controlled. Product management plans cover the product’s vision, features, market and life after launch.'],
      ['Tell a milestone from a task duration', 'A milestone marks a significant point and has zero duration. A task has a duration, uses resources and produces work.'],
      ['Determine the number and type of resources', 'Start from the work to be done, estimate the effort and skills for each activity, then compare with who is available. Effort divided by people gives a first estimate of duration.'],
      ['Use a risk register', 'A risk register records each risk, its probability and impact, an owner, a response and a trigger. Review it regularly. When a risk occurs, carry out the planned response and log the issue.'],
      ['Use a stakeholder register', 'A stakeholder register lists who is affected, their interest, influence and expectations. Use it to choose how to engage each person, and update it as people change.'],
      ['Explain project closure and transition', 'Closure confirms acceptance, hands over the result, closes contracts, archives records, captures lessons learned and releases the team. A cancelled project is closed formally too.'],
    ]],
    ['Project roles and responsibilities', [
      ['Compare the project manager and the sponsor', 'The sponsor authorizes the project, funds it, champions it and resolves escalations beyond the manager’s authority. The project manager leads the team and runs the work day to day.'],
      ['Compare the project team and the sponsor', 'The team does the work, estimates it and produces deliverables. The sponsor supplies funding, direction and support. The sponsor does not assign daily tasks.'],
      ['Explain the roles a project manager plays', 'A project manager may act as initiator, negotiator, listener, coach, working member or facilitator. Pick the role that fits the need in front of you.'],
      ['Tell leadership and management apart', 'Management plans, organizes and controls to get reliable results. Leadership sets direction, inspires and develops people. Projects need both.'],
      ['Explain emotional intelligence', 'Emotional intelligence is recognizing and managing your own emotions, and reading and responding to those of others. Its parts include self-awareness, self-regulation, empathy and social skill.'],
    ]],
    ['Following planned strategies and frameworks', [
      ['Respond according to a planned strategy', 'When a plan already covers the situation, follow it. Check the communication, risk or change plan first, act as agreed, then record the result.'],
      ['Explain initiation and benefits planning', 'Initiation confirms the business reason and authorizes the project through a charter. Benefits planning says what value is expected, who owns it, when it arrives and how it is measured.'],
    ]],
    ['Problem-solving tools and techniques', [
      ['Judge whether a meeting was effective', 'An effective meeting has a purpose, an agenda, the right people and a time limit. It ends with decisions and actions that have owners and dates.'],
      ['Explain focus groups, standups and brainstorming', 'Focus groups explore the views of selected participants with a moderator. Standups sync the team briefly. Brainstorming generates many ideas before anyone evaluates them.'],
    ]],
  ],
  predictive: [
    ['When a predictive approach fits', [
      ['Judge fit with the organization’s structure', 'Structure sets authority. In a functional organization, managers of departments control resources. In a matrix, authority is shared. In a project-oriented one, the project manager has most of it.'],
      ['Determine the activities within each process', 'Processes link inputs to outputs. Defining scope comes before the WBS, the WBS before activities, and activities before sequencing, estimating and the schedule.'],
      ['Give examples of typical process activities', 'Initiating authorizes. Planning sets the course. Executing does the work. Monitoring and controlling compares results with the plan. Closing completes the work formally.'],
      ['Tell project components apart', 'A phase is a set of related activities that ends with a deliverable. A phase gate is a review that decides whether to continue. Process Groups are not phases, and can repeat in each phase.'],
    ]],
    ['Project management plan and schedule', [
      ['Apply critical path methods', 'The critical path is the longest path through the network and sets the shortest project duration. Its activities have zero total float in a simple network. Shortening other paths does not finish sooner.'],
      ['Calculate schedule variance', 'Schedule variance is earned value minus planned value: SV = EV − PV. Negative means behind schedule, positive means ahead, zero means on schedule.'],
      ['Explain the work breakdown structure', 'A WBS breaks the total scope into deliverables and smaller parts. It covers all of the work and only the work. It is organized by deliverable and does not show sequence.'],
      ['Explain work packages', 'A work package is the lowest level of the WBS, small enough to estimate cost and duration and to assign. It is later broken into activities for the schedule.'],
      ['Apply a quality management plan', 'Quality assurance looks at whether processes are followed and work. Quality control inspects deliverables against requirements. Preventing defects costs less than fixing them.'],
      ['Apply an integration management plan', 'Integration keeps scope, schedule, cost, quality and risk aligned. Requested changes are assessed for impact on all of them, then decided through the change control process.'],
    ]],
    ['Documenting predictive project controls', [
      ['Identify predictive artifacts', 'Common artifacts are the charter, scope statement, WBS and WBS dictionary, Gantt chart, baselines, risk register, change log and requirements traceability matrix.'],
      ['Calculate cost and schedule variance', 'CV = EV − AC and SV = EV − PV. Earned value comes first in both. Negative is unfavorable. CPI = EV ÷ AC and SPI = EV ÷ PV, where below 1 is unfavorable.'],
    ]],
  ],
  agile: [
    ['When an adaptive approach fits', [
      ['Compare adaptive and predictive projects', 'Adaptive work suits uncertain or changing requirements and early delivery. Its costs are less certainty about final scope and a need for steady customer involvement.'],
      ['Judge fit with the organization’s structure', 'Adaptive teams work best when they are cross-functional, stable and empowered. Colocation helps, and virtual teams can succeed with shared tools and overlapping hours.'],
      ['Identify supporting process assets and environmental factors', 'Organizational process assets are internal plans, templates and lessons learned. Enterprise environmental factors are conditions outside the team’s control, such as culture, law and the market.'],
    ]],
    ['Planning project iterations', [
      ['Tell the logical units of iterations apart', 'A release holds several iterations. An iteration holds user stories, and stories break into tasks. Large stories that need splitting are called epics.'],
      ['Interpret the pros and cons of iterating', 'Iterations bring early feedback, visible progress and limited risk. They also bring overhead from repeated planning and reviews, and possible rework.'],
      ['Translate a WBS into adaptive iterations', 'Turn WBS deliverables into backlog items that each give value, order them by value and dependency, then fill iterations up to the team’s capacity.'],
      ['Determine the inputs for scope', 'Adaptive scope draws on the product vision, the roadmap, the prioritized backlog, stakeholder feedback and team velocity. It is refined repeatedly.'],
      ['Explain adaptive tracking compared with predictive', 'Adaptive teams track finished work with burn charts, velocity and boards, and adjust each iteration. Predictive teams track variance from a baseline.'],
    ]],
    ['Documenting adaptive project controls', [
      ['Identify adaptive artifacts', 'Common artifacts are the product backlog, sprint backlog, increment, task board, burndown and burnup charts, and the definition of done.'],
    ]],
    ['Components of adaptive methods', [
      ['Tell Scrum, XP, Kanban and SAFe apart', 'Scrum uses fixed sprints and three accountabilities. XP stresses engineering practices such as pair programming. Kanban limits work in progress and has continuous flow. SAFe coordinates many teams.'],
    ]],
    ['Preparing and executing adaptive tasks', [
      ['Interpret the success criteria of a task', 'A story is done when it meets its own acceptance criteria and the team’s definition of done. Nearly finished work earns no credit.'],
      ['Prioritize adaptive tasks', 'Order work by value, risk, dependency and urgency. MoSCoW sorts items into must, should, could and won’t have for now. The product owner has the final say on backlog order.'],
    ]],
  ],
  ba: [
    ['Business analysis roles and responsibilities', [
      ['Tell stakeholder roles apart', 'A process owner is accountable for a process and its results. A process manager runs it day to day. A product manager owns market strategy. A product owner orders the backlog to maximize value.'],
      ['Explain why roles must be identified', 'Defined roles show who supplies requirements, who decides and who approves. Missing a role leads to missing requirements, late objections and rework. RACI charts make roles visible.'],
      ['Tell internal and external roles apart', 'Internal stakeholders belong to the organization, such as staff and executives. External ones do not, such as customers, vendors and regulators. Both can shape requirements.'],
    ]],
    ['Stakeholder communication', [
      ['Recommend the right communication channel', 'Use interactive channels, such as a call, for complex or sensitive topics. Push information, such as email, to specific people. Let large audiences pull it from a shared site.'],
      ['Explain why communication between teams matters', 'Business analysts connect business and delivery teams. Shared understanding prevents wrong assumptions and rework. Feedback confirms that a message was understood, not only sent.'],
    ]],
    ['Gathering requirements', [
      ['Match requirements tools to scenarios', 'User stories capture who wants what and why. Use cases detail the steps between an actor and a system, including exceptions. Process flows show the order of work.'],
      ['Choose a requirements gathering approach', 'Interviews go deep with a few people. Surveys reach many quickly. Workshops resolve differences between groups. Observation reveals what people really do.'],
      ['Explain traceability matrices and backlogs', 'A requirements traceability matrix links each requirement from its business need to design, test and delivery. A product backlog is the ordered list of what may be built next.'],
    ]],
    ['Product roadmaps', [
      ['Explain what a product roadmap is for', 'A product roadmap shows the product’s direction and major outcomes over time. It aligns stakeholders. It is not a detailed schedule or a fixed commitment.'],
      ['Decide which components go to which release', 'Put the smallest set that gives real value in the first release, respect dependencies, and place later what is useful but not essential. That first set is a minimum viable product.'],
    ]],
    ['How the approach shapes business analysis', [
      ['Explain the analyst’s role in each approach', 'In predictive work the analyst gathers and baselines most requirements up front. In adaptive work analysis is continuous, and the analyst helps refine the backlog just in time.'],
    ]],
    ['Validating requirements through delivery', [
      ['Define acceptance criteria', 'Acceptance criteria are specific, testable conditions that a result must meet. A common form is: given a context, when something happens, then this result follows.'],
      ['Decide whether a product is ready for delivery', 'Trace every requirement to a passed test or an accepted item. Unmet must-have requirements block delivery unless the authorized stakeholder accepts the gap.'],
    ]],
  ],
}

export const TASKS: Task[] = []
export const OBJECTIVES: Objective[] = []

for (const d of DOMAINS) {
  OUTLINE[d.id].forEach(([name, objectives], t) => {
    const task = `${d.number}.${t + 1}`
    TASKS.push({ id: task, domain: d.id, name })
    objectives.forEach(([objective, teach], o) => {
      OBJECTIVES.push({ id: `${task}.${o + 1}`, task, domain: d.id, name: objective, teach })
    })
  })
}

const domainMap = new Map(DOMAINS.map((d) => [d.id, d]))
const objectiveMap = new Map(OBJECTIVES.map((o) => [o.id, o]))

export function getDomain(id: DomainId): Domain {
  return domainMap.get(id)!
}

export function getObjective(id: string): Objective {
  const found = objectiveMap.get(id)
  if (!found) throw new Error(`Unknown objective ${id}`)
  return found
}
