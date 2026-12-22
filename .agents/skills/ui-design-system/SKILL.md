---
name: ui-design-system
description: Create a visual direction and a design system with tokens, type, colour, spacing, components and motion, ready for developers. Use for new interfaces, redesigns and component libraries.
---

# UI design system

## Direction first

1. Name the subject, the audience and the one feeling the interface must give.
2. Write a short direction: palette, type, layout idea, one memorable element.
3. Check it against common generated looks: purple gradients, cream with a serif and terracotta, black with one neon accent, identical rounded cards everywhere. If it matches one without a reason from the brief, change it.
4. An existing brand wins over all of this.

## Tokens

- Store tokens in the Design Tokens Community Group format (2025.10). Figma, Penpot, Tokens Studio and Style Dictionary read it.
- Use three layers: primitive (`blue-600`), semantic (`action-primary`), component (`button-bg`). Code uses semantic and component tokens only.
- Define colour in OKLCH. Provide light and dark values from the start.
- With Tailwind CSS 4, expose tokens through `@theme` in CSS.
- Contrast: 4.5:1 for text, 3:1 for large text, icons and control borders.

## Choosing a component base

| Situation | Choice |
|---|---|
| Custom React product | shadcn with one base layer: Base UI, Radix or React Aria. Pick one and do not mix. |
| Strict accessibility or many languages | React Aria Components |
| Dense enterprise admin in a hurry | Ant Design, MUI or Mantine |
| Large data grids | TanStack Table, or AG Grid for spreadsheet-like work |
| Vue or Nuxt | Nuxt UI, Reka UI or shadcn-vue |
| Svelte | Bits UI or shadcn-svelte |
| Inside Odoo or ERPNext | The platform's own components |

Check maintenance and version with the stack-radar skill before you name a library.

## Motion

- Motion must explain a change. Keep interface transitions at 150 to 300 ms.
- CSS transitions, scroll-driven animations and View Transitions come first. Use Motion for React state and gestures, GSAP for timelines, Three.js only when 3D is the point.
- Always honour `prefers-reduced-motion`. Animate `transform` and `opacity`.

## Deliver

Tokens file, type scale, spacing scale, component list with every state (default, hover, focus, active, disabled, loading, error), responsive rules, and two or three key screens as HTML. Look at the rendered result at 375, 768 and 1440 px before you call it finished.
