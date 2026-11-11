// MOD-UNTERKUNFT-1111 — ce que les écrans PEIGNENT (react-dom/server, sans
// réseau, sans écriture). Monde inventé.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import process from "node:process";
import UnterkunftZuordnungen from "../components/UnterkunftZuordnungen.jsx";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";
import { SchichtUnterkunftAnzeige, MaUnterkunftKommendListe } from "../components/MaUnterkunftKommend.jsx";

const HAUS = { id: "h1", name: "Pension Beispiel", adresse: "Musterweg 3, 68159 Mannheim", plaetze: 4, status: "Aktiv",
  belegungen: [{ id: "b1", maId: "m1", name: "Anton Muster", bett: "B1", von: "2026-10-01", bis: "" }] };
const ZUO = [{ id: "z1", unterkunftId: "h1", baustelle: "Musterstadt", von: "2026-11-01", bis: "2026-11-30", geplant: 2, tatsaechlich: 1 },
  { id: "z2", unterkunftId: "h1", baustelle: "Musterstadt", von: "2026-09-01", bis: "2026-09-30", geplant: 2, tatsaechlich: 2, beendet: true }];

describe("① « + Neue Zuordnung » n'est offert qu'à qui peut écrire", () => {
  const schirm = (drole) => renderToStaticMarkup(createElement(UnterkunftZuordnungen,
    { unterkuenfte: [HAUS], zuordnungen: ZUO, baustellen: ["Musterstadt"], drole }));
  it("teamleiter : pas de formulaire, pas de bouton « Anlegen »", () => {
    const html = schirm("teamleiter");
    expect(html).not.toContain("Neue Zuordnung");
    expect(html).toContain("Musterstadt");   // la liste, elle, se lit toujours
  });
  it("unterkunft et verwaltung : le formulaire est là, comme avant", () => {
    expect(schirm("unterkunft")).toContain("Neue Zuordnung");
    expect(schirm("verwaltung")).toContain("Neue Zuordnung");
  });
  it("les dates de la table s'écrivent TT.MM.JJJJ", () => {
    const html = schirm("unterkunft");
    expect(html).toContain("01.11.2026");
    expect(html).not.toMatch(/>2026-11-01</);
  });
});

describe("② « ⏰ Noch aktuell » n'est offert qu'à qui peut répondre", () => {
  const schirm = (drole) => renderToStaticMarkup(createElement(UnterkunftUebersicht,
    { unterkuenfte: [HAUS], zuordnungen: [], vertraege: [], zahlungen: [], regeln: {}, baustellen: [], geladen: false, drole }));
  it("la relance se LIT pour tous ; le geste n'est peint que pour qui écrit", () => {
    const tl = schirm("teamleiter"), uk = schirm("unterkunft");
    expect(uk).toContain('data-anker="unterkunft.uebersicht.nachfassen.geste"');
    expect(tl).toContain("drow nachfass");
    expect(tl).not.toContain('data-anker="unterkunft.uebersicht.nachfassen.geste"');
  });
});

describe("③ le contact du logement : un lien d'appel seulement pour un numéro", () => {
  const karte = (kontakt) => renderToStaticMarkup(createElement(SchichtUnterkunftAnzeige,
    { unterkuenfte: [{ ...HAUS, kontakt }], maId: "m1", name: "Anton Muster", datum: "2026-11-03", palette: true }));
  it("numéro : lien ; courriel : texte nu, jamais « tel:…@… »", () => {
    const html = karte("vermieter@pension.example");
    expect(html).toContain("vermieter@pension.example");
    expect(html).not.toContain("tel:");
    expect(karte("Frau Beispiel 0621 123456")).not.toContain("tel:");
    expect(karte("+49 000 0000099")).toContain('href="tel:+490000000099"');
  });
});

describe("④ « kommend » se juge au jour de BERLIN, quel que soit le fuseau de l'appareil", () => {
  const TZ = process.env.TZ;
  afterEach(() => { vi.useRealTimers(); process.env.TZ = TZ; });
  it("30.11. 23:30 UTC = 01.12. à Berlin : le séjour qui commence le 01.12 est « aujourd'hui », pas « kommend »", () => {
    process.env.TZ = "UTC";
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-30T23:30:00.000Z"));
    const haus = { ...HAUS, belegungen: [{ id: "b2", maId: "m1", name: "Anton Muster", von: "2026-12-01", bis: "2026-12-05" }] };
    expect(renderToStaticMarkup(createElement(MaUnterkunftKommendListe, { unterkuenfte: [haus], maId: "m1", name: "Anton Muster" }))).toBe("");
    const morgen = { ...HAUS, belegungen: [{ id: "b3", maId: "m1", name: "Anton Muster", von: "2026-12-02", bis: "2026-12-05" }] };
    expect(renderToStaticMarkup(createElement(MaUnterkunftKommendListe, { unterkuenfte: [morgen], maId: "m1", name: "Anton Muster" })))
      .toContain("02.12.2026");
  });
});
