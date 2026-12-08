// ============================================================
//  M2.t-serveur · T38 / R9 (12.11.2026) — Deutsche Bahn, Maßnahme M2 : « Nur vertragskonforme
//  Leistungen abrechnen ». Aucune facture ne se rattache (bestaetigen / zeitraumZuordnen) à un
//  Baustellenkasten qui n'a AUCUN Leistungsnachweis ACCEPTÉ (lnRecAkzeptiert : geprueft / whatsapp / excel).
//  DERRIÈRE L'INTERRUPTEUR read_from["db:pflichten"] = "ein" (valeur du concept T38, la même que la migration
//  20261112431100 côté serveur : UNE valeur allume les deux parties de R9), STANDARD AUS (AUS = l'app d'aujourd'hui à
//  l'identique). Fiche : docs/schalter/db-pflichten.md.
//  Kasten = `<semaine>|<bloc>` (clé de state:rechnungzuordnung) ; LN = `<semaine>|<bloc>|<jour>` ou
//  `<semaine>|<bloc>|box` (clés de state:ln).
// ============================================================
import { lnRecAkzeptiert } from "./logic.js";
import { readFromKarte } from "../../data/backendFlag.js";

export const DB_PFLICHTEN = "db:pflichten";

/** T38 : l'interrupteur, « ein » exactement (absent, « an », toute autre valeur : AUS). */
export function dbPflichtenAn(karte) {
  let k = karte;
  if (k === undefined) {
    try { k = readFromKarte(); } catch { return false; }   // carte illisible (stockage absent, banc sans config) : AUS = aujourd'hui
  }
  return !!k && k[DB_PFLICHTEN] === "ein";
}

/** R9, écran (Wochenbilanz « RE setzen ✓ ») : le motif qui grise le bouton d'un jour sans LN, ou null.
 *  Même règle que le déclencheur serveur trg_05_db_pflichten_re_ln (v1 : la case LN du jour). */
export function reOhneLnGrund(tag, karte) {
  if (!dbPflichtenAn(karte)) return null;
  return tag && tag.ln ? null : "Rechnungsfreigabe erst mit Leistungsnachweis (LN) des Tages.";
}

/** M3 AUDIT C7 (08.12.2026) — LE LN NUMÉRIQUE OU BÜRO ACCEPTÉ AU POSTFACH COUVRE SON KASTEN.
 *  R9 ne lisait que state:ln (dépôt de fichier accepté) : un LN de la Dokumentenablage (numérique, Büro, papier
 *  rattaché) accepté au Postfach (`dokumentAblage.akzeptieren`, décision « angenommen ») ne couvrait rien, et la
 *  facture de son chantier était refusée. Règle : un document LN (`LNW-…`) rangé sous ce Kasten (`baustelle`, ou
 *  l'un de ses `baustellen`), ni archivé ni refusé, dont la DERNIÈRE décision d'examen de sa chaîne
 *  (« angenommen » / « korrektur_angefordert », par horodatage) est « angenommen ». Une acceptation reprise
 *  (korrektur_angefordert après elle) ne couvre plus. Même règle au serveur : trg_05 (migration 20261208120000). */
export function kastenHatAngenommenesDokument(dokumente, kastenKey) {
  const k = String(kastenKey || "").trim();
  if (!k || !Array.isArray(dokumente)) return false;
  const proKette = new Map();
  for (const d of dokumente) {
    if (!d || typeof d !== "object" || !String(d.vorlage || "").startsWith("LNW-")) continue;
    if (d.zustand === "archiviert" || d.zustand === "abgelehnt") continue;
    const unter = String(d.baustelle || "").trim() === k || (Array.isArray(d.baustellen) && d.baustellen.some((b) => String(b || "").trim() === k));
    if (!unter) continue;
    const kette = String(d.wurzel || d.id || "");
    for (const e of Array.isArray(d.entscheidungen) ? d.entscheidungen : []) {
      if (!e || (e.art !== "angenommen" && e.art !== "korrektur_angefordert")) continue;
      const alt = proKette.get(kette);
      if (!alt || String(e.am || "") >= String(alt.am || "")) proKette.set(kette, e);
    }
  }
  return [...proKette.values()].some((e) => e.art === "angenommen");
}

/** Le Kasten porte-t-il au moins un LN accepté ? (state:ln ; et, M3 AUDIT C7, les documents acceptés au Postfach) */
export function kastenHatAkzeptiertenLn(lnState, kastenKey, dokumente = null) {
  if (!kastenKey) return false;
  if (kastenHatAngenommenesDokument(dokumente, kastenKey)) return true;
  if (!lnState || typeof lnState !== "object") return false;
  const prefix = `${kastenKey}|`;
  return Object.keys(lnState).some((k) => k.startsWith(prefix) && lnRecAkzeptiert(lnState[k]));
}

/** Les Kästen de `keys` SANS LN accepté (vide = tout est couvert). */
export function kaestenOhneLn(lnState, keys, dokumente = null) {
  return (keys || []).filter((k) => !kastenHatAkzeptiertenLn(lnState, k, dokumente));
}

/** M3 AUDIT C10 : une clé de Kasten `<semaine>|<bloc>` lisible — « KW 01.09–07.09.26, Kasten 3 » (bloc compté depuis 1). */
export function kastenLesbar(key, titel = null) {
  const t = titel && String(titel).trim();
  const m = /^(.+)\|(\d+)$/.exec(String(key || "").trim());
  const wo = m ? `Woche ${m[1]}, Kasten ${Number(m[2]) + 1}` : String(key || "");
  return t ? `${t} (${wo})` : wo;
}
export const R9_TEXT = "Keine Rechnung ohne akzeptierten Leistungsnachweis (R9)";

/** R9 : lève une erreur lisible si l'interrupteur est ON et qu'un Kasten n'a pas de LN accepté.
 *  `lnLesen` rend la carte state:ln (injecté : le repository LN, lu à l'appel) ; `dokLesen` (M3 AUDIT C7, facultatif)
 *  la liste des documents (dokumentAblage.liste) — illisible : on juge sur state:ln seul, comme avant.
 *  Interrupteur AUS : ne lit rien. */
export async function rechnungLnPflichtPruefen(keys, lnLesen, dokLesen = null) {
  if (!dbPflichtenAn()) return;   // « ein » seulement ; carte illisible = AUS (dbPflichtenAn)
  const ohne = await rechnungLnPflichtOhne(keys, lnLesen, dokLesen);
  if (ohne.length) {
    throw Object.assign(new Error(`Keine Rechnung ohne akzeptierten Leistungsnachweis (R9) : ${ohne.join(", ")}`),
      { code: "R9_OHNE_LN", kaesten: ohne });
  }
}

/** Les Kästen de `keys` que R9 refuse (vide sous AUS ou tout couvert). Ne jette pas sur une liste de documents illisible. */
export async function rechnungLnPflichtOhne(keys, lnLesen, dokLesen = null) {
  if (!dbPflichtenAn()) return [];
  let doks = null;
  if (typeof dokLesen === "function") { try { doks = await dokLesen(); } catch { doks = null; } }
  return kaestenOhneLn(await lnLesen(), keys, doks);
}
