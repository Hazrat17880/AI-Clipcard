
import mongoose, { Schema, models, model } from "mongoose";

const ProjectSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    source: {
      type: String,
      enum: ["direct", "youtube", "upload"],
      required: true,
    },

    originalUrl: {
      type: String,
      default: "",
    },

    video: {
      fileName: String,
      storagePath: String,
      mimeType: String,
      size: Number,
      duration: Number,
      width: Number,
      height: Number,
      format: String,
    },

    status: {
      type: String,
      enum: [
        "importing",
        "ready",
        "analyzing",
        "generating",
        "completed",
        "failed",
      ],
      default: "importing",
    },

    errorMessage: {
      type: String,
      default: "",
    },

    analysis: {
      status: {
        type: String,
        enum: ["pending", "processing", "completed", "failed"],
        default: "pending",
      },
      transcript: {
        type: Schema.Types.Mixed,
        default: [],
      },
      suggestedClips: {
        type: Schema.Types.Mixed,
        default: [],
      },
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
  },
  { timestamps: true }
);

const Project =
  models.Project || model("Project", ProjectSchema);

export default Project;
