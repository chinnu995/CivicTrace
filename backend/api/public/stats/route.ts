import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_PUBLIC_STATS } from "@/lib/api/mock-data";

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(DEMO_PUBLIC_STATS);
  }

  const { data, error } = await supabase
    .from("complaints")
    .select("status");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const totalReported = data?.length ?? 0;
  const casesResolved =
    data?.filter((c) => c.status === "Resolved").length ?? 0;
  const activeIssues = totalReported - casesResolved;

  return NextResponse.json({
    totalReported,
    casesResolved,
    activeIssues,
    citizenVerifiedResolutions: casesResolved,
    publicResolutionRate:
      totalReported > 0
        ? Number(((casesResolved / totalReported) * 100).toFixed(1))
        : 0,
  });
}
