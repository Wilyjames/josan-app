// ============================================================
//  ZWILLING · T13 — zwilling:katalog_1204 « an » (M10, 04.12). Le catalogue lit l'instantané du 04.12
//  (katalogModelle-1204.gen.json : l'export du 28.11 rejoué dans pglite avec les migrations postérieures et le geste Q-E).
//   ① l'instantané : 53 Abläufe, 251 étapes, 17 fonctions ; aucun titre, aucun nom ; provenance dans `_quelle` ; les 45 modèles
//      que Q-E ne touche pas sont ceux du 28.11 à l'identique ; X1…X3 = l'étape ajoutée EN DERNIER, nouvelle version ;
//   ② sous « an » : les 5 Abläufe Q-E sont des lignes du catalogue, avec leurs étapes (fonction, délai, relais, fin) ; X1…X3 ont
//      leur dernière étape ; katalogPruefen est vert ; le réseau les connaît (sans chaîne : hors §5) ;
//   ③ garde-fous client : paie / argent ≤ 1 (niveau max et défaut), sur tout le catalogue 1204 ; les étapes Q-E classées ;
//   ④ sous AUS (absente, « aus », « AN », « true ») : rien de neuf ; la clé est relue à chaque lecture ;
//   ⑤ L et l'Entlastung lisent le catalogue lu : une étape Q-E « geld » reçoit l'escalade réduite (Erinnerung seule).
//  DONNÉES INVENTÉES pour les titres et la mesure.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import {
  KATALOG, KATALOG_1204_SCHALTER, katalogEintrag, katalogSchritte, katalogKette, katalogPruefen, katalogAktuell, katalogQuelle,
  katalogVerknuepfungen, katalogGemeinsamAktuell, KATALOG_GEMEINSAM, niveauMax, niveauDefaut, NIVEAU_SCHUTZ_MAX, katalog1204An,
} from "../katalog.js";
import { ausfuehrendeKette } from "../ablaufNetz.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { schrittSchutz, eskalationVorschlaege, ESKALATION_SCHUTZ } from "../../../modules/tagesbericht/zwillingLernen.js";
import ALT from "../katalogModelle.gen.json";
import NEU from "../katalogModelle-1204.gen.json";

const ROH = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/katalogModelle-1204.gen.json"), "utf8");
const QE = ["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"];
const QE_SCHRITTE = { ausschreibung_angebot: 6, qm_jahresbewertung: 4, steuer_finanzamt: 5, altfall_klaerung: 3, projekt_wochenstatus: 3 };
const X = { neue_baustelle: [6, "ausschreibung_qm", 5], jahresabschluss: [5, "projekt_altlasten_steuer", 10], nichtkonformitaet: [4, "ausschreibung_qm", 2] };
const an = (w = "an") => schalterLeserSetzen(() => ({ [KATALOG_1204_SCHALTER]: w }));
afterEach(() => schalterLeserSetzen(null));

describe("① l'instantané 1204", () => {
  it("53 Abläufe, 251 étapes, 17 fonctions ; aucun titre ni nom ; provenance (export du 28.11, pglite, Q-E, nicht gelesen)", () => {
    expect(NEU.modelle).toHaveLength(53);
    expect(NEU.modelle.reduce((n, m) => n + m.schritte.length, 0)).toBe(251);
    expect(NEU.funktionen).toEqual(ALT.funktionen);
    expect(ROH).not.toMatch(/"(titel|name)"/);
    expect(Object.keys(NEU)).toEqual(Object.keys(ALT));
    expect(NEU._quelle).toMatch(/10d3afec5d5745ab6e933901321b41aff755e494877c51656a37b7f2198b804c/);
    expect(NEU._quelle).toMatch(/pglite/);
    expect(NEU._quelle).toMatch(/netz_qe_saisie_1202/);
    expect(NEU._quelle).toMatch(/nicht gelesen/);
    expect(NEU.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(NEU.sha256).not.toBe(ALT.sha256);
  });
  it("les 45 modèles que Q-E ne touche pas : ceux du 28.11 à l'identique ; X1…X3 : une étape EN DERNIER, version + 1", () => {
    const alt = new Map(ALT.modelle.map((m) => [m.id, m]));
    for (const m of NEU.modelle) {
      if (QE.includes(m.id)) { expect(alt.has(m.id), m.id).toBe(false); continue; }
      const a = alt.get(m.id);
      if (!X[m.id]) { expect(m, m.id).toEqual(a); continue; }
      const [vorher, fn, frist] = X[m.id];
      expect(a.schritte).toHaveLength(vorher);
      expect(m.version).toBe(a.version + 1);
      expect(m.schritte.slice(0, vorher)).toEqual(a.schritte);
      expect(m.schritte[vorher]).toEqual({ nr: vorher + 1, funktion_id: fn, frist_werktage: frist });
    }
    expect(NEU.modelle.filter((m) => !alt.has(m.id)).map((m) => m.id)).toEqual(QE);
  });
});

describe("② sous « an » : le catalogue lit l'instantané 1204", () => {
  it("les 5 Abläufe Q-E sont des lignes, avec leurs étapes, fonctions, délais, relais et fin", () => {
    an();
    expect(katalogQuelle()).toBe("1204");
    expect(katalogAktuell().map((z) => z.id)).toEqual(NEU.modelle.map((m) => m.id));
    for (const id of QE) {
      const z = katalogEintrag(id);
      const m = NEU.modelle.find((x) => x.id === id);
      expect(z, id).toBeTruthy();
      expect(z.schritte).toHaveLength(QE_SCHRITTE[id]);
      expect(z.kette).toBeNull();
      expect(z.imParagraph5).toBe(false);
      z.schritte.forEach((s, i) => {
        expect(s.funktion).toBe(m.schritte[i].funktion_id);
        expect(s.frist).toBe(m.schritte[i].frist_werktage);
        expect(s.endSignal).toBe(i === z.schritte.length - 1 ? `ende:${id}` : `schritt:${id}#${s.nr + 1}`);
      });
      expect(katalogSchritte(id)).toHaveLength(QE_SCHRITTE[id]);
      expect(katalogKette(id).ketten).toBeNull();
      expect(ausfuehrendeKette(null, id).ketten).toBeNull();
    }
  });
  it("X1…X3 : la dernière étape est celle de Q-E ; l'ancienne dernière relaie vers elle ; la fusion et ses chaînes sont gardées", () => {
    an();
    for (const [id, [vorher, fn, frist]] of Object.entries(X)) {
      const s = katalogSchritte(id).filter((x) => x.seite === "modell");
      expect(s).toHaveLength(vorher + 1);
      expect(s[vorher]).toMatchObject({ nr: vorher + 1, funktion: fn, frist, endSignal: `ende:${id}` });
      expect(s[vorher - 1].endSignal).toBe(`schritt:${id}#${vorher + 1}`);
    }
    expect(katalogKette("neue_baustelle").ketten).toEqual(["neuer_auftrag"]);
    expect(katalogVerknuepfungen()).toEqual(KATALOG.flatMap((z) => (z.kette || []).map((k) => ({ art: "ergaenzt", von: z.id, nach: k, notiz: "katalog" }))));
    expect(JSON.stringify(katalogGemeinsamAktuell())).toBe(JSON.stringify(KATALOG_GEMEINSAM));
  });
  it("katalogPruefen est vert sur le catalogue 1204 ; les 5 Abläufe Q-E sont « ohne_kette » (hors §5)", () => {
    an();
    const r = katalogPruefen();
    expect(r.fehler).toEqual([]);
    const ohne = r.hinweise.filter((h) => h.code === "ohne_kette").map((h) => h.ref);
    for (const id of QE) expect(ohne).toContain(id);
    expect(ohne).toHaveLength(KATALOG.filter((z) => z.kette === null).length + 5);
  });
  it("les constantes du module restent celles du 28.11 (48 lignes) sous « an »", () => {
    an();
    expect(KATALOG).toHaveLength(48);
    expect(katalogAktuell()).toHaveLength(53);
  });
});

describe("③ garde-fous client sous « an »", () => {
  it("toute étape paie / argent (et tout garde-fou) : niveau ≤ 1 (max et défaut), sur tout le catalogue 1204", () => {
    an();
    let n = 0;
    for (const z of katalogAktuell()) for (const s of katalogSchritte(z.id)) {
      if (!s.schutz.length) continue;
      n += 1;
      expect(niveauMax(s), `${z.id}#${s.nr}`).toBeLessThanOrEqual(NIVEAU_SCHUTZ_MAX);
      expect(niveauDefaut(s), `${z.id}#${s.nr}`).toBeLessThanOrEqual(NIVEAU_SCHUTZ_MAX);
    }
    expect(n).toBeGreaterThan(0);
  });
  it("les étapes Q-E sont classées (steuer_finanzamt = argent partout ; qm_jahresbewertung#2 « frei » comme au serveur)", () => {
    an();
    for (const s of katalogSchritte("steuer_finanzamt")) expect(s.schutz).toContain("geld");
    expect(katalogSchritte("qm_jahresbewertung").find((s) => s.nr === 2).schutz).toEqual([]);
    for (const id of QE) for (const s of katalogSchritte(id)) if (s.nr !== 2 || id !== "qm_jahresbewertung") expect(s.schutz.length, `${id}#${s.nr}`).toBeGreaterThan(0);
  });
});

describe("④ AUS : rien de neuf, la clé relue à chaque lecture", () => {
  it("absente, « aus », « AN », « true » : les Abläufe Q-E sont inconnus, X1…X3 ont leurs étapes du 28.11", () => {
    for (const w of [null, "aus", "AN", "true"]) {
      if (w === null) schalterLeserSetzen(null); else an(w);
      expect(katalog1204An(), String(w)).toBe(false);
      expect(katalogQuelle()).toBe("2811");
      for (const id of QE) { expect(katalogEintrag(id)).toBeNull(); expect(katalogSchritte(id)).toEqual([]); expect(katalogKette(id).motiv).toBe("unbekannt"); }
      expect(katalogSchritte("neue_baustelle").filter((s) => s.seite === "modell")).toHaveLength(6);
      expect(katalogAktuell()).toBe(KATALOG);
    }
    an(); expect(katalogEintrag("steuer_finanzamt")).toBeTruthy();
    an("aus"); expect(katalogEintrag("steuer_finanzamt")).toBeNull();
  });
});

describe("⑤ L lit le catalogue lu", () => {
  it("une étape Q-E « geld » : garde-fou du catalogue sous « an » seulement ; escalade réduite au 1er palier", () => {
    const m = { id: "steuer_finanzamt", name: "Steuer", schritte: [{ nr: 3, titel: "Schritt 3", funktion_id: "projekt_altlasten_steuer", frist_werktage: 5 }] };
    const messung = { tage: 30, schritte: [{ ablauf_id: "steuer_finanzamt", nr: 3, n: 8, median_wt: 7, mit_frist: 8, im_soll: 2 }], funktionen: [] };
    const fn = [{ id: "projekt_altlasten_steuer", name: "Funktion 16" }];
    an("aus");
    expect(schrittSchutz({ ablaufId: m.id, nr: 3, modell: m, schritt: m.schritte[0], funktionen: fn })).toEqual([]);
    expect(eskalationVorschlaege({ messung, modelle: [m], funktionen: fn }).liste[0].paliers).toHaveLength(3);
    an();
    expect(schrittSchutz({ ablaufId: m.id, nr: 3, modell: m, schritt: m.schritte[0], funktionen: fn })).toEqual(["geld"]);
    expect(eskalationVorschlaege({ messung, modelle: [m], funktionen: fn }).liste[0].paliers).toEqual([...ESKALATION_SCHUTZ]);
  });
});
