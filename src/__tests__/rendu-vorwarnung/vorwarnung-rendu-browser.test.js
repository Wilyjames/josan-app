// ============================================================
//  M1.allumage (13.11.2026, ordre M1 ~10:25Z) — BANC NAVIGATEUR : la carte « Josan warnt vor » (hotfix 1f28c6c796)
//  au téléphone (390×844), profil chefin, semaine courante avec cinq personnes en infraction ArbZG (> 10 h).
//  Chromium + build de prod local + monde PGlite ; aucun réseau hors 127.0.0.1. DONNÉES INVENTÉES.
//  À jouer sous le lanceur-piège, dans un arbre qui porte la garde (règle « Bancs navigateur »), sur 1f28c6c796.
//  Captures : $BANK_TMP/vorwarnung-bilder (ein-390-karte.png = la capture pour le propriétaire). JSON : $BANK_TMP/vorwarnung-ergebnis.json.
//  EIN = read_from["josan.vorwarnen"] = "ein" (josanSchalter.js:36 compare === "ein" ; « an » laisse la carte éteinte).
//  10:36Z (M1, propriétaire) : la cible change — prod 5e92b454df, plus de carte, UNE ligne par nature dans « Heute zuerst »
//  ([lage.heute-zuerst.warnung][data-art=arbzg]), au dessin de la ligne « Pflicht nicht gedeckt ». Passes : AUS, EIN (avec
//  smart.morgen_abend), EIN sans smart.morgen_abend, EIN sans RPC lernen. Capture pour le propriétaire :
//  $BANK_TMP/vorwarnung-bilder/ein-390-heute-zuerst.png (et ohne-morgen-390-heute-zuerst.png).
//  E9 (M1 ~10:34Z) : même passage pour les 16 clés allumées à 05:xxZ sans banc de rendu (cartes de la Lage, Assistent,
//  Plan/Zwilling, MA heute), une capture par carte ($BANK_TMP/vorwarnung-bilder/ein-390-<carte>.png), et josan.lernen
//  EIN sans la RPC (prod sans 20261112420500) : l'Assistent doit s'ouvrir comme avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "vorwarnung-dist");
const BILDER = path.join(TMP, "vorwarnung-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vorwarnung-rendu.mjs");
const NAMEN = ["Anna Muster", "Bert Muster", "Cem Muster", "Dora Muster", "Emil Muster"];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
let ohne, ohneMorgen;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); ohneMorgen = lauf(["--ein-ohne-morgen"]); ohne = lauf(["--ohne-lernen-rpc"]); }, 3600000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "vorwarnung-ergebnis.json"), JSON.stringify({ aus, ein, ohneMorgen, ohne }, null, 1)); } catch { /* rapport seul */ } });

describe("le monde : semaine courante avec cinq personnes à 13 h, Lage ouverte en chefin", () => {
  it("la semaine est écrite dans les tables, la Lage s'ouvre, 0 sortie, sous AUS et sous EIN", () => {
    for (const r of [aus, ein, ohneMorgen]) {
      expect(r.fehler).toBeUndefined();
      expect(r.tabelle && r.tabelle.ok, JSON.stringify(r.tabelle)).toBe(true);
      expect(r.navigiert).toBe(true);
      expect(r.lage).toBe(true);
      expect(r.fremd).toEqual([]);
    }
    expect(aus.readFrom).toBeNull();
    expect(ein.readFrom).toBe("ein");
    expect(ein.morgenAbend).toBe("ein");
    expect(ohneMorgen.readFrom).toBe("ein");
    expect(ohneMorgen.morgenAbend).toBeNull();
  });
});

describe("10:36Z (prod 5e92b454df) · AUS : aucune ligne, aucune carte", () => {
  it("AUS : pas de [lage.heute-zuerst.warnung], pas de .josan-vorwarnung", () => {
    expect(aus.warnung.zeilen).toBe(0);
    expect(aus.warnung.altKarte).toBe(0);
  });
});

for (const [titel, lauf] of [["EIN, smart.morgen_abend EIN", () => ein], ["EIN, smart.morgen_abend AUS", () => ohneMorgen]]) {
  describe(`10:36Z · ${titel} : UNE ligne ArbZG dans « Heute zuerst », téléphone 390×844, chefin`, () => {
    it("1 seule ligne ArbZG, à l'intérieur de [lage.heute-zuerst] ; aucun élément .josan-vorwarnung", () => {
      const r = lauf();
      expect(r.fehler).toBeUndefined();
      expect(r.warnung.arbzg).toBe(1);
      expect(r.warnung.imHeuteZuerst).toBe(1);
      expect(r.warnung.altKarte).toBe(0);
    });
    it("le dessin des autres lignes : pastille rouge, « Arbeitszeitgesetz verletzt », deux noms puis « +N », compte ≥ 5, chevron, un « Öffnen »", () => {
      const w = lauf().warnung.warn;
      expect(w.punkt).toBe(true);
      expect(w.verb.trim()).toBe("Arbeitszeitgesetz verletzt");
      expect(w.namen).toMatch(/^[^,]+, [^,]+ \+\d+$/);
      expect(w.n).toBeGreaterThanOrEqual(5);
      expect(w.chevron).toBe(true);
      expect(w.oeffnen).toBe(1);
    });
    it("même hauteur de ligne et même polster que la ligne « zuerst » (à défaut : « Pflicht nicht gedeckt »)", () => {
      const r = lauf(); const ref = r.warnung.ref || ein.warnung.ref || ohneMorgen.warnung.ref;
      expect(ref, "ni ligne « zuerst » ni ligne « Pflicht nicht gedeckt » dans la Lage du monde : comparaison impossible").not.toBeNull();
      const w = r.warnung.warn;
      // passe 99, verdict M1 12:12Z : la HAUTEUR TOTALE suit la longueur du texte (référence sur 3 lignes à 390 px, ArbZG
      // sur 2) : elle ne se compare pas. Le dessin commun = padding (haut, bas, côtés), min-height et taille de la pastille.
      expect([w.pt, w.pb, w.pl, w.pr], "padding").toEqual([ref.pt, ref.pb, ref.pl, ref.pr]);
      expect(w.minHoehe, "min-height").toBe(ref.minHoehe);
      expect(w.pastille, "taille de la pastille").not.toBeNull();
      expect(w.pastille, "taille de la pastille").toBe(ref.pastille);
      // M1 12:16Z : la correction de la passe 99 est aussi retenue (interligne et taille du texte de la phrase).
      expect([w.zeilenhoehe, w.schrift], "interligne, taille du texte").toEqual([ref.zeilenhoehe, ref.schrift]);
    });
    it("texte non coupé, focus visible sur « Öffnen », carte « Heute zuerst » avec polster ≥ 16 px, 0 sortie", () => {
      const r = lauf();
      expect(r.warnung.abgeschnitten).toEqual([]);
      // M1 12:16Z : après Tab, le focus visible est prouvé sur le bouton « Öffnen » LUI-MÊME ([lage.josan-vorwarnung.oeffnen]).
      expect(r.fokus && r.fokus.aktiv, "le bouton « Öffnen » a le focus").toBe(true);
      expect(r.fokus && r.fokus.sichtbar, JSON.stringify(r.fokus)).toBe(true);
      sauber(r.karten["heute-zuerst"], "heute-zuerst", { polster: true });
      expect(r.fremd).toEqual([]);
    });
  });
}

const sauber = (m, name, { polster = false } = {}) => {
  expect(m && m.da, `${name} : présent`).toBe(true);
  expect(m.sichtbar, `${name} : visible`).toBe(true);
  expect(m.nativ, `${name} : boutons natifs`).toEqual([]);
  expect(m.kleber, `${name} : textes collés au bord`).toEqual([]);
  expect(m.wiederholt, `${name} : même texte deux fois dans un même élément`).toEqual([]);
  expect(m.zuOft, `${name} : plus de 2 fois le même texte sur l'écran`).toEqual([]);
  expect(m.fokus.filter((f) => !f.sichtbar), `${name} : focus invisible`).toEqual([]);
  if (polster) { expect(m.nah, `${name} : à moins de 16 px du bord`).toEqual([]); expect(m.polsterL).toBeGreaterThanOrEqual(16); expect(m.polsterR).toBeGreaterThanOrEqual(16); }
};

describe("E9 · les 16 clés de 05:xxZ, EIN, téléphone 390×844 (chefin, puis le profil cible)", () => {
  it("les 17 clés sont posées à leur valeur exacte", () => { expect(ein.schluessel).toBe(17); expect(aus.schluessel).toBe(0); });
  for (const [name, nr] of [["heute-zuerst", "smart.morgen_abend"], ["ketten", "smart.kette_kompass"], ["fristketten", "smart.vorschau_kette"],
    ["relais", "smart.staffelstab_lage"], ["radar", "smart.radar_lage"]]) {
    it(`Lage chefin · ${nr} : carte ${name} avec polster ≥ 16 px, sans bouton natif, sans texte collé, sans bloc répété, focus visible`, () => {
      sauber(ein.karten[name], name, { polster: true });
    });
  }
  it("smart.radar_lage : l'entrée de menu auditmappe est là pour chefin", () => { expect(ein.menueAuditmappe).toBe(true); });
  it("smart.ziele_44 : la feuille tactile est posée en Lage et dans l'Assistent (contexte tactile)", () => {
    expect(ein.ziele44Stil).toBe(true); expect(ein.ziele44StilAssistent).toBe(true);
  });
  it("Assistent chefin (josan.woher, ziele_44) : l'écran est propre", () => { expect(ein.assistent).toBe(true); sauber(ein.karten.assistent, "assistent"); });
  it("smart.dauerauftrag_server : onglet Heute, [assistent.dauer.server] propre", () => {
    expect(ein.heuteReiter).toBe(true); expect(ein.dauerServer).toBe(true); sauber(ein.karten["dauer-server"], "dauer-server");
  });
  it("josan.handeln (essai) : si l'ordre tapé donne un brouillon, il est propre", () => {
    if (ein.befehlEntwurf) sauber(ein.karten["befehl-entwurf"], "befehl-entwurf");
    expect(ein.fremd).toEqual([]);
  });
  it("smart.zwilling_woche : Plan, « prüfen » donne un résultat, la section est propre", () => {
    expect(ein.zwillingDa).toBe(true); expect(ein.zwillingGeklickt).toBe(true); expect(ein.zwillingErgebnis).toBe(true);
    sauber(ein.karten.zwilling, "zwilling");
  });
  it("smart.ma_pastille + josan.ma_heute : MA heute, bouton Josan non muet, vers de l'assistant, écran propre", () => {
    expect(ein.maHeute).toBe(true);
    expect(ein.josanKnopf.da).toBe(true); expect(ein.josanKnopf.stumm).toBe(false);
    expect(ein.maVers).toBeGreaterThan(0);
    sauber(ein.karten["ma-heute"], "ma-heute");
  });
  it("0 sortie, aucune erreur console neuve par rapport à AUS", () => {
    expect(ein.fremd).toEqual([]);
    expect(ein.konsole.filter((x) => !aus.konsole.includes(x))).toEqual([]);
  });
});

describe("josan.lernen EIN sans la RPC (migration 20261112420500 absente)", () => {
  it("les 3 fonctions sont absentes ; l'Assistent s'ouvre comme avec la RPC : mêmes exemples, pas de « Weniger davon », pas de « Quelle fehlt », 0 sortie", () => {
    expect(ohne.fehler).toBeUndefined();
    expect(ohne.lernenFunktionen).toBe(0);
    expect(ohne.assistent).toBe(true);
    expect(ohne.beispiele).toEqual(ein.beispiele);
    expect(ohne.lernenWeniger).toBe(0);
    expect(ohne.quelleFehlt).toBe(false);
    expect(ohne.fremd).toEqual([]);
    sauber(ohne.karten.assistent, "assistent sans RPC");
  });
});
