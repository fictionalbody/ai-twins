# MoodPhant — AI Coding Guidelines

> These instructions apply to all packages and apps in this monorepo.
> When uncertain, ask clarifying questions before implementing.
> Always propose **Option A** and **Option B** for non-trivial decisions.

---

## 1. Clean Code Principles

### Single Responsibility
Every function, class, and module should do **one thing only**.
If you find yourself writing "and" when describing what a function does — split it.

```ts
// ❌ Does too much
async function fetchAndFormatAndSaveMood(userId: string) { ... }

// ✅ Each does one thing
async function fetchMood(userId: string): Promise<MoodDto> { ... }
function formatMood(mood: MoodDto): FormattedMood { ... }
async function saveMood(mood: FormattedMood): Promise<void> { ... }
```

### DRY — Don't Repeat Yourself
Extract reusable logic into shared utilities or hooks. If you write the same logic twice — it belongs in `packages/shared`.

### YAGNI — You Aren't Gonna Need It
Do not add abstractions, configurations, or features for hypothetical future requirements.
Build what is needed **now**.

### KISS — Keep It Simple
The simplest solution that satisfies requirements is the correct one.
Avoid over-engineering.

### Pure Functions
Prefer pure functions (no side effects, same input → same output).
Isolate side effects (API calls, storage writes) at the boundaries.

```ts
// ✅ Pure — easy to test, predictable
function calculateMoodAverage(ratings: number[]): number {
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length
}
```

### Meaningful Names
Names should reveal intent. Avoid abbreviations, single letters (except loop indices), and vague names like `data`, `info`, `temp`.

```ts
// ❌ Vague
const d = await get(id)
const arr = d.filter(x => x.a > 2)

// ✅ Descriptive
const moods = await fetchMoodsByUserId(userId)
const positiveMoods = moods.filter(mood => mood.rating > 2)
```

### Small Functions
Functions should fit on one screen (~20 lines max). If they grow larger — extract.

### No Magic Numbers or Strings
```ts
// ❌
if (mood.rating > 3) { ... }

// ✅
const POSITIVE_MOOD_THRESHOLD = 3
if (mood.rating > POSITIVE_MOOD_THRESHOLD) { ... }
```

### Composition Over Inheritance
Prefer composing small, focused functions and components over deep class hierarchies.

### Separation of Concerns
- UI components should not contain business logic
- Business logic should not know about UI
- API layer should not know about state management

---

## 2. Architecture Principles

### Layered Architecture
```
UI Layer        → pages, components (no business logic)
Hook Layer      → custom hooks bridging UI and data
Business Layer  → entities: queries, mutations, stores
Data Layer      → api calls, data contracts, transformations
```

### Feature-Based Modules
Organize by **feature**, not by type:
```
entities/mood/
  api/
  queries/
  mutations/
  hooks/
  types/
```
Not:
```
queries/mood.query.ts
mutations/mood.mutation.ts   ← ❌ type-based grouping
```

### Dependency Direction
Dependencies flow **inward only**:
- UI depends on hooks
- Hooks depend on entities
- Entities depend on API
- API depends on nothing project-specific

Packages depend on `packages/shared`, never on `apps/*`.

### Framework Isolation
Keep framework-specific code (React, Expo, etc.) at the edges.
Business logic in `packages/shared` must be framework-agnostic.

---

## 3. Naming Conventions

| What | Convention | Example |
|------|-----------|---------|
| Files & folders | `kebab-case.{type}.{ext}` | `mood-chart.component.tsx` |
| Variables & functions | `camelCase` | `const moodRating = 5` |
| React components | `PascalCase` | `MoodChart` |
| Constants (module-level) | `SCREAMING_SNAKE_CASE` | `const MAX_MOOD_RATING = 5` |
| Enums | `PascalCase` name, `SCREAMING_SNAKE_CASE` values | see below |
| Types & Interfaces | `PascalCase` | `type MoodRating = ...` |
| Hooks | `camelCase` with `use` prefix | `useMoodHistory` |
| Boolean variables | `is/has/can/should` prefix | `isLoading`, `hasError` |

**Enums:**
```ts
enum MoodRating {
  VERY_LOW = 1,
  LOW = 2,
  NEUTRAL = 3,
  HIGH = 4,
  VERY_HIGH = 5,
}
```

**File naming — avoid redundant prefixes:**
```
✅ mood/api.ts
✅ mood/types.ts
❌ mood/mood-api.ts
❌ mood/mood-types.ts

✅ cars/make.ts
❌ cars/cars-make.ts
```

---

## 4. TypeScript

- **Strict mode always on** — no `any`, no `@ts-ignore` without explanation
- **Never use `as` for type assertions** — if the type is unknown, use Zod to parse and narrow it
- Prefer `type` over `interface` unless declaration merging is needed
- Use `unknown` instead of `any` for untyped external data
- All function parameters and return types must be explicitly typed
- Use Zod for runtime validation of external data (API responses, user input)
- Generate types from OpenAPI spec, do not duplicate manually

```ts
// ❌ Unsafe assertion — lies to the compiler
const user = data as User

// ❌ any escapes type checking entirely
function process(data: any) { ... }

// ✅ Parse and narrow at the boundary
function process(data: unknown): ProcessedResult {
  const parsed = UserSchema.parse(data)
  // parsed is now fully typed
}
```

---

## 5. Control Flow — Avoid Nested If

Prefer **early returns** (guard clauses) over nested conditionals:

```ts
// ❌ Nested
function processOrder(order: Order | null) {
  if (order) {
    if (order.isPaid) {
      if (order.items.length > 0) {
        ship(order)
      }
    }
  }
}

// ✅ Guard clauses
function processOrder(order: Order | null) {
  if (!order) return
  if (!order.isPaid) return
  if (order.items.length === 0) return
  ship(order)
}
```

---

## 6. Maps Over Switch

Prefer lookup maps over `switch` statements:

```ts
// ❌ Switch
function getMoodLabel(rating: number): string {
  switch (rating) {
    case 1: return 'Very Low'
    case 2: return 'Low'
    case 3: return 'Neutral'
    case 4: return 'High'
    case 5: return 'Very High'
    default: return 'Unknown'
  }
}

// ✅ Map
const MOOD_LABELS: Record<number, string> = {
  1: 'Very Low',
  2: 'Low',
  3: 'Neutral',
  4: 'High',
  5: 'Very High',
}
const getMoodLabel = (rating: number): string =>
  MOOD_LABELS[rating] ?? 'Unknown'
```

---

## 7. Error Handling

### Global Error Classes
Create typed error classes in a shared errors module so errors can be caught and handled via `instanceof`:

```ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ApiError extends AppError {
  constructor(
    message: string,
    public readonly status: number,
    public readonly endpoint: string,
  ) {
    super(message, 'API_ERROR')
    this.name = 'ApiError'
  }
}

export class UnauthorizedError extends ApiError { ... }
export class NotFoundError extends ApiError { ... }
export class ValidationError extends AppError { ... }
```

### Always Handle Catch Blocks
```ts
// ❌ Swallowed error
try {
  await submitMood(data)
} catch {
  // nothing
}

// ❌ Generic re-throw without context
try {
  await submitMood(data)
} catch (err) {
  throw err
}

// ✅ Handle by type
try {
  await submitMood(data)
} catch (err) {
  if (err instanceof UnauthorizedError) {
    redirectToLogin()
    return
  }
  if (err instanceof ValidationError) {
    showFieldErrors(err.details)
    return
  }
  // Unknown error — log and show generic message
  logger.error('submitMood failed', err)
  showErrorToast('Something went wrong. Please try again.')
}
```

---

## 8. Testing

- **Write unit tests for all utilities and hooks**
- **Write component tests for all shared UI components**
- Place tests next to the file being tested: `mood.utils.test.ts`
- Use Vitest for unit tests, React Testing Library for components
- Test behavior, not implementation details
- Mock at boundaries (API calls, storage), not inside business logic

```
entities/mood/
  utils.ts
  utils.test.ts       ← co-located
  hooks/
    use-mood.ts
    use-mood.test.ts  ← co-located
```

---

## 9. Planning Before Implementation

For any non-trivial task, follow this workflow **before writing any code**:

### Step 1 — Explore
Read all relevant files. Understand existing patterns, dependencies, and constraints.
Do not assume how something works — read it.

### Step 2 — Plan
Write out:
- What needs to change and why
- Which files are affected
- What risks or edge cases exist
- Any open questions

### Step 3 — Propose Options
Always present at least two approaches:

**Option A — [name]**
- Description
- Pros
- Cons

**Option B — [name]**
- Description
- Pros
- Cons

Then give a **recommendation** with reasoning.

### Step 4 — Wait for Approval
Do not start implementation until the approach is confirmed.
If requirements shift during implementation — stop, re-plan, confirm again.

---

## 10. When in Doubt — Ask

If requirements are unclear, an approach has significant trade-offs, or a decision will be hard to reverse:
**Stop and ask a clarifying question before writing code.**

Do not assume. Do not implement speculatively.

---

## 11. Safety Rules

- Never simplify or refactor code in a way that changes existing behavior
- Before touching existing logic, read and understand it fully
- When migrating code from `apps/web` to `packages/shared`, verify all consumers still work
- Do not add features beyond what was explicitly requested

---

## 12. Conventional Commits

This project uses Conventional Commits for automated versioning via `release-please`.

### Version-bumping types (appear in changelog)
| Type | When to use | Version bump |
|------|-------------|-------------|
| `fix:` | Bug fixes visible to users | patch `0.0.7 → 0.0.8` |
| `feat:` | New user-facing features | minor `0.0.7 → 0.1.0` |
| `fix!:` / `feat!:` | Breaking changes | major `0.0.7 → 1.0.0` |

### Internal types (no changelog, no version bump)
| Type | When to use |
|------|-------------|
| `chore:` | Maintenance, dependency updates, tooling |
| `ci:` | GitHub Actions, CI/CD config |
| `build:` | Vite, Expo, Turborepo config |
| `docs:` | Documentation only |
| `style:` | Formatting, whitespace |
| `refactor:` | Code restructure without behavior change |
| `test:` | Tests only |

### Rules
- Use `fix:` and `feat:` **only** for changes users will notice
- Breaking changes: include `BREAKING CHANGE:` in commit body **or** use `!`
- Scope is optional but encouraged: `feat(mobile): add mood calendar`

### Examples
```
feat(mobile): add daily mood check-in screen
fix(shared): correct mood average calculation for empty arrays
chore: update turbo to 2.0
ci: add Expo EAS build workflow
refactor(shared): extract mood formatting to utils
feat!: replace emotion IDs with slugs in API response

BREAKING CHANGE: emotion endpoints now return slug instead of numeric id
```
