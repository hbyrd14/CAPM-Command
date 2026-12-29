import type { Mission } from '../../types'

export const townhall: Mission = {
  id: 'ev-1',
  kind: 'mission',
  environment: 'events',
  title: 'The Town Hall',
  tagline: 'A company meeting for 200 people in the room and 900 online.',
  difficulty: 1,
  estMinutes: 8,
  briefing:
    'Northquay Logistics wants its first hybrid town hall. The chief executive will announce a new safety program and take live questions. You have been named project manager this morning. There is a date, a room and very little written down.',
  objectives: [
    'Agree on scope that can be tested before any money is spent.',
    'Deliver one stable video stream and clear sound in the room.',
    'Finish with at least part of the reserve unspent.',
  ],
  scope: {
    included: ['Stage and sound for 200 seats', 'One live video stream', 'Moderated questions from both audiences'],
    excluded: ['Translation', 'Event app', 'Catering, which facilities will handle'],
  },
  stakeholders: [
    { name: 'Dana Whitlock', role: 'Sponsor, head of operations', interest: 'Wants the safety program taken seriously. Controls the funding.' },
    { name: 'Marcus Oyelaran', role: 'Internal communications', interest: 'Owns the message and the run of show.' },
    { name: 'Priya Raman', role: 'IT network lead', interest: 'Worried about the load on the office network.' },
  ],
  budget: 38000,
  timelineWeeks: 4,
  resources: ['1 producer', '2 audio and video technicians', '1 stream operator', 'House sound system', 'Rented camera kit'],
  constraints: ['The date is fixed, because the chief executive travels the next day.', 'The room is only free from noon the day before.', 'All spending over the budget needs the sponsor.'],
  start: { budget: 6000, days: 5, quality: 60, trust: 60 },
  par: { budget: 3000, days: 2 },
  passScore: 60,
  steps: [
    {
      kind: 'decision', id: 'scope', phase: 'Initiating', title: 'A request in one sentence', objective: '1.1.5',
      situation: 'The request you received says: "Make it feel professional, and make sure everyone can join in." Marcus wants to book equipment today.',
      options: [
        { id: 'a', label: 'Meet Dana and Marcus to agree on measurable acceptance criteria first', rating: 'best', effects: { days: -1, quality: 12, trust: 10 }, flag: 'clear-scope', outcome: 'You spend a day on it and leave with one page: 200 seats, one stream, questions from both audiences, under 10 seconds of delay. Everyone signs it.' },
        { id: 'b', label: 'Write the scope alone and send it to them for information', rating: 'workable', effects: { quality: 4, trust: -3 }, outcome: 'The document is clear, but nobody replies. You do not know whether they agree or have not read it.' },
        { id: 'c', label: 'Book the equipment now, and settle the details in rehearsal', rating: 'poor', effects: { budget: -1800, quality: -6, trust: -4 }, outcome: 'You rent a kit with three cameras. Later you learn that they wanted one camera and a second microphone.' },
      ],
      principle: 'Words such as "professional" cannot be tested. Agreeing on scope and acceptance criteria early costs little, and changing them after purchases costs far more.',
    },
    { kind: 'question', id: 'q1', phase: 'Initiating', title: 'Who decides?', questionId: 'F-015', onCorrect: { trust: 4 }, onIncorrect: { trust: -2 } },
    {
      kind: 'allocate', id: 'crew', phase: 'Planning', title: 'Assign the crew', objective: '1.2.4',
      situation: 'You have 12 crew shifts before the show, and your technicians have asked for 15. Decide where the shifts go. Think about what the audience would notice first if it failed.',
      unit: 'shifts', pool: 12, goodCost: 5,
      items: [
        { id: 'audio', label: 'Sound in the room', detail: 'If people cannot hear, the event fails.', need: 4, weight: 4, shortfall: { quality: -7, trust: -3 } },
        { id: 'stream', label: 'Stream and network test', detail: 'It carries 900 of the 1,100 attendees.', need: 5, weight: 4, shortfall: { quality: -7, trust: -3 } },
        { id: 'light', label: 'Lighting', detail: 'The house lights are acceptable on camera.', need: 3, weight: 2, shortfall: { quality: -3 } },
        { id: 'decor', label: 'Stage dressing', detail: 'Banners and a branded backdrop.', need: 3, weight: 1, shortfall: { quality: -1 } },
      ],
      principle: 'When resources fall short, protect the work that carries the project’s objectives. Shortfalls belong where they do the least harm, not spread evenly.',
    },
    {
      kind: 'decision', id: 'network', phase: 'Planning', title: 'The network warning', objective: '1.2.5',
      situation: 'Priya warns that the office network slows down around midday, which is when you go live. It may be fine. It may not.',
      options: [
        { id: 'a', label: 'Log it as a risk, name Priya as owner, and rent a backup line for $1,200', rating: 'best', effects: { budget: -1200, quality: 6, trust: 6 }, flag: 'backup-line', outcome: 'The backup line goes into the plan, with a clear trigger: switch if the stream drops frames for 30 seconds.' },
        { id: 'b', label: 'Log it as a risk and ask staff to avoid large downloads at midday', rating: 'workable', effects: { trust: 2 }, flag: 'asked-staff', outcome: 'The notice goes out. Most people will probably follow it.' },
        { id: 'c', label: 'Wait and see, since nothing has gone wrong yet', rating: 'poor', effects: { trust: -8 }, outcome: 'Priya notes that she raised it. Nothing is written down on your side.' },
      ],
      principle: 'A risk register works when each risk has an owner, a response and a trigger. The cost of a response should be in proportion to the exposure.',
    },
    {
      kind: 'event', id: 'drop', phase: 'Executing', title: 'The stream stutters',
      situation: 'Ten minutes into the live event, the video begins to freeze for the online audience.',
      variants: [
        { ifFlag: 'backup-line', text: 'The operator sees the trigger and switches to the backup line. The online audience loses four seconds. Few of them notice.', effects: { quality: 6, trust: 6 } },
        { ifFlag: 'asked-staff', text: 'Traffic is lighter than usual thanks to your notice, but not light enough. The picture is poor for six minutes, then recovers.', effects: { quality: -8, trust: -4 } },
        { text: 'There is no backup and no plan. The stream is down for 14 minutes while the team hunts for a cause.', effects: { quality: -20, trust: -14 } },
      ],
    },
    {
      kind: 'decision', id: 'extra', phase: 'Executing', title: 'One more thing', objective: '2.2.6',
      situation: 'Before the questions start, Marcus asks you to add an unplanned video from a regional office. The file has not been tested. He says it will only take a minute.',
      options: [
        { id: 'a', label: 'Explain the risk, and offer to send the video to everyone afterward', rating: 'best', effects: { trust: 5, quality: 3 }, outcome: 'Marcus agrees. The video goes out by email that afternoon and reaches everyone.' },
        { id: 'b', label: 'Ask Dana to decide on the spot, and tell her the risk', rating: 'workable', effects: { trust: 1 }, outcome: 'Dana says no, a little annoyed at being pulled out of her seat. The program continues.' },
        { id: 'c', label: 'Play it, because Marcus is an important stakeholder', rating: 'poor', effects: { quality: -10, trust: -5 }, outcome: 'The file has no sound. The audience watches a silent video for 50 seconds, and the questions are cut short.' },
      ],
      principle: 'Small additions are still changes. Assess the effect, offer an alternative and let the authorized person decide. Agreeing out of politeness is how scope creep starts.',
    },
    {
      kind: 'decision', id: 'close', phase: 'Closing', title: 'The lights are off', objective: '1.2.7',
      situation: 'The event is over and the crew is packing. Dana says "Great job" on her way out. What do you do to finish?',
      options: [
        { id: 'a', label: 'Get written acceptance, close the rentals and hold a short lessons learned session', rating: 'best', effects: { trust: 8, quality: 5 }, outcome: 'Dana signs against the agreed criteria. The team records three improvements, and the next town hall starts with a plan.' },
        { id: 'b', label: 'Close the rentals and send a thank-you note', rating: 'workable', effects: { trust: 2 }, outcome: 'The bills are settled. Two months later, nobody remembers why the backup line mattered.' },
        { id: 'c', label: 'Move on to the next project, because the sponsor is happy', rating: 'poor', effects: { budget: -900, trust: -4 }, outcome: 'The camera kit is returned late with a penalty, and nobody formally accepted the work.' },
      ],
      principle: 'A project is not closed because the work has stopped. Closing confirms acceptance, ends agreements, releases resources and keeps what was learned.',
    },
  ],
  outcomes: {
    success: 'The announcement landed, both audiences were heard, and Dana wants you to run the next event. The town hall is now a format the company can repeat.',
    partial: 'The town hall took place and the message got through, but people noticed some rough edges. Dana would like to talk about what to change next time.',
    failure: 'The event happened, but the safety program was overshadowed by its problems. Dana is asking for a review before the next one is approved.',
  },
}
