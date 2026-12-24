// 24.12.2026 · ordre du Chef : « les LN vorbereitet par rapport aux 4 projets, ils sont où ? » — ils reviennent là où ils étaient :
// Leistungsnachweise › Woche › LNW-Vorbereitung. Les quatre projets de scripts/daten/offenbach-projekte-anlegen.mjs, LN inventés.
// Avant le 23.12. ils y étaient par leur manque « Sakra » ; la règle « un LN Büro n'a pas de Sakra » les en a fait tomber.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PflichtListe from "../components/PflichtListe.jsx";
import { D_FREIGABE, letzteFreigabe } from "../../../lib/dokument/objekt.js";
import { pflichtListe, projektVorbereitet, wocheIndexFuer } from "../pflichtListe.js";
import { PROJEKTE, projektId, titelVon } from "../../../../scripts/daten/offenbach-projekte-anlegen.mjs";

const SAKRA = { feld: "sakra", label: "Sakra", pflicht: true, grund: "" };
const ln = (p, i, x = {}) => ({ id: `ln-${i}`, wurzel: `ln-${i}`, version: 1, vorgaenger: null, vorlage: "LNW-INFRAGO", zustand: "zu ergänzen", baustelle: `07.12-13.12.26|${i}`,
  zeitraum: { von: "2026-12-07", bis: "2026-12-13" }, felder: { baustelle: { wert: p.name }, auftraggeber: { wert: "Kunde Übung" } }, zuErgaenzen: [SAKRA], ...x });
const mit = PROJEKTE.map((p, i) => ln(p, i, { lnProjekt: projektId(p.pnr), lnNummer: `F-2026-000${i + 1}` }));
const ohne = PROJEKTE.map((p, i) => ln(p, i));
const html = (dokumente) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(PflichtListe, { dokumente, onZumPlan: () => {} })));
const NAMEN = ["Kaiserlei", "Ledermuseum", "Marktplatz", "Mühlberg"];

describe("LNW-Vorbereitung : les LN préparés des quatre projets", () => {
  it("avec lnProjekt : aucun manque, et pourtant les quatre sont là, nommés, chacun ouvrable", () => {
    expect(pflichtListe(mit).dokumente).toBe(0);   // la règle du 23.12. reste
    expect(projektVorbereitet(mit).map((d) => d.baustelle)).toEqual(NAMEN);
    const h = html(mit);
    expect(h).toContain("VORBEREITETE LEISTUNGSNACHWEISE DER PROJEKTE (4)");
    for (const n of NAMEN) expect(h).toContain(`<b class="kf-item-t">${n}</b>`);
    expect((h.match(/data-anker="ln-projekt-oeffnen"/g) || []).length).toBe(4);
    expect(h).toContain("F-2026-0001"); expect(h).toContain("07.12.2026 – 13.12.2026");
  });
  it("sans lnProjekt (vieux LN) : les quatre restent dans la liste des manques, une seule fois", () => {
    expect(pflichtListe(ohne).gruppen.map((g) => g.kasten)).toEqual(NAMEN);
    expect(projektVorbereitet(ohne)).toEqual([]);
  });
  it("les quatre cas de la production : trois sans heure (un aussi sans Funktionscode), un prêt ; quatre lignes, chacune avec son manque, une seule fois", () => {
    const zeit = (i) => ({ feld: `zeit_e${i}`, label: `Arbeitszeit — P-Person ${i}, 14.12.2026`, pflicht: true, grund: "Im Wochenplan ist für diese Schicht keine Uhrzeit eingetragen." });
    const vier = mit.map((d, i) => ({ ...d, zuErgaenzen: i === 3 ? [SAKRA] : [zeit(i), ...(i === 0 ? [{ feld: "funktion_275", label: "Funktionscode 275 → infrago", pflicht: true, grund: "" }] : [])] }));
    const l = projektVorbereitet(vier);
    expect(l.map((d) => [d.baustelle, d.zustand])).toEqual([["Kaiserlei", "vorbereitet"], ["Ledermuseum", "vorbereitet"], ["Marktplatz", "entwurf"], ["Mühlberg", "vorbereitet"]]);
    expect(l.slice(0, 3).map((d) => d.pflicht.map((x) => x.art))).toEqual([["zeit"], ["zeit"], []]);
    expect(l[3].pflicht.map((x) => x.art).sort()).toEqual(["funktion", "zeit"]);
    const h = html(vier);
    expect(h).toContain("PROJEKTE (4)"); expect(h).toContain("PFLICHTANGABEN NACHTRAGEN (0)");
    expect((h.match(/Vorbereitet · zu ergänzen/g) || []).length).toBe(3); expect((h.match(/Vorbereitet · zur Unterschrift/g) || []).length).toBe(1);
    expect((h.match(/Uhrzeit im Dokument oder im Wochenplan eintragen/g) || []).length).toBe(3); expect((h.match(/→ Wochenplan/g) || []).length).toBe(3);
  });
  it("« → Wochenplan » ouvre la semaine du LN, pas celle qu'on regarde", () => {
    const weeks = [{ tag: "07.12-13.12.26" }, { tag: "14.12-20.12.26" }, { tag: "28.12-03.01.27" }];
    expect(wocheIndexFuer(weeks, "2026-12-20", 9)).toBe(1); expect(wocheIndexFuer(weeks, "2027-01-02", 9)).toBe(2);
    expect(wocheIndexFuer(weeks, "2026-11-02", 9)).toBe(9); expect(wocheIndexFuer(weeks, null, 9)).toBe(9);
  });
  it("remplacé, envoyé ou archivé : nulle part", () => {
    expect(projektVorbereitet([mit[0], { ...mit[0], id: "ln-0b", vorgaenger: "ln-0", version: 2 }]).map((x) => x.id)).toEqual(["ln-0b"]);
    for (const zustand of ["gesendet", "archiviert"]) expect(projektVorbereitet([{ ...mit[0], zustand }])).toEqual([]);
  });
  it("dit ce qui reste vide ; un numéro tiré, ou connu du projet, n'est plus annoncé", () => {
    const zu = [SAKRA, { feld: "b1_lnNr", label: "Blatt 1 · Leistungsnachweis - Nr.:", pflicht: false }, { feld: "b1_projektNr", label: "Blatt 1 · Projekt-Nr.:", pflicht: false }];
    expect(projektVorbereitet([{ ...mit[0], lnNummer: "", zuErgaenzen: zu }])[0].offen).toEqual(["Leistungsnachweis-Nr.", "Projekt-Nr."]);
    expect(projektVorbereitet([{ ...mit[0], zuErgaenzen: zu }], [{ id: projektId(PROJEKTE[0].pnr), titel: "x", pnr: "x" }])[0].offen).toEqual([]);
    expect(html([{ ...mit[0], lnNummer: "", zuErgaenzen: zu }])).toContain("Noch leer (hält nichts auf): Leistungsnachweis-Nr. · Projekt-Nr.");
  });
  it("signé par le bureau : le même mot que l'onglet ; libéré : plus « préparé »", () => {
    const signiert = { ...mit[0], unterschriften: [{ zone: "ln_management", am: "2026-12-24T08:00:00.000Z" }] };
    expect(html([signiert])).toContain("Büro unterschrieben · zu versenden"); expect(html([signiert])).not.toContain("zur Unterschrift");
    const frei = { ...signiert, entscheidungen: [{ art: D_FREIGABE, version: 1, von: "P-Übung", am: "2026-12-24T09:00:00.000Z" }] };
    expect(letzteFreigabe(frei)).toBeTruthy(); expect(projektVorbereitet([frei])).toEqual([]);
  });
  it("un manque confirmé avec motif (« Entwurf ») : le LN reste dans la carte, prêt à signer", () => {
    const d = { ...mit[0], zustand: "Entwurf", zuErgaenzen: [{ feld: "funktion_275", label: "Funktionscode 275 → infrago", pflicht: true, quittung: { von: "P-Übung", motiv: "geklärt" } }] };
    expect(projektVorbereitet([d]).map((x) => [x.zustand, x.pflicht])).toEqual([["entwurf", []]]);
  });
  it("sans nom de Baustelle : le titre du projet, jamais la clé du Kasten ; rien de préparé : pas de carte vide", () => {
    const p = PROJEKTE[0];
    expect(projektVorbereitet([{ ...mit[0], felder: null }], [{ id: projektId(p.pnr), titel: titelVon(p) }])[0].baustelle).toBe(titelVon(p));
    expect(html([{ ...mit[0], felder: null }])).not.toContain("07.12-13.12.26|0");
    expect(html([])).not.toContain("ln-projekte-vorbereitet");
  });
});
