import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

/**
 * Handle CORS preflight requests.
 */
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * POST /api/report-url
 *
 * Accepts { url: string, userId?: string } and inserts a report into
 * the user_reports collection.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, userId } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'url' in request body" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("safeguard");
    const userReports = db.collection("user_reports");

    // Insert the report
    await userReports.insertOne({
      url,
      userId: userId || null,
      reportedAt: new Date(),
      unsafe: true,
    });

    return NextResponse.json(
      { success: true },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Error in /api/report-url:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}
