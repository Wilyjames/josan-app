// ============================================================
//  EXT-02b · U2 · 28.10.2026 — NACHPRÜFUNG : « 🏠 Haus zuordnen » dans la
//  ligne SUCHEN, À L'ÉCRAN (pas seulement dans le composant).
//
//  e42e306b2 a posé le bouton dans `SucheAufgabenTafel` (banc r34-u2, au
//  niveau du composant). Ce qui restait à prouver : que l'ÉCRAN Übersicht le
//  monte avec les maisons et le rôle réels. Avant e42e306b2, l'Übersicht ne
//  passait que `aufgaben` — le bouton ne pouvait pas paraître, quel que soit
//  le composant. Ce banc rend l'Übersicht entière.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bedarfDossierVomPlan } from "../planBedarf.js";
import { sucheAufgabe, sucheStart } from "../planFreigabe.js";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";

const BEREICH = readFileSync(new URL("../components/UnterkunftBereich.jsx", import.meta.url), "utf8");
const dossier = () => ({ id: "dx", ...bedarfDossierVomPlan({ maId: "p-vt2609-m06", name: "Andrei Popescu",
  baustelle: "ECRAN-TEST", tag: "2026-11-03", tage: ["2026-11-02", "2026-11-03", "2026-11-04"] }) });
const aufgabe = () => ({ ...sucheAufgabe(dossier()), suche: sucheStart(dossier(), { ort: "Hauptstraße 1, 67346 Speyer" }) });
const HAUS = { id: "h1", name: "Pension Rhein", status: "Aktiv", plaetze: 2 };

const schirm = (drole, haeuser = [HAUS]) => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <UnterkunftUebersicht unterkuenfte={haeuser} zuordnungen={[]} vertraege={[]} zahlungen={[]} regeln={{}}
      baustellen={[]} sucheAufgaben={[aufgabe()]} geladen toast={() => {}} akteur="banc" drole={drole}
      oeffneHaus={() => {}} />
  </QueryClientProvider>);

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("EXT-02b · U2 — la ligne SUCHEN offre « Haus zuordnen » à l'écran", () => {
  it("Unterkunft (droit d'écrire) : le bouton et le choix de la maison sont sur l'écran", () => {
    const html = schirm("unterkunft");
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.haus-zuordnen"');
  });

  it("sans droit d'écrire : la ligne se lit, sans bouton ; sans maison active : la phrase", () => {
    expect(schirm("teamleiter")).not.toContain("haus-zuordnen");
    expect(schirm("unterkunft", [{ ...HAUS, status: "Beendet" }])).toContain('data-anker="unterkunft.uebersicht.suche.kein-haus"');
  });

  it("le Bereich passe le rôle à l'Übersicht (sans lui, le bouton ne paraîtrait jamais)", () => {
    const i = BEREICH.indexOf("<UnterkunftUebersicht ");
    const bloc = BEREICH.slice(i, BEREICH.indexOf("/>}", i));
    expect(bloc).toContain("drole={drole}");
    expect(bloc).toContain("unterkuenfte={unterkuenfte}");
  });
});
