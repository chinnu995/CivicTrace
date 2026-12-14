import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_COMPLAINTS } from "@/lib/api/mock-data";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { status, reason } = await req.json();
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const found = DEMO_COMPLAINTS.find((c) => c.id === id);
    if (!found) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      ...found,
      status,
      updatedAt: new Date().toISOString(),
    });
  }

  const { data, error } = await supabase
    .from("complaints")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("timeline_events").insert({
    case_id: id,
    event_type: "status_updated",
    title: `Status updated to ${status}`,
    description: reason || `Case transitioned to ${status}`,
    actor_name: "Authorised Reviewer",
    actor_role: "admin",
    status_to: status,
    reason,
  });

  return NextResponse.json(data);
}
