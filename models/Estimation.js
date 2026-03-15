import mongoose from "mongoose";

const estimationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    sprintId: {
      type: String,
      required: true,
    },
    storyId: {
      type: String,
      required: true,
    },
    storyTitle: {
      type: String,
      required: true,
    },
    media: {
      type: String,
      default: null,
    },
    votes: {
      type: Map,
      of: String,
      default: {},
    },
    timestamp: {
      type: Number,
      default: () => Date.now(),
    },
  },
  {
    timestamps: true,
  },
);

export const Estimation = mongoose.model("Estimation", estimationSchema);
