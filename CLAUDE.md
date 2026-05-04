# Project overview
Small three.js project to practice TSL shaders and the new WebGPURenderer

## Commands

```bash
pnpm dev        # dev server at localhost:3000
```

## Tech stack
- three.js
- vite
- typescript
- tweakpane
- GSAP

## Architecture

- `src/main.ts` initializes the singleton `Experience` class which is the root of the three.js app
- Class based architecture with explicit public/private properties and methods

**Initialization order in `Experience.initialize()`:**
1. `Debug` — activates Tweakpane panel when URL hash is `#debug`
2. `Ticker` — wraps `setAnimationLoop`; exposes an `Events` instance that fires `'tick'` each frame
3. `Viewport` — measures canvas bounds and pixel ratio; re-measures on resize (throttled)
4. `View` — holds `THREE.PerspectiveCamera` + `OrbitControls`
5. `Renderer` — async singleton; initialises `THREE.WebGPURenderer` with `forceWebGL: false`
6. `ResourceLoader` — loads textures eagerly into a `Map<string, THREE.Texture>`
7. `World` — scene graph root; owns all scene objects

**Frame loop:** `Renderer.initialize()` calls `renderer.setAnimationLoop(elapsed => experience.ticker.update(elapsed))`. `Ticker.update()` triggers the `'tick'` event on its `Events` instance. Scene objects subscribe to `'tick'` in their constructors via `experience.ticker.events.on('tick', () => this.update())`.

**Path alias:** `@webgl` resolves to `src/webgl/index.ts` (configured in both `tsconfig.json` and `vite.config.ts`). All internal cross-class imports must use this barrel alias — never relative paths between `webgl/` files.

**Three.js imports:** Use `three/webgpu` (not `three`) for renderer and geometry classes. TSL node functions (e.g. `texture`) are imported from `three/tsl`.

**TypeScript strictness:** `strict`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `erasableSyntaxOnly` are all enabled. Use `import type` for type-only imports.

## Rules
- Do not make any changes untill you have 95% confidence in what you need to build. Ask follow-up questions untill you reach that confidence.

## Git
**Workflow:**
- The `development` branch should be treated as the root
- Naming convention: `${type}/${feature/task}`

**Naming**
- `${type}: ${message}`
- types:
    - `feat`: new feature
    - `fix`: bug fix
    - `style`: style related updates
    - `refactor`: refactoring a specific section
    - `docs`: everything related to documentation
    - `chore`: regular code maintenance
    - `perf`: performance optimization
    - `content`: adding content (blog posts, images etc.)
- message
    - Short explanation about the commit
    - Write in imperative form
    - Max 72 chars

## Self-Improvement System

This project uses the `self-improvement` skill to manage context and improve Claude over time.

### Trigger Rules

**Always apply these behaviors automatically — no user prompt needed:**

1. **At ~60% context capacity** → run `/compact` with this spec:
   > Keep: current task state, decisions made, file paths touched, open questions, user preferences. Drop: resolved reasoning, superseded plans, verbose tool output already acted on.

2. **On the 3rd /compact** → generate a Session Summary (see skill), append to `~/.claude/session-log.md`, then `/clear` and reload the summary.

3. **After every Session Summary** → run a self-review, suggest concise improvements, save accepted ones to `~/.claude/improvements.md`.

4. **Any accepted standing rule** → append under `## Learned Rules` below.

### How to Read Skill Instructions
Read `/mnt/skills/user/self-improvement/SKILL.md` (or the installed path) for full format specs.

---

## Learned Rules
