// ============================================================
//  Z5 (compte 4) · 23.12.2026 — LE NOUVEAU MITARBEITER, de l'invitation à sa première Schicht finie, dans l'app montée.
//  Le double d'Auth du banc ne connaît que des comptes déjà faits. Ici, en mémoire seulement, ce que fait la fonction
//  `admin-accounts` (list, invite, reinvite) et ce que fait Auth (échange du lien, mot de passe). Rien ne sort de la machine.
// ============================================================
import { PASSWORT } from "./r33/boot-bank/welt.mjs";
import { fakeSession } from "./r33/boot-bank/pgrest.mjs";

const json = (status, o) => ({ status, body: JSON.stringify(o) });
/** Le serveur des comptes, en mémoire. `mails` : les liens « envoyés ». */
export function kontenServer(bank) {
  const mails = [], links = new Map(), offen = new Set(), pw = new Map();
  const als = async (sql, p) => { await bank.db.query("select set_config('request.jwt.claims', '', false)"); return (await bank.db.query(sql, p)).rows; };
  const mailen = (konto, type) => { const th = "th-" + (mails.length + 1); links.set(th, konto); mails.push({ an: konto.email, link: `/?token_hash=${th}&type=${type}` }); };
  const antwort = async ({ method, pfad, body, headers }, rest) => {
    const b = body ? (() => { try { return JSON.parse(body); } catch { return {}; } })() : {};
    if (pfad === "/functions/v1/admin-accounts" && method === "POST") {
      if (b.action === "list") {
        const l = await als("select id, email, role, drole, mitarbeiter_id, aktiv from public.profiles");
        return json(200, { ok: true, accounts: l.map((p) => ({ ...p, confirmed: !offen.has(p.id), lastSignIn: offen.has(p.id) ? null : new Date().toISOString() })), profiles: l });
      }
      if (b.action === "invite") {
        const email = String(b.email || "").trim().toLowerCase();
        const konto = { id: `00000000-0000-4000-8000-00000000c${String(mails.length + 1).padStart(3, "0")}`, email, role: b.role, drole: "mitarbeiter", rolle: "mitarbeiter" };
        await als("insert into auth.users (id, email) values ($1, $2)", [konto.id, email]);
        await als("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, $3, null, $4, true) on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id", [konto.id, email, b.role, b.mitarbeiter_id || null]);
        bank.nutzer.set(email, konto); offen.add(konto.id); mailen(konto, "invite");
        return json(200, { ok: true, userId: konto.id, email, invitedAt: new Date().toISOString(), delivery: "ms_graph", ersetzt: 0 });
      }
      if (b.action === "reinvite") { const k = bank.nutzer.get(String(b.email).toLowerCase()); if (!k) return json(404, { error: "Kein Konto" }); mailen(k, "recovery"); return json(200, { ok: true, email: k.email }); }
      return json(400, { error: "unbekannt" });
    }
    if (pfad === "/auth/v1/verify" && method === "POST") { const k = links.get(b.token_hash); if (!k) return json(403, { code: 403, error_code: "otp_expired", msg: "Email link is invalid or has expired" }); links.delete(b.token_hash); offen.delete(k.id); return json(200, fakeSession(k)); }
    if (pfad === "/auth/v1/user" && method === "PUT") { const sub = rest.subAus(headers.authorization || ""); const k = [...bank.nutzer.values()].find((x) => x.id === sub); if (!k) return json(401, { msg: "invalid JWT" }); if (b.password) pw.set(k.email, b.password); return json(200, fakeSession(k).user); }
    if (pfad === "/auth/v1/token" && b.email && pw.has(String(b.email).toLowerCase()) && b.password !== pw.get(String(b.email).toLowerCase())) return json(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
    if (pfad.startsWith("/functions/v1/")) return json(200, { ok: true });
    return null;
  };
  return { mails, antwort, pw, PASSWORT };
}
