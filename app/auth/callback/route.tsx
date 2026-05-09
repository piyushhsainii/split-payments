import { createClient } from "@/lib/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const errorParam = requestUrl.searchParams.get("error");
    const errorDescription = requestUrl.searchParams.get("error_description");
    const origin = requestUrl.origin;
    const redirectTo = requestUrl.searchParams.get("redirect_to");

    // 1️⃣ OAuth provider error
    if (errorParam) {
        console.error("OAuth provider error:", errorParam, errorDescription);
        return NextResponse.redirect(
            `${origin}/login?error=${encodeURIComponent(
                errorParam,
            )}&message=${encodeURIComponent(
                errorDescription || "Authentication failed",
            )}`,
        );
    }

    console.log("code", code); // ✅ Fixed syntax
    console.log(errorDescription);
    console.log(origin);
    console.log(redirectTo);
    console.log(errorParam);
    // 2️⃣ OAuth code exchange
    if (code) {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
            console.error("Session exchange error:", error);
            const isCodeExpiredOrInvalid =
                error.message?.toLowerCase().includes("expired") ||
                error.message?.toLowerCase().includes("invalid") ||
                error.message?.toLowerCase().includes("already been used") ||
                error.status === 400;

            if (isCodeExpiredOrInvalid) {
                return NextResponse.redirect(
                    `${origin}/login?error=code_expired&message=${encodeURIComponent(
                        "Your login session expired. Please try again.",
                    )}`,
                );
            }
            return NextResponse.redirect(`${origin}/login?error=session_exchange`); // ✅ Fixed
        }

        return NextResponse.redirect(`${origin}/dashboard`); // ✅ Fixed
    }

    // 4️⃣ Fallback redirect
    if (redirectTo) {
        return NextResponse.redirect(`${origin}${redirectTo}`); // ✅ Fixed
    }

    return NextResponse.redirect(`${origin}/login?error=missing_params`); // ✅ Fixed
}

