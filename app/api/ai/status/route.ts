import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    enabled: Boolean(process.env.ANTHROPIC_API_KEY),
  });
}
