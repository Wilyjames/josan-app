// ============================================================
//  04.11.2026 · Business-Audit, domaine D08 (Leistungsnachweise) :
//   AUD-D08-402 — un LN sans Baustelle ni Leistungszeitraum s'acceptait ;
//   AUD-D08-403 — le scan sans Zeitraum : ni archivable ni désacceptable ;
//   AUD-D08-404 — « Bereit zur Unterschrift » actif sur un Papier-LN ;
//   AUD-D08-405 — la « Herkunft » saisie n'apparaissait nulle part ;
//   AUD-D08-411 — « dok-80lxlfl » affiché comme nom du LN.
//  DONNÉES INVENTÉES : « Anna Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
const { DOKUMENT_REFUS } = await import("../../../lib/dokument/objekt.js");
const { archivVorschlag } = await import("../postfachFile.js");
const { dossierName, dossierHerkunft, postfachQuellen } = await import("../postfach.js");

const SCAN = { name: "P-scan.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQQ==" };
const ZU = { baustelle: "02.11-08.11.26|0", zeitraum: { von: "2026-11-02", bis: "2026-11-03" } };
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});

describe("AUD-D08-402 · l'acceptation exige Baustelle et Leistungszeitraum", () => {
  it("scan sans Zuordnung → refus nommé « zuordnung_fehlt », rien n'est écrit", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "AUDIT-Scan Büro", von: "Anna Muster" });
    const r = await dokumentAblage.akzeptieren(p.dokument.id, { von: "Anna Muster" });
    expect(r.refus && r.refus.code).toBe("zuordnung_fehlt");
    expect(DOKUMENT_REFUS.zuordnung_fehlt).toMatch(/Baustelle.*Leistungszeitraum/);
    const [d] = await dokumentAblage.liste();
    expect(d.entscheidungen.filter((e) => e.art === "angenommen")).toHaveLength(0);
  });
  it("scan zugeordnet → accepté", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster", zuordnung: ZU });
    expect((await dokumentAblage.akzeptieren(p.dokument.id, { von: "Anna Muster" })).refus).toBeUndefined();
  });
  it("le bouton « Annehmen » est grisé avec son motif tant que le dossier n'est pas zugeordnet", () => {
    const JSX = readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
    expect(JSX).toContain("|| d.kontrolle.stand === KONTROLLE_ANGENOMMEN || !d.zugeordnet}");
  });
});

describe("AUD-D08-403 · aucune impasse", () => {
  it("« Annahme zurücknehmen » : motif obligatoire, la décision rouvre le contrôle", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster", zuordnung: ZU });
    const id = p.dokument.id;
    expect((await dokumentAblage.akzeptanzZuruecknehmen(id, { von: "Anna Muster", grund: "x" })).refus.code).toBe("nicht_angenommen");
    await dokumentAblage.akzeptieren(id, { von: "Anna Muster" });
    expect((await dokumentAblage.akzeptanzZuruecknehmen(id, { von: "Anna Muster", grund: " " })).refus.code).toBe("ohne_genannten_mangel");
    const r = await dokumentAblage.akzeptanzZuruecknehmen(id, { von: "Anna Muster", grund: "Falsche Baustelle" });
    expect(r.refus).toBeUndefined();
    const [d] = await dokumentAblage.liste();
    const letzte = d.entscheidungen[d.entscheidungen.length - 1];
    expect(letzte).toMatchObject({ art: "korrektur_angefordert", grundCode: "annahme_zurueckgenommen" });
    expect(letzte.grund).toBe("Annahme zurückgenommen: Falsche Baustelle");
    // la même pièce s'accepte de nouveau
    expect((await dokumentAblage.akzeptieren(id, { von: "Anna Muster" })).refus).toBeUndefined();
  });
  it("un dossier sans Leistungszeitraum s'archive avec motif (porte étroite), il n'est pas « proposé »", async () => {
    const v = archivVorschlag({ herkunft: "dokument", zustand: "Entwurf", kontrolle: { stand: "offen" }, tage: null }, { aufgaben: [], kwAbschluesse: [] });
    expect(v.vorgeschlagen).toBe(false);
    expect(v.ohneZuordnung).toBe(true);
    const mitTagen = archivVorschlag({ herkunft: "dokument", zustand: "Entwurf", kontrolle: { stand: "offen" }, tage: ["2026-11-02"] }, { aufgaben: [], kwAbschluesse: [] });
    expect(mitTagen.ohneZuordnung).toBeUndefined();
    setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Gerda Muster" });
    expect((await dokumentAblage.archivieren(p.dokument.id, { von: "Gerda Muster", grund: "Irrtümlich hochgeladen" })).refus).toBeUndefined();
  });
});

describe("AUD-D08-404 · « Bereit zur Unterschrift » n'est pas offert sur un Papier-LN", () => {
  it("le bouton est grisé pour LNW-PAPIER, avec une phrase qui ne nie pas qu'il est un LN", () => {
    const JSX = readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
    expect(JSX).toContain("|| d.vorlage === LNW_PAPIER_VORLAGE}");
    expect(JSX).toContain("Ein Papier-Leistungsnachweis wird nicht zur Unterschrift freigegeben.");
  });
});

describe("AUD-D08-405 / 411 · Herkunft lisible, aucun identifiant technique", () => {
  const d = { id: "dok-80lxlfl", baustelle: null, anr: null, empfangAm: "2026-11-04T01:10:00Z", eingang: { quelle: "AUDIT-Papier-LN-1 (Scan Büro)" }, nachweise: {}, aktion: {} };
  it("le nom vient de la Herkunft, sinon de la date de réception — jamais de l'id", () => {
    expect(dossierHerkunft(d)).toBe("AUDIT-Papier-LN-1 (Scan Büro)");
    expect(dossierName(d)).toBe("AUDIT-Papier-LN-1 (Scan Büro)");
    expect(dossierName({ ...d, eingang: null })).toBe("Papier-LN vom 04.11.2026");
    expect(dossierName({ ...d, eingang: null, empfangAm: null })).not.toContain("dok-");
  });
  it("la file (postfachQuellen) ne montre plus l'id", () => {
    const q = postfachQuellen({ dossiers: [{ ...d, baustelleKey: null, zeitraumBestaetigt: false, herkunft: "dokument", aktion: { code: "zuordnen", grund: null }, kontrolle: { stand: "offen" }, nachweise: { papier: true, digital: false } }], kaesten: [] });
    const alle = JSON.stringify(q);
    expect(alle).not.toContain('"name":"dok-80lxlfl"');
  });
  it("la carte affiche « Herkunft: … »", () => {
    expect(readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8")).toContain('data-anker="ln-postfach.herkunft">{tt("Herkunft")}: {dossierHerkunft(d)}');
  });
});
