import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// CORS headers allowing requests from any origin (Chrome Extension)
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
 * POST /api/check-url
 *
 * Accepts { url: string } and returns { unsafe: boolean, source: "cache" | "api" }.
 * First checks the MongoDB url_cache collection, then falls back to
 * Google Safe Browsing API v4.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'url' in request body" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("PhishGuard");
    const urlCache = db.collection("url_cache");

    // 1. Check cache first
    const cached = await urlCache.findOne({ url });
    if (cached) {
      return NextResponse.json(
        { unsafe: cached.unsafe, source: "cache" },
        { headers: corsHeaders }
      );
    }

    // 2. Query ML Model from Flask Backend
    let mlUnsafe = false;
    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const backendUrl = apiHost.startsWith("http") ? apiHost : `https://${apiHost}`;
      
      const mlResponse = await fetch(`${backendUrl}/api/v1/public-predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (mlResponse.ok) {
        const mlData = await mlResponse.json();
        mlUnsafe = mlData.is_phishing;
      }
    } catch (mlError) {
      console.error("Failed to check URL against ML model:", mlError);
    }

    // 3. Query Google Safe Browsing API v4 (as a secondary check)
    const apiKey = process.env.GOOGLE_SAFE_BROWSING_KEY;
    let sbUnsafe = false;
    
    if (apiKey) {
      try {
        const safeBrowsingUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;
        const sbResponse = await fetch(safeBrowsingUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: { clientId: "saferedirect-guard", clientVersion: "1.0.0" },
            threatInfo: {
              threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
              platformTypes: ["ANY_PLATFORM"],
              threatEntryTypes: ["URL"],
              threatEntries: [{ url }],
            },
          }),
        });

        if (sbResponse.ok) {
          const sbData = await sbResponse.json();
          sbUnsafe = !!(sbData.matches && sbData.matches.length > 0);
        }
      } catch (sbError) {
        console.error("Failed to check URL against Safe Browsing API:", sbError);
      }
    }

    // Combine results: unsafe if either the ML model OR Google Safe Browsing flag it
    const unsafe = mlUnsafe || sbUnsafe;

    // 4. Cache the result (24-hour TTL)
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    try {
      await urlCache.insertOne({
        url,
        unsafe,
        checkedAt: now,
        expiresAt,
        mlUnsafe,
        sbUnsafe,
      });
    } catch (insertError: unknown) {
      const error = insertError as { code?: number };
      if (error.code !== 11000) {
        console.error("Failed to cache URL result:", insertError);
      }
    }

    return NextResponse.json(
      { unsafe, source: "api", mlModel: mlUnsafe, safeBrowsing: sbUnsafe },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Error in /api/check-url:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}
