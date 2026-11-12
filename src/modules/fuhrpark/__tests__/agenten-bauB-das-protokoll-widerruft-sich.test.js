// ============================================================
//  04.09.2026 · CONSTRUCTEUR B — LE PROCÈS-VERBAL SIGNÉ N'AVAIT AUCUN
//  RETRAIT DANS TOUT LE DÉPÔT.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — docs/AUTOPILOT/V10/RUNDEN/
//  ecrans-a-construire-2026-09-04.md, liste B, « Dignité », verbatim :
//
//    « Fuhrpark — `protokollWiderrufen` : le PV signé libère/attribue le
//      véhicule et fige les km, aucun retrait dans tout le dépôt
//      (marquer, ne pas supprimer). »
//
//  CE QUE MESURE CE BANC — la porte RÉELLE jouée sur le magasin en mémoire
//  (MEM/DEMO), l'attribution du véhicule relue APRÈS le retrait, le Verlauf
//  relu, la cloche relue, et l'écran RENDU par react-dom/server.
//
//  RÈGLE APPLIQUÉE (le propriétaire, 04.09.2026) : motif Pflicht, rôle habilité,
//  verrou du mois clos, Verlauf avant → après, cloche au concerné, et
//  JAMAIS une suppression — le PV reste, marqué.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import FuhrparkBereich from "../components/FuhrparkBereich.jsx";
import { berlinTag } from "../../../lib/dates.js";

const MANAGER = "F-B-FUHRPARK";
const RECHT = { rolle: "fuhrpark" };
const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: MANAGER, rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: "fz-1", kennzeichen: "GG-JS 700", name: "VW Caddy", typ: "auto",
      tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: "ma-alt" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: { "ma-neu": { nummer: "B-1", gueltigBis: IN_TAGEN(300), klassen: "B" } },
    protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
});

/** Un PV d'ÜBERNAHME signé : la voiture passe de `ma-alt` à `ma-neu`. */
async function uebernahmeUnterschrieben() {
  return fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "uebernahme",
    maId: "ma-neu", maName: "Neu Mann", km: 42000, tank: "voll", zustand: "gut",
    bedingungen: "Schäden/Strafen", bedingungenOk: true, schaedenUebernahme: true,
    unterschriftId: "file:sig-1", wer: MANAGER, rolle: "fuhrpark" });
}
const fahrzeug = async () => (await fuhrparkRepository.uebersicht()).fahrzeuge.find((f) => f.id === "fz-1");
const protokoll = async (id) => (await fuhrparkRepository.uebersicht()).protokolle.find((p) => p.id === id);

// ============================================================
describe("B · ① le PV signé se révoque — et il ne disparaît jamais", () => {
  it("sans DROIT, la porte refuse — un lecteur ne défait pas une signature", async () => {
    const p = await uebernahmeUnterschrieben();
    await expect(fuhrparkRepository.protokollWiderrufen(p.id, "Irrtum", MANAGER,
      { rolle: "kraftstoff" })).rejects.toThrow(/Fuhrpark/i);
    expect((await fahrzeug()).mitarbeiterId, "rien n'a bougé").toBe("ma-neu");
  });

  it("sans MOTIF, la porte refuse — une signature ne se défait pas en silence", async () => {
    const p = await uebernahmeUnterschrieben();
    await expect(fuhrparkRepository.protokollWiderrufen(p.id, "  ", MANAGER, RECHT))
      .rejects.toThrow(/Grund/i);
  });

  it("avec droit et motif : la voiture retourne dans la main d'AVANT, le PV reste marqué", async () => {
    const p = await uebernahmeUnterschrieben();
    expect((await fahrzeug()).mitarbeiterId, "le PV avait bien changé la main").toBe("ma-neu");
    const w = await fuhrparkRepository.protokollWiderrufen(p.id,
      "Falsches Fahrzeug gescannt", MANAGER, RECHT);
    expect(w.widerrufen).toBe(true);
    expect(w.widerrufGrund).toMatch(/Falsches Fahrzeug/);
    // ON NE SUPPRIME RIEN : la pièce est toujours au dossier.
    const encore = await protokoll(p.id);
    expect(encore, "le procès-verbal reste au dossier").toBeTruthy();
    expect(encore.km, "et son kilométrage aussi").toBe(42000);
    expect((await fahrzeug()).mitarbeiterId, "la voiture revient à celui qui l'avait").toBe("ma-alt");
  });

  it("le VERLAUF porte avant → après, avec le motif et l'auteur", async () => {
    const p = await uebernahmeUnterschrieben();
    await fuhrparkRepository.protokollWiderrufen(p.id, "Der Mann war im Urlaub", MANAGER, RECHT);
    const e = (await verlaufListe("fuhrpark")).find((x) => x.aktion === "fahrzeug_protokoll_widerrufen");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.vorher).toMatch(/übernommen/);
    expect(e.nachher).toMatch(/ma-alt/);
    expect(e.grund).toMatch(/Urlaub/);
    expect(e.akteur).toBe(MANAGER);
  });

  it("LA CLOCHE part chez l'homme dont le dossier change", async () => {
    const p = await uebernahmeUnterschrieben();
    await fuhrparkRepository.protokollWiderrufen(p.id, "Verwechslung", MANAGER, RECHT);
    // La cloche est BEST-EFFORT (`fpMelden` n'est pas attendu : un journal muet
    // ne fait jamais échouer l'acte). On laisse donc la file se vider avant de
    // la relire — c'est la file qu'on mesure, pas la latence.
    await new Promise((r) => setTimeout(r, 0));
    const n = await notificationsRepository.list({ art: "ma", id: "ma-neu" });
    expect(n.some((x) => String(x.titel || "").includes("widerrufen")), "l'homme est prévenu").toBe(true);
  });

  it("une RÜCKGABE révoquée rend la voiture à celui qui l'avait rendue", async () => {
    await uebernahmeUnterschrieben();
    const r = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "rueckgabe",
      maId: "ma-neu", maName: "Neu Mann", km: 42500, tank: "halb", zustand: "gut",
      unterschriftId: "file:sig-2", wer: MANAGER, rolle: "fuhrpark" });
    expect((await fahrzeug()).mitarbeiterId, "la Rückgabe avait libéré la voiture").toBe(null);
    await fuhrparkRepository.protokollWiderrufen(r.id, "Er fährt sie doch weiter", MANAGER, RECHT);
    expect((await fahrzeug()).mitarbeiterId, "elle lui revient").toBe("ma-neu");
  });
});

// ============================================================
describe("B · ② les refus qui protègent la porte", () => {
  it("un PV déjà révoqué ne se révoque pas deux fois — ni écriture, ni trace", async () => {
    const p = await uebernahmeUnterschrieben();
    await fuhrparkRepository.protokollWiderrufen(p.id, "Irrtum", MANAGER, RECHT);
    const avant = (await verlaufListe("fuhrpark")).length;
    await fuhrparkRepository.protokollWiderrufen(p.id, "nochmal", MANAGER, RECHT);
    expect((await verlaufListe("fuhrpark")).length, "un non-geste ne se journalise pas").toBe(avant);
  });

  it("on ne révoque JAMAIS par-dessus un PV plus récent du même véhicule", async () => {
    const p1 = await uebernahmeUnterschrieben();
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "rueckgabe",
      maId: "ma-neu", maName: "Neu Mann", km: 42500, zustand: "gut",
      unterschriftId: "file:sig-2", wer: MANAGER, rolle: "fuhrpark" });
    await expect(fuhrparkRepository.protokollWiderrufen(p1.id, "zu spät", MANAGER, RECHT))
      .rejects.toThrow(/neueres Protokoll/i);
  });

  it("MOIS CLOS : la porte refuse et le dit", async () => {
    const p = await uebernahmeUnterschrieben();
    const monat = berlinTag(new Date()).slice(0, 7);   //  mois de Berlin, comme le code (bancs datés)
    const spy = vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(fuhrparkRepository.protokollWiderrufen(p.id, "Irrtum", MANAGER, RECHT))
      .rejects.toThrow(new RegExp(`Monat ${monat} ist geschlossen`));
    spy.mockRestore();
    expect((await fahrzeug()).mitarbeiterId, "rien n'a bougé").toBe("ma-neu");
  });
});

// ============================================================
describe("B · ③ l'écran RENDU : le droit décide du bouton, la lecture ne change pas", () => {
  const fpDaten = (widerrufen = false) => ({
    fahrzeuge: [{ id: "fz-1", kennzeichen: "GG-JS 700", name: "VW Caddy", typ: "auto",
      tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: "ma-neu" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], pannen: [],
    protokolle: [{ id: "p1", fahrzeugId: "fz-1", kennzeichen: "GG-JS 700",
      maId: "ma-neu", maName: "Neu Mann", art: "uebernahme", km: 42000, tank: "voll",
      zustand: "gut", ort: "Betrieb", selbstAbholung: false, unterschriftId: "file:sig-1",
      widerrufen, widerrufGrund: widerrufen ? "Falsches Fahrzeug gescannt" : null,
      ts: "2026-09-03T08:00:00.000Z" }],
  });
  // L'écran lit le Fuhrpark par son hook : on le remplace pour rendre en banc.
  const rendere = (drole, widerrufen = false) => {
    vi.doMock("../hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, ...fpDaten(widerrufen) }) }));
    return renderToStaticMarkup(createElement(FuhrparkBereich,
      { view: "fzprotokoll", mitarbeiter: [], data: {}, toast: () => {}, drole }));
  };

  it("le rôle qui écrit voit « ↩ Widerrufen » sur le procès-verbal", async () => {
    vi.resetModules();
    vi.doMock("../hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, ...fpDaten(false) }) }));
    const { default: Bereich } = await import("../components/FuhrparkBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich,
      { view: "fzprotokoll", mitarbeiter: [], data: {}, toast: () => {}, drole: "fuhrpark" }));
    expect(html).toMatch(/Widerrufen/);
    vi.doUnmock("../hooks.js"); vi.resetModules();
  });

  it("le rôle qui ne fait que lire ne le voit pas — et lit quand même tout", async () => {
    vi.resetModules();
    vi.doMock("../hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, ...fpDaten(false) }) }));
    const { default: Bereich } = await import("../components/FuhrparkBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich,
      { view: "fzprotokoll", mitarbeiter: [], data: {}, toast: () => {}, drole: "kraftstoff" }));
    expect(html).not.toMatch(/↩ Widerrufen/);
    // LA LECTURE NE CHANGE PAS.
    expect(html, "le nom de l'homme reste lisible").toMatch(/Neu Mann/);
    expect(html, "et son kilométrage aussi").toMatch(/42000/);
    vi.doUnmock("../hooks.js"); vi.resetModules();
  });

  it("un PV déjà révoqué le DIT sur sa ligne — et n'offre plus le bouton", async () => {
    vi.resetModules();
    vi.doMock("../hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, ...fpDaten(true) }) }));
    const { default: Bereich } = await import("../components/FuhrparkBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich,
      { view: "fzprotokoll", mitarbeiter: [], data: {}, toast: () => {}, drole: "fuhrpark" }));
    expect(html, "la marque est sur la ligne").toMatch(/widerrufen/);
    expect(html).not.toMatch(/↩ Widerrufen/);
    vi.doUnmock("../hooks.js"); vi.resetModules();
  });

  void rendere;
});
