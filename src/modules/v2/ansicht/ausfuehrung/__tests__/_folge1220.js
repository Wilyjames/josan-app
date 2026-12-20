// Aide du banc dossier-folge-1220 : dossiers inventés (banc seulement), l'écran rendu, et la référence « avant » CALCULÉE À L'EXÉCUTION
// (le texte de V2Ausfuehrung.jsx tel qu'il est dans la base du lot, relu par git et posé à côté de l'écran le temps du banc).
import { createElement } from "react";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
const HIER = dirname(fileURLToPath(import.meta.url));
export const BASIS_SHA = "4dae41e9ea";   // la tête du lot « bleibt » (prod 437ee538df + 2 lots de C-AUSF), dont ce lot s'empile
const REF = join(HIER, "..", "V2Ausfuehrung.vor-folge-1220.jsx");
/** Pose la référence « avant » ; rend son chemin. Lève si git ne la rend pas (jamais de silence). */
export function referenzPosen() {
  const t = execFileSync("git", ["show", `${BASIS_SHA}:src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx`], { encoding: "utf8", maxBuffer: 1 << 24 });
  if (!t.includes("export function V2Ausfuehrung")) throw new Error("référence « avant » illisible");
  writeFileSync(REF, t); return REF;
}
export const referenzWeg = () => { if (existsSync(REF)) unlinkSync(REF); };
export const referenzModul = () => import(/* @vite-ignore */ REF);   // le fichier n'existe qu'à l'exécution : chemin calculé

const basis = { objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", mandat: { ziel: "Schicht B besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" }, fehlendeLesung: [] } };
export const D_AUS = { ...basis, id: "ent-0000000000000001", effekt: "wartet_ja", verlauf: [{ nach: "gespeichert" }],
  auftrag: { id: "a1", geste: "erinnerung.senden", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: null } };
export const D_RUECK = { ...basis, id: "ent-0000000000000002", effekt: "wartet_ja", verlauf: [],
  auftrag: { id: "a2", geste: "erinnerung.senden", status: "rueckgaengig", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: "2026-12-19T08:00:00Z" } };
export const D_FEHLER = { ...basis, id: "ent-0000000000000003", effekt: "wartet_ja", auftrag: { id: "a3", geste: "x", status: "fehler", ausgefuehrt_am: null } };
export const D_WARTET = { ...basis, id: "ent-0000000000000004", effekt: "wartet_ja", auftrag: { id: "a4", geste: "x", status: "wartet_ja", ausgefuehrt_am: null } };
export const D_OFFEN = { ...basis, id: "ent-0000000000000005", phase: "gespeichert", gewaehlt: null };
export const ALLE = [D_AUS, D_RUECK, D_FEHLER, D_WARTET, D_OFFEN];
export const MESSUNG = { entscheidung_id: D_AUS.id, ergebnis: "weniger Ausfälle", population: "Schicht B", referenzzeit: "KW 51", quelle: "Wochenplan" };
export const GESTE = { id: "erinnerung.senden", text: "Erinnerung senden", rueckgaengig: async () => ({}) };

/** Rend le texte de l'écran ; `aufrufe` listet tout appel de service (lecture ou écriture). `messungen` : lecture des mesures (fonction ou valeur). */
export async function szene(Ecran, karte, { messungen = [MESSUNG] } = {}) {
  const aufrufe = [];
  const dienste = {
    rpc: async (name, args) => { aufrufe.push(name); if (name === "zwilling_entscheidungen_lesen") return ALLE; if (name === "zwilling_entscheidung_messungen_lesen") return typeof messungen === "function" ? messungen() : messungen; return []; },
    gesteVon: () => GESTE,
    ja: async () => { aufrufe.push("ja"); return {}; }, nein: async () => { aufrufe.push("nein"); return {}; }, rueckgaengig: async () => { aufrufe.push("rueckgaengig"); return {}; },
    auftragLesen: async () => { aufrufe.push("auftragLesen"); return null; },
  };
  const el = createElement(Ecran, { dienste, karte, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const text = r.allesText(); abbauen();
  return { text, aufrufe };
}
