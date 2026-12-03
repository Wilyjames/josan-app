#!/usr/bin/env node
// ============================================================
//  M12 (03.12) — OF-2 : ESSAIS DE L'EDGE ln-mail SUR STAGING (lecture + Testmail ; jamais « senden »).
//  Variables (jamais affichées) : STAGING_URL = https://<ref>.supabase.co ; STAGING_JWT = jeton de session d'un
//  compte de TEST Leitung (sonder.ln_mail_senden). Refuse toute URL qui n'est pas *.supabase.co.
//    node scripts/of2-of3-staging/3-edge.mjs testmail <absender>      → Testmail d'un Absender de test
//    node scripts/of2-of3-staging/3-edge.mjs vorschau <projekt_key> [JJJJ-MM-TT]   → aperçu (n'envoie rien)
//    node scripts/of2-of3-staging/3-edge.mjs eingang                  → lit les retours des boîtes
//  La sortie est MASQUÉE : pas d'adresse, pas de texte, pas d'objet — des comptes, des codes, des oui/non.
// ============================================================
const [, , aktion, a1, a2] = process.argv;
const url = String(process.env.STAGING_URL || "").replace(/\/+$/, "");
const jwt = String(process.env.STAGING_JWT || "");
const stop = (m) => { console.error(m); process.exit(2); };
if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)) stop("STAGING_URL fehlt oder hat nicht die Form https://<ref>.supabase.co");
if (!jwt) stop("STAGING_JWT fehlt (Sitzungs-Token eines Test-Kontos Leitung)");
if (process.env.PROD_REF && url.includes(process.env.PROD_REF)) stop("Das ist die Prod-URL — abgebrochen.");

const body = aktion === "testmail" && a1 ? { aktion, adresse: a1 }
  : aktion === "vorschau" && a1 ? { aktion, projekt_key: a1, ...(a2 ? { tag: a2 } : {}) }
  : aktion === "eingang" ? { aktion } : null;
if (!body) stop("Aufruf: testmail <absender> | vorschau <projekt_key> [tag] | eingang");

const r = await fetch(`${url}/functions/v1/ln-mail`, { method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` }, body: JSON.stringify(body) });
const j = await r.json().catch(() => ({}));
const zahl = (x) => (Array.isArray(x) ? x.length : 0);
const aus = { http: r.status, ok: j.ok === true, grund: j.grund ?? null };
if (aktion === "vorschau") {
  const v = j.vorschau;
  Object.assign(aus, { eingerichtet: j.eingerichtet ?? null, periode: j.periode?.schluessel ?? null,
    lns: zahl(j.lns), lns_freigegeben: (j.lns || []).filter((l) => l.freigegeben).length, abgewiesen: zahl(j.abgewiesen),
    vorschau: v ? { anzahl: v.anzahl, an: zahl(v.empfaenger?.an), cc: zahl(v.empfaenger?.cc), bcc: zahl(v.empfaenger?.bcc),
      betreff_mit_ln_nummer: /\[LN [A-Z]-\d{4}-\d{4,}\]/.test(String(v.betreff || "")), text_laenge: String(v.text || "").length } : null });
}
if (aktion === "eingang") Object.assign(aus, { neu: j.neu ?? null, abgelehnt: j.abgelehnt ?? null });
console.log(JSON.stringify(aus, null, 2));
process.exit(r.ok ? 0 : 1);
