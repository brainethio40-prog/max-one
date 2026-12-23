import type { Role } from "./types";

export function visibleCompanyIds(role: Role, homeId: string, allIds: string[]) {
  if (role === "president") return allIds;
  return [homeId];
}
