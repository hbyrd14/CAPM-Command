import type { Mission } from '../../types'

export const summit: Mission = {
  id: 'ev-3',
  kind: 'mission',
  environment: 'events',
  title: 'The Hybrid Summit',
  tagline: 'A two-day conference, a new event app and requirements that will not sit still.',
  difficulty: 3,
  estMinutes: 12,
  requires: 'ev-2',
  briefing:
    'The Coastal Health Alliance is moving its yearly summit to a hybrid format: 1,200 people on site, 5,000 online, and a new event app that is still being designed. The venue work is predictable. The app is not. You have to run both.',
  objectives: [
    'Choose an approach that fits each part of the work.',
    'Find the real requirements for the event app.',
    'Keep three groups of stakeholders aligned.',
  ],
  scope: {
    included: ['Venue production for four rooms', 'Event app with schedule, streams and questions', 'Captions on every session, as the contract requires'],
    excluded: ['Selection of speakers', 'Sponsor sales', 'App support after the summit'],
  },
  stakeholders: [
    { name: 'Dr. Lena Osei', role: 'Sponsor, director of the alliance', interest: 'Wants remote members to feel that they belong.' },
    { name: 'Rafael Mendes', role: 'Product owner of the app', interest: 'Orders the backlog. Has too little time.' },
    { name: 'Accessibility panel', role: 'External reviewers', interest: 'Will check the captions and the app before opening day.' },
    { name: 'Mei-Ling Zhou', role: 'Registration manager', interest: 'Runs the desk, and knows every way in which it breaks.' },
  ],
  budget: 640000,
  timelineWeeks: 20,
  resources: ['App team of six', 'Venue crew of 18', '1 business analyst', 'Caption provider under contract'],
  constraints: ['Captions are a contractual requirement.', 'The app must be in the stores two weeks before opening.', 'Health data may not leave the region.'],
  start: { budget: 52000, days: 8, quality: 58, trust: 58 },
  par: { budget: 24000, days: 3 },
  passScore: 68,
  steps: [
    {
      kind: 'decision', id: 'approach', phase: 'Planning', title: 'One summit, two kinds of work', objective: '1.1.3',
      situation: 'The venue build is well understood and has fixed dates. The app’s features are still being debated. The alliance’s project office asks which approach you will use.',
      options: [
        { id: 'a', label: 'Hybrid: plan the venue in full, and build the app in iterations', rating: 'best', effects: { quality: 10, trust: 8 }, flag: 'hybrid', outcome: 'The venue gets a baseline. The app gets two-week sprints, with shared milestones that connect the two.' },
        { id: 'b', label: 'Predictive for everything, to keep the reporting simple', rating: 'workable', effects: { quality: -3, days: -1 }, outcome: 'The reporting is simple. The app’s requirements change three times, and each time you write a change request.' },
        { id: 'c', label: 'Adaptive for everything, including the venue build', rating: 'poor', effects: { budget: -6000, days: -2, trust: -4 }, outcome: 'The rigging company does not work in sprints. It needs drawings, and now charges a rush fee.' },
      ],
      principle: 'Match the approach to the uncertainty of the work. Stable work gains from a baseline, uncertain work gains from feedback, and one project can use both.',
    },
    {
      kind: 'decision', id: 'elicit', phase: 'Requirements', title: 'What happens at the desk', objective: '4.3.2',
      situation: 'The app must handle check-in. The written procedure has six steps. Mei-Ling laughs when you show it to her, and says that nobody has followed it for years.',
      options: [
        { id: 'a', label: 'Watch her team run check-in at a smaller event this week', rating: 'best', effects: { days: -1, quality: 12, trust: 6 }, flag: 'observed', outcome: 'You count eleven steps, two of them on sticky notes. Group arrivals are the real bottleneck, and nobody had mentioned them.' },
        { id: 'b', label: 'Interview Mei-Ling for an hour about the process', rating: 'workable', effects: { quality: 5, trust: 3 }, outcome: 'You learn a lot. A few things she does without thinking never come up.' },
        { id: 'c', label: 'Use the written procedure, because it is the approved one', rating: 'poor', effects: { quality: -8, trust: -5 }, outcome: 'The app now supports a process that exists only on paper.' },
      ],
      principle: 'Observation reveals what people really do, including the steps they forget to mention. Documents describe the process as it was meant to be.',
    },
    { kind: 'question', id: 'q1', phase: 'Requirements', title: 'Three groups, one system', questionId: 'E-007', onCorrect: { trust: 4, quality: 2 }, onIncorrect: { trust: -2 } },
    {
      kind: 'allocate', id: 'release', phase: 'Iterating', title: 'Fill the first release', objective: '4.4.2',
      situation: 'The team can finish about 20 points before the store deadline. The backlog holds 31. Use the points for the release that gives attendees real value.',
      unit: 'points', pool: 20, goodCost: 6,
      items: [
        { id: 'checkin', label: 'Login and check-in', detail: 'Everything else depends on it.', need: 6, weight: 5, shortfall: { quality: -6, trust: -3 } },
        { id: 'stream', label: 'Session streams with captions', detail: 'Required by contract, for 5,000 people online.', need: 9, weight: 4, shortfall: { quality: -5, trust: -3 } },
        { id: 'schedule', label: 'Personal schedule', detail: 'The printed program can cover part of this.', need: 5, weight: 2, shortfall: { quality: -2 } },
        { id: 'badges', label: 'Achievement badges', detail: 'Popular in the brainstorming session.', need: 6, weight: 0.5, shortfall: { trust: -0.5 } },
        { id: 'themes', label: 'Color themes', detail: 'Requested by one committee member.', need: 5, weight: 0.5, shortfall: { quality: -0.5 } },
      ],
      principle: 'A first release holds the smallest set that delivers real value, respects dependencies and meets binding obligations. Popular is not the same as valuable.',
    },
    { kind: 'question', id: 'q2', phase: 'Iterating', title: 'A visitor in the sprint', questionId: 'E-005', onCorrect: { quality: 4 }, onIncorrect: { quality: -3, days: -1 } },
    {
      kind: 'event', id: 'arrivals', phase: 'Transition', title: 'The trial run',
      situation: 'Two weeks before opening, 60 volunteers test the check-in. A bus with 40 of them arrives at once.',
      variants: [
        { ifFlag: 'observed', text: 'The group check-in that you added after watching the desk clears the bus in five minutes. Mei-Ling asks if she can keep the app.', effects: { quality: 8, trust: 7 } },
        { text: 'The app handles one person at a time. The line goes out of the door, and the team loses days adding a group option.', effects: { days: -2, budget: -5000, quality: -6, trust: -5 } },
      ],
    },
    {
      kind: 'decision', id: 'panel', phase: 'Transition', title: 'The panel disagrees with the developers', objective: '4.2.1',
      situation: 'The accessibility panel says that the captions are "not acceptable." The developers say that they meet the specification. Long emails are flying back and forth, and the tone is getting worse.',
      options: [
        { id: 'a', label: 'Bring both sides into a live call to test the captions together', rating: 'best', effects: { trust: 10, quality: 7 }, outcome: 'After ten minutes the real problem is clear: the captions are accurate, but cover the speaker’s slides. It is fixed the next day.' },
        { id: 'b', label: 'Ask the panel for a detailed written list of defects', rating: 'workable', effects: { days: -1, quality: 4, trust: 1 }, outcome: 'The list arrives four days later. It is thorough, and the first item would have taken a minute to explain.' },
        { id: 'c', label: 'Forward the specification, and point out that it was met', rating: 'poor', effects: { trust: -12, quality: -4 }, outcome: 'You are right about the document. The panel writes to Dr. Osei.' },
      ],
      principle: 'Use interactive communication when a topic is complex or tense. Written channels slow the feedback down and lose the tone.',
    },
    {
      kind: 'decision', id: 'ready', phase: 'Transition', title: 'Ready to open?', objective: '4.6.2',
      situation: 'It is the evening before opening. The traceability matrix shows 47 of 48 requirements verified. The missing one is captions in Room 4, a contractual must-have. A test would take three hours of crew time.',
      options: [
        { id: 'a', label: 'Pay for the crew time, and run the test tonight', rating: 'best', effects: { budget: -3000, quality: 8, trust: 6 }, outcome: 'The test finds one wrong audio feed. It is corrected by midnight, and all 48 requirements are verified.' },
        { id: 'b', label: 'Tell Dr. Osei about the gap, and let her decide', rating: 'workable', effects: { trust: 3 }, outcome: 'She accepts the risk for the first morning. Room 4 opens with captions from another room for twelve minutes.' },
        { id: 'c', label: 'Mark it as verified, because the other three rooms passed', rating: 'poor', effects: { quality: -10, trust: -14 }, outcome: 'Room 4 opens with captions from another room. The matrix says that it was tested. The contract manager asks who signed it.' },
      ],
      principle: 'Readiness is shown by evidence for each requirement, not by an average. An unverified must-have is tested, or accepted knowingly by someone with the authority to do so.',
    },
  ],
  outcomes: {
    success: 'More than 6,000 people take part and the remote members rate it as highly as those in the room. The alliance decides to make hybrid the standard.',
    partial: 'The summit works, and most people have a good experience. The online audience had a harder time, and the review will be a long one.',
    failure: 'The summit takes place, but the app is abandoned by noon on the first day. The alliance is thinking of going back to one room and paper badges.',
  },
}
