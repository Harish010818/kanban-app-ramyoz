
export type Status = "pending" | "in-progress" | "completed";

export interface KanbanCard {
  _id: string;
  title: string;
  description: string;
  status: Status;
}