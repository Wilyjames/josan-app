// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — les ÉCRANS de planspiel:konzept_auftrag_daten_1222.
//   ① clé AUS (absente, « aus », « AN », « », lecteur qui lève) : Lage « Fünf Fragen », PilotPult, écran Pilot (V2), détail
//      d'un projet : le rendu de la clé absente À L'OCTET ; rien n'est lu (lecteurs espions jamais appelés) ;
//   ② Art des Auftrags (Lage, réponse 1) : comptée par Einsatz, rattaché comme dans l'app ; projet absent ou vide → « nicht
//      hinterlegt » ; deux projets d'Art différente → « Projekt nicht eindeutig » ; non lu → « nicht gelesen » ;
//   ③ Vertragspriorität (fiche du Planspiel) : en MOTS, sans chiffre ; refus → « nicht gelesen » ;
//   ④ Stand der Lose : PilotPult (lecture) et écran Pilot (saisie) ; aucune ligne → « nicht hinterlegt » ;
//   ⑤ Projekte : la ligne à écrire, les refus en mots, la lecture/écriture par un client injecté.
//  Les effets (lecture réelle à l'écran) sont prouvés par le banc de l'app montée. DONNÉES INVENTÉES, aucun nom de personne.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kopieVerdikte, KOPIE_JETZT } from "../../modules/v2/ansicht/lage/kopie.js";
import { LageVollAnsicht } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { artZeile, einsatzNummern, projekteFuerEinsatz, artFuerEinsatz, auftragArtAn } from "../../modules/v2/ansicht/lage/auftragArt1222.js";
import { auftragArtLesen, auftragArtLeserSetzen } from "../../modules/v2/anschluss/auftragLesen1222.js";
import { lageFuenfFragen } from "../../modules/v2/ansicht/lage/fuenfFragen1220.js";
import { einsatzProjektLos } from "../../modules/projekte/einsatzProjekt.js";
import { einsatzListe } from "../../modules/v2/ansicht/lage/modell.js";
import { prioritaetWort, prioritaetLesen } from "../../modules/planspiel1215/host/vertragPrioritaet1222.js";
import { ficheVertragLesen, PRIORITAET_TEXT } from "../../modules/planspiel1215/host/ficheVertrag1221.js";
import PilotPult from "../../modules/planspiel1215/host/pupitre/PilotPult.jsx";
import { losStandTexte, losStandText, losStandLesen, HINWEIS_AN } from "../../modules/planspiel1215/host/pupitre/losStandLesen1222.js";
import { losStandDazu, LosStandKarte, losKarte, standText, LOSE } from "../../modules/v2/ansicht/pilot/losStand1222.jsx";
import ProjektAuftrag from "../../modules/projekte/components/ProjektAuftrag.jsx";
import { zeileZumSchreiben, auftragAusZeile, refusText, auftragLesen, vertragsdatenSpeichern, auftragClientSetzen, artText, prioritaetText } from "../../modules/projekte/vertragsdaten.js";

const K = "planspiel:konzept_auftrag_daten_1222";
const FF = "concept:v2_fuenf_fragen_1220";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
afterEach(() => { schalterLeserSetzen(null); auftragArtLeserSetzen(null); auftragClientSetzen(null); });
const karte = (o) => schalterLeserSetzen(() => o);
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }] };
const kopie = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-14", kopf: { datum: "2026-12-14" }, quellen: {} });
const lage = (o) => { karte(o); return r(h(LageVollAnsicht, { heute: "2026-12-18", quelle: kopie(), kette: KETTE })); };

describe("① clé AUS : les quatre écrans d'hier, à l'octet, rien de lu", () => {
  it("Lage « Fünf Fragen » (avec concept:v2_fuenf_fragen_1220 AN) : AUS = clé absente, le texte d'hier ; AN ≠", () => {
    const ref = lage({ [FF]: "an" });
    expect(ref).toContain("Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen");
    let gelesen = 0; auftragArtLeserSetzen(async () => { gelesen++; return { gelesen: true, zeilen: [] }; });
    for (const o of AUS) expect(lage({ [FF]: "an", ...o })).toBe(ref);
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(auftragArtAn()).toBe(false);
    expect(gelesen).toBe(0);
    const an = lage({ [FF]: "an", [K]: "an" });
    expect(an).not.toBe(ref);
    expect(an).toContain("Art des Auftrags: wird gelesen …");
  });
  it("PilotPult (Geschäftsführung) : AUS = clé absente ; AN : « nicht gelesen » tant que rien n'est lu, l'autre consigne", () => {
    karte({}); const ref = r(h(PilotPult, { profil: "chefin" }));
    expect(ref.match(/Stand: nicht gelesen/g)).toHaveLength(8);
    for (const o of AUS) { karte(o); expect(r(h(PilotPult, { profil: "chefin" }))).toBe(ref); }
    karte({ [K]: "an" }); const an = r(h(PilotPult, { profil: "chefin" }));
    expect(an.match(/Stand: nicht gelesen/g)).toHaveLength(8);
    expect(an).toContain(HINWEIS_AN.replace("„", "„"));
    for (const o of [{}, { [K]: "an" }]) { karte(o); expect(r(h(PilotPult, { profil: "einsatzleiter" }))).toBe(""); }
  });
  it("écran Pilot (V2) : losStandDazu AUS → null ; AN → la carte (« wird gelesen … ») ; V2Pilot.jsx greffé une fois", () => {
    for (const o of AUS) { karte(o); expect(losStandDazu()).toBe(null); }
    karte({ [K]: "an" });
    const html = r(losStandDazu());
    expect(html).toContain('data-pilot="los-stand"'); expect(html).toContain("wird gelesen …"); expect(html).not.toMatch(/<select/);
    const src = fs.readFileSync("src/modules/v2/ansicht/pilot/V2Pilot.jsx", "utf8");
    expect(src.match(/\{losStandDazu\(\{ nurLesen: losNurLesen \}\)\}/g)).toHaveLength(1);
    // l'écran Pilot monté dans le Planspiel (PilotPult, « Phasen und Ablauf ») : lecture seule, aucun bouton ni champ
    const k = new Map([["L0", { stand: "geliefert", nachweis: "Probe (erfunden)" }]]);
    const lesen = r(h(LosStandKarte, { nurLesen: true, start: k })), setzen = r(h(LosStandKarte, { start: k }));
    expect(lesen).toContain("geliefert"); expect(lesen).toContain("Probe (erfunden)"); expect(lesen).not.toMatch(/<button|<input|<select/);
    expect(setzen.match(/<button/g)).toHaveLength(8 * 5); expect(setzen).toMatch(/<input/); expect(setzen).not.toMatch(/<select/);
    expect(fs.readFileSync("src/modules/planspiel1215/host/pupitre/PilotPult.jsx", "utf8")).toMatch(/<g\.V2Pilot \{\.\.\.\(losStandLesenAn\(\) \? \{ losNurLesen: true \} : \{\}\)\} \/>/);
  });
  it("Projekte : la greffe est gardée par la clé (AUS : rien) ; le panneau ne rend jamais de <select>", () => {
    const src = fs.readFileSync("src/modules/projekte/components/ProjekteBereich.jsx", "utf8");
    expect(src.match(/\{auftragDatenAn\(\) && <ProjektAuftrag /g)).toHaveLength(1);
    const html = r(h(ProjektAuftrag, { projekt: { id: "probe-a" }, darf: true, lesen: () => new Promise(() => {}) }));
    expect(html).toContain("AUFTRAG — ART UND VERTRAGSPRIORITÄT"); expect(html).toContain("wird geladen …"); expect(html).not.toMatch(/<select/);
    expect(r(h(ProjektAuftrag, { projekt: null }))).toBe("");
  });
});

describe("② Art des Auftrags (Lage, réponse 1)", () => {
  // Wochenplan inventé : Kasten 0 (décodé) et Kasten 1, 2 (compact : 2 = A-Nr, 10 = Projekt-Nr)
  const W1 = { tag: "KW-A", blocks: [{ days: [{ anr: "A-1", pnr: "" }, { anr: "", pnr: "P-9" }] }] };
  const W2 = { tag: "KW-B", blocks: [{ d: [["", "", "A-2", "", "", "", "", "", "", "", ""]] }, { d: [["", "", "", "", "", "", "", "", "", "", "p-1"]] }] };
  const weeks = [W1, W2];
  const PROJEKTE = [
    { id: "p1", pnr: "P-1", anrs: ["A-1"], baustellen: [], lose: [] },
    { id: "p2", pnr: "", anrs: [], baustellen: ["Musterweg"], lose: [{ id: "l1", projektNr: "P-9" }] },
    { id: "p3", pnr: "P-9", anrs: ["A-2"], baustellen: ["Musterweg"], lose: [] },
  ];
  const zeile = (p, art = null) => ({ projekt_kv_id: p.id, pnr: p.pnr, los_nrn: p.lose.map((l) => l.projektNr), anrs: p.anrs, baustellen: p.baustellen, auftragsart: art });
  const E = (id, engagementId, baustelle) => ({ id, engagementId, baustelle });
  const FAELLE = [E("a", "KW-A|0|0", "Irgendwo"), E("b", "KW-A|0|1", "Irgendwo"), E("c", "KW-B|0|0", "Irgendwo"), E("d", "KW-B|1|0", "Irgendwo"), E("e", "KW-X|0|0", "MUSTERWEG"), E("f", "", "Unbekannt"), E("g", "KW-A|0|0", "Musterweg")];
  it("le rattachement est CELUI de l'app (projekte/einsatzProjekt.js) : Los, Projekt-Nr, A-Nummer, nom de la Baustelle", () => {
    const zeilen = PROJEKTE.map((p) => zeile(p));
    for (const e of FAELLE) {
      const n = einsatzNummern(e.engagementId, weeks) || { pnr: "", anr: "" };
      const app = einsatzProjektLos({ ...n, baustelle: e.baustelle }, PROJEKTE);
      const soll = app.projekt ? [app.projekt.id] : (app.kandidaten || []).map((k) => k.projektId);
      expect(projekteFuerEinsatz({ ...n, baustelle: e.baustelle.toLowerCase() }, zeilen).map((z) => z.projekt_kv_id), e.id).toEqual(soll);
    }
    expect(FAELLE.map((e) => projekteFuerEinsatz({ ...(einsatzNummern(e.engagementId, weeks) || {}), baustelle: e.baustelle.toLowerCase() }, zeilen).map((z) => z.projekt_kv_id).join("+")))
      .toEqual(["p1", "p2", "p3", "p1", "p2+p3", "", "p1+p2+p3"]);
  });
  it("comptée par Einsatz unique ; manques dits, jamais devinés", () => {
    const zeilen = [zeile(PROJEKTE[0], "fest"), zeile(PROJEKTE[1], "hypothese"), zeile(PROJEKTE[2])];
    const liste = { gruppen: [{ eintraege: FAELLE.slice(0, 5) }, { eintraege: [FAELLE[0], FAELLE[5]] }] };
    expect(artZeile(liste, { gelesen: true, zeilen }, weeks)).toBe("Art des Auftrags: 2 feste Bestellung, 1 Hypothese, 1 Projekt nicht eindeutig, 2 nicht hinterlegt");
    expect(artZeile(liste, { gelesen: true, zeilen: [] }, weeks)).toBe("Art des Auftrags: 6 nicht hinterlegt");
    expect(artZeile(liste, { gelesen: false }, weeks)).toBe("Art des Auftrags: nicht gelesen");
    expect(artZeile(liste, null)).toBe("Art des Auftrags: nicht gelesen");
    expect(artZeile({ gruppen: [] }, { gelesen: true, zeilen }, weeks)).toBe("Art des Auftrags: keine Einsätze");
    expect(artFuerEinsatz(E("x", "KW-A|0|0", ""), [zeile(PROJEKTE[0], "Festpreis")], weeks)).toBe("leer");
  });
  it("sur la copie de référence de la Lage : les quatre Arts dans l'ordre du concept, le reste « nicht hinterlegt »", () => {
    const l = einsatzListe(kopieVerdikte(), { modus: "prognose", jetzt: KOPIE_JETZT });
    const orte = [...new Set(kopieVerdikte().map((x) => x.baustelle))];
    expect(orte.length).toBeGreaterThan(1);
    const zeilen = orte.map((b, i) => ({ baustellen: [b], projekt_kv_id: `p${i}`, auftragsart: ["rahmen", "fest", "angefragt", "hypothese"][i % 4] }));
    const t = artZeile(l, { gelesen: true, zeilen });
    expect(t).toMatch(/^Art des Auftrags: /);
    const reihen = ["feste Bestellung", "Vertragsrahmen", "angefragt", "Hypothese"].map((w) => t.indexOf(w)).filter((i) => i >= 0);
    expect(reihen).toEqual([...reihen].sort((a, b) => a - b));
    const f = lageFuenfFragen({ liste: l, glieder: [{ nr: 2, gemessen: true, wert: "280,5 Std." }], gelesen: true, art: t });
    expect(f[0].antwort).toContain(t);
    expect(lageFuenfFragen({ liste: l, glieder: [], gelesen: true }).find((x) => x.nr === 1).antwort).toContain("Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen");
  });
  it("la lecture : lecteur injecté, sinon porte V2 vide → « nicht gelesen » (jamais une exception)", async () => {
    expect(await auftragArtLesen()).toEqual({ gelesen: false });
    auftragArtLeserSetzen(async () => ({ gelesen: true, zeilen: [{ projekt_kv_id: "x", auftragsart: "fest" }] }));
    expect((await auftragArtLesen()).gelesen).toBe(true);
  });
});

describe("③ Vertragspriorität (fiche du Planspiel)", () => {
  it("en mots, par projet compté une fois, sans chiffre", () => {
    const z = (id, p) => ({ projekt_kv_id: id, vertragsprioritaet: p });
    expect(prioritaetWort([z("a", 1), z("a", 1), z("b", 3)])).toBe("im Kundenvertrag (Projekte) für alle Projekte hinterlegt");
    expect(prioritaetWort([z("a", 1), z("b", null)])).toBe("im Kundenvertrag (Projekte) für einen Teil der Projekte hinterlegt, sonst nicht hinterlegt");
    expect(prioritaetWort([z("a", null), z("b", 0)])).toBe("im Kundenvertrag (Projekte) nicht hinterlegt");
    expect(prioritaetWort([])).toBe("keine Projekte angelegt");
    expect(prioritaetWort(null)).toBe("nicht gelesen");
    for (const t of [prioritaetWort([z("a", 1)]), prioritaetWort([z("a", 1), z("b", null)])]) expect(t).not.toMatch(/\d/);
  });
  it("la lecture : RPC refusée ou client absent → « nicht gelesen » ; fiche : AUS = texte d'hier, AN = mot lu", async () => {
    expect(await prioritaetLesen({ laden: async () => ({ supabase: { rpc: async () => ({ error: { code: "42501" } }) } }) })).toBe("nicht gelesen");
    expect(await prioritaetLesen({ laden: async () => { throw new Error("weg"); } })).toBe("nicht gelesen");
    expect(await prioritaetLesen({ laden: async () => ({ supabase: { rpc: async () => ({ data: [{ projekt_kv_id: "a", vertragsprioritaet: 2 }] }) } }) }))
      .toBe("im Kundenvertrag (Projekte) für alle Projekte hinterlegt");
    const aus = await ficheVertragLesen({ an: (k) => k === "planspiel:fiche_vertrag_1221" });
    expect(aus.prioritaet).toBe(PRIORITAET_TEXT);
    let n = 0;
    const aus2 = await ficheVertragLesen({ an: (k) => k === "planspiel:fiche_vertrag_1221", prioritaetLeser: async () => { n++; return "x"; } });
    expect([aus2.prioritaet, n]).toEqual([PRIORITAET_TEXT, 0]);
    const an = await ficheVertragLesen({ an: (k) => k === "planspiel:fiche_vertrag_1221" || k === K, prioritaetLeser: async () => "im Kundenvertrag (Projekte) nicht hinterlegt" });
    expect(an.prioritaet).toBe("im Kundenvertrag (Projekte) nicht hinterlegt");
  });
});

describe("④ Stand der Lose", () => {
  it("PilotPult (lecture) : lu → le Stand, sinon « nicht hinterlegt » ; non lu → « nicht gelesen » ; lignes hors concept ignorées", async () => {
    const m = losStandTexte([{ los: "L0", stand: "geprueft", nachweis: " Sechs Versuche nachgestellt " }, { los: "L1", stand: "in_arbeit" }, { los: "L8", stand: "offen" }, { los: "L2", stand: "fertig" }]);
    expect(losStandText(m, "L0")).toBe("geprüft (vor dem Ausweiten) · Sechs Versuche nachgestellt");
    expect(losStandText(m, "L1")).toBe("in Arbeit");
    expect(losStandText(m, "L2")).toBe("nicht hinterlegt");
    expect(losStandText(null, "L0")).toBe("nicht gelesen");
    expect(losStandTexte(null)).toBe(null);
    expect(await losStandLesen({ laden: async () => ({ supabase: { from: () => ({ select: async () => ({ error: { code: "42501" } }) }) } }) })).toBe(null);
    expect(await losStandLesen({ laden: async () => ({ supabase: { from: () => ({ select: async () => ({ data: [{ los: "L3", stand: "offen" }] }) }) } }) })).toEqual([{ los: "L3", stand: "offen" }]);
  });
  it("écran Pilot (saisie) : huit Lose du concept 17.1, quatre Stände, lignes hors concept ignorées", () => {
    expect(LOSE.map(([l]) => l)).toEqual(["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7"]);
    const k = losKarte([{ los: "L5", stand: "geliefert", nachweis: "" }, { los: "L9", stand: "offen" }, { los: "L1", stand: "?" }]);
    expect([...k.entries()]).toEqual([["L5", { stand: "geliefert", nachweis: null }]]);
    expect(standText("geprueft")).toBe("geprüft (vor dem Ausweiten)");
    expect(standText(undefined)).toBe("nicht hinterlegt");
  });
});

describe("⑤ Projekte : Art et priorité d'un projet", () => {
  it("la ligne à écrire garde l'autre valeur ; hors concept refusé ; vide = null", () => {
    const alt = auftragAusZeile({ auftragsart: "rahmen", vertragsprioritaet: 2 });
    expect(alt).toEqual({ art: "rahmen", prioritaet: 2, artText: "Vertragsrahmen", prioritaetText: "Priorität 2" });
    expect(zeileZumSchreiben("probe-a", alt, { art: "fest" })).toEqual({ ok: true, zeile: { projekt_kv_id: "probe-a", auftragsart: "fest", vertragsprioritaet: 2 } });
    expect(zeileZumSchreiben("probe-a", alt, { prioritaet: null })).toEqual({ ok: true, zeile: { projekt_kv_id: "probe-a", auftragsart: "rahmen", vertragsprioritaet: null } });
    expect(zeileZumSchreiben("probe-a", null, { art: "Festpreis" }).ok).toBe(false);
    expect(zeileZumSchreiben("probe-a", null, { prioritaet: 0 }).ok).toBe(false);
    expect(zeileZumSchreiben(" ", null, {}).ok).toBe(false);
    expect(auftragAusZeile(null)).toEqual({ art: null, prioritaet: null, artText: "nicht hinterlegt", prioritaetText: "nicht hinterlegt" });
    expect([artText("hypothese"), prioritaetText(1), prioritaetText(100)]).toEqual(["Hypothese", "Priorität 1 (höchste)", "nicht hinterlegt"]);
    expect(refusText({ code: "42501" })).toMatch(/kein Recht/);
    expect(refusText({ code: "23514" })).toMatch(/nicht erlaubt/);
    expect(refusText(new Error("x"))).toMatch(/keine Verbindung/);
  });
  it("lecture et écriture par un client injecté (rien ne part vers une vraie base)", async () => {
    const ecrit = [];
    const fake = (lesen) => ({ from: (t) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => lesen }) }),
      upsert: async (z, o) => { ecrit.push({ t, z, o }); return { error: null }; },
    }) });
    auftragClientSetzen(fake({ data: null, error: null }));
    expect(await auftragLesen("probe-a")).toEqual({ ok: true, wert: auftragAusZeile(null) });
    expect(await vertragsdatenSpeichern("probe-a", auftragAusZeile(null), { art: "angefragt" })).toEqual({ ok: true, wert: auftragAusZeile({ auftragsart: "angefragt" }) });
    expect(ecrit).toEqual([{ t: "projekt_auftrag", z: { projekt_kv_id: "probe-a", auftragsart: "angefragt", vertragsprioritaet: null }, o: { onConflict: "projekt_kv_id" } }]);
    auftragClientSetzen(fake({ data: null, error: { code: "42501" } }));
    expect((await auftragLesen("probe-a")).ok).toBe(false);
    auftragClientSetzen({ from: () => ({ upsert: async () => ({ error: { code: "42501" } }) }) });
    expect(await vertragsdatenSpeichern("probe-a", null, { art: "fest" })).toEqual({ ok: false, text: refusText({ code: "42501" }) });
  });
});
