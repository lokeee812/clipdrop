import { NextRequest, NextResponse } from "next/server";
import { resolveTikTok } from "@/lib/tiktok";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || typeof (body as { url?: unknown }).url !== "string") {
      return NextResponse.json({ error: "Укажите ссылку TikTok." }, { status: 400 });
    }
    const url = (body as { url: string }).url;
    if (url.length > 2048) return NextResponse.json({ error: "Ссылка слишком длинная." }, { status: 400 });

    const preview = await resolveTikTok(url);
    return NextResponse.json({ preview }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Неизвестная ошибка.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
