import mongoose, { Schema, Document, Model } from "mongoose";

// ---------- Constants ----------
export const VISIBILITY_OPTIONS = ["private", "public", "organization"] as const;
export const SOURCE_TYPES = ["upload", "url"] as const;
export const PROJECT_STATUS = ["Draft", "Processing", "Completed", "Failed"] as const;

export const ALLOWED_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
  "video/webm",
  "video/mpeg",
] as const;

export const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200 MB

// ---------- Interfaces ----------
export type Visibility = (typeof VISIBILITY_OPTIONS)[number];
export type SourceType = (typeof SOURCE_TYPES)[number];
export type ProjectStatus = (typeof PROJECT_STATUS)[number];

export interface IProjectSource {
  videoId?: string;
  fileName?: string;
  storagePath?: string;
  mimeType?: string;
  size?: number;
  sourceUrl?: string;
}

export interface IGeneratedClip {
  clipId: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  fileName: string;
  storagePath: string;
  mimeType: string;
  size: number;
  createdAt: Date;
}

export interface IProjectAIAnalysis {
  fullScript: string;
  languageCode?: string;
  languageVerification?: unknown;
  duration: number;
  totalChunks: number;
  chunkDuration: number;
  timeline: unknown[];
  words: unknown[];
  segments: unknown[];
  timestampWarnings?: unknown;
  mimeType?: string;
  importantMoments: {
    total: number;
    items: unknown[];
  };
  analysis: Record<string, unknown>;
  discovery: Record<string, unknown>;
  analyzedAt: Date;
}

export interface IProject extends Document {
  name: string;
  description?: string;
  category: string;
  projectType: string;
  language: string;
  clipFormat: string;
  visibility: Visibility;
  targetAudience?: string;
  sourceType: SourceType;
  source: IProjectSource;
  status: ProjectStatus;
  clips: number;
  createdAt: Date;
  updatedAt: Date;
  aiAnalysis?: IProjectAIAnalysis;
  generatedClips: IGeneratedClip[];
}

// ---------- Source Schema ----------
const SourceSchema = new Schema<IProjectSource>(
  {
    videoId: {
      type: String,
      trim: true,
      maxlength: [100, "videoId 100 characters se zyada nahi ho sakta"],
    },

    fileName: {
      type: String,
      trim: true,
      maxlength: [255, "File name 255 characters se zyada nahi ho sakta"],
    },

    storagePath: {
      type: String,
      trim: true,
      maxlength: [500, "Storage path 500 characters se zyada nahi ho sakta"],
    },

    mimeType: {
      type: String,
      trim: true,
      validate: {
        validator: function (v: string) {
          if (!v) return true;
          return (ALLOWED_MIME_TYPES as readonly string[]).includes(v);
        },
        message: (props) => `Invalid mimeType: ${props.value}`,
      },
    },

    size: {
      type: Number,
      min: [0, "File size negative nahi ho sakta"],
      max: [MAX_VIDEO_SIZE, "File size 200 MB se zyada nahi ho sakta"],
    },

    sourceUrl: {
      type: String,
      trim: true,
      maxlength: [2048, "URL 2048 characters se zyada nahi ho sakta"],
      validate: {
        validator: function (v: string) {
          if (!v) return true;
          try {
            const url = new URL(v);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "sourceUrl ek valid HTTP/HTTPS URL hona chahiye",
      },
    },
  },
  { _id: false }
);

// ---------- AI Analysis Schema ----------
const AIAnalysisSchema = new Schema<IProjectAIAnalysis>(
  {
    fullScript: {
      type: String,
      required: true,
    },

    languageCode: String,
    languageVerification: Schema.Types.Mixed,

    duration: {
      type: Number,
      required: true,
      min: 0,
    },

    totalChunks: {
      type: Number,
      default: 0,
    },

    chunkDuration: {
      type: Number,
      default: 10,
    },

    timeline: {
      type: [Schema.Types.Mixed],
      default: [],
    },

    words: {
      type: [Schema.Types.Mixed],
      default: [],
    },

    segments: {
      type: [Schema.Types.Mixed],
      default: [],
    },

    timestampWarnings: Schema.Types.Mixed,
    mimeType: String,

    importantMoments: {
      total: {
        type: Number,
        default: 0,
      },
      items: {
        type: [Schema.Types.Mixed],
        default: [],
      },
    },

    analysis: {
      type: Schema.Types.Mixed,
      default: {},
    },

    discovery: {
      type: Schema.Types.Mixed,
      default: {},
    },

    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// ---------- Generated Clip Schema ----------
const GeneratedClipSchema = new Schema<IGeneratedClip>(
  {
    clipId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: 150,
    },
    start: {
      type: Number,
      required: true,
      min: 0,
    },
    end: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      required: true,
      min: 0,
    },
    fileName: {
      type: String,
      required: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      default: "video/mp4",
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// ---------- Main Schema ----------
const ProjectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, "Project name zaroori hai"],
      trim: true,
      minlength: [2, "Project name kam az kam 2 characters ka ho"],
      maxlength: [150, "Project name 150 characters se zyada nahi ho sakta"],
      text: true, // ✅ text index ke liye
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description 2000 characters se zyada nahi ho sakta"],
      text: true, // ✅ text index ke liye
    },

    category: {
      type: String,
      required: [true, "Category zaroori hai"],
      trim: true,
      maxlength: [100, "Category 100 characters se zyada nahi ho sakta"],
    },

    projectType: {
      type: String,
      required: [true, "Project type zaroori hai"],
      trim: true,
      maxlength: [100, "Project type 100 characters se zyada nahi ho sakta"],
    },

    language: {
      type: String,
      required: [true, "Language zaroori hai"],
      trim: true,
      maxlength: [50, "Language 50 characters se zyada nahi ho sakta"],
    },

    clipFormat: {
      type: String,
      required: [true, "Clip format zaroori hai"],
      trim: true,
      maxlength: [50, "Clip format 50 characters se zyada nahi ho sakta"],
    },

    visibility: {
      type: String,
      enum: VISIBILITY_OPTIONS,
      default: "private",
    },

    targetAudience: {
      type: String,
      trim: true,
      maxlength: [500, "Target audience 500 characters se zyada nahi ho sakta"],
    },

    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      required: [true, "sourceType zaroori hai"],
    },

    source: {
      type: SourceSchema,
      required: true,
      validate: {
        validator: function (this: IProject, source: IProjectSource) {
          if (this.sourceType === "upload") {
            return !!(source?.videoId && source?.fileName);
          }
          if (this.sourceType === "url") {
            return !!source?.sourceUrl;
          }
          return false;
        },
        message: "Invalid source configuration",
      },
    },

    status: {
      type: String,
      enum: PROJECT_STATUS,
      default: "Draft",
    },

    clips: {
      type: Number,
      default: 0,
      min: [0, "Clips count negative nahi ho sakta"],
      validate: {
        validator: Number.isInteger,
        message: "Clips count ek integer hona chahiye",
      },
    },

    generatedClips: {
      type: [GeneratedClipSchema],
      default: [],
    },

    // ✅ FIXED: aiAnalysis ab schema fields ke andar hai
    aiAnalysis: {
      type: AIAnalysisSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        // ✅ safe _id handling
        if (ret._id) {
          ret.id = ret._id.toString();
          delete ret._id;
        }
        delete ret.__v;
        return ret;
      },
    },

    toObject: {
      virtuals: true,
    },
  }
);

// ---------- Indexes ----------
ProjectSchema.index({ createdAt: -1 });
ProjectSchema.index({ status: 1, visibility: 1 });

// Text index (name + description text: true hain)
ProjectSchema.index(
  {
    name: "text",
    description: "text",
  },
  {
    default_language: "none",
    language_override: "searchLanguage",
  }
);

ProjectSchema.index({ "source.videoId": 1 }, { sparse: true });

// ---------- Hooks / Middleware ----------
ProjectSchema.pre("validate", function () {
  if (!this.source) {
    this.source = {} as IProjectSource;
  }

  if (this.clips === undefined) {
    this.clips = 0;
  }
});

// ---------- Virtuals ----------
ProjectSchema.virtual("isReady").get(function (this: IProject) {
  return this.status === "Completed" && this.clips > 0;
});

// ---------- Static Methods ----------
ProjectSchema.statics.findByStatus = function (status: ProjectStatus) {
  return this.find({ status });
};

// ---------- Model ----------
const Project: Model<IProject> =
  (mongoose.models.Project as Model<IProject>) ||
  mongoose.model<IProject>("Project", ProjectSchema);

export default Project;