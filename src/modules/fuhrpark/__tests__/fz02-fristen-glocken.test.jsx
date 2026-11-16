// ============================================================
//  FZ-02 (train 41) — repris du banc audit-09-m4-k1-k6 de fix/k3-reparatur-freigabe @adbc7bd386,
//  sans ce que le gel 39 a déjà (09-M4 = REV-FUHRPARK 12/15 ; gros montant = AUD-D10-302 ;
//  date d'événement = REP.4 ; K3). Chaque groupe : AUS = comme avant, EIN = la règle neuve.
//  Interrupteur : read_from["fuhrpark:fz02_fristen_glocken"].
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" })); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => karte); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */

import { MEM, setDemo } from "../../../lib/storage.js";
import { setRechteZeilen, setRechteKatalog } from "../../../lib/rechteSpeicher.js";
import { fuhrparkRepository } from "../repository.js";
import { fahrzeugFehler, kfzKostenFehler } from "../logic.js";
import { fuehrerscheinMeldungen } from "../fuehrerscheinWaechter.js";
import AnfrageZuordnen from "../components/AnfrageZuordnen.jsx";
import { anfrageZuordnen } from "../anfrageZuordnen.js";
import { FZ02_SCHALTER, fz02An } from "../fz02Schalter.js";

const bereich = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const waechter = readFileSync(new URL("../components/FuhrparkWaechter.jsx", import.meta.url), "utf8");
const ein = () => { karte[FZ02_SCHALTER] = "an"; };
const aus = () => { delete karte[FZ02_SCHALTER]; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setRechteZeilen(null); setRechteKatalog(null); aus();
});

describe("FZ-02 · l'interrupteur", () => {
  it("AUS par défaut, EIN par la carte", () => {
    expect(fz02An()).toBe(false); ein(); expect(fz02An()).toBe(true);
  });
});

describe("FZ-02 · 09-K1 : l'Ampel de la liste nomme l'échelle du radar (EIN seulement)", () => {
  it("les deux textes sont là, choisis par la clé", () => {
    expect(bereich).toMatch(/fz02An\(\) \? "TÜV-Ampel: grün > 30 Tage[^"]*Radar „TÜV & Wartung“[^"]*orange ≤ 60 · rot ≤ 30\." : "TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen\."/);
  });
});

describe("FZ-02 · 09-K4 : date au calendrier, 0 €", () => {
  const ok = { kennzeichen: "KL-PL 1", typ: "auto" };
  it("AUS : comme avant (le 30 février et 0 € passent)", () => {
    expect(fahrzeugFehler({ ...ok, tuevBis: "2026-02-30" })).toBe(null);
    expect(kfzKostenFehler({ art: "leasing", betrag: 0 })).toBe(null);
    expect(kfzKostenFehler({ art: "leasing", betrag: -5 })).toMatch(/negativ/);
  });
  it("EIN : le TÜV au 2026-02-30 n'existe pas ; 29.02.2028 et vide passent", () => {
    ein();
    expect(fahrzeugFehler({ ...ok, tuevBis: "2026-02-30" })).toMatch(/Kalenderdatum/);
    expect(fahrzeugFehler({ ...ok, tuevBis: "2028-02-29" })).toBe(null);
    expect(fahrzeugFehler({ ...ok, tuevBis: "" })).toBe(null);
  });
  it("EIN : 0 € n'est pas une Kostenposition, -5 € reste négatif", () => {
    ein();
    expect(kfzKostenFehler({ art: "leasing", betrag: 0 })).toMatch(/größer 0/);
    expect(kfzKostenFehler({ art: "leasing", betrag: -5 })).toMatch(/negativ/);
    expect(kfzKostenFehler({ art: "leasing", betrag: 420 })).toBe(null);
  });
});

describe("FZ-02 · 09-K5 : « Zuordnen & beantworten »", () => {
  const props = { fp: { fahrzeuge: [{ id: "f1", kennzeichen: "KL-AZ 1" }] }, anfrage: { id: "a1", maId: "ma-probe", maName: "Mia Probe", fahrzeugId: "f1" } };
  it("la carte de l'Anfrage porte le composant", () => {
    expect(bereich).toMatch(/<AnfrageZuordnen fp=\{fp\} anfrage=\{a\} akteur=\{akteur\} toast=\{toast\} \/>/);
  });
  it("AUS : rien ne s'affiche", () => {
    expect(renderToStaticMarkup(<AnfrageZuordnen {...props} />)).toBe("");
  });
  it("EIN : le choix du véhicule et le bouton", () => {
    ein();
    const h = renderToStaticMarkup(<AnfrageZuordnen {...props} />);
    expect(h).toMatch(/KL-AZ 1/); expect(h).toMatch(/Zuordnen &amp; beantworten/);
  });
  it("un pas : le véhicule est attribué et l'Anfrage répondue avec la plaque", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "KL-AZ 2", typ: "auto", tuevBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-probe", { nummer: "B-P", klasse: "B", gueltigBis: "2030-12-31" });
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "ma-probe", maName: "Mia Probe", grund: "Baustelle Nord" });
    const fp = { zuordnen: (x) => fuhrparkRepository.zuordnen(x),
      fahrzeugAnfrageErledigen: ({ id, antwort }) => fuhrparkRepository.fahrzeugAnfrageErledigen({ id, antwort }) };
    await anfrageZuordnen({ fp, anfrage: a, fahrzeug: f, akteur: "Fritz Probe" });
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("ma-probe");
    const erl = (S.fahrzeugAnfragen || []).find((x) => x.id === a.id);
    expect(erl.status).not.toBe("offen"); expect(erl.antwort).toMatch(/KL-AZ 2/);
  });
});

describe("FZ-02 · 09-K6 : l'expiration du permis a une cloche", () => {
  const JETZT = new Date("2026-10-30T10:00:00Z");
  it("à 5 jours : UN étage (7), au Fuhrpark et au Mitarbeiter", () => {
    const n = fuehrerscheinMeldungen({ "ma-probe": { nummer: "B-P", gueltigBis: "2026-11-04" } }, { "ma-probe": "Mia Probe" }, JETZT);
    expect(n.map((x) => x.an).sort()).toEqual(["dispo:fuhrpark", "ma:ma-probe"]);
    expect(n.every((x) => x.id.includes(":7:"))).toBe(true);
    expect(n.find((x) => x.an === "dispo:fuhrpark").text).toMatch(/Mia Probe/);
  });
  it("périmé : critique ; loin ou sans date : rien", () => {
    const n = fuehrerscheinMeldungen({ a: { gueltigBis: "2026-10-01" }, b: { gueltigBis: "2028-01-01" }, c: { nummer: "x" } }, {}, JETZT);
    expect(n.length).toBe(2);
    expect(n.every((x) => x.prioritaet === "kritisch" && /ABGELAUFEN/.test(x.titel))).toBe(true);
  });
  it("le gardien pend au gardien TÜV (aucune ligne d'App.jsx) et se tait sous AUS", () => {
    expect(waechter).toMatch(/return <FuehrerscheinWaechter fp=\{fp\} \/>;/);
    const k = readFileSync(new URL("../components/FuehrerscheinWaechter.jsx", import.meta.url), "utf8");
    expect(k).toMatch(/if \(!fz02An\(\) \|\| !fp/);
  });
});
