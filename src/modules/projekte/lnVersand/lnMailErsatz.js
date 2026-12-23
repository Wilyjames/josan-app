// ============================================================
//  C2-EINSTELLEN W10 (23.12.2026) — LE RESPONSABLE DES LEISTUNGSNACHWEISE EST ABSENT : LE LN-MANAGEMENT PREND LA SUITE, ET L'APP LE DIT.
//  Clé SERVEUR `ln:mail_ersatz_lnb_1223` (fiche docs/schalter/ln-mail-ersatz-lnb-1223.md), AUS : ln_mail_absender_heute_1223() ne rend rien,
//  aucune adresse n'est marquée, le choix d'hier. PUR : lu par l'edge ln-mail (kern.js) ET par l'écran, une seule règle.
//  Ordre : la personne connectée (envoi à la main) → zuständig → Vertretung → une adresse du LN-Management.
//  Le dernier pas demande que la zuständige ou la Vertretung soit ABSENTE : un réglage manquant ou un Testmail raté reste un défaut visible.
// ============================================================
const klein = (v) => (v == null ? "" : String(v).trim().toLowerCase());
const fern = (a) => a.abwesend === true || a.weg_heute === true;
const bereit = (a) => a.aktiv !== false && a.testmail_ok === true && !fern(a);

/** Pose sur chaque adresse ce que le serveur sait d'aujourd'hui. `heute` : [{ adresse, weg_heute, ln_management }], vide = rien ne change. */
export function heuteSetzen(absender, heute) {
  const liste = Array.isArray(absender) ? absender : [];
  if (!Array.isArray(heute) || !heute.length) return liste;
  const m = new Map(heute.map((h) => [klein(h.adresse), h]));
  return liste.map((a) => { const h = m.get(klein(a.adresse)); return h ? { ...a, weg_heute: h.weg_heute === true, ln_management: h.ln_management === true } : a; });
}

const finden = (liste, x) => (klein(x) ? liste.find((a) => a && a.aktiv !== false && klein(a.adresse) === klein(x)) : undefined);
/** L'adresse du LN-Management qui prend la suite, ou null. */
function ersatzAdresse(liste, einst) {
  const gewaehlt = [finden(liste, einst && einst.zustaendig), finden(liste, einst && einst.vertretung)].filter(Boolean);
  if (!gewaehlt.some(fern)) return null;
  return liste.filter((a) => a && a.ln_management && bereit(a)).map((a) => klein(a.adresse)).sort()[0] || null;
}

/** Le choix de l'expéditeur, Ersatz compris. `waehlen` = absenderWaehlen : la règle d'hier, jamais recopiée. */
export function absenderMitErsatz(waehlen, absender, einst, ich = null) {
  const liste = Array.isArray(absender) ? absender : [];
  if (!liste.some((a) => a && (a.weg_heute || a.ln_management))) return waehlen(absender, einst, ich);
  if (ich) { const r = waehlen(liste, {}, ich); if (r.ok) return r; }   // la personne est là, elle envoie elle-même
  const r = waehlen(liste.map((a) => (a && a.weg_heute ? { ...a, abwesend: true } : a)), einst, null);
  if (r.ok) return r;
  const e = ersatzAdresse(liste, einst);
  return e ? { ok: true, adresse: e, grund: "ln_management" } : r;
}

/** Ce que l'écran dit aujourd'hui, ou null (clé éteinte, ou la zuständige Adresse est là). `absender` : passé par heuteSetzen, testmail_ok posé. */
export function ersatzSatz(absender, einst) {
  const liste = Array.isArray(absender) ? absender : [];
  const z = finden(liste, einst && einst.zustaendig);
  if (!z || z.weg_heute === undefined || !fern(z)) return null;
  const v = finden(liste, einst.vertretung);
  if (v && bereit(v)) return { ok: true, text: `Die zuständige Adresse ist heute abwesend. Es sendet die Vertretung: ${klein(v.adresse)}` };
  const e = ersatzAdresse(liste, einst);
  if (e) return { ok: true, text: `Die zuständige Adresse ist heute abwesend. Es sendet das LN-Management: ${e}` };
  return { ok: false, text: "Die zuständige Adresse ist heute abwesend, und keine andere ist bereit: Heute geht nichts raus. Bitte für das LN-Management eine Adresse eintragen und « Testmail senden » drücken." };
}
