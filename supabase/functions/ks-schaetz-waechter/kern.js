// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026) — LE NOYAU DU GARDIEN SERVEUR « ks-schaetz-waechter ».
//  JS pur, SANS import : le même fichier est chargé par l'edge (Deno, index.ts) et par le banc (vitest + PGlite).
//
//  ① L'INTERRUPTEUR D'ABORD. `app_config.read_from` est lu AU MOMENT de l'exécution, et c'est la SEULE lecture
//     tant que `read_from["kraftstoff:alarm_server"]` ne vaut pas exactement "an" (même contrat que
//     backendFlag.schalterAn / schalterKarte.schalterAn : une carte illisible = {} = AUS). Sous AUS : rien d'autre
//     n'est lu, rien n'est écrit, la réponse est { aus: true } — l'écran pose la cloche comme aujourd'hui.
//  ② SOUS AN : les sources sont bâties par `quellenBauen({ karte, heuteIsoTag })` (chaque source relue selon le MÊME
//     interrupteur de domaine que l'app, `karte` en main), puis `lauf` (= schaetzLauf.js, la colle de l'écran) et
//     `fuehren` (= rpc public.ks_schaetz_glocken_fuehren, migration 20261112402140, qui relit l'interrupteur).
//     Une source qui manque → AUCUNE écriture (comme l'écran : `bereit: false`).
//  ÉTAT 24.12 : les 8 sources sont branchées (serverQuellen.js), planung=tables comprise (lecture seule).
//  ④ LE COMPTE RENDU (`melden`) : « gelaufen » seulement si la base a pris le lot. C'est ce qui fait taire l'écran
//     (ks_schaetz_server_laeuft, 20261224008400) ; un passage sans source ou refusé ne le fait pas.
//  Sans `quellenBauen`, sous AN, le gardien rend { aus: false, bereit: false } et n'écrit RIEN.
//  L'horloge et la porte HMAC (étape 6) : migration 20261224008400, index.ts. Pas d'horloge ici.
// ============================================================
export const SCHALTER = "kraftstoff:alarm_server";
export const FUNKTION_VERSION = "ks-schaetz-waechter 2026-12-24.3 (8 sources, planung=tables ; horloge HMAC ; passage à blanc)";

/** La carte telle que l'app la voit : un objet, sinon {} (illisible = AUS). */
export function karteNorm(k) {
  return k && typeof k === "object" && !Array.isArray(k) ? k : {};
}

/** Même contrat que schalterAn(SCHALTER) dans l'app : vrai seulement si la carte dit « an ». */
export function alarmServerAn(karte) {
  return karteNorm(karte)[SCHALTER] === "an";
}

/** Un passage. `karteLesen` : () => carte (lecture de app_config.read_from). Le reste n'est appelé que sous AN. */
export async function waechterLauf({ karteLesen, quellenBauen = null, lauf = null, fuehren = null, heuteIsoTag = "", leserSetzen = null, melden = null } = {}) {
  let karte;
  try { karte = karteNorm(await karteLesen()); } catch { return { aus: true, grund: "read_from nicht lesbar" }; }
  if (!alarmServerAn(karte)) return { aus: true };
  if (typeof quellenBauen !== "function" || typeof lauf !== "function" || typeof fuehren !== "function") {
    return { aus: false, bereit: false, grund: "T40 e5 : Quellen nicht angeschlossen" };
  }
  // ③ LES INTERRUPTEURS DE LA RÈGLE. La règle lit des interrupteurs PENDANT le calcul (schalterKarte.js : vertrag,
  //    lohn ohne_pause_schicht, einsatzsteuerung…). Dans l'app, backendFlag pose son lecteur ; ici, c'est la carte lue
  //    À CETTE exécution qui est posée (sinon tout serait AUS côté serveur et le calcul différerait de l'écran).
  if (typeof leserSetzen === "function") leserSetzen(() => karte);
  const r = await lauf({ quellen: quellenBauen({ karte, heuteIsoTag }), heuteIsoTag });
  if (!r || !r.bereit) { await sagen(melden, false, "quelle_fehlt"); return { aus: false, bereit: false, fehlt: (r && r.fehlt) || null }; }
  const ergebnis = await fuehren({ lot: r.lot, jeWoche: r.jeWoche });
  const ok = !!ergebnis && !ergebnis.aus && !ergebnis.fehler;
  await sagen(melden, ok, ok ? "gelaufen" : "abgelehnt");
  return { aus: false, bereit: true, wochen: r.wochen || [], ergebnis };
}

/** PASSAGE À BLANC (24.12) : ce que ferait le premier passage, EN NOMBRES, sans rien écrire (ni cloche, ni compte
 *  rendu). Il vaut aussi clé AUS : la règle calcule comme si elle était « an ». Aucun nom, texte ni identifiant ne sort.
 *  `empfaenger(an)` = rpc glocke_empfaenger ; `bestand()` = les cloches de ce type déjà en base. */
export async function waechterProbe({ karteLesen, quellenBauen, lauf, empfaenger, bestand, heuteIsoTag = "", leserSetzen = null } = {}) {
  const karte = { ...karteNorm(await karteLesen()), [SCHALTER]: "an" };
  if (typeof leserSetzen === "function") leserSetzen(() => karte);
  const r = await lauf({ quellen: quellenBauen({ karte, heuteIsoTag }), heuteIsoTag });
  if (!r || !r.bereit) return { trocken: true, bereit: false, fehlt: (r && r.fehlt) || null };
  const soll = new Map();
  let ohneEmpfaenger = 0;
  for (const g of r.lot || []) {
    const ids = (await empfaenger(g.an)) || [];
    if (!ids.length) ohneEmpfaenger += 1;
    for (const e of ids) soll.set(`${e}|${g.id}`, e);
  }
  const da = (await bestand()) || [];
  const offen = new Set(da.filter((n) => !n.zurueckgezogen_am).map((n) => `${n.empfaenger_id}|${n.quelle_id}`));
  const neu = [...soll].filter(([paar]) => !offen.has(paar));
  const praefixe = (r.jeWoche || []).map((w) => w.praefix).filter(Boolean);
  const zurueck = [...offen].filter((paar) => !soll.has(paar) && praefixe.some((v) => String(paar.split("|")[1]).startsWith(v)));
  return {
    trocken: true, bereit: true,
    wochen: (r.wochen || []).length,
    alarme: (r.lot || []).length,
    alarme_ohne_empfaenger: ohneEmpfaenger,
    personen: new Set(soll.values()).size,
    glocken_neu: neu.length,
    personen_neu: new Set(neu.map(([, e]) => e)).size,
    glocken_schon_offen: soll.size - neu.length,
    glocken_zurueckgezogen: zurueck.length,
  };
}

/** Le compte rendu est « au mieux » : tombé, l'écran garde la cloche, rien d'autre ne change. */
async function sagen(melden, ok, grund) {
  if (typeof melden !== "function") return;
  try { await melden(ok, grund); } catch { /* sans compte rendu, l'écran reste le porteur */ }
}

/** Le jour de Berlin (AAAA-MM-JJ) d'un instant : la semaine du jour est celle de l'écran à Berlin. */
export function berlinTag(jetzt = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
}
