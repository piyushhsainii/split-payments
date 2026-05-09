import { NextRequest, NextResponse } from "next/server";
import type { CreateGroupRequest } from "@/types";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

// ─── GET /api/groups ─────────────────────────────────────────────────────────
// Returns all groups the current user is a member of
export async function GET(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);

    // Verify user
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await db
        .from("groups")
        .select(`
      *,
      group_members!inner (
        role, status, joined_at,
        profiles ( id, full_name, email, avatar_url, solana_wallet )
      )
    `)
        .eq("group_members.user_id", user.id)
        .eq("group_members.status", "active")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ groups: data });
}

// ─── POST /api/groups ────────────────────────────────────────────────────────
// Create a new group — creator becomes admin member automatically
export async function POST(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: CreateGroupRequest = await req.json();
    if (!body.name?.trim()) {
        return NextResponse.json({ error: "Group name is required" }, { status: 400 });
    }

    // Use admin client to insert group + member atomically
    const { data: group, error: groupErr } = await supabaseAdmin
        .from("groups")
        .insert({
            name: body.name.trim(),
            description: body.description ?? null,
            currency: body.currency ?? "USD",
            created_by: user.id,
        })
        .select()
        .single();

    if (groupErr) return NextResponse.json({ error: groupErr.message }, { status: 500 });

    // Add creator as admin member
    const { error: memberErr } = await supabaseAdmin.from("group_members").insert({
        group_id: group.id,
        user_id: user.id,
        role: "admin",
    });

    if (memberErr) return NextResponse.json({ error: memberErr.message }, { status: 500 });

    return NextResponse.json({ group }, { status: 201 });
}