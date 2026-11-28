// ============================================================
//  TAGESBERICHT · audit lot A (28.11.2026) — le Kalender de l'équipe compte « offen » comme le serveur.
//  BUG : TeamKalender appelait sollTage(von, bis, { heute, ab }) SANS les affectations ni les jours : un jour au
//  statut « Feiertag », un jour APRÈS la fin d'une affectation (gueltig_bis) ou dans un trou entre deux affectations
//  était marqué « ! Offen » et compté « n offen » (et dans la quote du mois de la vue Jahr), alors que le Stand du
//  serveur (tagesbericht_soll_tage), le Cockpit (teamKennzahlen) et Mein › Monat (tagStatusKlasse) ne le comptent pas
//  — et que la légende dit « rien … hors affectation ». Correctif (clé tagesbericht:design, AN en prod ; AUS : l'écran
//  d'hier à l'octet, comme le veulent les empreintes « aus ») : TeamKalender passe { zuordnungen, tage } à sollTage.
//  Données inventées (uuid et noms de démo) ; aucune donnée de paie ni de congés.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import TeamKalender from "../components/TeamKalender.jsx";

const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));

const HEUTE = "2026-11-30";   // lundi : la KW 48 (23.11. – 29.11.) est passée
const KW48 = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"];
const tag = (datum, status) => ({ datum, status, von: null, bis: null, version: 1, eintraege: [] });
/** ma-1 : sa fonction finit le mardi 24.11 ; lundi « Feiertag » (posé par elle). Dû : le mardi seulement. */
const TEAM = Object.freeze({ personen: [{
  profil_id: "p-a", email: "person-a@demo.test", person: {},
  funktionen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-24" }],
  tage: [tag(KW48[0], "feiertag")],
}] });

const marken = (html, klasse) => [...html.matchAll(new RegExp(`<button[^>]*class="[^"]*${klasse}[^"]*"[^>]*>`, "g"))]
  .map((m) => { const a = / data-marke="([^"]*)"/.exec(m[0]); return a ? a[1] : null; });

describe("audit A · TeamKalender — « offen » seulement les jours dus (affectation, sans statut Feiertag)", () => {
  it("clé design : Feiertag (statut) et jours hors affectation sans « ! » ; « 1 offen »", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    expect(marken(html, "tb-tk-zelle").slice(0, 7)).toEqual(["feiertag", "offen", null, null, null, null, null]);
    expect(html).toContain('<span class="tb-tk-offen">1 offen</span>');
  });
  it("clé design AUS : le calcul d'hier, inchangé (empreintes « aus » à l'octet ; la prod a la clé AN)", () => {
    karte({ [M]: "an" });
    const html = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    const a = html.indexOf('data-profil="p-a"');
    expect(a).toBeGreaterThan(0);
    const zeile = html.slice(a, html.indexOf("tb-legende", a));
    expect((zeile.match(/tb-monat-tag--offen/g) || []).length).toBe(5);
  });
  it("une personne lue par un jour écrit, sans affectation dans la période : aucun jour « offen »", () => {
    karte({ [M]: "an", [DS]: "an" });
    const team = { personen: [{ profil_id: "p-b", email: "person-b@demo.test", person: {}, funktionen: [],
      tage: [{ datum: KW48[0], status: "buero", eintraege: [{ thema_id: "t-1", erledigt: "Touren" }] }] }] };
    const html = renderToStaticMarkup(<TeamKalender team={team} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    expect(marken(html, "tb-tk-zelle").slice(0, 7)).toEqual(["erfasst", null, null, null, null, null, null]);
    expect(html).not.toContain("tb-tk-offen");
  });
});
