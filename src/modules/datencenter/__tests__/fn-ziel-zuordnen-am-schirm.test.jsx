// ============================================================
//  BANC K3/fn-datencenter (4) — « ZIEL ZUORDNEN » : zeigerSetzen PAR UN PLAN,
//  AVEC UNE CIBLE CHOISIE PAR L'HUMAIN.
//
//  ROUGE avant : `zeigerSetzen` (via TOR.ZEIGER_SETZEN) n'était émis par aucun
//  plan et aucun écran n'offrait de choisir une cible. VERT après : un
//  sélecteur liste les cibles que le Datencenter connaît (Person, Fahrzeug,
//  Baustelle), RIEN n'est pré-choisi, le plan est fabriqué AVEC ce choix, une
//  question nomme la pièce et la cible, puis la porte écrit et trace.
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
import { planFuerZuordnung, TOR } from "../../../lib/dokument/aktionsplan.js";
import { registerRepository } from "../registerRepository.js";
import { planSchrittAusfuehren } from "../planSchritt.js";
import { zielKandidaten, zuordnungsPlan } from "../zielWahl.js";
import ZielWahl from "../components/ZielWahl.jsx";
import DokumentFiche from "../components/DokumentFiche.jsx";
import DatencenterAuffaelligkeiten from "../components/DatencenterAuffaelligkeiten.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const lies = (...p) => readFileSync(join(ICI, "..", ...p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Verwaltung Muster", rolle: "Verwaltung", drole: "chefin" });
});

describe("erreichbar : zeigerSetzen a un plan, un sélecteur et des boutons", () => {
  it("la chaîne est montée de bout en bout", () => {
    expect(lies("components", "DatencenterSituationen.jsx")).toMatch(/<DatencenterZuordnen\s/);
    expect(lies("components", "DatencenterZuordnen.jsx")).toMatch(/<ZielWahl\s/);
    expect(lies("components", "DatencenterZuordnen.jsx")).toMatch(/<DatencenterPlan\s/);
    expect(lies("components", "DatencenterZuordnen.jsx")).toMatch(/zuordnungsPlan\(/);
    expect(lies("zielWahl.js")).toMatch(/planFuerZuordnung\(/);
    const v = lies("components", "DatencenterView.jsx");
    expect(v).toMatch(/zielKandidaten\(/);
    expect(v).toMatch(/onZuordnen=\{/);
    expect(lies("components", "DatencenterAuffaelligkeiten.jsx")).toContain("datencenter.auffaelligkeit.ziel-zuordnen");
    expect(lies("components", "DokumentFiche.jsx")).toContain("datencenter.fiche.ziel-zuordnen");
  });
});

const PERSONEN = [{ id: "m-a", name: "Anna Muster" }, { id: "m-b", name: "Bernd Muster" }];
const FAHRZEUGE = [{ id: "f-1", kennzeichen: "K-MU 1", name: "Sprinter" }];
const WEEKS = [{ tag: "28.09-04.10.26", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{ titles: ["Baustelle Muster", "", "", "", "", "", ""], days: [{ anr: "A-MUSTER-40", kunde: "K" }, {}, {}, {}, {}, {}, {}], pers: [], mat: [] }] }];
const KAND = () => zielKandidaten({ personen: PERSONEN, fahrzeuge: FAHRZEUGE, weeks: WEEKS });

describe("le sélecteur : les cibles que le Datencenter connaît, rien de plus", () => {
  it("personnes, véhicules et Baustellen, chacune avec sa nature et son nom", () => {
    const k = KAND();
    expect(k.map((x) => x.art).sort()).toEqual(["fahrzeug", "kasten", "person", "person"]);
    expect(k.find((x) => x.id === "m-a").label).toContain("Anna Muster");
    expect(k.find((x) => x.art === "kasten").id).toBe("28.09-04.10.26|0");
    expect(k.find((x) => x.art === "kasten").label).toContain("Baustelle Muster");
  });
  it("des sources absentes ne fabriquent aucune cible", () => {
    expect(zielKandidaten({ personen: null, fahrzeuge: undefined, weeks: null })).toEqual([]);
  });
  it("le panneau ne choisit RIEN : aucune option sélectionnée d'avance, bouton fermé", () => {
    const h = renderToStaticMarkup(createElement(ZielWahl, { stueck: { wurzel: "dr:x", name: "Muster.pdf" }, kandidaten: KAND(), onPlan: () => {}, onSchliessen: () => {} }));
    expect(h).toContain('data-anker="datencenter.zielwahl"');
    expect(h).toContain('data-anker="datencenter.zielwahl.ziel"');
    expect(h).toContain('data-anker="datencenter.zielwahl.rolle"');
    expect(h).not.toMatch(/<option value="[^"]+"[^>]*selected/);   // seule l'option vide est cochée
    expect(h).toMatch(/<button[^>]*datencenter\.zielwahl\.plan[^>]*disabled/);
  });
  it("sans pièce, le panneau ne peint rien", () => {
    expect(renderToStaticMarkup(createElement(ZielWahl, { stueck: null, kandidaten: KAND() }))).toBe("");
  });
});

describe("le plan est fabriqué AVEC le choix, jamais deviné", () => {
  const stueck = { wurzel: "dr:x", name: "Muster.pdf" };
  it("planFuerZuordnung exige cible ET sens ; sinon rien", () => {
    expect(planFuerZuordnung({ wurzel: "dr:x", name: "M", ziel: null, rolle: "betrifft" })).toBe(null);
    expect(planFuerZuordnung({ wurzel: "dr:x", name: "M", ziel: { art: "person", id: "m-a" }, rolle: "" })).toBe(null);
    expect(planFuerZuordnung({ wurzel: "", name: "M", ziel: { art: "person", id: "m-a" }, rolle: "betrifft" })).toBe(null);
    const p = planFuerZuordnung({ wurzel: "dr:x", name: "M", ziel: { art: "person", id: "m-a" }, rolle: "betrifft", zielText: "Anna Muster" });
    expect(p.schritte[0]).toMatchObject({ tor: TOR.ZEIGER_SETZEN, args: { wurzel: "dr:x", ziel: { art: "person", id: "m-a" }, rolle: "betrifft" }, umkehrbar: true, rueckweg: "zeigerSchliessen" });
    expect(p.schritte[0].text).toContain("Anna Muster");
    expect(p.schritte[p.schritte.length - 1].tor).toBe(TOR.NEU_BERECHNEN);
  });
  it("zuordnungsPlan nomme les refus : rien choisi, cible inconnue, sens inconnu", () => {
    const k = KAND();
    expect(zuordnungsPlan({ stueck, kandidaten: k, zielKey: "", rolle: "betrifft" }).refus).toMatch(/Ziel/);
    expect(zuordnungsPlan({ stueck, kandidaten: k, zielKey: "person:m-a", rolle: "" }).refus).toMatch(/Bedeutung|Sinn/);
    expect(zuordnungsPlan({ stueck, kandidaten: k, zielKey: "person:niemand", rolle: "betrifft" }).refus).toMatch(/unbekannt/);
    expect(zuordnungsPlan({ stueck, kandidaten: k, zielKey: "person:m-a", rolle: "erfunden" }).refus).toMatch(/unbekannt/);
    const ok = zuordnungsPlan({ stueck, kandidaten: k, zielKey: "person:m-a", rolle: "weistNach" });
    expect(ok.plan.schritte[0].args).toMatchObject({ ziel: { art: "person", id: "m-a" }, rolle: "weistNach" });
  });
});

const fiche = (over = {}) => registerRepository.ablegen(normRegisterDokument({ wurzel: "dr:q:z1", kategorie: "ln", name: "Muster.pdf",
  versionen: [{ versionId: "dr:q:z1#v1", eingangAm: "2026-09-28T08:00:00Z", dateien: [{ dateiId: "f-z1", rolle: "original" }] }],
  herkunft: { modul: "ln", quelleIds: ["z1"] }, ...over }), { von: "V", jetzt: "2026-10-01T06:00:00Z" });
const planAnna = () => zuordnungsPlan({ stueck: { wurzel: "dr:q:z1", name: "Muster.pdf" }, kandidaten: KAND(), zielKey: "person:m-a", rolle: "betrifft" }).plan;

describe("le geste : une question qui nomme, une porte qui écrit et trace", () => {
  it("la question nomme la pièce ET la cible ; sans oui, rien n'est écrit", async () => {
    await fiche();
    const p = planAnna();
    let gesehen = null;
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async (o) => { gesehen = o; return false; } });
    expect(r.ausgefuehrt).toBe(false);
    expect(gesehen.text).toContain("Muster.pdf");
    expect(gesehen.text).toContain("Anna Muster");
    expect(await registerRepository.zeiger("dr:q:z1")).toHaveLength(0);
  });
  it("avec le oui : le Zeiger est posé à la main, confirmé, et le Verlauf le dit", async () => {
    await fiche();
    const p = planAnna();
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "Verwaltung Muster", drole: "chefin", fragen: async () => true });
    expect(r).toMatchObject({ ausgefuehrt: true, stand: "fertig" });
    const [z] = await registerRepository.zeiger("dr:q:z1");
    expect(z).toMatchObject({ ziel: { art: "person", id: "m-a" }, rolle: "betrifft", herkunft: "hand", bestaetigt: true });
    expect((await verlaufListe()).map((e) => e.aktion)).toContain("dokumentregister_zeiger_gesetzt");
  });
  it("pièce close : refus nommé, rien n'est écrit", async () => {
    await fiche({ geloescht: true });
    const p = planAnna();
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => true });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.text).toMatch(/gelöscht/);
    expect(await registerRepository.zeiger("dr:q:z1")).toHaveLength(0);
  });
  it("pièce absente du registre : refus nommé", async () => {
    const p = planAnna();
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "chefin", fragen: async () => true });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.text).toMatch(/Register/);
  });
  it("droit absent (la garde de la porte lève) : refus nommé, sans exception qui fuit", async () => {
    await fiche();
    const p = planAnna();
    const r = await planSchrittAusfuehren({ plan: p, schritt: p.schritte[0], von: "V", drole: "qm", fragen: async () => true,
      ausfuehren: async () => { throw new Error("Keine Berechtigung für dateien"); } });
    expect(r.ausgefuehrt).toBe(false);
    expect(r.text).toContain("Keine Berechtigung");
  });
});

describe("les boutons : droit dateien seulement", () => {
  const ANOM = { id: "zeiger_ohne_ziel:w>person:x", art: "zeiger_ohne_ziel", text: "Zeiger auf ein Objekt, das es nicht mehr gibt", wurzeln: ["dr:q:z1"],
    werte: { ziel: { art: "person", id: "x" } }, vorschlag: { text: "Den Zeiger mit Grund schließen oder auf das richtige Objekt setzen" } };
  const zeige = (darf) => renderToStaticMarkup(createElement(DatencenterAuffaelligkeiten, { auffaelligkeiten: { anomalien: [ANOM], stand: {} },
    vorschlaege: [], darfSchreiben: darf, onPlan: () => {}, onZuordnen: () => {}, toast: () => {}, heute: "2026-10-10", zurueckgestellt: {} }));
  it("l'anomalie zeiger_ohne_ziel offre « Ziel zuordnen » avec le droit, pas sans", () => {
    expect(zeige(true)).toContain('data-anker="datencenter.auffaelligkeit.ziel-zuordnen"');
    expect(zeige(false)).not.toContain("ziel-zuordnen");
  });
  const F = { wurzelArt: "persistent", herkunft: null, gueltig: null, versionen: null, eintrag: { wurzel: "dr:q:z1", name: "Muster.pdf" }, verwendetVon: [], anforderungen: null, geschlossen: [] };
  it("la fiche : le bouton n'existe que si on le lui donne", () => {
    const mit = renderToStaticMarkup(createElement(DokumentFiche, { fiche: F, zielName: () => "X", onZuordnen: () => {} }));
    const ohne = renderToStaticMarkup(createElement(DokumentFiche, { fiche: F, zielName: () => "X" }));
    expect(mit).toContain('data-anker="datencenter.fiche.ziel-zuordnen"');
    expect(ohne).not.toContain("ziel-zuordnen");
  });
});
