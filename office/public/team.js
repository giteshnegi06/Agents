// Who works here, where they sit and what they look like.
export const STAGES = [
  { id: 'plan', name: 'Plan', color: '#F2C14E' },
  { id: 'design', name: 'Design', color: '#F08A8A' },
  { id: 'build', name: 'Build', color: '#6FA8E0' },
  { id: 'check', name: 'Check', color: '#7CC48D' },
  { id: 'launch', name: 'Launch', color: '#A892DC' },
];
export const LEAD_COLOR = '#24304F';
// Floors: 0 café, 1 check and launch, 2 build, 3 design and library, 4 plan and control room, 5 roof.
export const TEAM = {
  'orchestrator':         { name: 'Orchestrator', stage: 'lead',   desk: [4, 860],  screen: 'relay',  look: { skin: '#C98F65', hair: '#2B2233', style: 'swept', shirt: '#24304F', tie: '#F2C14E' } },
  'requirements-analyst': { name: 'Requirements', stage: 'plan',   desk: [4, 130],  screen: 'list',   look: { skin: '#F1C6A0', hair: '#8A4B2A', style: 'bob', shirt: '#D9822B', glasses: true } },
  'project-manager':      { name: 'Project plan', stage: 'plan',   desk: [4, 290],  screen: 'gantt',  look: { skin: '#8D5A3A', hair: '#1E1A22', style: 'short', shirt: '#FFF4DC', tie: '#C0392B' } },
  'solution-architect':   { name: 'Architect',    stage: 'plan',   desk: [4, 450],  screen: 'boxes',  look: { skin: '#E2B48C', hair: '#B9BCC6', style: 'swept', shirt: '#3C4A63', beard: true } },
  'ux-researcher':        { name: 'UX',           stage: 'design', desk: [3, 130],  screen: 'wire',   look: { skin: '#F4D0B0', hair: '#D8573F', style: 'long', shirt: '#2E8B83' } },
  'ui-designer':          { name: 'UI design',    stage: 'design', desk: [3, 290],  screen: 'colour', look: { skin: '#B77B52', hair: '#5A2E7A', style: 'bun', shirt: '#F5B83D' } },
  'content-writer':       { name: 'Content',      stage: 'design', desk: [3, 450],  screen: 'text',   look: { skin: '#F1C6A0', hair: '#3B2A22', style: 'curly', shirt: '#E9EEF5', scarf: '#C94F6D' } },
  'database-architect':   { name: 'Database',     stage: 'build',  desk: [2, 130],  screen: 'table',  look: { skin: '#D9A074', hair: '#1E1A22', style: 'bald', shirt: '#2F6F4F', beard: true } },
  'backend-developer':    { name: 'Backend',      stage: 'build',  desk: [2, 290],  screen: 'code',   look: { skin: '#F0C39B', hair: '#6B4A2F', style: 'short', shirt: '#3F4756', phones: '#E4572E' } },
  'frontend-developer':   { name: 'Frontend',     stage: 'build',  desk: [2, 450],  screen: 'page',   look: { skin: '#7A4B30', hair: '#1E1A22', style: 'curly', shirt: '#F26C6C' } },
  'erp-specialist':       { name: 'ERP',          stage: 'build',  desk: [2, 750],  screen: 'ledger', look: { skin: '#EBC09A', hair: '#4A3527', style: 'bob', shirt: '#6C5BA7', glasses: true } },
  'crm-specialist':       { name: 'CRM',          stage: 'build',  desk: [2, 910],  screen: 'funnel', look: { skin: '#C68B5F', hair: '#2A1C18', style: 'long', shirt: '#F3E9D8', scarf: '#2E8B83' } },
  'test-engineer':        { name: 'Testing',      stage: 'check',  desk: [1, 130],  screen: 'ticks',  look: { skin: '#F4D0B0', hair: '#E0B04B', style: 'short', shirt: '#FFFFFF', glasses: true } },
  'code-reviewer':        { name: 'Code review',  stage: 'check',  desk: [1, 290],  screen: 'diff',   look: { skin: '#A66E48', hair: '#1E1A22', style: 'bun', shirt: '#8C2F39' } },
  'performance-seo':      { name: 'Speed & SEO',  stage: 'check',  desk: [1, 450],  screen: 'gauge',  look: { skin: '#EBC09A', hair: '#2F4858', style: 'cap', shirt: '#4FB0AE' } },
  'devops-engineer':      { name: 'DevOps',       stage: 'launch', desk: [1, 750],  screen: 'rack',   look: { skin: '#D9A074', hair: '#3B2A22', style: 'cap', shirt: '#31343F', beard: true } },
  'docs-writer':          { name: 'Docs',         stage: 'launch', desk: [1, 910],  screen: 'text',   look: { skin: '#F4D0B0', hair: '#C9CDD6', style: 'bob', shirt: '#527FB8', glasses: true } },
  'maintenance-engineer': { name: 'Maintenance',  stage: 'launch', desk: [1, 1070], screen: 'pulse',  look: { skin: '#8D5A3A', hair: '#1E1A22', style: 'short', shirt: '#E8A33D' } },
};
export const GUEST_DESKS = [[2, 1070], [3, 868], [3, 1000]];
export const GUEST_LOOKS = [
  { skin: '#EBC09A', hair: '#59636F', style: 'short', shirt: '#9AA5B1' },
  { skin: '#A66E48', hair: '#1E1A22', style: 'bob', shirt: '#B0A08A' },
  { skin: '#F1C6A0', hair: '#8A4B2A', style: 'swept', shirt: '#8FA38B' },
];
export const guestName = id => id.split(':').pop().replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
