# Relay House

A live view of the agent team. The building is cut open so that you can see inside. Each stage of a project has its own floor, and each agent has a desk.

## Start

From the `Agents` folder:

```powershell
node office/server.mjs
```

Then open http://localhost:4317. It needs Node.js and no packages. To stop it, press Ctrl+C.

## What you see

| In the building | What it means | Real or for show |
|---|---|---|
| Agent at the desk with the monitor on | The agent is working. The bubble shows the current step. | Real |
| Green "Approved plan" | The orchestrator approved the plan and the agent is building it | Real, read from the orchestrator's message |
| Red "New version" | The orchestrator sent the work back | Real, read from the orchestrator's message |
| Agent carries a folder to the control room | The agent has finished | Real |
| Yellow "Needs your answer" | The orchestrator asked you a question | Real |
| Coffee, lunch, table tennis, reading, the roof | The agent has no job now | For show |

"Watch a demo" plays an invented project. It uses no tokens.

## Ask the team

The Ask tab sends your request to the orchestrator through Claude Code on this computer. Sign in first:

```powershell
claude auth login
```

New projects go into `projects/`. The agents may create and edit files in this folder. Commands that need permission are refused, because the page has no permission prompt. You can add up to 4 images, such as screenshots, sketches or a logo, with the picture button, by pasting, or dragging them onto the box. Large images are made smaller first, because a bigger image only costs more tokens. The images are saved in `projects/_uploads/` and deleted after 7 days. Set `OFFICE_KEEP_DAYS` to keep them longer. The History tab lists every chat you started from this page, newest first, with its project folder. Open one to read it again, then send a message to carry on: the orchestrator remembers everything from that chat. New project starts an empty chat. History is read from Claude Code's own logs for this folder, so it survives a restart of the server. A chat started in another folder, such as a worktree, shows up only when the office page runs from that folder. Connected services such as Figma are switched off for these requests, because they add tokens to every agent. For full control, run `claude --agent orchestrator` in a terminal. The building shows that work too.

## How it works

`server.mjs` reads the activity logs that Claude Code writes in your user folder and sends a short status to the page. It listens on this computer only. The log format is internal to Claude Code and may change with an update. If the building stops showing work, check `Log.record` and `scan` in `server.mjs`.

| File | Job |
|---|---|
| `server.mjs` | Status and requests |
| `public/team.js` | Names, desks and looks. Edit this to add an agent. |
| `public/scene.js` | Movement, lift and breaks |
| `public/art.js` | Drawing |
| `public/demo.js` | The demo project |

Settings (environment variables): `PORT`, and `OFFICE_PROJECT` to watch another project folder.
