## Feature Flags

This project implements a simple, type-safe feature flag system for Nuxt that supports:

- Rule-based flags (e.g. role/permission checks)
- Percentage rollouts per user (stable via email hash)
- Reactive checks via a composable usable in any component/page

---

### Architecture Diagram

![Project Screenshot](./public/readme-images/feature-flag-diagram.svg)

### Project Structure (feature-flag related)

- `app/utils/config.ts`: Central feature flag registry (source of truth)
- `app/types/index.ts`: TypeScript interfaces for `FeatureFlag` and `User`
- `app/utils/getUser.ts`: Example user provider for local dev
- `app/composables/useFeatureFlags.ts`: Composable exposing `getIsFlagEnabled`
- `app/pages/index.vue`: Tailwind-based demo rendering cards for each flag

Nuxt config highlights:

- `srcDir: 'app'` so the project sources live under `app/`
- `imports.dirs: ['utils']` so `utils/*` can be auto-imported via `#imports`

---

### Defining Flags

Define flags once and type them in `app/utils/config.ts`:

```ts
import type { FeatureFlag } from "~/types";

export const FLAGS_CONFIG: FeatureFlag[] = [
  {
    name: "AdminDashboard",
    enabled: (user) =>
      user?.permissions.includes("backoffice.operator.admin") ?? false,
  },
  {
    name: "ViewOnly",
    enabled: (user) =>
      user?.permissions.includes("compliance.kyc.review") ?? false,
  },
  {
    name: "UpdateOnly",
    enabled: (user) =>
      user?.permissions.includes("compliance.kyc.update") ?? false,
  },
  {
    name: "marketingTools",
    enabled: (user) => user?.role.name.includes("Marketing") ?? false,
  },
  {
    name: "betaFeatureRollout",
    enabled: true,
    rolloutPercentage: 50,
    description: "Beta feature with 50% rollout based on email hash",
  },
];
```

Field reference:

- `name`: unique string ID for the feature
- `enabled`: boolean or a function `(user) => boolean`
- `description` (optional): human-readable description
- `rolloutPercentage` (optional): 1–100, progressively roll features out

---

### Types

```ts
export interface FeatureFlag {
  name: string;
  enabled: boolean | ((user: User | null) => boolean);
  description?: string;
  rolloutPercentage?: number;
}

export interface User {
  email: string;
  name: string;
  username: string;
  role: { id: string; name: string; description: string | null };
  permissions: string[];
}
```

---

### User Provider (example)

```ts
import type { User } from "~/types";

export function getUser(): User {
  return {
    email: "jane.doe@example.com",
    name: "Jane Doe",
    username: "jdoe",
    role: {
      id: "role_admin",
      name: "Backoffice Admin",
      description: "Full admin access",
    },
    permissions: ["backoffice.operator.admin", "compliance.kyc.review"],
  };
}
```

Replace this with your real auth/session integration in production.

---

### Composable API

```ts
// app/composables/useFeatureFlags.ts
// Returns ComputedRef<boolean> per flag for reactive UI/logic gating
export function useFeatureFlags() {
  const user = getUser();

  function getIsFlagEnabled(flagName: string): ComputedRef<boolean> {
    return computed(() => {
      const flag = FLAGS_MAP[flagName];
      if (!flag) return false;

      let enabled = flag.enabled;

      if (typeof enabled === "function") {
        enabled = enabled(user);
      }

      // Stable per-user rollout by hashing email
      if (flag.rolloutPercentage && user.email) {
        const hash = user.email
          .split("")
          .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const percentage = (hash % 100) + 1;
        enabled = enabled && percentage <= flag.rolloutPercentage;
      }

      return !!enabled;
    });
  }

  return { user, getIsFlagEnabled };
}
```

Notes:

- Each call to `getIsFlagEnabled(name)` returns a `computed` that updates reactively.
- The rollout uses a simple, stable hash of the user’s email (not cryptographic).

---

### Usage in Components/Pages

```vue
<script setup lang="ts">
import { useFeatureFlags } from "~/composables/useFeatureFlags";

const { getIsFlagEnabled } = useFeatureFlags();
const showAdminDashboard = getIsFlagEnabled("AdminDashboard");
</script>

<template>
  <section v-if="showAdminDashboard">
    <AdminDashboard />
  </section>
  <section v-else>
    <p>You don’t have access to the Admin Dashboard.</p>
  </section>

  <!-- Inline usage also works: v-if="getIsFlagEnabled('ViewOnly')" -->
</template>
```

Tips:

- In templates, refs/computeds are auto-unwrapped, so `v-if="showAdminDashboard"` is fine.
- Avoid calling `getIsFlagEnabled('...')` repeatedly inside large loops; memoize to a local const.

---

### Demo Page

See `app/pages/index.vue` for a Tailwind-based example that:

- Displays the current `user`
- Renders a card per flag from `FLAGS_CONFIG`
- Shows the real-time status using `getIsFlagEnabled(flag.name)`

---

### Adding a New Feature Flag

1. Open `app/utils/config.ts` and add a flag:

```ts
{
  name: 'NewReport',
  enabled: (user) => user?.permissions.includes('reports.view') ?? false,
  description: 'Access to the new reports section',
}
```

2. Use it anywhere:

```ts
const canSeeNewReport = getIsFlagEnabled("NewReport");
```

3. Optional staged rollout:

```ts
{
  name: 'ShinyExperiment',
  enabled: true,
  rolloutPercentage: 10, // enable for ~10% of users
}
```

---

### Configuration Notes

- `nuxt.config.ts`
  - `srcDir: 'app'`
  - `imports: { dirs: ['utils'] }` enables `#imports` for `app/utils/*` (e.g. `FLAGS_CONFIG`, `getUser`)
- `tsconfig.json`
  - Path aliases: `~/*` and `@/*` → `./app/*` for clean imports

If you prefer explicit imports instead of auto-imports, import directly from `~/utils/*`.

---

### Server- vs Client-side

- This example reads `user` from a local utility. In a real app:
  - On server: read from session/auth and pass user to client
  - On client: hydrate from state or fetch securely
- Always enforce authorization on the server; feature flags should not be your only security.

---

### Testing Suggestions

- Unit test `enabled` rules with mock users
- Test rollout edges by stubbing emails to hit thresholds (e.g. boundary at 50%)
- Snapshot test UI gating under different permissions/roles

---

### Run Locally

Install dependencies and start the dev server:

```bash
# pnpm
pnpm install
pnpm dev

# npm
npm install
npm run dev

# yarn
yarn install
yarn dev

# bun
bun install
bun run dev
```

Build and preview production:

```bash
pnpm build && pnpm preview
```

---

That’s it—add flags in `app/utils/config.ts`, read them via `useFeatureFlags()`, and gate UI/logic confidently with typed, reactive checks.
