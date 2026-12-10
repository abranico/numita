import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");

  // Solo permitimos rutas internas relativas para evitar open redirects
  const next =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/app";

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        if (data.user) {
          const fullName =
            (data.user.user_metadata?.full_name as string | undefined) ||
            (data.user.user_metadata?.name as string | undefined) ||
            (data.user.user_metadata?.display_name as string | undefined) ||
            data.user.email?.split("@")[0] ||
            "Estudiante LSA";

          await supabase
            .from("profiles")
            .upsert(
              {
                id: data.user.id,
                display_name: fullName,
              },
              { onConflict: "id" }
            );
        }
        const forwardedHost = request.headers.get("x-forwarded-host");
        const isLocalEnv = process.env.NODE_ENV === "development";

        if (isLocalEnv) {
          return NextResponse.redirect(`${origin}${next}`);
        }
        if (forwardedHost) {
          return NextResponse.redirect(`https://${forwardedHost}${next}`);
        }
        return NextResponse.redirect(`${origin}${next}`);
      }
    } catch {
      // Si falla el intercambio de código, redirigimos a la landing
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
