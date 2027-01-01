
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.findById(id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        project: project.toJSON(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Project API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch project." },
      { status: 500 }
    );
  }
}
