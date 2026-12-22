// An invented project that shows the relay without using any tokens.
// Each row: second, agent, state, activity, phase
const ROWS = [
  [0, 'orchestrator', 'working', 'Reading the request'],
  [3, 'orchestrator', 'working', 'Briefing requirements-analyst'],
  [4, 'requirements-analyst', 'working', 'Writing 01-requirements.md'],
  [15, 'requirements-analyst', 'idle'],
  [17, 'orchestrator', 'working', 'Checking the requirements'],
  [21, 'solution-architect', 'working', 'Choosing the stack'], [21, 'project-manager', 'working', 'Writing 02-plan.md'],
  [31, 'solution-architect', 'idle'], [33, 'project-manager', 'idle'],
  [35, 'orchestrator', 'working', 'Checking the plan'],
  [38, 'ui-designer', 'working', 'Drawing the booking page'], [38, 'ux-researcher', 'working', 'Writing 04-ux.md'],
  [47, 'ux-researcher', 'idle'], [50, 'ui-designer', 'idle'],
  [54, 'orchestrator', 'working', 'Design does not fit, sending it back'],
  [59, 'ui-designer', 'working', 'Drawing a calmer version', 'rework'],
  [69, 'ui-designer', 'idle'],
  [73, 'orchestrator', 'working', 'Second design approved'],
  [76, 'database-architect', 'working', 'Creating the bookings table', 'approved'],
  [84, 'backend-developer', 'working', 'Writing the booking API', 'approved'], [86, 'database-architect', 'idle'],
  [90, 'frontend-developer', 'working', 'Building the booking form', 'approved'],
  [98, 'backend-developer', 'idle'], [103, 'frontend-developer', 'idle'],
  [105, 'orchestrator', 'working', 'Checking the build'],
  [108, 'test-engineer', 'working', 'Running 24 tests'], [109, 'code-reviewer', 'working', 'Reviewing the changes'],
  [119, 'test-engineer', 'idle'], [121, 'code-reviewer', 'idle'],
  [124, 'devops-engineer', 'working', 'Preparing the release'], [125, 'docs-writer', 'working', 'Writing the user guide'],
  [134, 'docs-writer', 'idle'], [136, 'devops-engineer', 'idle'],
  [138, 'orchestrator', 'waiting', 'Waiting for your answer'],
];
export const DEMO_LENGTH = 148;
export function demoStatus(real, second) {
  const roles = {}, diary = [];
  for (const [id, r] of Object.entries(real.roles)) if (r.member) roles[id] = { ...r, state: 'idle', activity: '', task: '', phase: '', runs: 0, last: 0, active: 0 };
  for (const [s, id, state, activity = '', phase = ''] of ROWS) {
    if (s > second || !roles[id]) continue;
    const was = roles[id].state; Object.assign(roles[id], { state, activity, phase, task: state === 'idle' ? '' : 'Demo: booking website', active: state === 'idle' ? 0 : 1 });
    if (id === 'orchestrator') diary.push({ role: id, text: activity, at: 0, s }); else if (state !== was) diary.push({ role: id, text: state === 'idle' ? 'Handed over the work' : activity, at: 0, s });
  }
  return { ...real, roles, diary };
}
