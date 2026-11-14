// ============================================================
//  TRAIN 41 · VW-06 (C9) — LA SCHULUNG : L'AVERTISSEMENT VIENT APRÈS LE
//  SUCCÈS, ET LA DATE EST EXIGÉE DÈS QU'AUTRE CHOSE QUE « PAYÉ » CHANGE.
//
//  ① L'ORDRE DES MOTS. Au retour d'une Schulung de la corbeille, l'écran
//  disait d'abord « ⚠ le Mitarbeiter n'a pas été prévenu », PUIS « Schulung
//  wiederhergestellt ». La personne lit l'alarme avant d'apprendre que son
//  geste a réussi. La maison sait déjà le faire dans l'autre sens : pour
//  `schulungLoeschen` (VerwaltungBereich l.1557, correctif du 23.10 lot C ①)
//  le succès est dit D'ABORD, l'avertissement ensuite. Le retour de corbeille
//  passe par `RueckwegKnopf`, qui émet son propre succès APRÈS `onGrund` —
//  l'avertissement, émis DANS `onGrund`, sortait donc avant.
//  `RueckwegKnopf` N'EST PAS TOUCHÉ : décision du 23.10 (lot C ①), écrite dans
//  l'écran — « il est cité 18 fois par ligne et son contrat reste le sien » —
//  et tenue par DEUX bancs posés qui verrouillent ses 77 lignes. On décore donc
//  le `toast` qu'on lui passe : le mandataire laisse passer chaque mot et dit
//  juste après celui qu'on lui a confié. Comme le bouton dit son succès après
//  `onGrund`, l'avertissement sort après le succès — sans une ligne de plus
//  dans le bouton. Ce banc joue le mandataire pour de vrai.
//
//  ② LA DATE. `schulungFehler` l'exige déjà du NEUF, et quand von/bis/datum
//  changent (logic.js, 23.10 lot C ⑤ : la garde avait été relâchée exprès pour
//  ne pas refuser « Als bezahlt markieren » sur un ancien sans date). Le trou :
//  changer `thema` ou `kosten` sur un ancien SANS date passe encore. VW-06
//  veut la date dès qu'un champ AUTRE QUE « payé » change.
//
//  INTERRUPTEUR AUS : `verwaltung:schulung_datum_und_avisfolge`.
//  AUS = l'app d'aujourd'hui, au mot et à l'ordre près — les cas AUS le jouent
//  sur le MÊME décor que les cas EIN.
//
//  PAS DE CLIC : le dépôt ne porte ni jsdom ni @testing-library/react (constat
//  déjà écrit dans agenten-reparatur-r04:195). Le comportement se joue donc sur
//  la chaîne elle-même, et le CÂBLAGE se lit dans le texte, comme le fait déjà
//  le cas ⑧⑧ de sim5-schulung-avis-ort-und-datum.
//
//  DONNÉES INVENTÉES : thème « Muster-Kurs ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => globalThis.__vw06 === k }));

const KEY = "verwaltung:schulung_datum_und_avisfolge";
const mod = () => import("../schulungDatumUndAvis.js");

beforeEach(() => { globalThis.__vw06 = KEY; });   // EIN ; les cas AUS la remettent à null

// ------------------------------------------------------------
//  ① LA CHAÎNE DU BOUTON DE RETOUR
// ------------------------------------------------------------
const journal = () => { const j = []; return { j, toast: (t, art) => j.push([String(t), art || ""]) }; };

describe("VW-06 ① le succès se dit AVANT l'avertissement", () => {
  it("EIN : l'ordre est succès, puis l'avertissement en « warn »", async () => {
    const { rueckwegToast } = await mod();
    const { j, toast } = journal();
    const t = rueckwegToast(toast);
    t.spaeter("Hinweis an den Mitarbeiter ging nicht raus");   // le geste met son mot de côté
    t("Schulung wiederhergestellt");                            // puis le bouton dit son succès
    expect(j).toEqual([["Schulung wiederhergestellt", ""], ["⚠ Hinweis an den Mitarbeiter ging nicht raus", "warn"]]);
  });

  it("EIN : un avis PARTI ne dit rien de plus — un seul mot, le succès", async () => {
    const { rueckwegToast } = await mod();
    const { j, toast } = journal();
    const t = rueckwegToast(toast);
    expect(t.spaeter(null)).toBe(null);
    t("Schulung wiederhergestellt");
    expect(j).toEqual([["Schulung wiederhergestellt", ""]]);
  });

  it("un avis tombé se dit en « warn », JAMAIS en « err » — la Schulung EST revenue", async () => {
    const { rueckwegToast } = await mod();
    for (const etat of [KEY, null]) {
      globalThis.__vw06 = etat;
      const { j, toast } = journal();
      const t = rueckwegToast(toast); t.spaeter("weg"); t("ok");
      expect(j.some((x) => x[1] === "err")).toBe(false);
      expect(j.some((x) => x[0] === "⚠ weg" && x[1] === "warn")).toBe(true);
    }
  });

  it("l'avertissement ne sort qu'UNE fois, même si d'autres mots suivent", async () => {
    const { rueckwegToast } = await mod();
    const { j, toast } = journal();
    const t = rueckwegToast(toast);
    t.spaeter("weg"); t("succes"); t("autre chose");
    expect(j).toEqual([["succes", ""], ["⚠ weg", "warn"], ["autre chose", ""]]);
  });

  it("un échec ne dit aucun succès : sans mot qui passe, rien ne sort", async () => {
    const { rueckwegToast } = await mod();
    const { j, toast } = journal();
    rueckwegToast(toast).spaeter("weg");
    expect(j).toEqual([]);   // le bouton n'a rien dit : le mandataire se tait aussi
  });

  it("AUS : l'app d'aujourd'hui — l'avertissement sort AVANT le succès", async () => {
    globalThis.__vw06 = null;
    const { rueckwegToast } = await mod();
    const { j, toast } = journal();
    const t = rueckwegToast(toast);
    expect(t.spaeter("weg")).toBe(null);
    t("Schulung wiederhergestellt");
    expect(j).toEqual([["⚠ weg", "warn"], ["Schulung wiederhergestellt", ""]]);
  });

  it("le même `toast` donne le MÊME mandataire — l'écran l'obtient aux deux endroits sans variable", async () => {
    const { rueckwegToast } = await mod();
    const { toast } = journal();
    expect(rueckwegToast(toast)).toBe(rueckwegToast(toast));
    const autre = journal().toast;
    expect(rueckwegToast(autre)).not.toBe(rueckwegToast(toast));
  });

  it("sans toast, le mandataire ne casse rien", async () => {
    const { rueckwegToast } = await mod();
    const t = rueckwegToast(null);
    expect(() => { t.spaeter("weg"); t("ok"); }).not.toThrow();
  });
});

// ------------------------------------------------------------
//  ② LA DATE EXIGÉE DÈS QU'AUTRE CHOSE QUE « PAYÉ » CHANGE
// ------------------------------------------------------------
const ancien = (x = {}) => ({ id: "s1", thema: "Muster-Kurs", bezahlt: "offen", ...x });   // un ancien SANS date

describe("VW-06 ② la date, dès qu'un champ autre que « payé » change", () => {
  it("EIN : changer le thème sur un ancien SANS date est refusé, et le motif dit la conséquence", async () => {
    const { datumPflichtFehler } = await mod();
    const alt = ancien();
    const f = datumPflichtFehler({ ...alt, thema: "Anderer Kurs" }, alt);
    expect(f).toBeTruthy();
    expect(f).toMatch(/Datum ist Pflicht/);
  });

  it("EIN : changer les coûts aussi", async () => {
    const { datumPflichtFehler } = await mod();
    const alt = ancien();
    expect(datumPflichtFehler({ ...alt, kosten: "120" }, alt)).toMatch(/Datum ist Pflicht/);
  });

  it("EIN : « Als bezahlt markieren » reste PERMIS sur un ancien sans date — c'est le seul champ épargné", async () => {
    const { datumPflichtFehler } = await mod();
    const alt = ancien();
    expect(datumPflichtFehler({ ...alt, bezahlt: "bezahlt" }, alt)).toBe(null);
    expect(datumPflichtFehler({ ...alt }, alt)).toBe(null);   // rien ne change : rien à exiger
  });

  it("EIN : un ancien QUI A une date se modifie librement", async () => {
    const { datumPflichtFehler } = await mod();
    const alt = ancien({ von: "2026-11-20" });
    expect(datumPflichtFehler({ ...alt, thema: "Anderer Kurs" }, alt)).toBe(null);
  });

  it("EIN : l'ancienne graphie `datum` vaut une date — on exige une date, pas un champ", async () => {
    const { datumPflichtFehler } = await mod();
    const alt = ancien({ datum: "2026-11-20" });
    expect(datumPflichtFehler({ ...alt, thema: "Anderer Kurs" }, alt)).toBe(null);
  });

  it("EIN : du NEUF sans date reste refusé, comme aujourd'hui", async () => {
    const { datumPflichtFehler } = await mod();
    expect(datumPflichtFehler({ thema: "Muster-Kurs" }, null)).toMatch(/Datum ist Pflicht/);
  });

  it("AUS : l'app d'aujourd'hui — changer le thème sur un ancien sans date PASSE", async () => {
    globalThis.__vw06 = null;
    const { datumPflichtFehler } = await mod();
    const alt = ancien();
    expect(datumPflichtFehler({ ...alt, thema: "Anderer Kurs" }, alt)).toBe(null);
    expect(datumPflichtFehler({ thema: "Muster-Kurs" }, null)).toMatch(/Datum ist Pflicht/);   // le neuf reste refusé
  });

  it("le juge du module est bien celui que la porte applique, AUS comme EIN", async () => {
    const { datumPflichtFehler } = await mod();
    const { schulungFehler } = await import("../logic.js");
    const alt = ancien();
    for (const etat of [KEY, null]) {
      globalThis.__vw06 = etat;
      const parLeJuge = datumPflichtFehler({ ...alt, thema: "Anderer Kurs" }, alt);
      const parLaPorte = schulungFehler({ ...alt, thema: "Anderer Kurs" }, alt);
      expect(parLaPorte).toBe(parLeJuge);
    }
  });
});

// ------------------------------------------------------------
//  LA CLÉ, LE CÂBLAGE, ET LE 1:1 QUE JE NE DOIS PAS CASSER
// ------------------------------------------------------------
describe("VW-06 · la clé, le câblage, et le verrou des lignes", () => {
  it("la clé est AUS par défaut, EIN seulement sur son nom", async () => {
    const { vw06An, VW06_SCHALTER } = await mod();
    expect(VW06_SCHALTER).toBe(KEY);
    globalThis.__vw06 = null; expect(vw06An()).toBe(false);
    globalThis.__vw06 = "verwaltung:autre_chose"; expect(vw06An()).toBe(false);
    globalThis.__vw06 = KEY; expect(vw06An()).toBe(true);
  });

  it("le nom de la clé n'est écrit QUE dans son module", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const wurzel = path.resolve(new URL(".", import.meta.url).pathname, "..");
    const porte = [];
    const aller = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") aller(f); continue; }
      if (!/\.(js|jsx)$/.test(e.name)) continue;
      if (fs.readFileSync(f, "utf8").includes(KEY)) porte.push(e.name);
    } };
    aller(wurzel);
    expect(porte).toEqual(["schulungDatumUndAvis.js"]);
  });

  it("RueckwegKnopf n'est PAS TOUCHÉ — 77 lignes, et il n'importe rien de VW-06", () => {
    // Décision du 23.10 (lot C ①), écrite dans l'écran, et tenue par deux bancs
    // posés : sim5-schulung-trois-portes:176 et t6p-papierkorb-rueckholung:168.
    const SRC = readFileSync(new URL("../components/RueckwegKnopf.jsx", import.meta.url), "utf8");
    expect(SRC.split("\n").length, "RueckwegKnopf.jsx (18 citations par ligne) — PAS TOUCHÉ").toBe(77);
    expect(SRC, "il n'importe rien de VW-06").not.toMatch(/schulungDatumUndAvis/);
    expect(SRC, "et sa chaîne reste la sienne").toMatch(/await onGrund\(\(a\.text \|\| ""\)\.trim\(\)\);/);
  });

  it("l'écran passe le MANDATAIRE au bouton, et confie son avertissement au lieu de le crier", () => {
    const ECRAN = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(ECRAN, "le mandataire est importé").toMatch(/rueckwegToast/);
    const ligne = ECRAN.split("\n").find((l) => l.includes("schulungWiederherstellen({"));
    expect(ligne, "la ligne du retour existe").toBeTruthy();
    expect(ligne, "elle confie l'avertissement").toMatch(/rueckwegToast\(toast\)\.spaeter\(/);
    expect(ligne, "elle ne le crie plus elle-même").not.toMatch(/toast\("⚠ " \+ tt\(AVIS_WEG_TEXT\)/);
    expect(ECRAN, "et le bouton reçoit le mandataire").toMatch(/toast=\{rueckwegToast\(toast\)\}/);
  });

  it("la porte de la Schulung délègue au juge du module", () => {
    const L = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(L, "le juge est importé").toMatch(/datumPflichtFehler/);
  });

  it("LE 1:1 tient toujours : les quatre fichiers verrouillés n'ont pas bougé d'une ligne", () => {
    const n = (p) => readFileSync(new URL(p, import.meta.url), "utf8").split("\n").length;
    expect(n("../repository.js"), "verwaltung/repository.js").toBe(3947);
    expect(n("../logic.js"), "verwaltung/logic.js").toBe(1473);
    expect(n("../components/VerwaltungBereich.jsx"), "VerwaltungBereich.jsx").toBe(3114);
    expect(n("../../notifications/ereignisse.js"), "notifications/ereignisse.js — PAS TOUCHÉ").toBe(2082);
  });
});
