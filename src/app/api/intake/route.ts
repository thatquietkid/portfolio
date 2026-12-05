/**
 * POST /api/intake — receives a "tell me your problem" brief and forwards it
 * to Nitin's Telegram via the bot. Secrets come from env vars only:
 *   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 */

type Brief = {
  path: "hiring" | "building";
  problem: string;
  meet: "pick" | "link";
  date?: string;
  time?: string;
  timezone?: string;
  name: string;
  email: string;
  website?: string; // honeypot: real visitors never fill this
};

const LIMITS = { problem: 2000, name: 100, email: 200, tz: 64 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Best-effort rate limit: 5 briefs per IP per 10 minutes, per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function validate(body: unknown): Brief | string {
  if (!body || typeof body !== "object") return "invalid request";
  const b = body as Record<string, unknown>;
  const brief: Brief = {
    path: b.path === "hiring" ? "hiring" : "building",
    problem: str(b.problem, LIMITS.problem),
    meet: b.meet === "link" ? "link" : "pick",
    date: str(b.date, 10),
    time: str(b.time, 5),
    timezone: str(b.timezone, LIMITS.tz),
    name: str(b.name, LIMITS.name),
    email: str(b.email, LIMITS.email),
    website: str(b.website, 200),
  };
  if (brief.problem.length < 10) return "please describe the problem in a sentence or two";
  if (!brief.name) return "name is required";
  if (!EMAIL_RE.test(brief.email)) return "that email doesn't look right";
  if (brief.meet === "pick") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(brief.date ?? "") || !/^\d{2}:\d{2}$/.test(brief.time ?? "")) {
      return "pick a date and a time";
    }
  }
  return brief;
}

function format(b: Brief): string {
  const when =
    b.meet === "pick"
      ? `📅 <b>${esc(b.date!)} at ${esc(b.time!)}</b> (${esc(b.timezone || "timezone unknown")})`
      : "🔗 wants your booking link";
  return [
    `🆕 <b>New ${b.path === "hiring" ? "hiring enquiry" : "problem brief"}</b>`,
    "",
    `👤 ${esc(b.name)}`,
    `✉️ ${esc(b.email)}`,
    when,
    "",
    `<b>${b.path === "hiring" ? "Role / team" : "Problem"}:</b>`,
    esc(b.problem),
  ].join("\n");
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return Response.json({ ok: false, error: "intake is not configured yet" }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "too many messages, try again in a few minutes" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid request" }, { status: 400 });
  }

  const brief = validate(body);
  if (typeof brief === "string") {
    return Response.json({ ok: false, error: brief }, { status: 400 });
  }
  // Honeypot tripped: pretend success so bots learn nothing.
  if (brief.website) return Response.json({ ok: true });

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: format(brief),
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("telegram sendMessage failed", res.status, await res.text());
      return Response.json({ ok: false, error: "couldn't deliver right now" }, { status: 502 });
    }
  } catch (err) {
    console.error("telegram sendMessage error", err);
    return Response.json({ ok: false, error: "couldn't deliver right now" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
