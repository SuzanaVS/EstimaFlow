export type UserStory = {
  id: string;
  sprintId: string;
  code: string; // ex: US-12
  title: string;
  description?: string;
  status: "fazer" | "fazendo" | "revisao" | "feito";
  points?: number;
  assignee?: string;
};
