import type { Role } from "./types";

export function can(role: Role, action: string): boolean {
  const map: Record<Role, string[]> = {
    president: ["*"],
    manager: [
      "project.write",
      "task.write",
      "finance.write",
      "report.write",
      "document.write",
      "decision.write",
      "decision.approve",
      "people.read",
      "company.read",
      "export",
    ],
    employee: [
      "task.own",
      "report.write",
      "document.read",
      "decision.read",
      "project.read",
      "export",
    ],
  };
  if (map[role].includes("*")) return true;
  return map[role].includes(action);
}
