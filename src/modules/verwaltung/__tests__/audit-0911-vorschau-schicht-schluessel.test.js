// ============================================================
//  AUDIT ÉCRANS 09.11 (B) · la clé des Schichten de la Vorschau (Verwaltung → Dokumente).
//
//  Constat au navigateur (dev local, ?dev=dispo&welt=komm, Administrator → Dokumente) :
//  « Each child in a list should have a unique "key" prop … passed a child from
//  DokumenteTab ». Il était déjà là en 407c22c317. Cause : la puce d'une Schicht
//  portait `key={s.id}`, alors qu'une Schicht de la Vorschau n'a PAS d'`id`
//  (lib/vorschauAblauf.js, planSchichten : einsatzId, sid:null, tag…). Toutes les
//  clés valaient `undefined`.
//
//  Le banc lit l'expression de clé DANS l'écran, l'applique aux vraies Schichten
//  d'une vraie Vorschau, et exige des clés définies et uniques par dossier.
//  Mutant : remettre `key={s.id}` → ROUGE.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { ablaufVorschau } from "../../../lib/vorschauAblauf.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SCHIRM = fs.readFileSync(path.resolve(HIER, "../components/VerwaltungBereich.jsx"), "utf8");

// Monde inventé (noms « Muster »), même forme que s2-kette-ablauf-vorschau-bis-zum-schirm.
const MONTAG = "2026-10-12T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function woche() {
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (let d = 0; d < 5; d++) p.perDay[d] = { funktion: "150 SA", gemeldet: "A. Muster", abgerechnet: "", auto: "x" };
  b.pers.push(p);
  return { tag: "12.10-18.10.26", monday: MONTAG, blocks: [b] };
}
const vorschau = ablaufVorschau({
  weeks: [woche()], sd: { mitarbeiter: [{ id: "m-a", name: "A. Muster", start: "Musterstadt" }] },
  maDokumente: [], dokumentTypen: [], qualis: [{ id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: "2026-10-11" }],
  jetzt: "2026-09-30T08:00:00.000Z",
});

/** L'expression de clé de la puce Schicht, telle que l'écran l'écrit. */
function schluesselAusdruck() {
  const m = SCHIRM.match(/d\.schichten\.slice\(0, VORSCHAU_SCHICHT_FENSTER\)\.map\(\(s\) => \(\s*<span key=\{(.+?)\} className="kf-chip grau"/);
  return m ? m[1].trim() : null;
}

describe("audit 09.11 · Vorschau Verwaltung : chaque puce Schicht a une clé", () => {
  it("le monde inventé produit au moins un dossier avec plusieurs Schichten (sinon le banc ne prouve rien)", () => {
    expect(Array.isArray(vorschau.dossiers)).toBe(true);
    const d = vorschau.dossiers.find((x) => (x.schichten || []).length >= 2);
    expect(d, "un dossier à plusieurs Schichten").toBeTruthy();
    expect(d.schichten[0].id, "une Schicht de la Vorschau n'a pas d'id").toBeUndefined();
  });
  it("l'expression de clé de l'écran donne des clés définies et uniques dans chaque dossier", () => {
    const ausdruck = schluesselAusdruck();
    expect(ausdruck, "la puce Schicht de DokumenteTab est lisible").toBeTruthy();
    const schluessel = new Function("s", `return (${ausdruck});`);
    for (const d of vorschau.dossiers) {
      const keys = (d.schichten || []).map((s) => schluessel(s));
      for (const k of keys) {
        expect(k, `clé d'une Schicht du dossier ${d.id}`).toBeDefined();
        expect(String(k)).not.toMatch(/undefined|null/);
      }
      expect(new Set(keys).size, `clés uniques dans ${d.id}`).toBe(keys.length);
    }
  });
});
