import mongoose from "mongoose";

const sprintSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    goal: {
      type: String,
      default: "",
    },
    projectId: {
      type: String,
      required: true,
    },
    sprintNumber: {
      type: Number,
      required: true,
      default: 1,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["Planejamento", "Votando", "Votada", "Ativo", "Concluída"],
      default: "Planejamento",
    },
    // Controle de sessão de votação
    votingSession: {
      isActive: {
        type: Boolean,
        default: false,
      },
      startedAt: {
        type: Date,
        default: null,
      },
      endedAt: {
        type: Date,
        default: null,
      },
      startedBy: {
        type: String, // userId de quem iniciou
        default: null,
      },
      currentStoryId: {
        type: String, // ID da user story sendo votada
        default: null,
      },
      votedStories: {
        type: [String], // Array de IDs de stories já votadas
        default: [],
      },
      skippedStories: {
        type: [String], // Array de IDs de stories puladas
        default: [],
      },
    },
  },
  {
    timestamps: true,
  },
);

export const Sprint = mongoose.model("Sprint", sprintSchema);
