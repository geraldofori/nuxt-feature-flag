import { FLAGS_CONFIG } from "#imports";
import type { FeatureFlag } from "~/types";

const FLAGS_MAP = FLAGS_CONFIG.reduce<Record<string, FeatureFlag>>(
  (acc, flag) => {
    acc[flag.name] = flag;
    return acc;
  },
  {}
);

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

  return {
    user,
    getIsFlagEnabled,
  };
}
