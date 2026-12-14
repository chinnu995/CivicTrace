import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_COMPLAINTS } from "@/lib/api/mock-data";

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(DEMO_COMPLAINTS);
  }

  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getSupabaseServerClient();

    if (!supabase) {
      return NextResponse.json(
        {
          id: `cmp-${Date.now()}`,
          caseNumber: `CT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          ...body,
          status: "Submitted",
          priority: "High",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        { status: 201 }
      );
    }

    const caseNumber = `CT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data, error } = await supabase
      .from("complaints")
      .insert({
        case_number: caseNumber,
        title: body.title,
        description: body.description,
        category: body.category,
        lat: body.lat,
        lng: body.lng,
        address: body.address,
        image_url: body.imageUrl,
        ai_analysis: body.aiAnalysis ?? {},
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
