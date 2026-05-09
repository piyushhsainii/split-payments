import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

// ─── POST /api/groups/invite ──────────────────────────────────────────────────
// Invites one or more emails to join a group.
//
// Two flows depending on whether the email already has an account:
//   Existing user → insert them directly into group_members
//   New user      → send a Supabase magic link that deep-links to the invite
//
// Body: { group_id: string, emails: string[] }

export async function POST(req: NextRequest) {
    const db = await supabaseServer();
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { group_id, emails } = body as { group_id: string; emails: string[] };

    if (!group_id) {
        return NextResponse.json({ error: "group_id is required" }, { status: 400 });
    }
    if (!emails?.length) {
        return NextResponse.json({ error: "emails array is required" }, { status: 400 });
    }

    // Validate emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalid = emails.filter(e => !emailRegex.test(e));
    if (invalid.length) {
        return NextResponse.json(
            { error: `Invalid emails: ${invalid.join(", ")}` },
            { status: 400 }
        );
    }

    // Verify the caller is an admin of this group
    const { data: callerMembership } = await supabaseAdmin
        .from("group_members")
        .select("role")
        .eq("group_id", group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!callerMembership) {
        return NextResponse.json({ error: "You are not a member of this group" }, { status: 403 });
    }
    if (callerMembership.role !== "admin") {
        return NextResponse.json({ error: "Only group admins can invite members" }, { status: 403 });
    }

    // Fetch the group for name + invite_code
    const { data: group, error: groupErr } = await supabaseAdmin
        .from("groups")
        .select("id, name, invite_code")
        .eq("id", group_id)
        .single();

    if (groupErr || !group) {
        return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    // Fetch the inviter's profile for the email body
    const { data: inviterProfile } = await supabaseAdmin
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .single();

    const inviterName = inviterProfile?.full_name ?? inviterProfile?.email ?? "Someone";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const joinUrl = `${appUrl}/join/${group.invite_code}`;

    // Process each email independently
    const results = await Promise.allSettled(
        emails.map(email => processInvite({ email, group, joinUrl, inviterName }))
    );

    const succeeded = results
        .filter(r => r.status === "fulfilled")
        .map(r => (r as PromiseFulfilledResult<InviteResult>).value);

    const failed = results
        .filter(r => r.status === "rejected")
        .map(r => (r as PromiseRejectedResult).reason?.message ?? "Unknown error");

    return NextResponse.json({
        invited: succeeded,
        errors: failed.length ? failed : undefined,
        summary: {
            total: emails.length,
            succeeded: succeeded.length,
            failed: failed.length,
        },
        join_url: joinUrl,
    }, { status: 201 });
}

// ─── GET /api/groups/invite?group_id=xxx ─────────────────────────────────────
// Returns the current invite link for a group (regenerate-safe)
export async function GET(req: NextRequest) {
    const db = await supabaseServer();
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const group_id = req.nextUrl.searchParams.get("group_id");
    if (!group_id) {
        return NextResponse.json({ error: "group_id is required" }, { status: 400 });
    }

    // Verify membership
    const { data: membership } = await supabaseAdmin
        .from("group_members")
        .select("id")
        .eq("group_id", group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!membership) {
        return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });
    }

    const { data: group, error: groupErr } = await supabaseAdmin
        .from("groups")
        .select("id, name, invite_code")
        .eq("id", group_id)
        .single();

    if (groupErr || !group) {
        return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    return NextResponse.json({
        invite_code: group.invite_code,
        join_url: `${appUrl}/join/${group.invite_code}`,
        group_name: group.name,
    });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface InviteResult {
    email: string;
    status: "added" | "already_member" | "invite_sent";
}

async function processInvite({
    email,
    group,
    joinUrl,
    inviterName,
}: {
    email: string;
    group: { id: string; name: string; invite_code: string };
    joinUrl: string;
    inviterName: string;
}): Promise<InviteResult> {
    // Check if this email already has an account
    const { data: existingProfile } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .eq("email", email.toLowerCase())
        .maybeSingle();

    if (existingProfile) {
        // User exists — check if already a member
        const { data: existingMember } = await supabaseAdmin
            .from("group_members")
            .select("id, status")
            .eq("group_id", group.id)
            .eq("user_id", existingProfile.id)
            .maybeSingle();

        if (existingMember?.status === "active") {
            return { email, status: "already_member" };
        }

        if (existingMember?.status === "removed") {
            // Re-activate
            await supabaseAdmin
                .from("group_members")
                .update({ status: "active" })
                .eq("id", existingMember.id);
        } else {
            // New member row
            await supabaseAdmin.from("group_members").insert({
                group_id: group.id,
                user_id: existingProfile.id,
                role: "member",
            });
        }

        return { email, status: "added" };
    }

    // User doesn't exist — send invite email via Supabase
    // They'll sign up and then use the join link
    const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
        redirectTo: joinUrl,
        data: {
            invited_to_group: group.id,
            group_name: group.name,
            invited_by: inviterName,
        },
    });

    if (error) throw new Error(`Failed to invite ${email}: ${error.message}`);

    return { email, status: "invite_sent" };
}