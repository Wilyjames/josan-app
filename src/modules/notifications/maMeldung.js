// ============================================================
//  30.10.2026 · K3-FIX-W1G-NOTFALL (Audit 01-B2) — NOTFALL, PROBLEM UND
//  ABSAGE DES MITARBEITERS LÄUTEN DIE GLOCKE.
//
//  DER BEFUND. Die drei Knöpfe der MA-App („📍 Meinen Standort senden“,
//  „⚠ Problem auf dieser Baustelle melden“, „✋ Kann nicht — Einsatzleitung
//  informieren“) schrieben nur eine Zeile in `state:msgs`. Keine Glocke, kein
//  Push: die Einsatzleitung sah den Notfall erst, wenn sie die Mitteilungen
//  zufällig öffnete. Der Toast sagte trotzdem „Einsatzleitung & Cockpit sind
//  informiert“.
//
//  WER BENACHRICHTIGT WIRD — AUS DEN RECHTEN, NICHT AUS DEM CODE. Die Profile,
//  die den Einsatzplan schreiben dürfen (`schreiben.plan`: `role_permissions`,
//  sonst die Überschreibung der Stammdaten, sonst der Standard des Bereichs).
//  Sie planen um; sie sind die Einsatzleitung. Wird einem Profil das Recht
//  entzogen, schweigt seine Glocke am selben Tag, ohne Änderung am Code.
//
//  PUSH. Jede Zeile der Glocken-Tabelle geht über `push-dispatch` an die
//  Geräte ihres Empfängers; der Notfall mit Dringlichkeit `kritisch` (high).
//
//  30.10.2026 · QCM Q-140 (N1) — UND DER SAKRA. « Urgence sur chantier :
//  prévenir aussi le Sakra » (Entscheid a). Der Notfall — und nur er — geht
//  zusätzlich an den Sakra DERSELBEN Schicht, unter seiner eigenen Adresse
//  `ma:<id>`. Wer das ist, sagt `woche.js#sakraOf` über `notfallSakra.js`;
//  dieses Modul kennt weiterhin kein einziges Profil und keine Funktion.
//  Der Teamleiter bleibt draußen: Q-141 (N2) sagt « Laisser ; vous pouvez
//  rendre le droit à l'écran Droits » — ein Recht, keine Glocke im Code.
//
//  DER TOAST. Er verspricht nur, was geschehen ist: `maMeldungSenden` sagt, ob
//  die Glocke angekommen ist; sonst steht die Meldung nur im Chat.
// ============================================================
import { schreibRollen, schreibRechteAktuell, istProfil } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";
import { anrufHref } from "../../lib/kontakt.js";

export const MA_MELDUNG_PRAEFIX = "ma-meldung:";

/** Die drei Wege: Glocken-Typ, Priorität und Titel. */
export const MA_MELDUNG_ARTEN = Object.freeze({
  notfall: { typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort", anSakra: true },
  problem: { typ: "ma_problem", prioritaet: "wichtig", titel: "⚠ Problem auf der Baustelle" },
  absage: { typ: "ma_absage", prioritaet: "wichtig", titel: "✋ Absage einer Schicht" },
});

/** Die Profile, die eine Meldung des Mitarbeiters erreicht: wer den
 *  Einsatzplan schreibt. `rechte` = Überschreibung der Stammdaten (optional). */
export function maMeldungEmpfaenger(rechte = schreibRechteAktuell()) {
  return [...new Set(schreibRollen("plan", rechte).filter(istProfil))].sort();
}

/** Die Glocken einer Meldung, eine je Empfänger. Die Id ist abgeleitet
 *  (Meldung × Adresse): ein zweiter Versuch läutet nicht doppelt.
 *  `[]` ohne Art, ohne Meldungs-Id, ohne Text oder ohne Empfänger. */
/** 06.11.2026 · lot « anrufen » — QUI APPELER DEPUIS LA CLOCHE. Le Melder
 *  (`{ name, tel }`) voyage avec les glocken de sa Meldung adressées à la
 *  DISPO (`dispo:<rolle>`) : l'Einsatzleitung le rappelle d'un geste
 *  (`NotificationCenter`, bouton tel:).
 *  DONNÉE PERSONNELLE (condition 4 du coordinateur) : le numéro ne part
 *  JAMAIS vers un compte de Mitarbeiter — ni `ma:<id>` (le Sakra), ni
 *  `konto:`. Seulement à la Dispo, qui le voit déjà dans les Stammdaten.
 *  Sans numéro joignable (`anrufHref`), rien n'est ajouté. */
export function anrufenFuer(melder) {
  const tel = clean(melder && melder.tel);
  return anrufHref(tel) ? [{ name: clean(melder && melder.name), tel }] : null;
}
/** Seule une adresse Dispo reçoit le numéro du Melder. */
export const anrufenErlaubt = (an) => /^dispo:./.test(String(an || ""));

export function maMeldungNotifs(art, { msgId, text, rollen, sakra, melder } = {}) {
  const a = MA_MELDUNG_ARTEN[art];
  const id = clean(msgId);
  const t = clean(text);
  if (!a || !id || !t) return [];
  const adressen = (rollen || []).filter(Boolean).map((r) => "dispo:" + r);
  // Q-140 (N1) · « Urgence sur chantier : prévenir aussi le Sakra » — und nur
  // sie: Problem und Absage bleiben bei denen, die umplanen. Der Sakra kommt
  // als EIGENE Adresse dazu, mit derselben Id-Regel wie die anderen; ohne
  // ihn ist die Liste Zeile für Zeile die alte.
  const sakraId = a.anSakra ? clean(sakra && sakra.id) : "";
  if (sakraId) adressen.push("ma:" + sakraId);
  const anrufen = anrufenFuer(melder);
  return adressen.map((an) => ({
    id: `${MA_MELDUNG_PRAEFIX}${id}:${an}`,
    an,
    typ: a.typ,
    prioritaet: a.prioritaet,
    titel: a.titel,
    text: t.slice(0, 500),
    ziel: { view: "msgs" },
    ...(anrufen && anrufenErlaubt(an) ? { anrufen } : {}),
  }));
}

// ============================================================
//  06.11.2026 · LAUF 4, lot notfall-sakra (tour 2) — DER NOTRUF WARTET AUF
//  NIEMANDEN.
//
//  Vorher suchte `maMeldungSenden` erst den Sakra (Plan, Woche, Stammdaten)
//  und läutete DANACH. Ein Netz, das nicht antwortet, hielt damit den ganzen
//  Notfall an — auch die Glocke der Einsatzleitung. Jetzt:
//   ① die Glocke der Einsatzleitung geht SOFORT, ohne die Suche abzuwarten ;
//   ② die Suche läuft daneben, mit Frist (`SAKRA_FRIST_MS`). Wird der Sakra
//     rechtzeitig gefunden, bekommt er SEINE Glocke (eigenes Lot: eine
//     abgelehnte Sakra-Adresse reißt die Einsatzleitung nicht mit) ; sonst
//     bleibt es bei der Einsatzleitung, und das steht im Protokoll ;
//   ③ ist der Name mehrdeutig (Rückweg über den Namen, zwei aktive Fiches),
//     wird KEINER der beiden gerufen — die Einsatzleitung liest
//     « Sakra nicht eindeutig » ;
//   ④ hat der Sakra kein App-Konto (der Server leitet `ma:<id>` dann um und
//     sagt es in `umgeleitet`), liest die Einsatzleitung « Sakra ohne
//     App-Konto », damit sie ihn anruft.
// ============================================================
export const SAKRA_FRIST_MS = 8000;

/** `p`, oder eine Ausnahme nach `ms`. Der Zeitgeber hält den Prozess nicht. */
export function mitFrist(p, ms, was = "Frist") {
  let t;
  const ab = new Promise((_, nein) => {
    t = setTimeout(() => nein(Object.assign(new Error(`${was}: keine Antwort nach ${ms} ms`), { frist: true })), ms);
    if (t && typeof t.unref === "function") t.unref();
  });
  return Promise.race([Promise.resolve(p), ab]).finally(() => clearTimeout(t));
}

/** Die Hinweis-Glocke an die Einsatzleitung (eine je Rolle), wenn der Sakra
 *  nicht direkt erreicht werden kann. Eigene, abgeleitete Id. */
export function sakraHinweisNotifs(art, { msgId, text, rollen, grund, name, melder } = {}) {
  const a = MA_MELDUNG_ARTEN[art];
  const id = clean(msgId);
  const satz = SAKRA_HINWEIS[grund];
  if (!a || !id || !satz) return [];
  const t = `${satz}${clean(name) ? ": " + clean(name) : ""} — bitte direkt anrufen. ${clean(text)}`;
  const anrufen = anrufenFuer(melder);
  return (rollen || []).filter(Boolean).map((r) => ({
    id: `${MA_MELDUNG_PRAEFIX}${id}:sakra-${grund}:dispo:${r}`,
    an: "dispo:" + r,
    typ: a.typ,
    prioritaet: a.prioritaet,
    titel: a.titel,
    text: t.slice(0, 500),
    ziel: { view: "msgs" },
    ...(anrufen && anrufenErlaubt("dispo:" + r) ? { anrufen } : {}),
  }));
}
export const SAKRA_HINWEIS = Object.freeze({
  mehrdeutig: "Sakra nicht eindeutig",
  "ohne-konto": "Sakra ohne App-Konto",
});

/** Hat der Server die Glocke `id` umgeleitet oder niemandem zugestellt?
 *  (`glocke_senden` : `umgeleitet` / `ohne_empfaenger`, als `serverBericht`
 *  am Ergebnis von `sendeAlle`.) */
function ohneKonto(ergebnis, id) {
  const b = ergebnis && ergebnis.serverBericht;
  if (!b) return false;
  return [...(b.umgeleitet || []), ...(b.ohne_empfaenger || [])].map(String).includes(String(id));
}

async function standardFinden() {
  const { notfallSakraFinden } = await import("./notfallSakra.js");
  return notfallSakraFinden();
}

/** Die Suche und die Glocke des Sakra — NACH dem Notruf, nie davor. Rend
 *  `true`, wenn der Sakra seine Glocke bekommen hat. Wirft nie. */
async function sakraNachsenden(repo, art, { msgId, text, rollen, finden, frist, melder }) {
  let sak;
  try { sak = await mitFrist(finden(), frist, "Notfall-Sakra"); }
  catch (e) {
    console.warn("[ma] Notfall ging OHNE Sakra an die Einsatzleitung", e);
    return false;
  }
  if (!sak) return false;
  const hinweis = async (grund) => {
    const l = sakraHinweisNotifs(art, { msgId, text, rollen, grund, name: sak.name, melder });
    if (!l.length) return;
    try { await repo.sendeAlle(l); } catch (e) { console.warn("[ma] Notfall-Sakra Hinweis", e); }
  };
  if (sak.mehrdeutig) {
    console.warn("[ma] Notfall-Sakra nicht eindeutig:", sak.name);
    await hinweis("mehrdeutig");
    return false;
  }
  const liste = maMeldungNotifs(art, { msgId, text, rollen: [], sakra: sak, melder });
  if (!liste.length) return false;
  let r;
  try { r = await repo.sendeAlle(liste); }
  catch (e) { console.warn("[ma] Notfall-Sakra", e); return false; }
  if (ohneKonto(r, liste[0].id)) {
    console.warn("[ma] Notfall-Sakra ohne App-Konto:", sak.name);
    await hinweis("ohne-konto");
    return false;
  }
  return true;
}

/** Sendet die Glocken. Rend `true`, wenn sie angekommen sind, sonst `false`
 *  (kein Empfänger, Netz, Server) — nie eine Ausnahme: die Chat-Zeile steht
 *  schon, und der Aufrufer sagt dem Mitarbeiter die Wahrheit.
 *
 *  Q-140 (N1) : wer der Sakra dieser Schicht ist, weiß der Plan, nicht der
 *  Knopf. Der Aufrufer darf ihn nennen (`sakra`, dann EIN Lot wie bisher) ;
 *  nennt er ihn nicht, sucht ihn das Modul — NACH dem Notruf (s. oben).
 *  `finden`, `frist` : die Türen der Bank. `nachlauf(p)` bekommt das
 *  Versprechen der Sakra-Glocke (die App wartet nicht darauf). */
export async function maMeldungSenden(repo, art, { msgId, text, rechte, sakra, finden, frist = SAKRA_FRIST_MS, nachlauf, melder } = {}) {
  const a = MA_MELDUNG_ARTEN[art];
  if (!repo || typeof repo.sendeAlle !== "function") return false;
  let rollen;
  try { rollen = maMeldungEmpfaenger(rechte); }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
  const suchen = !!(a && a.anSakra) && sakra === undefined;
  // Die Suche beginnt sofort — und niemand wartet auf sie.
  const sakraGlocke = suchen
    ? sakraNachsenden(repo, art, { msgId, text, rollen, finden: finden || standardFinden, frist, melder })
    : null;
  if (sakraGlocke && typeof nachlauf === "function") nachlauf(sakraGlocke);
  let liste;
  try { liste = maMeldungNotifs(art, { msgId, text, rollen, sakra: suchen ? null : sakra, melder }); }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
  if (!liste.length) return sakraGlocke ? sakraGlocke : false;
  try { await repo.sendeAlle(liste); return true; }
  catch (e) { console.warn("[ma] Meldung", e); return false; }
}
