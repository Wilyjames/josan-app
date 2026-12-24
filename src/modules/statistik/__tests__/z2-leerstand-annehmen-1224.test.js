// Z2 · 24.12.2026 — « Vorschlag annehmen / Ablehnen » reviennent sur le Leerstand (Chef : remettre les écrans).
// La preuve demandée : quelle que soit la décision, chaque euro est compté une seule fois. Données inventées.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { kostenZuordnungListe, rentabilitaetJeBaustelle, zuordnungStatusInfo } from "../logic.js";
import { ZuordnungTab } from "../components/StatistikBereich.jsx";
import "../../../lib/befehle.metier.js";
import { befehlDefinition } from "../../../lib/befehle.js";

const kost = (id, betrag, regel) => ({ id, kategorie: "frei", kategorieFrei: "T", betrag, datum: "2026-08-05", bezeichnung: id, verteilungsregel: regel });
const KOSTEN = [kost("leer", 1000, "nicht_umlegen"), kost("pausch", 300, "pauschal")];
const lauf = (decisions) => rentabilitaetJeBaustelle({
  einsaetze: ["A", "B"].map((baustelle, i) => ({ id: "e" + i, baustelle, date: new Date("2026-08-03T12:00:00"), wi: 0, tag: 3, wirk: { zaehlt: true } })),
  kostenPositionen: KOSTEN, decisions, besondereKosten: 0, periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00") });
const kosten = (r) => { const auf = r.zeilen.reduce((s, x) => s + (+x.kosten || 0), 0);
  return { auf: Math.round(auf * 100) / 100, gemein: r.pauschal.nichtUmgelegt, offen: r.pauschal.nichtZugeordnet || 0 }; };
const summe = (k) => Math.round((k.auf + k.gemein + k.offen) * 100) / 100;

function plan() { const b = emptyBlock(); b.titles[0] = "ECRAN-TEST"; b.days[0].kunde = "K"; b.days[0].anr = "A-1"; b.days[0].uhrzeit = "06:00-14:00";
  return { weeks: [{ tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] }] }; }
const html = (zuordnungen, drole = "statistiker") => renderToStaticMarkup(createElement(ZuordnungTab, {
  st: { alleKosten: [KOSTEN[0]], zuordnungen, einstellungen: {} }, data: plan(), toast: () => {}, drole }));

describe("Leerstand : annehmen, ablehnen, zurücksetzen", () => {
  it("aucun euro compté deux fois : sans décision, accepté ou refusé, les mêmes montants ; à la main, il quitte les Gemeinkosten pour le chantier", () => {
    const ohne = kosten(lauf({})); expect(ohne).toEqual({ auf: 300, gemein: 1000, offen: 0 }); expect(summe(ohne)).toBe(1300);
    for (const status of ["bestaetigt", "abgelehnt"]) expect(kosten(lauf({ leer: { status } })), status).toEqual(ohne);
    for (const status of ["bestaetigt", "abgelehnt"]) expect(lauf({ leer: { status } }).zeilen.map((x) => [x.baustelle, x.kosten])).toEqual(lauf({}).zeilen.map((x) => [x.baustelle, x.kosten]));
    const hand = kosten(lauf({ leer: { status: "manuell", baustelle: "A" } })); expect(hand).toEqual({ auf: 1300, gemein: 0, offen: 0 }); expect(summe(hand)).toBe(1300);
  });
  it("les deux boutons sont là, la ligne reste sous « Bereits zugeordnet » et hors du compte des Vorschläge", () => {
    const h = html({}); expect(h).toContain(">Vorschlag annehmen</button>"); expect(h).toContain(">Ablehnen</button>"); expect(h).not.toContain("Ablehnen → pauschal"); expect(h).not.toContain(">Zurücksetzen</button>");
    expect(h).toMatch(/BEREITS ZUGEORDNET \(1\)/); expect(h).toContain("Gemeinkosten, Entscheidung freiwillig");
    expect(kostenZuordnungListe({ kostenPositionen: [KOSTEN[0]] }).filter((x) => x.status === "vorschlag" && !x.nichtUmlegen)).toHaveLength(0);
  });
  it("après la décision, l'écran dit vrai : jamais « pauschal », et « Zurücksetzen » la défait", () => {
    const ja = html({ leer: { status: "bestaetigt" } }); expect(ja).not.toContain(">Vorschlag annehmen</button>"); expect(ja).toContain(">Zurücksetzen</button>");
    const nein = html({ leer: { status: "abgelehnt" } }); expect(nein).toContain("abgelehnt, bleibt Gemeinkosten"); expect(nein).not.toMatch(/Pauschal-Umlage<|abgelehnt \(pauschal\)/); expect(nein).toContain(">Zurücksetzen</button>");
    expect(zuordnungStatusInfo("abgelehnt").label).toBe("abgelehnt (pauschal)");
    expect(befehlDefinition("kostenZuordnen").auswirkungen({ status: "abgelehnt", gemeinkosten: true })[0].text).toBe("Der Betrag bleibt in den Gemeinkosten");
  });
  it("qui n'a pas le droit d'écrire ne voit aucun bouton de décision", () => { expect(html({}, "kraftstoff")).not.toContain(">Vorschlag annehmen</button>"); });
});
