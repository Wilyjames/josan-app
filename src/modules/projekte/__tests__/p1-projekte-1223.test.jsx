// P1-PROJEKTE (23.12.2026) — lot 1 : ce qui gênait dans la page d'un projet. Données inventées, aucune base réelle.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import { kandidatenGruppen, betreffAnzeige } from "../kandidatenGruppen.js";
import KandidatenListe, { AlleZeigen } from "../components/KandidatenListe.jsx";
import ProjektStammdaten from "../components/ProjektStammdaten.jsx";
import { STAMMDATEN_SCHALTER, stammdatenAn, stammdatenForm, stammdatenPatch } from "../projektStammdaten.js";
import { nachtragModell } from "../nachtragModell.js";
import { BUDGET_BESTELLT_SCHALTER } from "../trackerSchalter1204.js";
import * as zentrale from "../alarmZentrale.js";
import { projektDokument, nachtragDokument } from "../export.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";
import { nachtragAutorGlocke } from "../nachtragAutor.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import ProjektDokumentation from "../components/ProjektDokumentation.jsx";
import { PROJEKT_DOKU_QK } from "../projektDokuRepository.js";
import { lvJsonLesen } from "../lvDb.js";
import LvDbPanel from "../components/LvDbPanel.jsx";
import NachtragModellPanel from "../components/NachtragModellPanel.jsx";
import MehrleistungenListe from "../components/MehrleistungenListe.jsx";
import { MEHRLEISTUNG_QK } from "../nachtragTerrain.js";
import { zoneDazu, zonenNorm } from "../projektDoku1214.js";
import { preisLueckeText } from "../preisLuecke.js";
import { mengenGenehmigtAnwenden, mengenFuerEntscheid } from "../trackerStatus.js";
import { mehrleistungBauen } from "../nachtragTerrain.js";
import { mengeDe } from "../trackerDaten.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); });

const kand = (i, o = {}) => ({ ref: `r${i}`, typ: "zeitraum", typLabel: "Einsatz außerhalb des Zeitraums", menge: 8.25, betrag: 100.1,
  betreff: `2026-07-${String(1 + (i % 28)).padStart(2, "0")} · Musterstadt · Muster ${i} — außerhalb`, ...o });

describe("candidats Nachtrag rangés", () => {
  const viele = Array.from({ length: 300 }, (_, i) => kand(i));
  it("300 candidats d'une Baustelle : une ligne, rien de perdu, sommes au centime", () => {
    const g = kandidatenGruppen(viele); expect(g.length).toBe(1);
    expect(g[0]).toMatchObject({ anzahl: 300, stunden: 2475, betrag: 30030, von: "2026-07-01", bis: "2026-07-28" });
    expect(g[0].liste.map((k) => k.ref)).toEqual(viele.map((k) => k.ref));
  });
  it("jusqu'à trois, et les autres types, restent des cartes ; l'ordre reste", () => {
    const l = [kand(1), { ref: "b", typ: "budget", betreff: "Budget" }, kand(2), kand(3)];
    expect(kandidatenGruppen(l).map((z) => z.k.ref)).toEqual(["r1", "b", "r2", "r3"]);
    expect(kandidatenGruppen([...l, kand(4)]).map((z) => z.art)).toEqual(["gruppe", "einzeln"]);
    expect(kandidatenGruppen(null)).toEqual([]);
  });
  it("à l'écran : le groupe fermé ne dessine aucune des 300 cartes", () => {
    const html = renderToStaticMarkup(<KandidatenListe kandidaten={viele} karte={(k) => <i key={k.ref} data-karte="1" />} />);
    expect(html).toContain("300 Schichten"); expect(html).not.toContain("data-karte");
  });
  it("la date se lit à l'allemande ; un texte libre ne bouge pas", () => {
    expect(betreffAnzeige("2026-07-13 · M · N — x")).toBe("13.07.2026 · M · N — x");
    expect(betreffAnzeige("Bescheid 2026-07-13")).toBe("Bescheid 2026-07-13"); expect(betreffAnzeige(null)).toBe("");
  });
  it("une liste coupée à huit dit combien il y en a", () => {
    const r = (n) => renderToStaticMarkup(<AlleZeigen liste={Array.from({ length: n }, (_, i) => i)}>{(i) => <i key={i} />}</AlleZeigen>);
    expect(r(8)).not.toContain("<button"); expect(r(11)).toContain("Alle zeigen (11)");
  });
});

describe("vue mensuelle : le budget du cockpit", () => {
  const projekt = { lose: [{ id: "l1", kurz: "Los 1", projektNr: "X1", budgetNetto: 1500, abrufe: [], positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", preis: 10, mengeLV: 100 }] }] };
  const rechne = () => nachtragModell(projekt, { param: { beginn: "2026-12-01", ende: "2027-02-28" }, heute: "2027-01-15" });
  it.each([["an", 150000], ["aus", 100000]])("clé %s : cockpit et mois disent le même budget", (w, soll) => {
    _readFromFuerBank({ [BUDGET_BESTELLT_SCHALTER]: w });
    const r = rechne(); expect(r.lose[0].kpi.budgetCt).toBe(soll);
    expect(JSON.stringify(r.monate[0])).toContain(String(soll)); expect(JSON.stringify(r.monate[0])).not.toContain(String(soll === 150000 ? 100000 : 150000));
  });
});

describe("phrases vraies", () => {
  it("sans nom d'Auftraggeber : « vom Auftraggeber », « des Auftraggebers » ; une société garde « der »", () => {
    expect(zentrale.firmaMit("vom", "Auftraggeber")).toBe("vom Auftraggeber"); expect(zentrale.firmaMit("des", "")).toBe("des Auftraggebers");
    expect(zentrale.firmaMit("vom", "Muster GmbH")).toBe("von der Muster GmbH"); expect(zentrale.firmaMit("des", "Muster GmbH")).toBe("der Muster GmbH");
  });
  it("Ist corrigé : le PDF dit ce que ses lignes font, clé allumée comme éteinte", () => {
    const ist = { perioden: { kw: [] }, schichten: 0, gesamtStunden: 0, verbraucht: 0, korrigiert: true };
    const pdf = () => JSON.stringify(projektDokument({ projekt: { titel: "P" }, ist, budget: { gesamt: 0, verbraucht: 0, rest: 0 } }));
    _readFromFuerBank({ "projekte:ist_korrektur_perioden": "an" }); expect(pdf()).not.toContain("die Zeilen zeigen den Plan");
    _readFromFuerBank({ "projekte:ist_korrektur_perioden": "aus" }); expect(pdf()).toContain("die Zeilen zeigen den Plan");
  });
  it("une Menge s'écrit partout « 2.520 »", () => { expect(mengeDe(2520)).toBe("2.520"); expect(mengeDe(1234.5)).toBe("1.234,5"); expect(mengeDe(7)).toBe("7"); });
});

describe("données de base corrigées (clé, AUS)", () => {
  it("absente ou « aus » : éteint ; « an » : allumé", () => {
    _readFromFuerBank({}); expect(stammdatenAn()).toBe(false); _readFromFuerBank({ [STAMMDATEN_SCHALTER]: "aus" }); expect(stammdatenAn()).toBe(false);
    _readFromFuerBank({ [STAMMDATEN_SCHALTER]: "an" }); expect(stammdatenAn()).toBe(true);
    expect(renderToStaticMarkup(<ProjektStammdaten projekt={{ id: "p" }} speichern={async () => true} />)).toContain("Projektdaten bearbeiten");
  });
  it("seuls les champs changés partent ; ceux d'un collègue restent", async () => {
    setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
    const p = await R.anlegen({ titel: "Projekt (erfunden)", kunde: "K", pnr: "P-1", anrs: ["A1"] }, "PM (erfunden)");
    const start = stammdatenForm(p), patch = stammdatenPatch(start, { ...start, pnr: " P-2 ", anrs: "A1, a1, A3" });
    await R.aendern(p.id, { kunde: "K neu", anrs: ["A1", "A2"] }, "Kollege (erfunden)");
    await R.aendern(p.id, patch, "PM (erfunden)");
    const q = (await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id);
    expect(q).toMatchObject({ titel: "Projekt (erfunden)", kunde: "K neu", pnr: "P-2", anrs: ["A1", "A2", "A3"] });
  });
  it("rien changé : aucune écriture ; ni titre ni numéro : refus ; sans droit : refus", async () => {
    setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
    const p = await R.anlegen({ titel: "T", kunde: "K", pnr: "" }, "PM (erfunden)"); const start = stammdatenForm(p);
    expect(stammdatenPatch(start, { ...start, titel: " T " })).toBe(null);
    await expect(R.aendern(p.id, stammdatenPatch(start, { ...start, titel: "" }), "PM")).rejects.toThrow(/Titel oder Projekt-Nr/);
    setVerlaufAkteur({ drole: "teamleiter", name: "TL (erfunden)" });
    await expect(R.aendern(p.id, stammdatenPatch(start, { ...start, titel: "X" }), "TL")).rejects.toThrow();
  });
});

describe("circuit d'un Nachtrag : ce que l'app répond", () => {
  const geh = async (betrag, letzter, notiz) => {
    setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" });
    const p = await R.anlegen({ titel: "P (erfunden)", kunde: "K" }, "GF (erfunden)");
    const n = await R.nachtragErfassen({ projektId: p.id, typ: "frei", betreff: "2026-07-13 · M · N — x", betrag }, "GF (erfunden)");
    let r; for (const status of letzter === "storniert" ? ["pruefung", letzter] : ["pruefung", "eingereicht", letzter]) r = await nachtragEinreichen({ nachtrag: n, status, akteur: "GF (erfunden)", drole: "chefin", notiz: status === letzter ? notiz : "" });
    return r.auswirkungen.find((a) => a.was === "erloes").text;
  };
  it.each([[200, "genehmigt", "", /zählt jetzt als Erlös/], [0, "genehmigt", "Preis folgt", /Ohne Betrag/], [200, "abgelehnt", "zu teuer", /^Abgelehnt/], [200, "storniert", "Irrtum", /^Storniert/]])("%s € → %s", async (b, s, g, soll) => {
    expect(await geh(b, s, g)).toMatch(soll);
  });
  it("la cloche de l'auteur porte la date allemande", () => {
    _readFromFuerBank({ "projekte:nachtrag_autor_glocke_1130": "an" });
    expect(nachtragAutorGlocke({ id: "n", nr: "N-1", betreff: "2026-07-13 · M · N — x", betrag: 5, eingereichtKonto: "k" }, "genehmigt").text).toMatch(/^13\.07\.2026 · M/);
  });
});

describe("Dokumentation : les zones de signature", () => {
  it("une zone ajoutée prend un identifiant libre, même après une suppression", () => {
    const z = zoneDazu([{ zone: "k1", funktion: "A" }, { zone: "k3", funktion: "C" }], "Neu");
    expect(z.map((x) => x.zone)).toEqual(["k1", "k3", "k4"]); expect(new Set(z.map((x) => x.zone)).size).toBe(3);
    expect(zonenNorm(z).map((x) => x.zone)).toEqual(["k1", "k3", "k4"]); expect(zoneDazu(null, "A")).toEqual([{ zone: "k1", funktion: "A" }]);
  });
  it("lecture tombée : la panne se dit, et rien n'affirme « Noch keine Dokumentation »", async () => {
    const pj = { id: "p-doku", titel: "P (erfunden)", lose: [{ id: "l1", projektNr: "M-1", titel: "Los 1", positionen: [], abrufe: [] }] }, qk = [...PROJEKT_DOKU_QK, pj.id];
    queryClient.setQueryDefaults(qk, { retryOnMount: false });
    await queryClient.fetchQuery({ queryKey: qk, queryFn: () => { throw new Error("Netz weg (erfunden)"); }, retry: false }).catch(() => null);
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjektDokumentation projekt={pj} drole="chefin" /></QueryClientProvider>);
    queryClient.setQueryDefaults(qk, {}); queryClient.clear();
    expect(html).toContain("konnte nicht geladen werden"); expect(html).toContain("Erneut versuchen"); expect(html).not.toContain("pd-noch-nichts"); expect(html).not.toContain("pd-erzeugen");
  });
});

describe("Mehrleistungen vom Einsatz", () => {
  it("lecture tombée : la panne se dit ; lue et vide : rien", async () => {
    _readFromFuerBank({ "projekte:nachtrag_terrain_1208": "an" });
    const zeige = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><MehrleistungenListe projekt={{ id: "p1", titel: "P" }} /></QueryClientProvider>);
    queryClient.setQueryDefaults(MEHRLEISTUNG_QK, { retryOnMount: false });
    await queryClient.fetchQuery({ queryKey: MEHRLEISTUNG_QK, queryFn: () => { throw new Error("Netz weg (erfunden)"); }, retry: false }).catch(() => null);
    expect(zeige()).toContain("konnten nicht gelesen werden");
    queryClient.setQueryDefaults(MEHRLEISTUNG_QK, {}); queryClient.clear(); queryClient.setQueryData(MEHRLEISTUNG_QK, []); expect(zeige()).toBe(""); queryClient.clear();
  });
});

describe("LV einstellen", () => {
  it("registre des Rechnungen non lu : ni « Ist 0 » ni Nachtrag aus LV, la panne se dit", async () => {
    _readFromFuerBank({ "projekte:lv_db_1208": "an" }); const qk = ["projekte", "lv-rechnungen"];
    const pj = { id: "p1", titel: "P", lose: [{ id: "l1", projektNr: "M-1", titel: "Los 1", abrufe: [], positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100 }] }] };
    const zeige = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvDbPanel projekt={pj} darf darfNachtrag /></QueryClientProvider>);
    queryClient.setQueryData(qk, { reg: [], zuordnung: {}, nachtraege: [] }); expect(zeige()).toContain("lvdb-positionen");
    queryClient.clear(); queryClient.setQueryDefaults(qk, { retryOnMount: false });
    await queryClient.fetchQuery({ queryKey: qk, queryFn: () => { throw new Error("Netz weg (erfunden)"); }, retry: false }).catch(() => null);
    const html = zeige(); queryClient.setQueryDefaults(qk, {}); queryClient.clear();
    expect(html).toContain("LV-Abrechnung nicht gelesen"); expect(html).not.toContain("lvdb-positionen");
  });
  it("vue Nachtrag-Modell : même règle, ni montants ni « OK » sur des Rechnungen non lues", async () => {
    const qk = ["projekte", "lv-rechnungen"], pj = { id: "p1", titel: "P", lose: [{ id: "l1", kurz: "Los 1", projektNr: "X1", abrufe: [], positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100 }] }] };
    const zeige = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><NachtragModellPanel projekt={pj} darf darfNachtrag drole="projektmanager" /></QueryClientProvider>);
    queryClient.setQueryData(qk, { reg: [], zuordnung: {}, nachtraege: [] }); expect(zeige()).toContain("nm-cockpit-register");
    queryClient.clear(); queryClient.setQueryDefaults(qk, { retryOnMount: false });
    await queryClient.fetchQuery({ queryKey: qk, queryFn: () => { throw new Error("Netz weg (erfunden)"); }, retry: false }).catch(() => null);
    const html = zeige(); queryClient.setQueryDefaults(qk, {}); queryClient.clear();
    expect(html).toContain("nicht gelesen"); expect(html).not.toContain("nm-cockpit-register");
  });
});

describe("PDF : sans prix, pas de « 0,00 € »", () => {
  const nr = (x) => JSON.stringify(x).replace(/\u00a0/g, " ");
  it("Nachtrag sans montant : « noch nicht beziffert » ; avec montant : le montant", () => {
    const d = (betrag) => nr(nachtragDokument({ projekt: { titel: "P" }, nachtrag: { nr: "N-1", typ: "frei", betreff: "x", menge: 7.5, einheit: "h", status: "erfasst", betrag } }));
    expect(d(0)).toContain("noch nicht beziffert"); expect(d(0)).not.toContain("0,00 €"); expect(d(12.5)).toContain("12,50 €"); expect(d(12.5)).not.toContain("beziffert");
  });
  it("Projekt sans prix : « — » dans chaque ligne ; avec prix : les montants", () => {
    const ist = { perioden: { kw: [{ label: "KW 1", schichten: 1, stunden: 8, verbraucht: 0 }] }, schichten: 1, gesamtStunden: 8, verbraucht: 0 };
    const d = (ohnePreis) => nr(projektDokument({ projekt: { titel: "P" }, ist, budget: { gesamt: 100, verbraucht: 0, rest: 100, ohnePreis } }));
    expect(d(true)).not.toContain("0,00 €\"]"); expect(d(false)).toContain("0,00 €");
  });
});

it("LV-Import : une somme fausse se lit à l'allemande", () => {
  const doc = { gNummer: "G016123456", projekt: "Übung", titel: [{ oz: "01.01", bez: "P", positionen: [{ oz: "01.01.0010", kurztext: "x", einheit: "h", menge: "1.250,5", ep: "12,34", gb: "999,99" }] }] };
  expect(lvJsonLesen(doc).fehler.join().replace(/\u00a0/g, " ")).toContain("15.431,17 € ≠ GB 999,99 €");
});

it("une partie des heures sans prix se dit, à l'écran comme au PDF ; tout ou rien : pas cette phrase", () => {
  expect(preisLueckeText({ ohnePreisStunden: 2655, ohnePreis: false })).toMatch(/^2\.655 Std\. ohne Preis/);
  expect(preisLueckeText({ ohnePreisStunden: 0, ohnePreis: false })).toBe(null); expect(preisLueckeText({ ohnePreisStunden: 8, ohnePreis: true })).toBe(null); expect(preisLueckeText(null)).toBe(null);
  const pdf = JSON.stringify(projektDokument({ projekt: { titel: "P" }, ist: { perioden: { kw: [] } }, budget: { gesamt: 1, verbraucht: 1, rest: 0, ohnePreisStunden: 4.5, ohnePreis: false } }));
  expect(pdf).toContain("4,5 Std. ohne Preis");
});

describe("un nombre tapé à l'allemande : « 1.250 » vaut mille deux cent cinquante", () => {
  const n = (menge) => ({ positionen: [{ nr: "01.01.0010", preis: 1, menge }] });
  it("Menge genehmigt", () => {
    const g = (v) => mengenGenehmigtAnwenden(n(5000), { "01.01.0010": v })[0].mengeGenehmigt;
    expect(g("1.250")).toBe(1250); expect(g("1.250,5")).toBe(1250.5); expect(g("7,25")).toBe(7.25); expect(g("7.5")).toBe(7.5); expect(g(0)).toBe(0);
    expect(() => g("abc")).toThrow(); expect(() => g("-1")).toThrow();
  });
  it("la Menge demandée, proposée d'avance, revient telle quelle (trois décimales comprises)", () => {
    for (const m of [1.125, 1000.5, 2520, 0.5]) expect(mengenGenehmigtAnwenden(n(m), mengenFuerEntscheid(n(m)))[0].mengeGenehmigt).toBe(m);
  });
  it("Mehrleistung depuis le Kasten", () => {
    const b = (menge) => mehrleistungBauen({ menge, einheit: "h", beschreibung: "x", baustelle: "B" }, { id: "m" }).menge;
    expect(b("1.250")).toBe(1250); expect(b("2,5")).toBe(2.5); expect(() => b("viel")).toThrow();
  });
});
