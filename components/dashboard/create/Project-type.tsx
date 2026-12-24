export type ProjectForm = {
  name: string;
  description: string;
  category: string;
  projectType: string;
  targetAudience: string;
  language: string;
  clipFormat: string;
  visibility: string;
};

export const initialForm: ProjectForm = {
  name: "",
  description: "",
  category: "",
  projectType: "",
  targetAudience: "",
  language: "English",
  clipFormat: "9:16",
  visibility: "private",
};

export type SourceType = "upload" | "url";