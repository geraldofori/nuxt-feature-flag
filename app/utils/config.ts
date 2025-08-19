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
