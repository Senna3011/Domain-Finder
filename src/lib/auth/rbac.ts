export type UserRole = "PENELITI" | "OPERATOR" | "ADMIN";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  PENELITI: 1,
  OPERATOR: 2,
  ADMIN: 3,
};

export function hasRole(userRole: UserRole | null | undefined, required: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[required];
}

export function canPurchase(userRole: UserRole | null | undefined): boolean {
  return userRole !== "PENELITI";
}

export function canChangeWeights(userRole: UserRole | null | undefined): boolean {
  return userRole === "OPERATOR" || userRole === "ADMIN";
}

export type Permission =
  | "domains:read"
  | "domains:import"
  | "domains:purchase"
  | "domains:approve"
  | "settings:read"
  | "settings:write"
  | "audit:read";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  PENELITI: ["domains:read", "domains:import"],
  OPERATOR: [
    "domains:read",
    "domains:import",
    "domains:purchase",
    "domains:approve",
    "settings:read",
    "settings:write",
  ],
  ADMIN: [
    "domains:read",
    "domains:import",
    "domains:purchase",
    "domains:approve",
    "settings:read",
    "settings:write",
    "audit:read",
  ],
};

export function hasPermission(userRole: UserRole | null | undefined, permission: Permission): boolean {
  if (!userRole) return false;
  return ROLE_PERMISSIONS[userRole].includes(permission);
}