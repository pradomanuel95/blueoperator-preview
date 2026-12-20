// Cross-device approval status for /heat-pump-tune-up/.
// GET  /api/heat-pump-status?cid=<contact_id>  -> {"approved": true|false}
// POST /api/heat-pump-status?cid=<contact_id>  -> records the approval (KV fallback only)
//
// Preferred source of truth: if the GHL_PRIVATE_TOKEN secret is configured on the Pages project,
// GET reads the contact's tags live from Hexona (approved when tagged "approved heat pump tune-up").
// Fallback (no token configured): GET reads approved:<cid> from the HEAT_PUMP_KV namespace, and
// POST writes it. Responses never include any contact details.

const CID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const APPROVED_TAG = "approved heat pump tune-up";

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

function getCid(request) {
  const cid = (new URL(request.url).searchParams.get("cid") || "").trim();
  return CID_RE.test(cid) ? cid : "";
}

async function hexonaApproved(cid, token) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch("https://services.leadconnectorhq.com/contacts/" + encodeURIComponent(cid), {
      method: "GET",
      headers: { Authorization: "Bearer " + token, Version: "2021-07-28", Accept: "application/json" },
      signal: ctrl.signal,
    });
    if (res.status === 400 || res.status === 404 || res.status === 422) return { ok: true, approved: false };
    if (!res.ok) return { ok: false };
    const data = await res.json();
    const tags = (data && data.contact && Array.isArray(data.contact.tags)) ? data.contact.tags : [];
    return { ok: true, approved: tags.some((t) => String(t).trim().toLowerCase() === APPROVED_TAG) };
  } catch (e) {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet({ request, env }) {
  const cid = getCid(request);
  if (!cid) return json({ approved: false }, 400);

  if (env.GHL_PRIVATE_TOKEN) {
    const r = await hexonaApproved(cid, env.GHL_PRIVATE_TOKEN);
    // Upstream trouble: answer 502 so the page treats it as "unknown" and keeps its own-device lock.
    if (!r.ok) return json({ approved: false, error: "upstream" }, 502);
    return json({ approved: r.approved });
  }

  if (env.HEAT_PUMP_KV) {
    try {
      const v = await env.HEAT_PUMP_KV.get("approved:" + cid);
      return json({ approved: v === "1" });
    } catch (e) {
      return json({ approved: false, error: "storage" }, 502);
    }
  }

  return json({ approved: false, error: "unconfigured" }, 503);
}

export async function onRequestPost({ request, env }) {
  const cid = getCid(request);
  if (!cid) return json({ approved: false }, 400);
  // With the live Hexona check configured, the Hexona tag is the only source of truth.
  if (env.GHL_PRIVATE_TOKEN) return json({ approved: false, error: "not_used" }, 405);
  if (!env.HEAT_PUMP_KV) return json({ approved: false, error: "unconfigured" }, 503);
  try {
    await env.HEAT_PUMP_KV.put("approved:" + cid, "1");
    return json({ approved: true });
  } catch (e) {
    return json({ approved: false, error: "storage" }, 502);
  }
}
