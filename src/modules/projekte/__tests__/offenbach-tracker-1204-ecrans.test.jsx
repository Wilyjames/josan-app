// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LES ÉCRANS « LV & Lose » d'un projet
//  Offenbach (rendu SSR du vrai panneau LvLosePanel, sans base) :
//    ① case « Nachtrag-Modell » AUS : l'écran d'hier (Tracker T51, AN en prod) — le Los, ses 17 positions, la saisie LN,
//       la Bestell-Nr. dans Parameter, la case réservée à la Leitung ;
//    ② case AN : les vues du modèle — Cockpit, Alarm-Zentrale, Nachträge, NT-Antrag, Los, LV, Parameter ;
//    ③ les 4 projets Offenbach = 4 projets à UN Los (constat : pas de vue « tous les 4 »).
//  Sources : docs/NACHTRAG-TRACKER-SPEC.md §3, bus travail/M3/NACHTRAG-MODELL-1203.md §6-7. DONNÉES INVENTÉES.
//  Aucun code applicatif touché par ce lot.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { NACHTRAG_MODELL_SCHALTER } from "../nachtragModell.js";
import { bueroProjekt, bueroProjektMitLn, OZ, LOS_ID, leereDaten } from "./fixtures/offenbach-tracker-1204.js";

const PROD = { [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" };   // les deux clés AN, comme en prod le 04.12
const rendre = (projekt, props = {}, d = leereDaten()) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], d);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag {...props} /></QueryClientProvider>);
};
const ids = (html, prefix) => [...html.matchAll(new RegExp(`data-testid="${prefix}([^"]*)"`, "g"))].map((m) => m[1]);
const texte = (html) => html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
/** Les cellules d'une ligne <tr data-testid="…"> (texte nu). */
const zeile = (html, testid) => { const m = new RegExp(`<tr[^>]*data-testid="${testid.replace(/[.]/g, "\\.")}"[^>]*>(.*?)</tr>`).exec(html);
  return m ? [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1].replace(/<[^>]+>/g, "")) : null; };
/** Un Nachtrag du Los, tel que l'app l'enregistre (ref lv:<Los>), prix figés au « Beantragt ». */
const nachtrag = (status, extra = {}) => ({ id: "nt-e-1", nr: "N-001", projektId: "erfunden-e990000010", ref: `lv:${LOS_ID}`, typ: "budget", status, betrag: 160,
  betreff: "NT-010-001 · Mengenermittlung Los 010", eingereichtTs: "2027-03-10T09:00:00.000Z",
  positionen: [{ nr: "03.01.0030", kurztext: "[St] Schutzhaltsignal (Sh 2), umsetzen", einheit: "St", preis: 2, preisFix: 2, menge: 80 }], ...extra });

beforeEach(() => { queryClient.clear(); _readFromFuerBank(PROD); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("① case AUS — l'écran d'hier (Tracker T51) d'un projet à un Los", () => {
  it("le projet posé (aucun LN) : les onglets du Tracker, un onglet pour le Los « Los 010 », aucune vue du modèle", () => {
    const html = rendre(bueroProjekt());
    expect(ids(html, "trk-reiter-")).toEqual(["cockpit", `los:${LOS_ID}`, "alarm", "lose", "parameter", "lv"]);
    expect(html).toMatch(new RegExp(`data-testid="trk-reiter-los:${LOS_ID}"[^>]*>Los 010<`));
    expect(html).not.toContain('data-testid="nachtrag-modell"');
    expect(html).not.toContain('data-testid="nm-ansichten"');
  });
  it("la case « Nachtrag-Modell für dieses Projekt » : décochée ; grisée + la phrase sans la Leitung ; active avec", () => {
    const ohne = rendre(bueroProjekt());
    expect(ohne).toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
    expect(ohne).not.toMatch(/data-testid="nm-schalter-box"[^>]*checked/);
    expect(ohne).toContain("Nur die Leitung schaltet das Nachtrag-Modell ein.");
    const mit = rendre(bueroProjekt(), { darfLeitung: true });
    expect(mit).not.toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
    expect(mit).not.toContain("Nur die Leitung");
    expect(mit).toContain("Nachtrag-Modell für dieses Projekt");
  });
  it("clé globale AUS : aucune case, aucun élément du modèle (l'écran d'avant le 03.12)", () => {
    _readFromFuerBank({ "projekte:nachtrag_tracker": "an" });
    const html = rendre(bueroProjektMitLn({ nachtragModell: true }), { darfLeitung: true });
    expect(html).not.toContain("nm-");
    expect(html).toContain('data-testid="trk-reiter"');
  });
  it("onglet du Los : 17 positions dans l'ordre du LV, les 4 LN, la tuile « 54.270,60 € von 108.983,50 € netto »", () => {
    const html = rendre(bueroProjektMitLn(), { reiterStart: `los:${LOS_ID}` });
    expect(html).toContain('data-testid="tracker-los-E990000010"');
    expect(ids(html, "trl-pos-")).toEqual(OZ);
    expect(ids(html, "trl-ln-").filter((x) => /^\d+$/.test(x))).toEqual(["0", "1", "2", "3"]);
    expect(html).toMatch(/data-testid="trl-c8">54\.270,60 € von 108\.983,50 € netto</);
    expect(zeile(html, "trl-pos-03.01.0030").slice(0, 13)).toEqual(["03.01.0030", "[St] Schutzhaltsignal (Sh 2), umsetzen", "2,00 €", "60", "0", "60", "120,00 €", "70", "140,00 €", "-10", "-20,00 €", "-16,7 %", "Erschöpft – NT"]);
  });
  it("onglet « LV & Lose » : le tableau des 17 positions, la liste des LN avec leur statut, la saisie « Leistungsnachweis erfassen »", () => {
    const html = rendre(bueroProjektMitLn(), { reiterStart: "lose" });
    const tab = /data-testid="lv-positionen".*?<\/table>/.exec(html)[0];
    expect((tab.match(/<tr data-stufe=/g) || []).length).toBe(17);
    for (const nr of OZ) expect(tab, nr).toContain(`${nr} · `);
    expect([...html.matchAll(/data-testid="lv-ln-status">([^<]+)</g)].map((m) => m[1])).toEqual(["Bezahlt", "Bezahlt", "RE offen", "RE fehlt"]);
    expect(html).toContain('data-testid="lv-ln-erfassen"');
    expect(html).toContain("4 Positionen ≤ 25 % Rest");
  });
  it("onglet Parameter : la Bestell-Nr. du Los, son Zeitraum, LV netto 108.983,50 € / brutto 129.690,37 €", () => {
    const html = rendre(bueroProjektMitLn(), { reiterStart: "parameter" });
    expect(html).toMatch(/aria-label="Bestell-Nr\. E990000010" value="0099\/TST\/00000010"/);
    expect(zeile(html, "tp-los-E990000010").slice(3, 6)).toEqual(["01.12.2026 – 31.12.2027", "108.983,50 €", "129.690,37 €"]);
    expect(html).toContain("Budget netto (bestellt)");
  });
});

describe("② case AN — les vues du Nachtrag-Modell", () => {
  const modell = (extra = {}) => bueroProjektMitLn({ nachtragModell: true, ...extra });
  const vue = (ansicht, d = leereDaten(), p = modell(), props = {}) => rendre(p, { ansichtStart: ansicht, darfEntscheiden: true, darfLeitung: true, drole: "chefin", ...props }, d);
  it("la navigation : Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los 010 · LV · Parameter ; plus rien de l'écran d'hier", () => {
    const html = vue(undefined);
    expect(ids(html, "nm-ansicht-")).toEqual(["cockpit", "alarm", "nachtraege", "antrag", `los:${LOS_ID}`, "lv", "parameter"]);
    expect([...html.matchAll(/data-testid="nm-ansicht-[^"]+">([^<]+)</g)].map((m) => m[1])).toEqual(["Cockpit", "Alarm-Zentrale", "Nachträge", "NT-Antrag", "Los 010", "LV", "Parameter"]);
    expect(html).not.toContain('data-testid="trk-reiter"');
    expect(html).not.toContain('data-testid="lv-positionen"');
    expect(html).toContain("Stand 15.03.2027");
  });
  it("chaque vue se rend sans jeter ni « Rechenfehler »", () => {
    const erwartet = { cockpit: "tracker-cockpit", alarm: "tracker-alarm-tabelle", nachtraege: "nm-nachtraege", antrag: "nt-antrag", [`los:${LOS_ID}`]: "tracker-los-E990000010", lv: "tracker-lv", parameter: "tracker-parameter" };
    for (const [a, id] of Object.entries(erwartet)) {
      let html = ""; expect(() => { html = vue(a); }, a).not.toThrow();
      expect(html, a).toContain(`data-testid="${id}"`);
      expect(html, a).not.toContain('data-testid="nm-rechenfehler"');
    }
  });
  it("Cockpit : Rest 54.270,60 €, 49,8 %, 4 positions en alarme, 8.700,00 € de Rechnungen offen, 13 mois", () => {
    const html = vue("cockpit");
    expect(texte(/data-testid="trk-rest".*?data-testid="trk-rest-anteil"/.exec(html)[0])).toContain("54.270,60 €");
    expect(texte(/data-testid="trk-rest-anteil".*?data-testid="trk-re-offen"/.exec(html)[0])).toContain("49,8 %");
    expect(texte(/data-testid="trk-re-offen".*?data-testid="trk-pos-alarm"/.exec(html)[0])).toContain("8.700,00 €");
    expect(texte(/data-testid="trk-pos-alarm".*?data-testid="trk-lose"/.exec(html)[0])).toMatch(/Positionen im Alarm\|4\|/);
    expect(ids(html, "trk-monat-")).toHaveLength(13);
    expect(ids(html, "trk-monat-")[0]).toBe("2026-12-01");
  });
  it("Los : la ligne « Bestell-Nr. … · Zeitraum … » (D16), 17 positions, 4 LN avec leur statut, la saisie LN, le LN sans facture", () => {
    const html = vue(`los:${LOS_ID}`);
    expect(html).toContain('<div class="fns">Bestell-Nr. 0099/TST/00000010 · Zeitraum 01.12.2026 – 31.12.2027</div>');
    expect(ids(html, "trl-pos-")).toEqual(OZ);
    expect([...html.matchAll(/data-testid="trl-ln-status">(.*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""))).toEqual(["Bezahlt", "Bezahlt", "RE offen", "RE fehlt"]);
    expect(zeile(html, "trl-pos-01.01.0050").slice(7, 13)).toEqual(["62,5", "1.937,50 €", "0", "0,00 €", "0,0 %", "Erschöpft – NT"]);
    expect(zeile(html, "trl-pos-01.02.0040").slice(11, 13)).toEqual(["25,0 %", "Alarm – NT beantragen"]);
    expect(zeile(html, "trl-pos-01.01.0040").slice(11, 13)).toEqual(["40,0 %", "Achtung"]);
    expect(html).toContain('data-testid="lv-ln-erfassen"');
    expect(/data-testid="nm-ohne-rechnung".*?<\/ul>/.exec(html)[0]).toContain("X-2027-0003");
  });
  it("Los sans Bestell-Nr. (010–012 en prod, à saisir) : la ligne ne montre que le Zeitraum, rien ne casse", () => {
    const p = modell(); delete p.lose[0].bestellNr;
    const html = vue(`los:${LOS_ID}`, leereDaten(), p);
    expect(html).not.toContain("Bestell-Nr. ");
    expect(html).toContain("Zeitraum 01.12.2026 – 31.12.2027");
    expect(ids(html, "trl-pos-")).toHaveLength(17);
  });
  it("Alarm-Zentrale : 17 lignes, les 4 « ➜ NT jetzt beantragen » en tête (le pire d'abord), puis l'Achtung", () => {
    const html = vue("alarm");
    const zeilen = [...html.matchAll(/<tr data-testid="tracker-alarm-zeile">(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1].replace(/<button.*?<\/button>/g, "").replace(/<[^>]+>/g, "")));
    expect(zeilen).toHaveLength(17);
    expect(zeilen.slice(0, 5).map((z) => [z[0], z[3], z[11]])).toEqual([
      ["03.01.0030", "Erschöpft – NT", "➜ NT jetzt beantragen"], ["01.01.0050", "Erschöpft – NT", "➜ NT jetzt beantragen"],
      ["01.02.0050", "Alarm – NT beantragen", "➜ NT jetzt beantragen"], ["01.02.0040", "Alarm – NT beantragen", "➜ NT jetzt beantragen"],
      ["01.01.0040", "Achtung", "Prognose: NT einplanen"]]);
    expect(ids(html, "tracker-alarm-aktion")).toHaveLength(4);
  });
  it("NT-Antrag : en-tête « Nachtrag-Nr. NT-010-001 », 17 lignes, la position dépassée proposée à 344", () => {
    const html = vue("antrag");
    expect(/data-testid="nt-antrag-kopf">([^<]*)</.exec(html)[1]).toBe("Nachtrag-Nr. NT-010-001 · Datum 15.03.2027 (Entwurf) · Budget bisher netto 108.983,50 € · Rest 54.270,60 € (49,8 %) · Budget neu (mit NT) netto 321.421,35 €");
    expect(ids(html, "nt-antrag-zeile")).toHaveLength(17);
    expect(ids(html, "nt-antrag-eingabe")).toHaveLength(17);
  });
  it("Nachträge : un Nachtrag « Beantragt » porte « NT-010-001 » au registre ; la position passe à « NT läuft – nachfassen »", () => {
    const d = { ...leereDaten(), nachtraege: [nachtrag("eingereicht")] };
    const reg = vue("nachtraege", d);
    expect(reg).toContain('data-testid="nm-register"');
    expect(reg).toContain("NT-010-001");
    expect(texte(/data-testid="nm-uebersicht-los_E990000010".*?<\/tr>/.exec(reg)[0])).toContain("160,00 €");
    const alarm = vue("alarm", d);
    expect(alarm).toContain("NT läuft – nachfassen");
    expect(ids(alarm, "tracker-alarm-aktion")).toHaveLength(4);   // 3 « beantragen » + 1 « nachfassen »
  });
  it("Nachtrag « Genehmigt » (80 St) : la position remonte à 140 gesamt, « OK », le budget du Los à 109.143,50 €", () => {
    const d = { ...leereDaten(), nachtraege: [nachtrag("genehmigt", { genehmigtTs: "2027-03-12T09:00:00.000Z", positionen: [{ nr: "03.01.0030", einheit: "St", preis: 2, preisFix: 2, menge: 80, mengeGenehmigt: 80 }] })] };
    const html = vue(`los:${LOS_ID}`, d);
    expect(zeile(html, "trl-pos-03.01.0030").slice(3, 13)).toEqual(["60", "80", "140", "280,00 €", "70", "140,00 €", "70", "140,00 €", "50,0 %", "OK"]);
    expect(html).toMatch(/data-testid="trl-c8">54\.430,60 € von 109\.143,50 € netto</);
  });
  it("Parameter : la case cochée (Leitung), la Bestell-Nr. saisissable, le budget commandé affiché comme INFORMATION au Cockpit", () => {
    const html = vue("parameter");
    expect(html).toMatch(/data-testid="nm-schalter-box"[^>]*checked/);
    expect(html).not.toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
    expect(html).toMatch(/aria-label="Bestell-Nr\. E990000010" value="0099\/TST\/00000010"/);
    expect(html).not.toContain("NT genehmigt netto (manuell)");   // D2 : Menge NT = le registre seul
    const p = modell(); p.lose[0].budgetNetto = 100000;
    const cockpit = vue("cockpit", leereDaten(), p);
    expect(/data-testid="nm-cockpit-budget-db">([^<]*)</.exec(cockpit)[1]).toBe("Budget DB (Information): Los 010 100.000,00 € (Abweichung -8.983,50 €)");
    expect(texte(/data-testid="trk-rest".*?data-testid="trk-rest-anteil"/.exec(cockpit)[0])).toContain("54.270,60 €");   // le calcul ne bouge pas
  });
  it("sans la Leitung : la case du modèle est grisée — décocher reste réservé", () => {
    const html = vue("parameter", leereDaten(), modell(), { darfLeitung: false, drole: "projektmanager" });
    expect(html).toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
  });
});

describe("③ les 4 projets Offenbach : 4 projets à un Los", () => {
  it.each(["010", "011", "012", "013"])("projet %s : son Los, ses 17 positions, son code NT-%s-001", (s) => {
    const p = bueroProjekt(s, { nachtragModell: true });
    const nav = rendre(p, { darfLeitung: true });
    expect(ids(nav, "nm-ansicht-").filter((x) => x.startsWith("los:"))).toEqual([`los:los_E990000${s}`]);
    expect(nav).toMatch(new RegExp(`data-testid="nm-ansicht-los:los_E990000${s}">Los ${s}<`));
    const antrag = rendre(p, { ansichtStart: "antrag", darfLeitung: true });
    expect(/data-testid="nt-antrag-kopf">([^<]*)</.exec(antrag)[1]).toContain(`Nachtrag-Nr. NT-${s}-001`);
    expect(ids(antrag, "nt-antrag-zeile")).toHaveLength(17);
  });
  it("CONSTAT (question à la propriétaire) : le Cockpit d'un projet ne couvre que SON Los — « Gesamt » = ce Los, pas les 4", () => {
    const html = rendre(bueroProjektMitLn({ nachtragModell: true }), { ansichtStart: "cockpit" });
    const vergleich = /data-testid="trk-vergleich-tabelle".*?<\/table>/.exec(html)[0];
    expect((vergleich.match(/data-testid="trk-vergleich-los_/g) || [])).toHaveLength(1);
    expect(texte(/data-testid="trk-vergleich-gesamt".*?<\/tr>/.exec(vergleich)[0])).toContain("108.983,50 €");
  });
});
