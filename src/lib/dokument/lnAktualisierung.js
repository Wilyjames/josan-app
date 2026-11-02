// ============================================================
//  R35 · 28.10.2026 — LA SIGNATURE DU MA NE FINIT JAMAIS EN IMPASSE.
//
//  Staging 3.3.1 (B01, puis le retest) : le Wochenplan a VRAIMENT changé après
//  la version que le MA tient. La porte refuse à juste titre (« Der Wochenplan
//  wurde nach dieser Fassung geändert … »), mais personne ne le savait : le
//  MA restait devant un refus, le LN-Management devant rien.
//
//  La chaîne, en trois pas :
//   (a) le MA lit « Der LN wird gerade aktualisiert — das LN-Management ist
//       informiert » — et c'est VRAI, parce que (b) part au même geste ;
//   (b) UNE cloche à l'LN-Management (`dispo:lnb`), d'identifiant STABLE par
//       LN et par version : mille refus du même LN font une cloche, pas mille ;
//       elle mène à « Auf den letzten Stand bringen » ;
//   (c) la version neuve faite, le MA signe tout de suite (le juge de la porte
//       ne voit plus de plan plus récent que la version — fassungStand.js).
//  PUR, hors l'envoi que l'hôte passe (`sende`).
// ============================================================

export const LN_WIRD_AKTUALISIERT = "Der LN wird gerade aktualisiert — das LN-Management ist informiert.";
export const LN_AKTUALISIEREN_TYP = "ln_aktualisieren";

const txt = (v) => String(v == null ? "" : v).trim();

/** L'identifiant de LA cloche d'un LN dépassé : la chaîne (wurzel) et la
 *  version tenue. Une version neuve dépassée à son tour sonne de nouveau. */
export function lnAktualisierungQuelleId(dok) {
  const wurzel = txt(dok && (dok.wurzel || dok.id));
  return wurzel ? `ln-aktualisieren|${wurzel}|v${(dok && dok.version) || 1}` : "";
}

/** La cloche elle-même (forme de `notificationsRepository.sende`). */
export function lnAktualisierungMeldung(dok, { person = null } = {}) {
  const id = lnAktualisierungQuelleId(dok);
  if (!id) return null;
  const wer = txt(person && person.name);
  return {
    id, an: "dispo:lnb", typ: LN_AKTUALISIEREN_TYP, prioritaet: "wichtig",
    titel: "Leistungsnachweis: auf den letzten Stand bringen",
    text: [txt(dok.titel) || txt(dok.baustelle), dok.version ? `Version ${dok.version}` : "",
      "Der Wochenplan wurde nach dieser Fassung geändert",
      wer ? `${wer} wartet auf die neue Fassung zum Unterschreiben` : ""].filter(Boolean).join(" · "),
    ziel: { view: "ln", unteransicht: "vorbereitung", dokumentId: dok.id, wurzel: dok.wurzel || dok.id },
  };
}

/** Le refus que le MA lit : celui de la porte, et la suite. */
export function lnAktualisierungRefus(nein) {
  if (!nein) return nein;
  const text = [txt(nein.text), LN_WIRD_AKTUALISIERT].filter(Boolean).join(" ");
  return { ...nein, text, informiert: true };
}

// ============================================================
//  R3638 · 01.11.2026 — UN REFUS RÉPÉTÉ NE RESONNE PAS.
//  Staging (LN VT2609-B01) : chaque essai refusé repartait par `sende`
//  (glocke_senden, et sa ligne au Verlauf) : une cloche par essai. L'id stable
//  ne suffisait pas (la copie en double écriture rappelle le serveur à chaque
//  envoi). Ici, la source se retient : une fois la cloche d'une Fassung
//  (même id, même personne) partie avec succès, les refus suivants disent
//  « informiert » sans renvoyer, pendant `LN_AKTUALISIEREN_PAUSE_MS` (réglable ;
//  après, un rappel peut repartir, le serveur absorbe l'identique). Une version
//  neuve a un autre id : elle sonne de nouveau. Un envoi en échec n'est pas
//  retenu. La ligne au Verlauf du PREMIER envoi reste.
// ============================================================
export const LN_AKTUALISIEREN_PAUSE_MS = 60 * 60_000;
const gemeldet = new Map();   // quelleId|personne -> ms du dernier envoi réussi
/** Pour les bancs. */
export function _lnAktualisierungVergessen() { gemeldet.clear(); }

/** Le geste : la cloche part (une seule, par son id), puis le refus revient
 *  au MA avec la phrase (a). Un envoi en échec ne ment pas : la phrase dit
 *  alors seulement le refus, sans « informiert ». */
export async function lnAktualisierungFordern(dok, nein, { person = null, sende, jetzt = Date.now(), pauseMs = LN_AKTUALISIEREN_PAUSE_MS } = {}) {
  if (!nein) return null;
  const m = lnAktualisierungMeldung(dok, { person });
  if (!m || typeof sende !== "function") return { refus: nein };
  const merk = `${m.id}|${txt(person && person.name).toLowerCase()}`;   // R70 N5 : je Fassung UND Person (zwei MA auf einem Gerät)
  const zuletzt = gemeldet.get(merk);
  if (zuletzt != null && jetzt - zuletzt >= 0 && jetzt - zuletzt < pauseMs) return { refus: lnAktualisierungRefus(nein), gedrosselt: true };
  try { await sende(m); } catch { return { refus: nein }; }
  gemeldet.set(merk, jetzt);
  return { refus: lnAktualisierungRefus(nein) };
}

/** Ce que l'écran du MA fait d'un LN dépassé (pur ; `pruefe(dok)` est le juge
 *  `fassungUeberholt` de l'hôte) :
 *   - une version PLUS RÉCENTE de la chaîne existe et n'est pas dépassée, elle :
 *     `{ art: "wechseln", id }` — le MA la signe tout de suite (c) ;
 *   - sinon `{ art: "melden", quelleId }` — la cloche (b) et la phrase (a) ;
 *   - rien à faire : `null`. */
export function lnMaWeiter({ dokument = null, kette = [], ueberholt = null, pruefe = () => null } = {}) {
  if (!dokument || !ueberholt) return null;
  const v = Number(dokument.version) || 1;
  const neuere = (Array.isArray(kette) ? kette : [])
    .filter((d) => d && d.id !== dokument.id && (Number(d.version) || 1) > v
      && d.zustand !== "archiviert" && d.zustand !== "abgelehnt")
    .sort((a, b) => (Number(b.version) || 1) - (Number(a.version) || 1))[0] || null;
  if (neuere && !pruefe(neuere)) return { art: "wechseln", id: neuere.id };
  const quelleId = lnAktualisierungQuelleId(neuere || dokument);
  return quelleId ? { art: "melden", quelleId, dokument: neuere || dokument } : null;
}
