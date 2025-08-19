// types/featureFlags.ts (updated to match session structure)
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
  role: {
    id: string;
    name: string;
    description: string | null;
  };
  permissions: string[];
}
