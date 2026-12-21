// ============================================================
//  V2 · ÉCRANS · fristen/fristenEcht.js (C2-FRISTEN-STADT, lot I150i, compte 2, 19.12.2026) — « Fristen und Fragilität » sur
//  les VRAIES échéances. Clé concept:v2_fristen_echt_1219 (AUS : rien n'est lu, l'écran dit « nicht gelesen » comme hier).
//  Fiche : docs/schalter/concept-v2-fristen-echt-1219.md.
//
//  LA SOURCE RÉELLE : la file unique du Zwilling, table public.zwilling_fakten (20261213050000_zwilling_ein_zustand.sql:20),
//  colonne `frist date` — chaque décision ouverte (offen = true) avec sa date limite, sa gravité, l'objet qu'elle touche.
//  La table n'est lisible QUE par la RPC zwilling_fakten_lesen (revoke all … from authenticated ; dernière version
//  20261219540000_zwilling_fakt_fuer_mich.sql), qui filtre déjà par profil (inhaber / profils du catalogue / Vertretung).
//  Cette RPC n'est pas un SELECT pur (elle pose les sonnettes zwilling_fakt_klingel) : CE LECTEUR NE L'APPELLE PAS. Il lit
//  la réponse que l'app a DÉJÀ reçue (zwillingZustand/laden.js, clé zwilling:ein_zustand_1213), par la porte sans paie
//  v2FaktenLesen (anschluss/signaleTor.js, posée par signale1216/anbindung.js). Aucune requête, aucune écriture.
//
//  Ce qui sort (jamais un nom, un motif, une ville, un montant) : la sorte d'objet, la source, la gravité, la Frist
//  (TT.MM.JJJJ) et le reste en jours. Le titre libre, l'objet référencé, les `daten` et l'id ne sortent PAS.
//  Écartés : les règles protégées de paie et d'absence (zwillingZustand/zustand.js GESCHUETZT, recopiée ici : ce fichier
//  n'importe pas zustand.js, dont la chaîne atteint la paie) et toute règle dont le nom touche paie, absence ou maladie.
//  « Losgehen » : la file ne connaît ni l'Abfahrt ni la Vorlaufzeit → « nicht gelesen ». Bruchpunkte : non branchés.
//  Profil Mitarbeiter seul (ou aucun profil) : rien n'est lu (« Ein Mitarbeiter sieht hier nur sich selbst »).
//  PUR (sauf la lecture de la porte et des clés, injectables).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { v2FaktenLesen } from "../../anschluss/signaleTor.js";
import { meineProfile } from "../pilot/meineProfileRein.js";
import { tagVon, istIsoTag } from "../../kern/index.js";

export const V2_FRISTEN_ECHT_1219 = "concept:v2_fristen_echt_1219";
/** « an » strict ; il faut EN PLUS concept:v2_echte_daten_1217 « an ». */
export const fristenEchtAn = () => { try { return schalterAn(V2_FRISTEN_ECHT_1219) === true && v2EchteDatenAn() === true; } catch { return false; } };

/** = zwillingZustand/zustand.js GESCHUETZT (paie et absences : jamais à l'écran V2). Banc : égalité de texte. */
export const GESCHUETZT_V2 = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
const HEIKEL = /lohn|gehalt|abwes|krank|urlaub|abrechnung|monat_nicht/i;

const ART = Object.freeze({ schicht: "Schicht", baustelle: "Baustelle", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft", ln: "Leistungsnachweis",
  dokument: "Dokument", projekt: "Projekt", ablauf: "Ablauf", lv_position: "LV-Position", person: "Mitarbeiter (ohne Namen)" });
const QUELLE = Object.freeze({ ereignis: "Ereignis", netz: "Netz", kompass: "Kompass", assistent: "Assistent" });
const SCHWERE = Object.freeze({ rot: "dringend", orange: "bald", info: "Hinweis" });

export const MA_SATZ = "Ein Mitarbeiter sieht hier nur sich selbst: keine Fristen anderer.";
export const NICHT_GELADEN = "Zwilling-Fakten nicht geladen";

const tagNr = (iso) => { const [j, m, t] = iso.split("-").map(Number); return Date.UTC(j, m - 1, t) / 86400000; };
export const deDatum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const tage = (n) => `${n} ${n === 1 ? "Tag" : "Tagen"}`;
function restText(n) {
  if (n === 0) return "heute fällig";
  return n > 0 ? `noch ${n === 1 ? "1 Tag" : `${n} Tage`}` : `seit ${tage(-n)} abgelaufen`;
}
const geschuetzt = (f) => GESCHUETZT_V2.includes(f.regel) || [f.regel, f.herkunft, f.katalog_id].some((x) => x != null && HEIKEL.test(String(x)));

/**
 * @param fakten  la liste déjà lue (zwilling_fakten_lesen().fakten) ou null (non lue)
 * @param profile les profils du compte connecté
 * @param heute   'YYYY-MM-DD' (Berlin)
 * @returns { gelesen, grund?, zeilen[], verborgen, ohneFrist }
 */
export function fristenEchtBild({ fakten, profile, heute }) {
  const p = (Array.isArray(profile) ? profile : []).map(String).filter(Boolean);
  if (!p.length || p.every((x) => x === "mitarbeiter")) return { gelesen: false, grund: MA_SATZ, zeilen: [], verborgen: 0, ohneFrist: 0 };
  if (!Array.isArray(fakten)) return { gelesen: false, grund: NICHT_GELADEN, zeilen: [], verborgen: 0, ohneFrist: 0 };
  if (!istIsoTag(heute)) return { gelesen: false, grund: "Datum von heute nicht gelesen", zeilen: [], verborgen: 0, ohneFrist: 0 };
  let verborgen = 0, ohneFrist = 0;
  const zeilen = [];
  for (const f of fakten) {
    if (!f || typeof f !== "object" || f.offen === false) continue;
    if (geschuetzt(f)) { verborgen += 1; continue; }
    const frist = typeof f.frist === "string" ? f.frist.slice(0, 10) : "";
    if (!istIsoTag(frist)) { ohneFrist += 1; continue; }
    const rest = tagNr(frist) - tagNr(heute);
    zeilen.push({ art: ART[f.objekt_art] || "Entscheidung", quelle: QUELLE[f.quelle] || "Zwilling", schwere: SCHWERE[f.schwere] ? f.schwere : "info",
      schwereText: SCHWERE[f.schwere] || SCHWERE.info, frist, fristText: deDatum(frist), restTage: rest, rest: restText(rest), fuerMich: f.fuer_mich === true });
  }
  zeilen.sort((a, b) => (a.frist < b.frist ? -1 : a.frist > b.frist ? 1 : 0));
  return { gelesen: true, zeilen, verborgen, ohneFrist };
}

/** Ce que l'écran affiche, clé AN : la porte et l'acteur lus maintenant. Injectables (banc). */
export function fristenEchtLesen({ fakten = v2FaktenLesen, profile = meineProfile, jetzt = () => Math.floor(Date.now() / 60000) } = {}) {
  let p = [];
  try { p = profile(); } catch { p = []; }
  const nurMa = !p.length || p.every((x) => x === "mitarbeiter");
  return fristenEchtBild({ fakten: nurMa ? null : fakten(), profile: p, heute: tagVon(jetzt()) });   // MA : la porte n'est même pas lue
}
