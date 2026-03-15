import mongoose from "mongoose";

const userStorySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    acceptanceCriteria: {
      type: String,
      default: "",
    },
    sprintId: {
      type: String,
      required: true,
    },
    estimation: {
      type: String,
      default: null,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["A Fazer", "Em Progresso", "Concluída"],
      default: "A Fazer",
    },
    votingStatus: {
      type: String,
      enum: ["pending", "estimated", "skipped", "rework"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

export const UserStory = mongoose.model("UserStory", userStorySchema);
