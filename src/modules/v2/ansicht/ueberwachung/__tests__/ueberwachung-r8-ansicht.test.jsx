// ============================================================
//  V2-TERRAIN LOT R8 (plan 1217) — l'écran « Was läuft ohne offenen Browser? » : rendu, refus dits tels quels, clé AUS = l'onglet
//  Autonomie d'aujourd'hui, hôte V2Selbst.jsx complété sans ligne ajoutée, aucune écriture.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_SELBST } from "../../schalter.js";
import { V2_UEBERWACHUNG, ueberwachungAn } from "../schalter.js";
import { UeberwachungAnsicht, ueberwachungDazu, V2Ueberwachung } from "../V2Ueberwachung.jsx";
import { standLesen } from "../modell.js";
import { V2Selbst } from "../../V2Selbst.jsx";
import { vorher, essaiDiff, diffFremd, ESSAI_REF } from "./_komplemente.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
// Le code d'avant de V2Selbst.jsx SANS sha figé (ordre COORD3 13:08Z) : liste FERMÉE des compléments de R8, [aujourd'hui, avant].
// RECHTE-1223 (23.12, planspiel:rechte_1223 ; AUS : nurAnsehen rend le texte d'hier) : l'import et la phrase, mêmes lignes
const RECHTE_SELBST = [[' import { nurAnsehen } from "../../../lib/planspielRecht1223.js";', ""], ['tt(nurAnsehen("Nur die Geschäftsführung kann einen Bereich stoppen."))', 'tt("Nur die Geschäftsführung kann einen Bereich stoppen.")']];
const SELBST_KOMPLEMENTE = Object.freeze([
  ["export function V2Selbst(p = {}) { return ueberwachungDazu(vergleichDazu(V2SelbstKern(p), p, echtesRpc)); }   /* V2-TERRAIN R8 : concept:v2_ueberwachung_1218 AN → la surveillance dessous ; AUS : l'élément d'hier, même objet */ function V2SelbstKern({", "export function V2Selbst({"],
  [' import { ueberwachungDazu } from "./ueberwachung/V2Ueberwachung.jsx";', ""],
  [' import { vergleichDazu } from "./selbst/KatalogVergleich.jsx"; import { echtesRpc } from "./selbst/SelbstFaelle.jsx";', ""],   // 20.12 (C3, concept:v2_kataloge_vergleich_1220) : relais de la comparaison, même ligne, aucune ligne ajoutée
  ...RECHTE_SELBST,
  // 26.12 (Z4, echtzeit:tabellen_1226 ; AUS : runde bleibt 0) : une Stufe ou un ordre changés ailleurs relisent la page, mêmes lignes
  [' import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";', ""], [" const runde = useTabellenRunde(/^(zwilling_(selbststaendigkeit|auftraege)$|netz_motor_|tagesbericht_netz_vorschlaege$)/);   // 26.12 (echtzeit:tabellen_1226)", ""], ["  }, [P, runde]);", "  }, [P]);"],
]);
const amBasis = (p) => vorher(lies(p), SELBST_KOMPLEMENTE, p);
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ROH = { stand: "2026-12-18T18:00:00Z", jobs: null, quellen: [{ quelle: "kompass", herkunft: "a", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 1, ohne_grund: 0 }] };

describe("l'écran", () => {
  it("lu : bandeau honnête, « nicht mehr gemeldet » à part, Bereiche, producteurs navigateur, jobs « nicht gelesen » sans pg_cron", () => {
    const html = r(h(UeberwachungAnsicht, { roh: ROH }));
    for (const t of ["Was läuft ohne offenen Browser?", "Letzte Meldung eines Browsers: Fr 18.12., 18:30", "Ob seither ein Browser offen war, ist nicht gemessen.",
      "3 nicht mehr gemeldet · 1 von einer Person geschlossen · 2 offen", "„Nicht mehr gemeldet“ heißt nicht „erledigt“", "nur mit offenem Browser",
      "Fällige Vernetzungs-Aufträge ausführen", 'data-job="vernetzung-tick"', "nicht gelesen", "Stand Fr 18.12., 19:00"]) expect(html).toContain(t);
    expect(html).not.toMatch(/https?:\/\/|<select/);
  });
  it("refus et absence dits tels quels, jamais un 0 ; hors ligne : rien lu", async () => {
    const wirf = (code) => async () => { const e = new Error("x"); e.code = code; throw e; };
    expect((await standLesen(wirf("55000"))).text).toBe("Die Überwachung ist am Server aus.");
    expect((await standLesen(wirf("42501"))).text).toBe("Nur die Geschäftsführung sieht die Überwachung.");
    expect((await standLesen(wirf("PGRST202"))).text).toContain("Migration nicht gesetzt");
    expect((await standLesen(null)).text).toBe("nicht gelesen");
    expect(await standLesen(async () => ROH)).toBe(ROH);
    const html = r(h(UeberwachungAnsicht, { roh: { fehler: true, text: "Nur die Geschäftsführung sieht die Überwachung." } }));
    expect(html).toContain("Nur die Geschäftsführung sieht die Überwachung.");
    expect(html).toContain("Befunde:</b> nicht gelesen");
  });
  it("le composant ne lit qu'à son montage (effet), une seule porte : zwilling_ueberwachung_stand", () => {
    expect(r(h(V2Ueberwachung, { rpc: async () => ROH }))).toContain("Überwachung nicht gelesen");   // rendu serveur : aucun effet, rien lu
    const s = lies("src/modules/v2/ansicht/ueberwachung/modell.js") + lies("src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx");
    expect([...s.matchAll(/rpc\("([a-z_]+)"/g)].map((m) => m[1])).toEqual(["zwilling_ueberwachung_stand"]);
    expect(s).not.toMatch(/\.insert\(|\.update\(|\.delete\(|sSet|notifications|lohn/);
  });
});

describe("clé concept:v2_ueberwachung_1218 et hôte", () => {
  it("AUS (absente, « aus », « AN », vide) : ueberwachungDazu rend l'élément lui-même ; V2Selbst sans surveillance", () => {
    const el = h("div", { id: "x" });
    for (const v of [undefined, "aus", "AN", ""]) {
      karte({ [V2_ECRAN_SELBST]: "an", ...(v === undefined ? {} : { [V2_UEBERWACHUNG]: v }) });
      expect(ueberwachungAn()).toBe(false);
      expect(ueberwachungDazu(el)).toBe(el);
      expect(r(h(V2Selbst, { porten: { lesen: async () => null, setzen: async () => null } }))).not.toContain("v2.ueberwachung");
    }
  });
  it("AN : la surveillance sous la Selbstständigkeit ; Selbst AUS → rien", () => {
    karte({ [V2_ECRAN_SELBST]: "an", [V2_UEBERWACHUNG]: "an" });
    expect(r(h(V2Selbst, { porten: { lesen: async () => null, setzen: async () => null } }))).toContain('data-anker="v2.ueberwachung"');
    karte({ [V2_UEBERWACHUNG]: "an" });
    expect(r(h(V2Selbst))).toBe("");
  });
  it("V2Selbst.jsx : même nombre de lignes, seule la ligne de signature complétée ; les lignes de V2-SELBST intactes", () => {
    const p = "src/modules/v2/ansicht/V2Selbst.jsx";
    expect(lies(p).split("\n").length).toBe(amBasis(p).split("\n").length);
    expect(lies(p).match(/ueberwachungDazu\(/g).length).toBe(1);
    expect(lies(p)).toContain("if (!v2SelbstAn()) return null; if (selbstFaelleAn()) return <SelbstFaelle porten={porten} nurLesen={nurLesen} />;");   // la ligne de V2-SELBST, intacte
    // liste fermée : après retrait, plus aucune trace de R8 ; contre-épreuves 0 fois / 2 fois
    expect(amBasis(p)).not.toMatch(/ueberwachungDazu|V2SelbstKern|V2-TERRAIN R8/);
    const [k] = SELBST_KOMPLEMENTE[0];
    expect(() => vorher(lies(p).replace(k, () => k.slice(0, -3)), SELBST_KOMPLEMENTE, p)).toThrow(/trouvé 0 fois/);
    expect(() => vorher(lies(p) + "\n" + k, SELBST_KOMPLEMENTE, p)).toThrow(/trouvé 2 fois/);
    // réserve A6 : depuis le départ commun avec l'essai, toute ligne changée de V2Selbst.jsx est un complément connu
    const d = essaiDiff(WURZEL, p);
    expect(d, `NON PROUVÉ : réf ${ESSAI_REF} absente (fetch par nom)`).not.toBeNull();
    // 20.12 (C3, concept:v2_kataloge_vergleich_1220) : R8 est déjà dans le départ commun avec l'essai quand son « - » porte la ligne R8 ;
    // alors le diff ne contient QUE le relais de la comparaison (liste fermée MEINE : [aujourd'hui, la ligne R8 d'avant]). Sinon : toute la liste.
    const R8_ZEILE = SELBST_KOMPLEMENTE[0][0].replace(/vergleichDazu\(V2SelbstKern\(p\), p, echtesRpc\)\); \}/, "V2SelbstKern(p)); }");
    const MEINE = [[SELBST_KOMPLEMENTE[0][0], R8_ZEILE], SELBST_KOMPLEMENTE[2], ...RECHTE_SELBST];
    const liste = d.includes(`-${R8_ZEILE}`) ? MEINE : SELBST_KOMPLEMENTE;
    expect(diffFremd(d, liste)).toEqual([]);
    expect(diffFremd(`${d}\n+export const X = 1;`, liste)).toEqual(["+ export const X = 1;"]);
  });
  it("textes : pas de px hors 1px, pas de « h »", () => {
    for (const f of ["schalter.js", "register.js", "modell.js", "V2Ueberwachung.jsx"]) {
      const s = lies(`src/modules/v2/ansicht/ueberwachung/${f}`);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b["'` <]/);
    }
  });
});
