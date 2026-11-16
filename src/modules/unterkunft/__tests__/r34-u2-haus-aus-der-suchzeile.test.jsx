// ============================================================
//  R34 · U2 (Écran-Test, 27.10) — depuis la ligne SUCHEN, le manager
//  attribue la maison trouvée : « 🏠 Haus zuordnen », le même Befehl que
//  « + einquartieren » (unterkunftZuordnen : droits, effets, Verlauf), le
//  séjour pris au dossier (l'homme, de l'arrivée au départ).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bedarfDossierVomPlan } from "../planBedarf.js";
import { sucheAufgabe, sucheStart } from "../planFreigabe.js";
import { unterkunftRepository } from "../repository.js";
import { maUnterkunftAm } from "../logic.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
import { SucheAufgabenTafel } from "../components/UnterkunftSucheAufgaben.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const dossier = () => ({ id: "dx", ...bedarfDossierVomPlan({ maId: "p-vt2609-m06", name: "Andrei Popescu",
  baustelle: "ECRAN-TEST", tag: "2026-11-03", tage: ["2026-11-02", "2026-11-03", "2026-11-04"] }) });
const aufgabe = () => ({ ...sucheAufgabe(dossier()), suche: sucheStart(dossier(), { ort: "Hauptstraße 1, 67346 Speyer" }) });
const HAUS = { id: "h1", name: "Pension Rhein", status: "Aktiv" };

describe("R34 · U2 — « Haus zuordnen » depuis la ligne SUCHEN", () => {
  it("le bouton et le choix de la maison, pour qui a le droit d'écrire", () => {
    const html = renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe()]} haeuser={[HAUS]} drole="unterkunft" />);
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.haus-zuordnen"');
    expect(html).toContain("unterkunft.uebersicht.suche.haus-wahl"); // JosanWahl : la liste ne s'ouvre qu'au clic
  });

  it("sans droit d'écrire, pas de bouton ; sans maison, la phrase", () => {
    expect(renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe()]} haeuser={[HAUS]} drole="teamleiter" />))
      .not.toContain("haus-zuordnen");
    expect(renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe()]} haeuser={[]} drole="unterkunft" />))
      .toContain('data-anker="unterkunft.uebersicht.suche.kein-haus"');
  });

  it("le séjour posé couvre les jours du dossier, au nom et à l'id du Mitarbeiter", async () => {
    const a = aufgabe();
    expect(a.suche.belegung).toEqual({ maId: "p-vt2609-m06", name: "Andrei Popescu", von: "2026-11-02", bis: "2026-11-04" });
    const u = await unterkunftRepository.anlegen({ name: "Pension Rhein", plaetze: 2 }, "banc");
    await unterkunftZuordnen({ unterkunftId: u.id, akteur: "banc", drole: "unterkunft",
      belegung: { ...a.suche.belegung, bett: "", clientRequestId: "r-test-1" } });
    const alle = await unterkunftRepository.liste();
    for (const tag of ["2026-11-02", "2026-11-03", "2026-11-04"])
      expect(maUnterkunftAm(alle, "p-vt2609-m06", tag)?.unterkunft.id, tag).toBe(u.id);
    expect(maUnterkunftAm(alle, "p-vt2609-m06", "2026-11-05")).toBeNull();
  });
});
