import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema(
  {
    projectId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["PO", "SM", "DEV", "OBS"],
      required: true,
    },
    addedBy: {
      type: String, // userId do PO que adicionou
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Índice composto para garantir que um usuário não seja adicionado duas vezes ao mesmo projeto
teamMemberSchema.index({ projectId: 1, userId: 1 }, { unique: true });

export const TeamMember = mongoose.model("TeamMember", teamMemberSchema);
