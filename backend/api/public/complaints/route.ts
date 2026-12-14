import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_COMPLAINTS } from "@/lib/api/mock-data";

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const sanitised = DEMO_COMPLAINTS.map((c) => ({
      ...c,
      citizenName: "Verified Citizen",
      citizenId: "redacted",
    }));
    return NextResponse.json(sanitised);
  }

  const { data, error } = await supabase
    .from("complaints")
    .select(
      "id, case_number, title, description, category, status, priority, priority_breakdown, lat, lng, address, ward, image_url, supporting_reports_count, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
