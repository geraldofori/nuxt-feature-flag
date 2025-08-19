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
