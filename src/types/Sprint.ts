export type Sprint = {
  id: string;
  projectId: string;
  name: string;
  goal?: string;
  startDate: string; // ISO
  endDate: string;   // ISO
  status: "planned" | "active" | "closed" | "inactive";
  velocity?: number;
};
