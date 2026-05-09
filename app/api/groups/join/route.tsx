import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

// ─── POST /api/groups/join ───────────────────────────────────────────────────
// Join a group using an invite code
export async function POST(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { invite_code } = await req.json();
    if (!invite_code) return NextResponse.json({ error: "invite_code required" }, { status: 400 });

    // Find group by invite code
    const { data: group, error: groupErr } = await supabaseAdmin
        .from("groups")
        .select("id, name, is_active")
        .eq("invite_code", invite_code)
        .single();

    if (groupErr || !group) {
        return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
    }
    if (!group.is_active) {
        return NextResponse.json({ error: "This group is no longer active" }, { status: 410 });
    }

    // Check if already a member
    const { data: existing } = await supabaseAdmin
        .from("group_members")
        .select("id, status")
        .eq("group_id", group.id)
        .eq("user_id", user.id)
        .maybeSingle();

    if (existing?.status === "active") {
        return NextResponse.json({ error: "Already a member of this group" }, { status: 409 });
    }

    if (existing?.status === "removed") {
        // Re-activate removed member
        await supabaseAdmin
            .from("group_members")
            .update({ status: "active" })
            .eq("id", existing.id);
    } else {
        // New member
        const { error: joinErr } = await supabaseAdmin.from("group_members").insert({
            group_id: group.id,
            user_id: user.id,
            role: "member",
        });
        if (joinErr) return NextResponse.json({ error: joinErr.message }, { status: 500 });
    }

    return NextResponse.json({ group_id: group.id, group_name: group.name });
}