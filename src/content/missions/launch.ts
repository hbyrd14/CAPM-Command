import type { Mission } from '../../types'

export const launch: Mission = {
  id: 'ev-2',
  kind: 'mission',
  environment: 'events',
  title: 'The Product Launch',
  tagline: 'Three vendors, one stage and a schedule with no slack where it counts.',
  difficulty: 2,
  estMinutes: 10,
  requires: 'ev-1',
  briefing:
    'Lumen Audio is launching a speaker line in a converted warehouse, with 450 guests and a broadcast to retailers. Staging, lighting and video come from three separate vendors who have never worked together. Doors open in eight weeks.',
  objectives: [
    'Protect the critical path through staging, lighting and rehearsal.',
    'Control changes from a client who has many ideas.',
    'Report honestly on cost and schedule.',
  ],
  scope: {
    included: ['Stage, lighting and video wall', 'Broadcast to 60 retail partners', 'Two product demonstration areas'],
    excluded: ['Press relations', 'Speaker hardware supply', 'Travel for guests'],
  },
  stakeholders: [
    { name: 'Elise Fontaine', role: 'Sponsor, chief marketing officer', interest: 'Wants a launch that people talk about. Has many late ideas.' },
    { name: 'Tomasz Bielak', role: 'Staging vendor', interest: 'Reliable, but has a second job the same week.' },
    { name: 'Joan Achebe', role: 'Venue safety officer', interest: 'Must approve the rigging before anyone goes on stage.' },
  ],
  budget: 210000,
  timelineWeeks: 8,
  resources: ['1 assistant producer', '3 vendors under contract', '6 local crew', '2 broadcast engineers'],
  constraints: ['The launch date has been announced to the press.', 'The rigging must be approved before rehearsal.', 'The warehouse has a power limit of 400 amps.'],
  start: { budget: 24000, days: 6, quality: 60, trust: 60 },
  par: { budget: 10000, days: 2 },
  passScore: 65,
  steps: [
    {
      kind: 'decision', id: 'wbs', phase: 'Planning', title: 'Three vendors, three plans', objective: '2.2.3',
      situation: 'Each vendor has sent its own task list, in its own format. The lists overlap in places, and you suspect that they also leave gaps. How do you build the plan?',
      options: [
        { id: 'a', label: 'Build one WBS by deliverable with all three vendors in the room', rating: 'best', effects: { days: -1, quality: 12, trust: 8 }, flag: 'shared-wbs', outcome: 'It takes a day. You find that nobody had planned the power distribution. It now has an owner.' },
        { id: 'b', label: 'Merge the three lists yourself and send the result out for checking', rating: 'workable', effects: { quality: 4 }, outcome: 'The merged list looks complete. Two vendors reply "fine" within minutes, which is quicker than they could have read it.' },
        { id: 'c', label: 'Let each vendor follow its own list, since they are the experts', rating: 'poor', effects: { quality: -8, trust: -4 }, outcome: 'Everyone is confident about their own part. Nobody looks at the parts in between.' },
      ],
      principle: 'A WBS covers all of the work and only the work. Building it by deliverable with the people who do the work exposes gaps and overlaps between them.',
    },
    { kind: 'question', id: 'q1', phase: 'Planning', title: 'Read the network', questionId: 'P-005', onCorrect: { days: 1, quality: 3 }, onIncorrect: { days: -1 } },
    {
      kind: 'event', id: 'power', phase: 'Executing', title: 'The power question',
      situation: 'The lighting crew arrives and asks where to connect. The video wall and lights together need close to the full 400 amps.',
      variants: [
        { ifFlag: 'shared-wbs', text: 'Power distribution was in your WBS, so the load plan is ready. The electrician follows it and is done before lunch.', effects: { trust: 5, quality: 4 } },
        { text: 'Nobody had planned for it. An emergency electrician and a rented generator solve the problem, for a price.', effects: { budget: -6500, days: -1, trust: -5 } },
      ],
    },
    {
      kind: 'decision', id: 'late', phase: 'Executing', title: 'Staging falls behind', objective: '2.2.1',
      situation: 'Tomasz is two days behind on the stage. The stage is on the critical path: lighting, safety approval and rehearsal all wait for it. The demonstration areas have four days of float.',
      options: [
        { id: 'a', label: 'Move local crew from the demonstration areas to the stage', rating: 'best', effects: { days: -1, budget: -1000, trust: 4, quality: 3 }, outcome: 'The stage recovers one of the two days. The demonstration areas slip but remain within their float.' },
        { id: 'b', label: 'Pay for a night shift on the stage', rating: 'workable', effects: { budget: -7000, trust: 1 }, outcome: 'Both days are recovered. So is a good part of your reserve, by someone else.' },
        { id: 'c', label: 'Pay for overtime in the demonstration areas to get ahead there', rating: 'poor', effects: { budget: -4000, days: -2, trust: -4 }, outcome: 'The demonstration areas look superb, and early. The launch is still two days behind.' },
      ],
      principle: 'Only the critical path determines the finish date. Float on other paths is a resource: people can move from there to critical work before you spend money.',
    },
    { kind: 'question', id: 'q2', phase: 'Monitoring', title: 'The numbers for Elise', questionId: 'E-001', onCorrect: { trust: 5 }, onIncorrect: { trust: -3 } },
    {
      kind: 'decision', id: 'change', phase: 'Monitoring', title: 'A floating speaker', objective: '2.2.6',
      situation: 'Elise wants a giant speaker model hung above the stage. It would look spectacular. It would also need new rigging, a new load calculation and a second visit from the safety officer.',
      options: [
        { id: 'a', label: 'Assess the impact, and present options with cost, time and risk', rating: 'best', effects: { trust: 9, quality: 5 }, outcome: 'You show three options. Elise picks a projected version that needs no rigging, and tells her team that she had not realized what the original involved.' },
        { id: 'b', label: 'Refuse, because the scope baseline has been approved', rating: 'workable', effects: { trust: -7, quality: 1 }, outcome: 'The plan is safe. Elise feels shut out, and starts to call the vendors directly.' },
        { id: 'c', label: 'Agree, because she is the sponsor and is paying for it', rating: 'poor', effects: { budget: -9000, days: -2, trust: -3 }, outcome: 'The model goes up. The extra approval takes a rehearsal day, and Elise is surprised by the bill.' },
      ],
      principle: 'Even a sponsor’s request goes through impact analysis. The aim of change control is an informed decision, not a refusal.',
    },
    {
      kind: 'allocate', id: 'rehearsal', phase: 'Executing', title: 'Plan the last ten hours', objective: '3.5.2',
      situation: 'There are 10 hours of stage time left before doors open, and people have asked for 14. What gets them?',
      unit: 'hours', pool: 10, goodCost: 6,
      items: [
        { id: 'safety', label: 'Safety approval of the rigging', detail: 'Without it, nobody goes on stage.', need: 2, weight: 8, shortfall: { quality: -14, trust: -10, days: -1 } },
        { id: 'cue', label: 'Full run with all cues', detail: 'The first time that the three vendors work together.', need: 5, weight: 3, shortfall: { quality: -5, trust: -1 } },
        { id: 'broadcast', label: 'Broadcast check with retailers', detail: '60 partners will be watching live.', need: 3, weight: 3, shortfall: { quality: -5, trust: -2 } },
        { id: 'polish', label: 'Extra lighting looks', detail: 'Elise would like four more.', need: 4, weight: 1, shortfall: { quality: -1, trust: -1 } },
      ],
      principle: 'Must-have items come first, whether the approach is predictive or adaptive. Safety and integration come before polish.',
    },
    {
      kind: 'decision', id: 'report', phase: 'Monitoring', title: 'The awkward status report', objective: '1.1.6',
      situation: 'The final status report is due. You used more of the reserve than planned, and Elise is presenting to the board tomorrow. Your assistant suggests leaving it out until after the launch.',
      options: [
        { id: 'a', label: 'Report the true figure today, with the reasons and the forecast', rating: 'best', effects: { trust: 9 }, outcome: 'Elise is not delighted, but she is prepared. The board asks about it, and she has the answer.' },
        { id: 'b', label: 'Tell Elise by phone, and leave it out of the written report', rating: 'workable', effects: { trust: -2 }, outcome: 'Elise knows, but the board sees a report that does not match what she says.' },
        { id: 'c', label: 'Leave it out, and explain it when the launch is a success', rating: 'poor', effects: { trust: -16 }, outcome: 'The finance team finds the gap an hour before the board meeting. Elise hears about it from them.' },
      ],
      principle: 'Honesty is one of the four values in PMI’s code of ethics. Bad news given early lets people act. The same news found late destroys trust.',
    },
  ],
  outcomes: {
    success: 'The warehouse goes dark, the wall lights up and 60 retailers see it all. The three vendors shake hands at the end. Orders open that night.',
    partial: 'The launch goes ahead and guests enjoy it. Behind the scenes, everyone knows how close it came, and the final bill needs explaining.',
    failure: 'The launch opens late, with parts of the show missing. The retailers are polite about it. Elise is not.',
  },
}
