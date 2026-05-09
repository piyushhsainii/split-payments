import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// ─── GET /api/groups/join/preview?code=xxx ────────────────────────────────────
// Public endpoint — no auth needed.
// Returns just enough info to show the join confirmation screen.
export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get("code");
    if (!code) {
        return NextResponse.json({ error: "code is required" }, { status: 400 });
    }

    const { data: group, error } = await supabaseAdmin
        .from("groups")
        .select("id, name, is_active")
        .eq("invite_code", code)
        .maybeSingle();

    if (error || !group) {
        return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
    }

    if (!group.is_active) {
        return NextResponse.json({ error: "This group is no longer active" }, { status: 410 });
    }

    // Only return safe public info — not the full group object
    return NextResponse.json({
        group_id: group.id,
        group_name: group.name,
    });
}