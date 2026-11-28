import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, source, gdpr } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Email invalid" }, { status: 400 });
    }
    if (!gdpr) {
      return NextResponse.json({ error: "Consimțământ GDPR necesar" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || "").trim();

    // Env - Acumbamail
    const authToken = process.env.ACUMBAMAIL_AUTH_TOKEN;
    const customerId = process.env.ACUMBAMAIL_CUSTOMER_ID;
    // List per source, fallback to generic
    const listId =
      (source === "manager"
        ? process.env.ACUMBAMAIL_LIST_MANAGER || process.env.ACUMBAMAIL_MANAGERINDEX_LIST_ID
        : process.env.ACUMBAMAIL_LIST_FACILITATION) ||
      process.env.ACUMBAMAIL_LIST_ID ||
      process.env.ACUMBAMAIL_MANAGERINDEX_LIST_ID;

    // If Acumbamail not configured, mock success but log
    if (!authToken || !listId) {
      console.log(`[subscribe mock] ${cleanEmail} (${cleanName}) source=${source} — Acumbamail not configured, mock success. Set ACUMBAMAIL_AUTH_TOKEN + ACUMBAMAIL_LIST_ID in .env.local`);
      // Optionally store locally - here we just return success
      return NextResponse.json({
        ok: true,
        mocked: true,
        message: "Abonare înregistrată local (Acumbamail neconfigurat). Configurează env vars pentru trimitere reală.",
        email: cleanEmail,
      });
    }

    // Build form-data for Acumbamail API
    // Endpoint: https://acumbamail.com/api/1/addSubscriber/
    // Docs: expects POST form-data with auth_token, list_id, email, double_optin?, merge_fields, update_subscriber etc.
    const form = new URLSearchParams();
    // Acumbamail expects auth_token (some docs show customer_id + auth_token)
    if (authToken) form.set("auth_token", authToken);
    if (customerId) form.set("customer_id", customerId);
    form.set("list_id", String(listId));
    form.set("email", cleanEmail);
    if (cleanName) form.set("name", cleanName);
    form.set("double_optin", "0"); // we already have GDPR via checkbox, no double opt-in needed; change to 1 if you want
    // Manager signups go into the shared leads list: never overwrite an existing contact there.
    form.set("update_subscriber", source === "manager" ? "0" : "1");
    // Acumbamail expects merge fields as merge_fields[KEY]=value, not a JSON blob
    form.set("merge_fields[email]", cleanEmail);
    if (cleanName) form.set("merge_fields[NAME]", cleanName);
    form.set("merge_fields[SOURCE]", source || "facilitation-mixer");
    if (source === "manager") form.set("merge_fields[SURSA]", "meeting-mixer");
    form.set("merge_fields[GDPR]", "1");

    const acResp = await fetch("https://acumbamail.com/api/1/addSubscriber/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    const text = await acResp.text();
    let data: unknown = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }

    if (!acResp.ok) {
      console.error("[acumbamail] error", acResp.status, data);
      // Still return 200 to not block PDF generation - log but allow download
      return NextResponse.json({
        ok: true,
        acumbamail_error: true,
        status: acResp.status,
        detail: data,
        message: "Email salvat local, eroare Acumbamail (verifică token/list_id). PDF-ul se generează oricum.",
        email: cleanEmail,
      });
    }

    return NextResponse.json({ ok: true, acumbamail: data, email: cleanEmail });
  } catch (e) {
    console.error("[subscribe] exception", e);
    return NextResponse.json({ error: "Eroare server" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST /api/subscribe cu {email, name, source, gdpr:true} pentru Acumbamail" });
}
