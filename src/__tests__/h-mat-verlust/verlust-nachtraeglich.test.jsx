// ============================================================
//  H-MAT-VERLUST (12.11.2026, hotfix du propriétaire) — les bancs côté client
//  (magasin en mémoire, setDemo, aucun réseau). DONNÉES INVENTÉES.
//  ① perte avec une sortie OUVERTE : passe par verlustBuchen, effet identique à la porte d'aujourd'hui ;
//  ② perte sur une Baustelle PASSÉE sans sortie : écriture « nachträglich », Bestand baisse,
//     aucun mouvement ajouté (aucune semaine réécrite), Verlauf, Storno qui rend le Bestand ;
//  ③ Menge > Lager refusée ; ④ motif vide refusé ; ⑤ profil sans droit refusé (client) ;
//  ⑥ interrupteur éteint = aucun bouton (et allumé : le bouton, pour un profil qui écrit le matériel).
//  Le refus serveur du profil sans droit est au banc PGlite voisin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { artikelStand } from "../../modules/material/logic.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import VerlustMelden from "../../modules/material/components/VerlustMelden.jsx";

const RECHT = { rolle: "material" };
const ALT = "H-VERLUST-ALTE-BAUSTELLE", OFFEN = "H-VERLUST-OFFEN";
const warten = () => new Promise((r) => { setTimeout(r, 5); });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-Bank-Lager", rolle: "Material", drole: "material" });
});
const gitter = (bestand = 10) => materialRepository.inventarSpeichern({ ...RECHT, name: "H-Verlust-Gitter", kategorie: "absperrung", einheit: "Stück", bestand, mindest: 0, preis: 40 });
const lage = async (id) => { const u = await materialRepository.uebersicht(); const a = u.inventar.find((x) => x.id === id); return { u, a, st: artikelStand(a, u.bewegungen) }; };

describe("H-MAT-VERLUST · la porte", () => {
  it("① sortie ouverte : verlustBuchen, sans rien changer", async () => {
    const art = await gitter();
    await materialRepository.bewegungBuchen({ ...RECHT, artikelId: art.id, typ: "ausgabe", menge: 3, baustelle: OFFEN, wer: "Lager", empfaenger: "P-Bank-Bea" });
    await warten();
    const r = await materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: OFFEN, menge: 2, grund: "geklaut", wer: "P-Bank-Lager" });
    expect(r.weg).toBe("ausgabe");
    expect(r.eintrag.typ).toBe("verlust");
    const { u, a, st } = await lage(art.id);
    expect(a.bestand).toBe(8);
    expect(st.jeBaustelle).toEqual({ [OFFEN]: 1 });
    expect(u.verlusteNachtraeglich || []).toEqual([]);
  });

  it("② Baustelle passée, tout rendu : écriture nachträglich, Bestand baisse, aucune semaine réécrite, Storno", async () => {
    const art = await gitter();
    await materialRepository.bewegungBuchen({ ...RECHT, artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: ALT, wer: "Lager", empfaenger: "P-Bank-Bea" });
    await warten();
    await materialRepository.bewegungBuchen({ ...RECHT, artikelId: art.id, typ: "rueckgabe", menge: 4, baustelle: ALT, wer: "Lager" });
    const vorher = await lage(art.id);
    const r = await materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: ALT, menge: 2, grund: "beim Aufräumen nicht gefunden",
      wer: "P-Bank-Lager", feststellungsDatum: "2026-11-12", vermutetesDatum: "2026-10-20", empfaenger: "P-Bank-Bea" });
    expect(r.weg).toBe("nachtraeglich");
    expect(r.eintrag).toMatchObject({ typ: "verlust_nachtraeglich", menge: 2, baustelle: ALT, vermutetesDatum: "2026-10-20", bestandVorher: 10, bestandNachher: 8 });
    const { u, a, st } = await lage(art.id);
    expect(a.bestand).toBe(8);
    expect(u.bewegungen).toEqual(vorher.u.bewegungen);   // aucune semaine passée réécrite
    expect(st.jeBaustelle).toEqual(vorher.st.jeBaustelle);
    expect(st.imLager).toBe(8);
    const v = (await verlaufListe()).find((e) => e.aktion === "material_verlust_nachtraeglich");
    expect(v).toMatchObject({ grund: "beim Aufräumen nicht gefunden", vorher: "10", nachher: "8" });
    const s = await materialRepository.verlustNachtraeglichStornieren(r.eintrag.id, "P-Bank-Lager", "doch gefunden", RECHT);
    expect(s.storniert).toBe(true);
    expect((await lage(art.id)).a.bestand).toBe(10);
    expect((await verlaufListe()).some((e) => e.aktion === "material_verlust_storniert")).toBe(true);
  });

  it("③ Menge > Lager refusée, rien n'est écrit", async () => {
    const art = await gitter(5);
    await materialRepository.bewegungBuchen({ ...RECHT, artikelId: art.id, typ: "ausgabe", menge: 2, baustelle: OFFEN, wer: "Lager", empfaenger: "P-Bank-Bea" });
    await expect(materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: ALT, menge: 4, grund: "weg", wer: "L" }))
      .rejects.toThrow("So viel ist nicht im Lager — höchstens 3");
    expect((await lage(art.id)).a.bestand).toBe(5);
  });

  it("④ motif vide refusé", async () => {
    const art = await gitter();
    await expect(materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: ALT, menge: 1, grund: "  ", wer: "L" }))
      .rejects.toThrow("Der Grund des Verlusts ist Pflicht");
  });

  it("⑤ profil sans droit d'écrire le matériel : refusé à la porte", async () => {
    const art = await gitter();
    await expect(materialRepository.verlustFeststellen({ rolle: "fuhrpark", artikelId: art.id, baustelle: ALT, menge: 1, grund: "weg", wer: "L" }))
      .rejects.toThrow("Nur die Materialverwaltung");
    expect((await lage(art.id)).a.bestand).toBe(10);
  });
});

describe("H-MAT-VERLUST · l'écran", () => {
  const peint = (p) => renderToStaticMarkup(createElement(VerlustMelden, p));
  it("⑥ interrupteur éteint : aucun bouton (l'écran d'aujourd'hui)", () => {
    expect(peint({ an: false, akteur: { name: "L", drole: "material" } })).toBe("");
  });
  it("⑥ allumé : le bouton « Verlust melden » pour qui écrit le matériel, rien pour les autres", () => {
    expect(peint({ an: true, akteur: { name: "L", drole: "material" } })).toContain("Verlust melden");
    expect(peint({ an: true, akteur: { name: "F", drole: "fuhrpark" } })).toBe("");
  });
});
