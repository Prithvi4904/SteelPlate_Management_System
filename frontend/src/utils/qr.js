export function extractTokenFromQr(rawValue) {
  if (!rawValue) {
    return { token: "", mode: "" };
  }

  const trimmed = rawValue.trim();

  if (/^TOK-/i.test(trimmed)) {
    return { token: trimmed, mode: "serve" };
  }

  try {
    const url = new URL(trimmed);
    const token = url.searchParams.get("token") || "";
    const mode = url.hostname || url.pathname.replaceAll("/", "") || "serve";
    return { token, mode };
  } catch (_error) {
    const tokenMatch = trimmed.match(/TOK-\d+/i);
    return { token: tokenMatch?.[0] || "", mode: "serve" };
  }
}
