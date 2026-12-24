// ============================================================
//  PUPITRE 1217 · P3 MOTEUR (clé planspiel:pupitre_motor_1217) — le plan des réglages du moteur, sans accès serveur ici.
//   · Ketten (enchaînements, V4) : la Stufe d'une chaîne entière (zwilling_kette_stufe_setzen) ; 0 … 4 (Stufe 5 n'est pas
//     construite) ; chaque membre reste borné par le code de ses pas (wirksam) ; la paie et les lignes « eigen » jamais touchées
//     (le serveur le garantit). Rückgängig : seulement vers une valeur commune lue avant (sinon : « vorher gemischt »).
//   · Netz-Motor (M9) : le brouillon de la Netz-Steuerung (Testmodus, höchste Stufe, Einspruchsfrist, Stufe 0–3 de chaque signal
//     déclencheur), jamais au-dessus du garde-fou de l'élément (Schutz : 1, Lohn : 0) ; « Netz auf Maximum » = chaque signal à son
//     garde-fou, höchste Stufe 3, Testmodus aus. Le cycle et ses refus sont ceux du geste « netz » (Probe → Übernehmen).
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================
import { KETTEN } from "../../../../lib/vernetzung/ketten.gen.js"; import { grundSatz } from "../../../../lib/grundFrei.js";
import { ketteKopf, ketteStufe } from "../../../zwillingRegler/vernetzung/ketteHilfe.js";
import { steuerungElemente, leererEntwurf, entwurfAuswerten } from "../../../tagesbericht/netzSteuerung.js";
import { grundOk, PROJEKTE_DOMAENE } from "./regeln.js";
import { pupitreGen } from "../../lesen/katalogD1Schalter1222.js";   // fix:planspiel_ketten_einzeln_1220 : le Bereich de chaque Ablauf (GEN.ablaeufe[id].d) ; fix:planspiel_katalog_d1_1222 (AUS) : le pupitre d'hier

export const KETTE_MAX = 4;
export const NETZ_MAX = 3;
export const EINSPRUCH_MIN = 1;
export const EINSPRUCH_MAX = 168;

/** Les niveaux propres lus (zwilling_ablauf_stufen_lesen), reconstitués depuis le Steuerpult : { id: { stufe, quelle } }. */
export function stufenAus(pult) {
  const out = {};
  for (const d of (pult && pult.domaenen) || []) for (const a of d.ablaeufe) if (a.eigen && Number.isInteger(a.eigen.stufe)) out[a.id] = { stufe: a.eigen.stufe, quelle: a.eigen.quelle };
  return out;
}

/** Les chaînes : [{ id, titel, glieder, lohn, stufe (commune, null = gemischt ou nicht gesetzt) }], par titre. */
/** fix:planspiel_ketten_einzeln_1220 : un Ablauf est de Projekte d'après GEN ; inconnu de GEN = Projekte (fermé par défaut). */
export function istProjekteAblauf(id, gen = pupitreGen()) {
  const a = gen && gen.ablaeufe && typeof gen.ablaeufe === "object" && Object.prototype.hasOwnProperty.call(gen.ablaeufe, id) ? gen.ablaeufe[id] : null;
  return !(a && typeof a === "object" && typeof a.d === "string" && a.d !== PROJEKTE_DOMAENE);
}

export function kettenZeilen(pult, ketten = KETTEN, ohneProjekte = false, einzeln = false, gen = pupitreGen()) {
  const stufen = stufenAus(pult);
  // fix:planspiel_max_ohne_projekte_1220 : les Abläufe du Bereich Projekte (lus dans le Steuerpult) ; clé AUS : rien de plus dans la ligne
  const projekteIds = new Set();
  if (ohneProjekte === true) for (const d of (pult && pult.domaenen) || []) if (d.id === PROJEKTE_DOMAENE) for (const a of d.ablaeufe) projekteIds.add(a.id);
  return Object.entries(ketten || {}).map(([id, glieder]) => {
    const kopf = ketteKopf(glieder);
    const z = { id, titel: (kopf && kopf.titel) || id, glieder: glieder.filter((g) => !g.paie).length, lohn: glieder.filter((g) => g.paie).length, stufe: ketteStufe(glieder, stufen) };
    if (ohneProjekte === true) z.projekte = glieder.filter((g) => !g.paie && (einzeln === true ? istProjekteAblauf(g.id, gen) : projekteIds.has(g.id))).length;
    return z;
  }).filter((z) => z.glieder > 0).sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}

/** Une chaîne → { ketten: [{ id, titel, von, nach }] } ou null (hors 0–4, déjà posée, sans membre réglable). */
export function kettePlan(zeile, stufe, einzeln = false) {
  if (einzeln === true && zeile && zeile.projekte > 0) return null;   // fix:planspiel_ketten_einzeln_1220 : jamais une Kette qui compte un Ablauf de Projekte
  if (!zeile || zeile.glieder < 1 || !Number.isInteger(stufe) || stufe < 0 || stufe > KETTE_MAX || zeile.stufe === stufe) return null;
  return { ketten: [{ id: zeile.id, titel: zeile.titel, von: zeile.stufe, nach: stufe }] };
}

/** « Alle Ketten auf Maximum » : chaque chaîne qui n'est pas déjà à 4 (jamais baisser une chaîne lue à 5). */
export function kettenMaximumPlan(zeilen = [], ohneProjekte = false) {
  // clé AN : une chaîne qui compte un Ablauf de Projekte n'est pas montée (le serveur règle la chaîne entière, membres compris)
  return { ketten: zeilen.filter((z) => z.glieder > 0 && !(Number.isInteger(z.stufe) && z.stufe >= KETTE_MAX) && !(ohneProjekte === true && z.projekte > 0)).map((z) => ({ id: z.id, titel: z.titel, von: z.stufe, nach: KETTE_MAX })) };
}

/** fix:planspiel_ketten_einzeln_1220 : combien de Ketten « … auf Maximum » aurait montées sans la règle des Abläufe de Projekte. */
export function kettenProjekteOffen(zeilen = []) {
  return zeilen.filter((z) => z.glieder > 0 && z.projekte > 0 && !(Number.isInteger(z.stufe) && z.stufe >= KETTE_MAX)).length;
}

/** Exécuter : une chaîne à la fois, arrêt au premier refus. → { gemacht: [{ id, titel, vorher, nach }], fehler } */
export async function kettenAnwenden(plan, grund, porten, schritt = null, gesperrt = null) {
  const g = grundSatz(grund);
  const gemacht = [];
  // fix:planspiel_ketten_einzeln_1220 : un plan qui contient une Kette de la liste fermée n'envoie RIEN (ni cette Kette, ni les autres)
  if (gesperrt && plan.ketten.some((k) => gesperrt.has(k.id))) return { gemacht, fehler: { code: "einzeln", id: String(plan.ketten.find((k) => gesperrt.has(k.id)).id) } };
  if (!grundOk(g)) return { gemacht, fehler: { code: "22023", id: "" } };
  const total = plan.ketten.length;
  for (const k of plan.ketten) {
    const r = await porten.kette({ kette: k.id, stufe: k.nach, grund: g });
    if (!r || r.fehler) return { gemacht, fehler: { code: String((r && r.code) || ""), id: k.id } };
    gemacht.push({ id: k.id, titel: k.titel, vorher: k.von, nach: k.nach });
    if (schritt) schritt(gemacht.length, total);
  }
  return { gemacht, fehler: null };
}

/** Le retour : seulement les chaînes dont la valeur d'avant était commune ; `offen` = celles qu'on ne peut pas remettre. */
export function kettenRueckPlan(gemacht = []) {
  const r = [...gemacht].reverse();
  return { ketten: r.filter((x) => Number.isInteger(x.vorher)).map((x) => ({ id: x.id, titel: x.titel, von: x.nach, nach: x.vorher })), offen: r.filter((x) => !Number.isInteger(x.vorher)).length };
}

// ---------- Netz-Motor ----------
const zKey = (art, element) => `${art}|${element}|alle`;

/** Le Netz-Motor lu (steuerungRepository.verlauf) → { gelesen, version, testmodus, stufeMax, einspruch, signale: [{ key, element, titel, max, schutzText, stufe }] }. */
export function netzStand(verlauf) {
  if (!verlauf || typeof verlauf !== "object" || verlauf.fehler || !verlauf.einstellungen) return { gelesen: false, version: null, testmodus: null, stufeMax: null, einspruch: null, signale: [] };
  const e = steuerungElemente({ verlauf });
  const w = e.werte || {};
  return {
    gelesen: true,
    version: verlauf.einstellungen.version ?? null,
    testmodus: typeof w.testmodus === "boolean" ? w.testmodus : null,
    stufeMax: Number.isInteger(w.stufe_max) ? w.stufe_max : null,
    einspruch: Number.isInteger(w.einspruch_stunden) ? w.einspruch_stunden : null,
    signale: e.signale.map((s) => ({ key: zKey("signal", s.element), element: s.element, titel: s.titel, max: s.grenze.max, schutzText: s.grenze.text, stufe: s.stufe })),
  };
}

/** Un réglage du brouillon (immuable). `was` : "testmodus" | "stufe_max" | "einspruch_stunden" | clé d'un signal. Hors bornes : inchangé. */
export function entwurfSetzen(entwurf, stand, was, wert) {
  const e = entwurf || leererEntwurf();
  if (was === "testmodus") return typeof wert === "boolean" ? { ...e, werte: { ...e.werte, testmodus: wert } } : e;
  if (was === "stufe_max") return Number.isInteger(wert) && wert >= 0 && wert <= NETZ_MAX ? { ...e, werte: { ...e.werte, stufe_max: wert } } : e;
  if (was === "einspruch_stunden") return Number.isInteger(wert) && wert >= EINSPRUCH_MIN && wert <= EINSPRUCH_MAX ? { ...e, werte: { ...e.werte, einspruch_stunden: wert } } : e;
  const s = stand && stand.signale.find((x) => x.key === was);
  // garde-fou 0 (Lohn, ou Schutz réglé à 0) : jamais réglé ici
  if (!s || s.max < 1 || !Number.isInteger(wert) || wert < 0 || wert > s.max) return e;
  return { ...e, stufen: { ...e.stufen, [was]: wert } };
}

/** « Netz auf Maximum » : chaque signal à son garde-fou, höchste Stufe 3, Testmodus aus (le moteur agit pour de vrai). */
export function netzMaximumEntwurf(stand) {
  let e = leererEntwurf();
  if (!stand || !stand.gelesen) return e;
  if (stand.testmodus !== false) e = entwurfSetzen(e, stand, "testmodus", false);
  if (stand.stufeMax !== NETZ_MAX) e = entwurfSetzen(e, stand, "stufe_max", NETZ_MAX);
  for (const s of stand.signale) if (s.max > 0 && (s.stufe == null || s.stufe < s.max)) e = entwurfSetzen(e, stand, s.key, s.max);
  return e;
}

/** Ce qui changerait, en lignes allemandes (pour l'aperçu) ; [] = rien. */
export function entwurfZeilen(verlauf, entwurf, stand) {
  if (!stand || !stand.gelesen) return [];
  const a = entwurfAuswerten(verlauf, entwurf || leererEntwurf());
  const z = [];
  if ("testmodus" in a.p_werte) z.push(a.p_werte.testmodus ? "Testmodus an: nichts wird wirklich ausgeführt" : "Testmodus aus: der Motor handelt wirklich");
  if ("stufe_max" in a.p_werte) z.push(`Höchste erlaubte Stufe: ${a.p_werte.stufe_max}`);
  if ("einspruch_stunden" in a.p_werte) z.push(`Einspruchsfrist: ${a.p_werte.einspruch_stunden} Std.`);
  const titel = new Map(stand.signale.map((s) => [s.element, s.titel]));
  for (const p of a.p_stufen) z.push(`Signal ${titel.get(p.element) || p.element}: Stufe ${p.stufe}`);
  return z;
}
