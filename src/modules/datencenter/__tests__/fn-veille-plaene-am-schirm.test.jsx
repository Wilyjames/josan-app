// ============================================================
//  BANC K3/fn-datencenter (3) — LES AUFFÄLLIGKEITEN DE LA VEILLE, LEUR PLAN,
//  LEUR REPORT (wiedervorlage) ET LE RETOUR D'UN ZEIGER CLOS.
//
//  ROUGE avant : `veille()` n'était lue que par la file des cockpits ;
//  `planFuerAuffaelligkeit`, `wiedervorlage` et `zeigerWiederOeffnen` n'avaient
//  aucun bouton. VERT après : le regard « Zu klären » liste les anomalies,
//  chacune ouvre son plan (un oui par étape, droit dateien), peut être
//  reportée (revient à sa date ou sur un fait nouveau) ; la fiche d'une pièce
//  rouvre un Zeiger clos, avec confirmation et motif.
//  Aucun appel réseau : magasin en mémoire (MEM/DEMO).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { normRegisterDokument } from "../../../lib/dokument/register.js";
import { planFuerAuffaelligkeit } from "../../../lib/dokument/aktionsplan.js";
import { registerRepository } from "../registerRepository.js";
import { planSchrittAusfuehren, zeigerWiederOeffnenAusfuehren } from "../planSchritt.js";
import { veilleAusLesung } from "../veilleQuelle.js";
import { faktVon, ausgeblendet } from "../zurueckstellung.js";
import DatencenterAuffaelligkeiten from "../components/DatencenterAuffaelligkeiten.jsx";
import DokumentFiche from "../components/DokumentFiche.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const lies = (...p) => readFileSync(join(ICI, "..", ...p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Verwaltung Muster", rolle: "Verwaltung", drole: "chefin" });
});

describe("erreichbar : aucun de ces gestes n'est laissé sans bouton", () => {
  it("Situationen monte la section, la View lui donne la veille, la Fiche le retour", () => {
    expect(lies("components", "DatencenterSituationen.jsx")).toMatch(/<DatencenterAuffaelligkeiten\s/);
    const v = lies("components", "DatencenterView.jsx");
    expect(v).toMatch(/veilleAusLesung\(/);
    expect(v).toMatch(/auffaelligkeiten=\{/);
    expect(v).toMatch(/onWiederOeffnen=\{/);
    const a = lies("components", "DatencenterAuffaelligkeiten.jsx");
    for (const t of ["planFuerAuffaelligkeit(", "ausgeblendet(", "datencenter.auffaelligkeit.plan",
      "datencenter.auffaelligkeit.zurueckstellen", "datencenter.auffaelligkeit.zurueckholen"]) expect(a, t).toContain(t);
    expect(lies("components", "DokumentFiche.jsx")).toContain("datencenter.fiche.zeiger-wiederoeffnen");
    expect(lies("planSchritt.js")).toMatch(/zeigerWiederOeffnen\(/);
    expect(lies("zurueckstellung.js")).toMatch(/wiedervorlage\(/);
  });
});

const W = "dr:q:ohne-1";
const fiche = (wurzel = W) => registerRepository.ablegen(normRegisterDokument({ wurzel, kategorie: "ln", name: "Muster.pdf",
  versionen: [{ versionId: wurzel + "#v1", eingangAm: "2026-09-28T08:00:00Z", dateien: [{ dateiId: "f-" + wurzel, rolle: "original" }] }],
  herkunft: { modul: "ln", quelleIds: [wurzel] } }), { von: "V", jetzt: "2026-10-01T06:00:00Z" });
const EINTRAG = (over = {}) => ({ wurzel: W, name: "Muster.pdf", zeiger: [], geloescht: false, dateien: [], anzeige: {}, ...over });

describe("la veille lue à l'écran", () => {
  it("veilleAusLesung rend les anomalies, et rien quand une source manque", () => {
    const ok = veilleAusLesung({ eintraege: [EINTRAG()], stand: { fehlendeQuellen: [] }, quellen: { mitarbeiter: [], fuhrpark: { fahrzeuge: [] } } });
    expect(ok.anomalien.map((a) => a.art)).toEqual(["ohne_zeiger"]);
    expect(veilleAusLesung({ eintraege: [EINTRAG()], stand: { fehlendeQuellen: ["fuhrpark"] }, quellen: {} })).toBe(null);
  });
});

const ANOM = { id: "ohne_zeiger:" + W, art: "ohne_zeiger", text: "Dokument ohne Zuordnung", wurzeln: [W],
  vorschlag: { text: "Einen Zeiger setzen oder einen Vorschlag bestätigen" } };
const zeige = (props) => renderToStaticMarkup(createElement(DatencenterAuffaelligkeiten, {
  auffaelligkeiten: { anomalien: [ANOM], stand: { gelesen: true } }, vorschlaege: [], darfSchreiben: true,
  onPlan: () => {}, toast: () => {}, heute: "2026-10-10", ...props }));

describe("l'écran : liste, plan, report", () => {
  it("avec le droit : la ligne, son bouton Plan et son bouton Zurückstellen", () => {
    const h = zeige({});
    expect(h).toContain('data-anker="datencenter.auffaelligkeit"');
    expect(h).toContain('data-anker="datencenter.auffaelligkeit.plan"');
    expect(h).toContain('data-anker="datencenter.auffaelligkeit.zurueckstellen"');
  });
  it("sans le droit : la ligne se lit, aucun bouton", () => {
    const h = zeige({ darfSchreiben: false });
    expect(h).toContain('data-anker="datencenter.auffaelligkeit"');
    expect(h).not.toContain("datencenter.auffaelligkeit.plan");
    expect(h).not.toContain("datencenter.auffaelligkeit.zurueckstellen");
  });
  it("veille non mesurée : le dit, ne montre pas une liste vide", () => {
    expect(zeige({ auffaelligkeiten: null })).toContain("Nicht gemessen");
  });
  it("un report masque la ligne jusqu'à sa date (wiedervorlage), et la rend visible à l'écran 'Zurückgestellt'", () => {
    const rep = { [ANOM.id]: { bis: "2026-10-20", fakt: faktVon(ANOM) } };
    const h = zeige({ zurueckgestellt: rep });
    expect(h).not.toContain('data-anker="datencenter.auffaelligkeit.plan"');
    expect(h).toContain('data-anker="datencenter.auffaelligkeit.zurueckholen"');
    expect(ausgeblendet(rep[ANOM.id], ANOM, "2026-10-19")).toBe(true);
    expect(ausgeblendet(rep[ANOM.id], ANOM, "2026-10-20")).toBe(false);          // sa date
    expect(ausgeblendet(rep[ANOM.id], { ...ANOM, wurzeln: [W, "x"] }, "2026-10-12")).toBe(false); // fait nouveau
  });
});

describe("le report le dit : nur auf diesem Gerät", () => {
  it("à côté du bouton Zurückstellen quand il est offert", () => {
    const h = zeige({});
    expect(h).toContain('data-anker="datencenter.auffaelligkeit.nur-geraet"');
    expect(h).toContain("nur auf diesem Gerät");
  });
  it("sur chaque ligne reportée", () => {
    const rep = { [ANOM.id]: { bis: "2026-10-20", fakt: faktVon(ANOM) } };
    const h = zeige({ zurueckgestellt: rep });
    expect(h).toContain('data-anker="datencenter.auffaelligkeit.geparkt-geraet"');
    expect(h).toContain("nur auf diesem Gerät");
  });
  it("sans le droit, pas de bouton, donc pas de mention superflue", () => {
    expect(zeige({ darfSchreiben: false })).not.toContain("nur-geraet");
  });
});

describe("zeigerSchliessen par son plan, zeigerWiederOeffnen par son bouton", () => {
  async function zeigerOhneZiel() {
    await fiche();
    const r = await registerRepository.zeigerSetzen({ wurzel: W, ziel: { art: "person", id: "weg" }, rolle: "betrifft" }, { von: "V" });
    expect(r.id).toBeTruthy();
    return planFuerAuffaelligkeit({ id: "zeiger_ohne_ziel:" + W + ">person:weg", art: "zeiger_ohne_ziel", wurzeln: [W], werte: { ziel: { art: "person", id: "weg" } } });
  }
  it("sans oui ou sans motif, le Zeiger reste ouvert", async () => {
    const p = await zeigerOhneZiel();
    const a = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => ({ ok: false }) });
    expect(a.ausgefuehrt).toBe(false);
    const b = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => ({ ok: true, text: "  " }) });
    expect(b.ausgefuehrt).toBe(false);
    expect((await registerRepository.zeiger(W))[0].geschlossenAm).toBeFalsy();
  });
  it("avec motif : clos par la porte, tracé ; puis rouvert avec motif, tracé", async () => {
    const p = await zeigerOhneZiel();
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => ({ ok: true, text: "Person ausgeschieden" }) });
    expect(r.ausgefuehrt).toBe(true);
    const zu = (await registerRepository.zeiger(W))[0];
    expect(zu.geschlossenAm).toBeTruthy();
    const ohne = await zeigerWiederOeffnenAusfuehren({ id: zu.id, von: "V", fragen: async () => ({ ok: true, text: "" }) });
    expect(ohne.ausgefuehrt).toBe(false);
    const nein = await zeigerWiederOeffnenAusfuehren({ id: zu.id, von: "V", fragen: async () => ({ ok: false }) });
    expect(nein.ausgefuehrt).toBe(false);
    expect((await registerRepository.zeiger(W))[0].geschlossenAm).toBeTruthy();
    const auf = await zeigerWiederOeffnenAusfuehren({ id: zu.id, von: "V", fragen: async () => ({ ok: true, text: "Irrtum" }) });
    expect(auf.ausgefuehrt).toBe(true);
    expect((await registerRepository.zeiger(W))[0].geschlossenAm).toBeFalsy();
    const log = (await verlaufListe()).map((e) => e.aktion);
    expect(log).toContain("dokumentregister_zeiger_geschlossen");
    expect(log).toContain("dokumentregister_zeiger_wieder_geoeffnet");
  });
  it("un refus de la porte est nommé", async () => {
    const r = await zeigerWiederOeffnenAusfuehren({ id: "gibt-es-nicht", von: "V", fragen: async () => ({ ok: true, text: "x" }) });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.text.length).toBeGreaterThan(0);
  });
});

describe("la fiche : le bouton de retour n'existe que si on le lui donne", () => {
  const F = { wurzelArt: "persistent", herkunft: null, gueltig: null, versionen: null, eintrag: {}, verwendetVon: [], anforderungen: null,
    geschlossen: [{ id: "z1", ziel: { art: "person", id: "x" }, geschlossenVon: "V", geschlossenAm: "2026-10-01T00:00:00Z", grund: "g" }] };
  it("avec le geste : un bouton par Zeiger clos ; sans : aucun", () => {
    const mit = renderToStaticMarkup(createElement(DokumentFiche, { fiche: F, zielName: () => "X", onWiederOeffnen: () => {} }));
    const ohne = renderToStaticMarkup(createElement(DokumentFiche, { fiche: F, zielName: () => "X" }));
    expect(mit).toContain('data-anker="datencenter.fiche.zeiger-wiederoeffnen"');
    expect(ohne).not.toContain("zeiger-wiederoeffnen");
  });
});
