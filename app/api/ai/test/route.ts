import { NextResponse } from "next/server";
import { gemini, GEMINI_MODEL } from "@/lib/GemeniConnection";

export const runtime = "nodejs";

export async function GET() {
  try {
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,
      contents: "Say hello to ClipsChips in one short sentence.",
    });

    return NextResponse.json({
      success: true,
      message: "Gemini API connected successfully!",
      response: response.text,
    });
  } catch (error) {
    console.error("Gemini API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gemini API connection failed.",
      },
      { status: 500 }
    );
  }
}