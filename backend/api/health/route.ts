import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = getSupabaseServerClient();
  return NextResponse.json({
    status: "ok",
    service: "CivicTrace AI Backend API",
    databaseConfigured: Boolean(supabase),
    timestamp: new Date().toISOString(),
  });
}
