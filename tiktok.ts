export type TikTokPreview = {
  kind: "video" | "unknown";
  title: string | null;
  authorName: string | null;
  authorUrl: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  canonicalUrl: string;
};

const ALLOWED_HOSTS = new Set([
  "tiktok.com", "www.tiktok.com", "m.tiktok.com",
  "vm.tiktok.com", "vt.tiktok.com"
]);

export function parseTikTokUrl(input: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(input.trim());
  } catch {
    throw new Error("Вставьте корректную ссылку TikTok.");
  }

  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error("Поддерживаются только HTTPS-ссылки с доменов TikTok.");
  }
  if (parsed.username || parsed.password || parsed.port) {
    throw new Error("Ссылка содержит недопустимые параметры.");
  }
  return parsed;
}

function safeEmbedUrl(html: unknown): string | null {
  if (typeof html !== "string") return null;
  const match = html.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (!match) return null;
  try {
    const url = new URL(match[1]);
    if (url.protocol !== "https:" || !["www.tiktok.com", "tiktok.com"].includes(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function resolveTikTok(input: string): Promise<TikTokPreview> {
  const submitted = parseTikTokUrl(input);
  const endpoint = new URL("https://www.tiktok.com/oembed");
  endpoint.searchParams.set("url", submitted.toString());

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    // The server contacts only TikTok's fixed oEmbed endpoint. It never fetches a
    // user-supplied host or follows a user-controlled media URL.
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
      redirect: "error"
    });
    if (!response.ok) {
      throw new Error(response.status === 404
        ? "Публикация не найдена или недоступна для предпросмотра."
        : "TikTok не смог обработать эту ссылку. Проверьте её и попробуйте ещё раз.");
    }
    const length = Number(response.headers.get("content-length") || 0);
    if (length > 512_000) throw new Error("Ответ TikTok слишком большой.");
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") throw new Error("TikTok вернул некорректные данные.");
    const item = data as Record<string, unknown>;
    const canonicalUrl = typeof item.author_url === "string" ? submitted.toString() : submitted.toString();

    return {
      kind: item.type === "video" ? "video" : "unknown",
      title: typeof item.title === "string" ? item.title : null,
      authorName: typeof item.author_name === "string" ? item.author_name : null,
      authorUrl: typeof item.author_url === "string" ? item.author_url : null,
      thumbnailUrl: typeof item.thumbnail_url === "string" ? item.thumbnail_url : null,
      embedUrl: safeEmbedUrl(item.html),
      canonicalUrl
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("TikTok не ответил вовремя. Попробуйте ещё раз.");
    }
    if (error instanceof Error) throw error;
    throw new Error("Не удалось получить данные публикации.");
  } finally {
    clearTimeout(timeout);
  }
}
