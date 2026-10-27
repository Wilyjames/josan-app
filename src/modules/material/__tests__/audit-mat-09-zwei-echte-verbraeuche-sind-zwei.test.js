// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°9 — UNE VRAIE SECONDE CONSOMMATION ÉTAIT
//  AVALÉE COMME UN DOUBLON.
//
//  LE SCÉNARIO : sur la Schicht « Nord · 27.10 », l'équipe pose 4 Sh2 le
//  matin ; à 14 h on en pose 4 autres — même article, même Schicht, même
//  quantité, même saisisseur. L'écran « Material-Lage mit Verbrauch »
//  n'envoyait AUCUN `ereignisId` : la porte (`verbrauchBuchen`, repository
//  l. ~394-401) reconnaît alors l'événement à son empreinte de contenu
//  (`ereignisSchluessel`) — et la seconde pose, identique, était RENDUE comme
//  la première (`wiederholterScan`). 8 Sh2 posés, 4 au bilan, et la
//  Checkliste du client en disait 4.
//
//  LA RÈGLE : l'idempotence a besoin d'une clef d'ÉVÉNEMENT, frappée par
//  l'émetteur. L'écran attribue un `ereignisId` à CHAQUE envoi, dans un ref
//  posé AVANT le premier await — deux départs du même clic gardent la même
//  clef (et la porte les fond), deux envois sont deux faits. L'intégrateur
//  (`App.jsx`) transmet l'objet de l'écran tel quel (`{...a, …}`) : la clef
//  traverse sans qu'une ligne d'App.jsx bouge.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { verbrauchEreignisId } from "../components/MaterialLageVerbrauch.jsx";
import { _resetDemo } from "../../notifications/repository.js";

const SCHIRM = readFileSync(new URL("../components/MaterialLageVerbrauch.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const RECHT = { rolle: "material" };
const SCHICHT = { sid: "s-audit-09", baustelle: "AUDIT-NORD", tag: "2026-10-27" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

const sh2 = async () => {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Sh2-Scheibe",
    kategorie: "signalmittel", einheit: "Stück", bestand: 20, mindest: 0, preis: 12 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 10,
    baustelle: SCHICHT.baustelle, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  return art;
};
const verbrauch = (art, ereignisId) => materialRepository.verbrauchBuchen({ artikelId: art.id,
  name: art.name, menge: 4, einheit: "Stück", schicht: SCHICHT, akteur: "Nadja Lager",
  quelle: "hand", ereignisId, ...RECHT });

describe("Audit n°9 · deux poses réelles sont deux Verbrauch", () => {
  it("chaque envoi de l'écran porte SA clef d'événement", () => {
    const a = verbrauchEreignisId();
    const b = verbrauchEreignisId();
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    expect(a).not.toBe(b);
  });

  it("deux clefs distinctes : deux Verbrauch ; la même clef rejouée : un seul", async () => {
    const art = await sh2();
    const morgens = verbrauchEreignisId();
    await verbrauch(art, morgens);
    await verbrauch(art, verbrauchEreignisId());
    const rejeu = await verbrauch(art, morgens);
    expect(rejeu.wiederholterScan, "la file qui rejoue retrouve l'enregistrement").toBe(true);
    const u = await materialRepository.uebersicht();
    expect(u.verbrauch.filter((v) => !v.storniert).map((v) => v.menge)).toEqual([4, 4]);
  });

  it("l'écran pose le ref AVANT le premier await et envoie la clef avec la saisie", () => {
    const buchen = SCHIRM.slice(SCHIRM.indexOf("const buchen = async () => {"), SCHIRM.indexOf("const buchenJetzt"));
    expect(buchen).toMatch(/if \(busy \|\| sendung\.current\) return; sendung\.current = verbrauchEreignisId\(\);/);
    expect(buchen.indexOf("sendung.current = verbrauchEreignisId()")).toBeLessThan(buchen.indexOf("await"));
    expect(SCHIRM).toContain("geplant: gewaehlt.geplant, ereignisId: sendung.current });");
  });

  it("l'intégrateur transmet l'objet de l'écran tel quel : la clef traverse", () => {
    expect(APP).toContain('return await mat.verbrauchBuchen({...a,akteur:werName,quelle:"hand",rolle:drole,');
  });
});
