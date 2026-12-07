type Field = "name" | "email" | "need" | "timing";

const limits: Record<Field, number> = {
  name: 80,
  email: 120,
  need: 2000,
  timing: 120,
};

function readField(value: unknown, field: Field) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, limits[field]);
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin" && site !== "none") {
    return Response.json({ ok: false, field: "form" }, { status: 403 });
  }

  const raw = await request.text();
  if (raw.length > 8000) {
    return Response.json({ ok: false, field: "form" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, field: "form" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, field: "form" }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const name = readField(record.name, "name");
  const email = readField(record.email, "email");
  const need = readField(record.need, "need");
  const timing = readField(record.timing, "timing");

  const invalid = (field: Field) =>
    Response.json({ ok: false, field }, { status: 400 });

  if (name.length === 0) return invalid("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid("email");
  if (need.length === 0) return invalid("need");
  if (timing.length === 0) return invalid("timing");

  return Response.json({ ok: true });
}
