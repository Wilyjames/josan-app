// ============================================================
//  H-MAT-VERLUST · VOLET MA (12.11.2026, réponse du propriétaire) — bancs côté client
//  (magasin en mémoire, setDemo, aucun réseau). DONNÉES ET NOMS INVENTÉS.
//  ① AUS : l'écran MA rendu est IDENTIQUE À L'OCTET, avec ou sans le composant neuf
//     (et le composant seul ne peint rien, quelle que soit la clé éteinte) ;
//  ② EIN : le bouton du MA ; la déclaration ne fait PAS baisser le Bestand ; motif obligatoire ;
//     idempotence par clientRequestId ;
//  ③ le bureau : la liste des déclarations ouvertes ; « Übernehmen » (feuille H-MAT puis décision)
//     fait baisser le Bestand UNE fois et ferme la déclaration ; « Ablehnen » exige un motif ;
//     sans droit Material, la décision est refusée.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { verlustMaAn, offeneVerlustMaMeldungen, VERLUST_MA_SCHALTER, VERLUST_SCHALTER } from "../../modules/material/verlustNachtraeglich.js";
import VerlustMaMelden from "../../modules/material/components/VerlustMaMelden.jsx";
import { VerlustMaBuero } from "../../modules/material/components/VerlustMelden.jsx";

vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ laedt: false, inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [] }) }));

const RECHT = { rolle: "material" };
const BS = "H-VERLUST-MA-BAUSTELLE";
const MA = "P-Bank-Bea";
const warten = () => new Promise((r) => { setTimeout(r, 5); });
const mitQuery = (el) => createElement(QueryClientProvider, { client: new QueryClient() }, el);
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank(null);
  setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
});
const gitter = (bestand = 10) => materialRepository.inventarSpeichern({ ...RECHT, name: "H-Verlust-Ma-Gitter", kategorie: "absperrung", einheit: "Stück", bestand, mindest: 0, preis: 40 });
const bestandVon = async (id) => (await materialRepository.uebersicht()).inventar.find((x) => x.id === id).bestand;

describe("H-MAT volet MA ① · AUS : l'écran MA d'aujourd'hui, à l'octet", () => {
  const maSchirm = async () => {
    const { default: MaterialMaBereich } = await import("../../modules/material/components/MaterialMaBereich.jsx");
    return renderToStaticMarkup(mitQuery(createElement(MaterialMaBereich, { maName: MA, maId: "ma-bea", weeks: [] })));
  };
  it("rendu avec le composant neuf = rendu où il est remplacé par rien (les deux clés éteintes, ou une seule allumée)", async () => {
    const ohne = await (async () => {
      vi.resetModules(); vi.doMock("../../modules/material/components/VerlustMaMelden.jsx", () => ({ default: () => null }));
      try { return await maSchirm(); } finally { vi.doUnmock("../../modules/material/components/VerlustMaMelden.jsx"); vi.resetModules(); }
    })();
    expect(ohne).toContain("Mein Material");   // un vrai écran est comparé, pas deux chaînes vides
    for (const karte of [null, { [VERLUST_SCHALTER]: "an" }, { [VERLUST_MA_SCHALTER]: "ein" }]) {
      const { _readFromFuerBank: setzen } = await import("../../data/backendFlag.js");
      setzen(karte);
      const mit = await maSchirm();
      expect(mit, JSON.stringify(karte)).toBe(ohne);
      expect(mit).not.toContain("ma-material-verlust-melden");
    }
  });
  it("le composant seul ne peint rien tant qu'une clé est éteinte, en lecture seule ou sans nom", () => {
    expect(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA }))).toBe("");
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an" });
    expect(verlustMaAn()).toBe(false);
    _readFromFuerBank({ [VERLUST_MA_SCHALTER]: "ein" });
    expect(verlustMaAn()).toBe(false);
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an", [VERLUST_MA_SCHALTER]: "ein" });
    expect(verlustMaAn()).toBe(true);
    expect(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA, nurLesen: true }))).toBe("");
    expect(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: "" }))).toBe("");
  });
});

describe("H-MAT volet MA ② · EIN : le MA déclare", () => {
  it("le bouton apparaît quand les deux clés sont allumées", () => {
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an", [VERLUST_MA_SCHALTER]: "ein" });
    expect(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA }))).toContain('data-anker="ma-material-verlust-melden"');
  });
  it("la déclaration ne fait pas baisser le Bestand ; motif obligatoire ; idempotente ; tracée au Verlauf", async () => {
    const art = await gitter();
    setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter", drole: "mitarbeiter" });
    await expect(materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: " ", wer: MA })).rejects.toThrow(/Grund/);
    const a = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: "beim Abbau verloren", wer: MA, clientRequestId: "r-1" });
    const b = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: "beim Abbau verloren", wer: MA, clientRequestId: "r-1" });
    expect(b.wiederholt).toBe(true);
    expect(b.id).toBe(a.id);
    const u = await materialRepository.uebersicht();
    expect(u.verlustMeldungenMa.length).toBe(1);
    expect(u.verlustMeldungenMa[0]).toMatchObject({ gemeldetVon: MA, menge: 2, baustelle: BS });
    expect(await bestandVon(art.id)).toBe(10);
    expect((await verlaufListe()).some((e) => e.aktion === "material_verlust_ma_gemeldet")).toBe(true);
  });
});

describe("H-MAT volet MA ③ · le bureau traite", () => {
  const deklariert = async () => {
    const art = await gitter();
    setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter", drole: "mitarbeiter" });
    const m = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: "beim Abbau verloren", wer: MA, clientRequestId: "r-" + art.id });
    setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
    return { art, m };
  };
  it("la liste du bureau montre la déclaration ouverte, et rien quand il n'y en a pas", async () => {
    const leer = renderToStaticMarkup(mitQuery(createElement(VerlustMaBuero, { akteur: { name: "L", drole: "material" }, daten: { verlustMeldungenMa: [] } })));
    expect(leer).toBe("");
    const { m } = await deklariert();
    const u = await materialRepository.uebersicht();
    const h = renderToStaticMarkup(mitQuery(createElement(VerlustMaBuero, { akteur: { name: "L", drole: "material" }, daten: u })));
    expect(h).toContain("Verlustmeldungen (MA)");
    expect(h).toContain("(1)");
    expect(offeneVerlustMaMeldungen(u.verlustMeldungenMa, u.verlustMeldungenMaEntscheid).map((x) => x.id)).toEqual([m.id]);
  });
  it("Übernehmen : la feuille H-MAT fait baisser le Bestand une fois, puis la déclaration est fermée", async () => {
    const { art, m } = await deklariert();
    const r = await materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: BS, menge: m.menge, grund: m.grund, wer: "P-Bank-Lager" });
    await materialRepository.verlustMaEntscheiden(m.id, { entscheid: "uebernommen", verlustId: r.eintrag.id, wer: "P-Bank-Lager", ...RECHT });
    const zweimal = await materialRepository.verlustMaEntscheiden(m.id, { entscheid: "uebernommen", verlustId: r.eintrag.id, wer: "P-Bank-Lager", ...RECHT });
    expect(zweimal.wiederholt).toBe(true);
    await warten();
    expect(await bestandVon(art.id)).toBe(8);
    const u = await materialRepository.uebersicht();
    expect(offeneVerlustMaMeldungen(u.verlustMeldungenMa, u.verlustMeldungenMaEntscheid)).toEqual([]);
    expect(u.verlustMeldungenMa[0]).toEqual(m);   // l'entrée du MA n'est jamais modifiée
  });
  it("Ablehnen exige un motif ; le Bestand ne bouge pas ; sans droit Material : refusé", async () => {
    const { art, m } = await deklariert();
    await expect(materialRepository.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "", wer: "P-Bank-Lager", ...RECHT })).rejects.toThrow(/Grund/);
    await expect(materialRepository.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "doch gefunden", wer: "F", rolle: "fuhrpark" })).rejects.toThrow();
    const e = await materialRepository.verlustMaEntscheiden(m.id, { entscheid: "abgelehnt", grund: "doch gefunden", wer: "P-Bank-Lager", ...RECHT });
    expect(e).toMatchObject({ entscheid: "abgelehnt", grund: "doch gefunden" });
    expect(await bestandVon(art.id)).toBe(10);
  });
});

describe("H-MAT volet MA ④ · les trois cas de clés (décision M1 : les DEUX clés, sinon le MA ne voit rien)", () => {
  const peint = () => renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA }));
  it("seule material:verlust_nachtraeglich = an : le MA ne voit rien", () => {
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an" });
    expect(verlustMaAn()).toBe(false);
    expect(peint()).toBe("");
  });
  it("seule material.ma_verlust_melden = ein : le MA ne voit rien", () => {
    _readFromFuerBank({ [VERLUST_MA_SCHALTER]: "ein" });
    expect(verlustMaAn()).toBe(false);
    expect(peint()).toBe("");
  });
  it("les deux (an ET ein) : le bouton du MA", () => {
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an", [VERLUST_MA_SCHALTER]: "ein" });
    expect(verlustMaAn()).toBe(true);
    expect(peint()).toContain('data-anker="ma-material-verlust-melden"');
  });
  it("valeurs voisines (« ein » pour H-MAT, « an » pour la clé MA) : AUS", () => {
    _readFromFuerBank({ [VERLUST_SCHALTER]: "ein", [VERLUST_MA_SCHALTER]: "an" });
    expect(verlustMaAn()).toBe(false);
    expect(peint()).toBe("");
  });
});
