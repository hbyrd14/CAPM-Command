import type { Mission } from '../../types'

export const goLive: Mission = {
  id: 'ev-boss',
  kind: 'boss',
  environment: 'events',
  title: 'Boss battle: Go Live',
  tagline: 'A global keynote in 48 hours. Every fix costs you something else.',
  difficulty: 3,
  estMinutes: 12,
  requires: 'ev-3',
  briefing:
    'The previous project manager is ill, and the global keynote of Meridian Robotics goes live in 48 hours to 2 million viewers. The reserve is thin, the crew is tired and the client has lost patience. Any gauge that reaches zero ends the project. You need 75 to win.',
  objectives: [
    'Keep all four gauges above zero until the keynote is over.',
    'Decide between competing constraints, with no perfect answers.',
    'Leave behind a record that others can learn from.',
  ],
  scope: {
    included: ['Keynote broadcast in six languages', 'Live robot demonstration', 'Recording for release the same day'],
    excluded: ['Breakout sessions', 'Press room', 'New creative content'],
  },
  stakeholders: [
    { name: 'Ingrid Solberg', role: 'Sponsor, chief operating officer', interest: 'Wants no surprises. Has had several this week.' },
    { name: 'Kwame Asante', role: 'Robot engineering lead', interest: 'Will not let the robot move without a full safety check.' },
    { name: 'Broadcast partner', role: 'External vendor', interest: 'Needs a locked run of show 12 hours ahead.' },
  ],
  budget: 1400000,
  timelineWeeks: 1,
  resources: ['Broadcast crew of 24', 'Robot team of 5', 'Six interpreters', '1 spare control room'],
  constraints: ['The start time cannot move.', 'The robot needs a safety check of six hours.', 'The broadcast partner locks the run of show 12 hours ahead.'],
  start: { budget: 30000, days: 3, quality: 50, trust: 42 },
  par: { budget: 9000, days: 1 },
  passScore: 75,
  steps: [
    {
      kind: 'decision', id: 'takeover', phase: 'Hour 48', title: 'You take over', objective: '1.3.4',
      situation: 'You walk into a control room of exhausted people. Three of them start to tell you three different problems at the same time.',
      options: [
        { id: 'a', label: 'Gather everyone for 15 minutes: the goal, the top risks, and who owns what', rating: 'best', effects: { trust: 14, quality: 8 }, flag: 'aligned', outcome: 'People sit down for the first time today. You leave with five risks, five owners and one clear goal.' },
        { id: 'b', label: 'Take the problems one at a time, in the order in which they come', rating: 'workable', effects: { quality: 3, trust: 2 }, outcome: 'You solve two of them quickly. The third was the important one.' },
        { id: 'c', label: 'Study the documents alone before you speak to anyone', rating: 'poor', effects: { days: -0.5, trust: -8 }, outcome: 'After two hours you know what the plan was last week. The crew has started to make its own decisions.' },
      ],
      principle: 'In a crisis, leadership comes first: shared direction, visible ownership and calm. Management tools work once people know what they are working toward.',
    },
    { kind: 'question', id: 'q1', phase: 'Hour 44', title: 'No plan for this', questionId: 'E-008', onCorrect: { trust: 5, quality: 3 }, onIncorrect: { trust: -5 } },
    {
      kind: 'allocate', id: 'hours', phase: 'Hour 40', title: 'Not enough people', objective: '1.2.1',
      situation: 'You have 16 crew blocks left, and the open work needs 23. Something will not get done. Choose what.',
      unit: 'blocks', pool: 16, goodCost: 7,
      items: [
        { id: 'robot', label: 'Robot safety check', detail: 'Kwame will stop the demonstration without it.', need: 5, weight: 5, shortfall: { quality: -6, trust: -4 } },
        { id: 'failover', label: 'Backup control room', detail: 'A second path if the main room fails.', need: 4, weight: 4, shortfall: { quality: -5, trust: -2 } },
        { id: 'interp', label: 'Interpreter audio, six languages', detail: 'Promised to 2 million viewers.', need: 6, weight: 3, shortfall: { quality: -4, trust: -2 } },
        { id: 'opening', label: 'New opening sequence', detail: 'The creative team loves it. The old one works.', need: 5, weight: 1, shortfall: { quality: -1 } },
        { id: 'social', label: 'Clips for social media', detail: 'They can be cut after the show.', need: 3, weight: 0.5, shortfall: { trust: -0.5 } },
      ],
      principle: 'Scope, time, cost, quality and risk pull against each other. When all of them are tight, give up what can be done later or replaced.',
    },
    {
      kind: 'decision', id: 'exec', phase: 'Hour 30', title: 'An order from above', objective: '1.3.1',
      situation: 'A vice president, who is not the sponsor, tells the crew to make the robot demonstration twice as long. Kwame says that it would need a new safety check. The run of show locks in 18 hours.',
      options: [
        { id: 'a', label: 'Bring Ingrid the impact and a recommendation, and ask for a decision within the hour', rating: 'best', effects: { trust: 10, quality: 6 }, outcome: 'Ingrid reads three lines and says no. She calls the vice president herself. The crew never has to choose.' },
        { id: 'b', label: 'Tell the vice president no, and inform Ingrid later', rating: 'workable', effects: { trust: -5, quality: 3 }, outcome: 'It was the right answer from the wrong person. Ingrid hears about it from an annoyed colleague.' },
        { id: 'c', label: 'Tell the crew to prepare both versions, to be safe', rating: 'poor', effects: { budget: -8000, days: -1, quality: -8, trust: -4 }, outcome: 'Two versions means half the rehearsal for each. The crew goes past midnight on something that nobody approved.' },
      ],
      principle: 'Only the authorized person changes scope. Bring the sponsor the impact and a recommendation, not only the problem.',
    },
    { kind: 'question', id: 'q2', phase: 'Hour 26', title: 'Recover the date', questionId: 'E-003', onCorrect: { days: 0.5, quality: 4 }, onIncorrect: { days: -0.5, budget: -3000 } },
    {
      kind: 'decision', id: 'backup', phase: 'Hour 20', title: 'The price of a second path', objective: '1.2.5',
      situation: 'The main control room has shown two brief power faults. Moving the show to the spare room costs $14,000 and a day of preparation. A power conditioner costs $6,000 and would lower the risk without removing it.',
      options: [
        { id: 'a', label: 'Install the conditioner, and keep the spare room warm as a fallback', rating: 'best', effects: { budget: -8000, quality: 9, trust: 4 }, flag: 'conditioned', outcome: 'You pay for the conditioner and a small standby crew. The trigger for switching rooms is written on the wall.' },
        { id: 'b', label: 'Move the whole show to the spare room', rating: 'workable', effects: { budget: -14000, days: -1, quality: 5 }, flag: 'moved', outcome: 'The threat is gone, together with nearly half of your reserve and most of your float.' },
        { id: 'c', label: 'Accept the risk, since both faults lasted less than a second', rating: 'poor', effects: { trust: -6 }, outcome: 'You save the money. The broadcast engineer asks you to confirm that in writing.' },
      ],
      principle: 'Avoiding a risk removes it, often at a high cost. Mitigating reduces it. The best response is in proportion to the exposure, and leaves a fallback for the risk that remains.',
    },
    {
      kind: 'event', id: 'fault', phase: 'Live', title: 'Minute 11',
      situation: 'The keynote is live. The lights in the building flicker.',
      variants: [
        { ifFlag: 'conditioned', text: 'The conditioner takes the hit. One monitor blinks. Two million people see nothing at all.', effects: { quality: 8, trust: 8 } },
        { ifFlag: 'moved', text: 'The old control room goes dark, and you are not in it. The show goes on.', effects: { quality: 7, trust: 6 } },
        { text: 'The control room loses power for 40 seconds. Two million people look at a black screen.', effects: { quality: -26, trust: -22 } },
      ],
    },
    { kind: 'question', id: 'q3', phase: 'Live', title: 'The missing captions', questionId: 'E-006', onCorrect: { trust: 6 }, onIncorrect: { trust: -6 } },
    {
      kind: 'decision', id: 'after', phase: 'Hour 0', title: 'After the applause', objective: '1.5.1',
      situation: 'It is over. The crew wants to sleep, Ingrid wants to know what went wrong this week, and the recording is due today.',
      options: [
        { id: 'a', label: 'Release the recording, let the crew rest, and hold a review tomorrow with owners for each action', rating: 'best', effects: { trust: 9, quality: 5 }, outcome: 'The recording goes out on time. The review takes 45 minutes and produces six actions, each with a name and a date.' },
        { id: 'b', label: 'Hold the review now, while people still remember everything', rating: 'workable', effects: { trust: -3, quality: 2 }, outcome: 'The memories are fresh. So are the tempers. You get a list of complaints and two useful ideas.' },
        { id: 'c', label: 'Write the report for Ingrid by yourself, and skip the review', rating: 'poor', effects: { trust: -7 }, outcome: 'Ingrid gets a neat document. The crew reads it later, and disagrees with half of it.' },
      ],
      principle: 'A useful review has a purpose, the right people in a fit state and actions with owners. Timing is part of making a meeting effective.',
    },
  ],
  outcomes: {
    success: 'Two million people saw a calm and flawless hour. Ingrid shakes your hand, then the hand of every member of the crew. You have mastered live event production.',
    partial: 'The keynote went out, and most viewers never knew how close it came. Ingrid knows. You need a score of 75 to win this battle.',
    failure: 'The keynote did not survive its problems. Review the principles, look at where the gauges fell, and take the control room again.',
  },
}
