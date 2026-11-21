// ============================================================
//  M8 · nuit 1121 — « Verlust melden » (volet MA) : LA DÉCISION DU BUREAU REVIENT AU MITARBEITER.
//  Mesuré avant : le MA déclare une perte, le bureau tranche (übernommen / abgelehnt), et rien ne
//  sonne chez le MA : il ne l'apprend qu'en rouvrant la feuille « Verlust melden ».
//  Décision M6 (gcc4) : une cloche « ma:<id> » avec le résultat, sur le modèle de
//  « Material-Rückgabe akzeptiert / nicht akzeptiert ».
//  Magasin en mémoire (setDemo), aucun réseau. DONNÉES ET NOMS INVENTÉS.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { materialRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { VERLUST_MA_SCHALTER, VERLUST_SCHALTER, VERLUST_ENTSCHEID_GLOCKE, verlustEntscheidGlockeAn } from "../verlustNachtraeglich.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RECHT = { rolle: "material" };
const BS = "M8-NACHT-VERLUST-BAUSTELLE";
const MA = "P-Bank-Bea";
const MA_ID = "ma-bank-bea";
const hier = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ruhe = () => new Promise((r) => { setTimeout(r, 5); });

let gesendet;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank({ [VERLUST_ENTSCHEID_GLOCKE]: "an" });
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
});
afterEach(() => { vi.restoreAllMocks(); });

const deklariert = async ({ maId = MA_ID } = {}) => {
  setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "M8-Nacht-Gitter", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 40 });
  setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter", drole: "mitarbeiter" });
  const m = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: "beim Abbau verloren", wer: MA,
    ...(maId ? { maId } : {}), clientRequestId: "r-" + art.id });
  setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
  return { art, m };
};
const anMa = () => gesendet.filter((n) => n && String(n.an).startsWith("ma:"));

describe("Verlust melden (MA) · la décision du bureau sonne chez le Mitarbeiter", () => {
  it("la déclaration porte l'id du Mitarbeiter", async () => {
    const { m } = await deklariert();
    expect(m.maId).toBe(MA_ID);
    const u = await materialRepository.uebersicht();
    expect(u.verlustMeldungenMa[0].maId).toBe(MA_ID);
  });

  it("abgelehnt : une cloche « ma:<id> », wichtig, avec le motif du refus", async () => {
    const { m } = await deklariert();
    await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "abgelehnt", grund: "Gitter steht noch im Lager", wer: "P-Bank-Lager" });
    await ruhe();
    const g = anMa();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ an: "ma:" + MA_ID, typ: "material_verlust_ma_abgelehnt", prioritaet: "wichtig", ziel: { tab: "material" } });
    expect(g[0].titel).toBe("Verlustmeldung abgelehnt");
    expect(g[0].text).toContain("M8-Nacht-Gitter");
    expect(g[0].text).toContain("Gitter steht noch im Lager");
  });

  it("uebernommen : une cloche « ma:<id> », info, sans montant", async () => {
    const { m } = await deklariert();
    await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "uebernommen", verlustId: "v-1", wer: "P-Bank-Lager" });
    await ruhe();
    const g = anMa();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ an: "ma:" + MA_ID, typ: "material_verlust_ma_uebernommen", prioritaet: "info" });
    expect(g[0].titel).toBe("Verlustmeldung übernommen");
    expect(g[0].text).toContain("M8-Nacht-Gitter");
    expect(g[0].text).not.toMatch(/€|EUR|Lohn|Abzug/);
  });

  it("la même décision rejouée ne sonne pas deux fois", async () => {
    const { m } = await deklariert();
    const opt = { ...RECHT, entscheid: "abgelehnt", grund: "doppelt gemeldet", wer: "P-Bank-Lager" };
    await materialRepository.verlustMaEntscheiden(m.id, opt);
    const zwei = await materialRepository.verlustMaEntscheiden(m.id, opt);
    await ruhe();
    expect(zwei.wiederholt).toBe(true);
    expect(anMa()).toHaveLength(1);
    expect(anMa()[0].id).toBe("mat-verlust-ma-entscheid:" + m.id);
  });

  it("une déclaration déjà en base, sans maId : pas de cloche, pas d'erreur", async () => {
    const { m } = await deklariert({ maId: null });
    expect(m.maId == null).toBe(true);
    const e = await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "abgelehnt", grund: "nicht nachvollziehbar", wer: "P-Bank-Lager" });
    await ruhe();
    expect(e.entscheid).toBe("abgelehnt");
    expect(anMa()).toHaveLength(0);
  });

  it("hors ligne : la cloche qui ne revient jamais ne retient pas le geste du bureau", async () => {
    const { m } = await deklariert();
    notificationsRepository.sende.mockImplementation(() => new Promise(() => {}));
    const fertig = await Promise.race([
      materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "uebernommen", verlustId: "v-2", wer: "P-Bank-Lager" }).then(() => "fertig"),
      new Promise((r) => { setTimeout(() => r("haengt"), 1500); }),
    ]);
    expect(fertig).toBe("fertig");
    expect(notificationsRepository.sende).toHaveBeenCalled();
    const u = await materialRepository.uebersicht();
    expect(u.verlustMeldungenMaEntscheid).toHaveLength(1);
  });

  it("hors ligne : la cloche qui échoue ne fait pas échouer la décision", async () => {
    const { m } = await deklariert();
    notificationsRepository.sende.mockImplementation(() => Promise.reject(new Error("Failed to fetch")));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const e = await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "uebernommen", verlustId: "v-3", wer: "P-Bank-Lager" });
    await ruhe();
    expect(e.entscheid).toBe("uebernommen");
    warn.mockRestore();
  });

  it("clé AN : la cloche du bureau à la déclaration parle le vocabulaire des priorités (info / wichtig / kritisch)", async () => {
    await deklariert();
    const b = gesendet.find((n) => n && n.typ === "material_verlust_ma");
    expect(b).toBeTruthy();
    expect(b.prioritaet).toBe("wichtig");
  });

  it("clé AUS (défaut, ou toute autre valeur que « an ») : la déclaration d'aujourd'hui octet pour octet, aucune cloche de retour", async () => {
    const felder = ["id", "artikelId", "artikel", "menge", "baustelle", "grund", "feststellungsDatum", "fotoId", "fotoName", "gemeldetVon", "gemeldetAm", "clientRequestId"];
    for (const karte of [null, {}, { [VERLUST_ENTSCHEID_GLOCKE]: "aus" }, { [VERLUST_ENTSCHEID_GLOCKE]: "ein" }, { [VERLUST_ENTSCHEID_GLOCKE]: true }]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      _resetDemo(); gesendet.length = 0; _readFromFuerBank(karte);
      expect(verlustEntscheidGlockeAn(), JSON.stringify(karte)).toBe(false);
      const { m } = await deklariert();
      expect(Object.keys(m), JSON.stringify(karte)).toEqual(felder);
      const u = await materialRepository.uebersicht();
      expect(Object.keys(u.verlustMeldungenMa[0])).toEqual(felder);
      expect(JSON.stringify(u.verlustMeldungenMa[0])).not.toContain(MA_ID);
      expect(JSON.stringify(u.audit)).not.toContain(MA_ID);
      await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "abgelehnt", grund: "nicht nachvollziehbar", wer: "P-Bank-Lager" });
      await ruhe();
      expect(anMa(), JSON.stringify(karte)).toHaveLength(0);
      // sous la clé (verdict M6 kgut) : AUS = la cloche du bureau d'aujourd'hui, octet pour octet — priorité « hoch » comprise
      const buero = gesendet.find((n) => n && n.typ === "material_verlust_ma");
      expect(buero, JSON.stringify(karte)).toEqual({ id: `mat-verlust-ma:${m.id}`, an: "dispo:material", typ: "material_verlust_ma", prioritaet: "hoch",
        titel: "Verlust gemeldet (MA)", text: `M8-Nacht-Gitter · ${BS} · 2 · ${MA}`, ziel: { view: "material" } });
    }
  });

  it("clé AN puis AUS : une déclaration qui porte déjà un maId ne sonne plus quand la clé est éteinte", async () => {
    const { m } = await deklariert();
    expect(m.maId).toBe(MA_ID);
    _readFromFuerBank(null);
    await materialRepository.verlustMaEntscheiden(m.id, { ...RECHT, entscheid: "uebernommen", verlustId: "v-9", wer: "P-Bank-Lager" });
    await ruhe();
    expect(anMa()).toHaveLength(0);
  });

  it("l'écran du MA passe son id à la feuille, qui le passe à la déclaration", async () => {
    expect(hier("../components/MaterialMaBereich.jsx")).toMatch(/<VerlustMaMelden maName=\{maName\} maId=\{maId\}/);
    const blatt = hier("../components/VerlustMaMelden.jsx");
    expect(blatt).toMatch(/<VerlustMaBlatt maName=\{maName\} maId=\{maId\}/);
    expect(blatt).toMatch(/verlustMaMelden\(\{[^}]*maId[,} ]/);
    // le bouton reste le même, avec ou sans id
    _readFromFuerBank({ [VERLUST_SCHALTER]: "an", [VERLUST_MA_SCHALTER]: "ein", [VERLUST_ENTSCHEID_GLOCKE]: "an" });
    const { default: VerlustMaMelden } = await import("../components/VerlustMaMelden.jsx");
    expect(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA, maId: MA_ID })))
      .toBe(renderToStaticMarkup(createElement(VerlustMaMelden, { maName: MA })));
  });
});
