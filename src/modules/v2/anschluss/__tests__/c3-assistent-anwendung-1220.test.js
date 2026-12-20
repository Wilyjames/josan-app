// Lot c3/v2-assistent-anwendung-1220 — concept 15.3 (l. 1172, 15-26) : « Avant tout geste réel, le même circuit d'autorisation que dans l'écran métier s'applique. »
// AUS : IDENTITÉ (mitAnwendung rend le même objet) et JSON identique à l'exécution entre clé absente (référence, même processus), « aus », « AN » et lecteur illisible.
// AN : la demande d'application passe par anwendungPruefen (→ gesteZulaessig), le résultat est dit, rien n'est exécuté, aucun nom de clé à l'écran.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Antworten, V2_DOMAENE } from "../assistent.js";
import { anwendungPruefen, frageTyp } from "../../gedaechtnis/assistent.js";
import { MEISTER, domaeneSchluessel } from "../../autonomie/zulaessigkeit.js";
import { mitAnwendung, anwendungAn, gesteAusFrage, seiteAusWelt, lageAusWelt, pruefen, grundText, ANWENDUNG_SCHALTER, SCHALTER_GRUND } from "../assistentAnwendung1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

let aktuell = null;
const karte = (k) => { aktuell = k; schalterLeserSetzen(() => k); };
// Référence « avant » = la MÊME fonction, clé du lot absente, le reste de la carte inchangé : calculée à l'exécution, rien de figé.
const ohneLot = (f) => { const k = aktuell; const sans = k ? Object.fromEntries(Object.entries(k).filter(([n]) => n !== ANWENDUNG_SCHALTER)) : null; schalterLeserSetzen(sans ? () => sans : null); try { return f(); } finally { schalterLeserSetzen(k ? () => k : null); } };
afterEach(() => { aktuell = null; schalterLeserSetzen(null); });

const DI_MITTAG = Date.parse("2026-12-15T11:00:00Z");
const welt = (extra = {}, s = echtStand()) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG), ...extra });
const ANWENDEN = ["Mach das jetzt: Baustelle annehmen", "Bitte trag die Schichten ein", "Jetzt ausführen: Fahrer fällt aus, ersetzen"];
const ALLE = [...ANWENDEN, "Welche Schichten sind diese Woche nicht möglich?", "Als Übung: Baustelle annehmen", "Personal einstellen?", "Mach: Personal einstellen"];
const json = (texte, w = welt()) => JSON.stringify(texte.map((text) => v2Antworten({ text }, w)));
const SELBST = { global: 2, bereiche: [{ bereich: "planung", stufe: 4, wirksam: 4 }, { bereich: "projekte", stufe: 5, wirksam: 2 }] };
const TECH = /[a-z0-9]+:[a-z0-9_]+_1\d{3}|zwilling_|autopilot|\b\d{14}\b|\.jsx?\b/i;
const texteVon = (a) => [a.kopf, ...a.zeilen.map((z) => z.text)].join("\n");

describe("AUS = octet de la prod", () => {
  for (const extra of [{}, { selbst: SELBST }]) for (const basis of [{}, { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an" }]) {
    it(`welt ${Object.keys(extra).join(",") || "—"} · carte ${Object.keys(basis).length} clés : absente, « aus », « AN » → même JSON (référence calculée à l'exécution)`, () => {
      karte({ ...basis }); const absent = json(ALLE, welt(extra));
      karte({ ...basis, [ANWENDUNG_SCHALTER]: "aus" }); expect(json(ALLE, welt(extra))).toBe(absent);
      karte({ ...basis, [ANWENDUNG_SCHALTER]: "AN" }); expect(json(ALLE, welt(extra))).toBe(absent);
    });
  }
  it("lecteur de clés illisible : même JSON que sans carte", () => {
    const absent = json(ALLE);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(json(ALLE)).toBe(absent);
  });
  it("la clé est AUS par défaut ; mitAnwendung rend le MÊME objet (identité) et ne lit pas la carte", () => {
    expect(anwendungAn()).toBe(false);
    const a = { gemessen: true, kopf: "k", zeilen: [] };
    let gelesen = 0; const k = () => { gelesen += 1; return {}; };
    expect(mitAnwendung(a, "anwendung", null, { karte: k })).toBe(a);
    expect(mitAnwendung(a, "anwendung", null, { karte: k }, () => false)).toBe(a);
    expect(mitAnwendung(a, "anwendung", null, { karte: k }, () => { throw new Error("x"); })).toBe(a);
    expect(gelesen).toBe(0);
  });
  it("clé AN : question, exercice ou réponse non mesurée → MÊME objet", () => {
    const a = { gemessen: true, zeilen: [] }, n = { gemessen: false, zeilen: [] };
    for (const absicht of ["frage", "uebung"]) expect(mitAnwendung(a, absicht, null, {}, () => true)).toBe(a);
    expect(mitAnwendung(n, "anwendung", null, {}, () => true)).toBe(n);
  });
  it("clé AN : une question ou un exercice donnent le même JSON que clé absente", () => {
    karte({ [ANWENDUNG_SCHALTER]: "an" });
    for (const text of ["Welche Schichten sind diese Woche nicht möglich?", "Als Übung: Baustelle annehmen"]) expect(JSON.stringify(v2Antworten({ text }, welt()))).toBe(JSON.stringify(ohneLot(() => v2Antworten({ text }, welt()))));
  });
  it("clé AN, profil sans la vue « plan » : même refus que la prod (rien de nouveau)", () => {
    karte({ [ANWENDUNG_SCHALTER]: "an" });
    const w = welt({ leser: { profil: "mitarbeiter", gelesen: true, darf: { plan: false } } });
    for (const text of ANWENDEN) expect(JSON.stringify(v2Antworten({ text }, w))).toBe(JSON.stringify(ohneLot(() => v2Antworten({ text }, w))));
  });
  it("le lecteur du domaine (enveloppe mitRahmenLeser) rend le même JSON, clé absente ou « aus »", () => {
    const f = () => JSON.stringify(ALLE.map((text) => V2_DOMAENE.leser({ text }, welt())));
    const absent = f(); karte({ [ANWENDUNG_SCHALTER]: "aus" }); expect(f()).toBe(absent);
  });
});

describe("AN : le même contrôle que l'écran métier, le résultat dit, rien exécuté (15-26)", () => {
  it("réglages Selbstständigkeit non fournis par l'hôte : « nicht freigegeben », « Stufe nicht gelesen », renvoi au Wochenplan", () => {
    karte({ [ANWENDUNG_SCHALTER]: "an" });
    for (const text of ANWENDEN) {
      const a = v2Antworten({ text }, welt()), v = ohneLot(() => v2Antworten({ text }, welt()));
      expect(v.kopf).toMatch(/Ausführen kann ich das nicht: du entscheidest im Wochenplan\.$/);
      expect(a.kopf).toBe(v.kopf.replace(" Ausführen kann ich das nicht: du entscheidest im Wochenplan.", " Ausführen kann ich das nicht. Prüfung wie im Fachbildschirm: nicht freigegeben. Ausführen kann nur eine Person im Wochenplan."));
      expect(a.zeilen.slice(0, v.zeilen.length)).toEqual(v.zeilen);
      expect(a.zeilen).toContainEqual({ text: "Prüfung wie im Fachbildschirm: nicht freigegeben", ziel: v.ziel });
      expect(a.zeilen).toContainEqual({ text: "Grund: Stufe nicht gelesen" });
      expect(a.zeilen).toContainEqual({ text: `Grund: ${SCHALTER_GRUND}` });
      expect(a.zeilen[a.zeilen.length - 1]).toEqual({ text: "Nichts wird umgangen: im Wochenplan entscheidet eine Person.", ziel: v.ziel });
      expect(a.anwendung).toMatchObject({ erlaubt: false, ausgefuehrt: false });
      expect(a.rahmen).toEqual(v.rahmen);
      expect(a.rahmen.ausgefuehrt).toBe(false);
      expect(texteVon(a)).not.toMatch(TECH);
    }
  });
  it("le résultat est EXACTEMENT celui de anwendungPruefen sur la même lage (même circuit), pour 4 cartes", () => {
    const cartes = [{}, { [MEISTER]: "an" }, { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an" }, { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an", "zwilling:stufe5_1213": "an" }];
    for (const c of cartes) for (const extra of [{}, { selbst: SELBST }]) {
      const k = { ...c, [ANWENDUNG_SCHALTER]: "an" }; karte(k);
      const L = { profil: "chefin", gelesen: true, darf: { plan: true } };
      const w = welt({ ...extra, leser: L });
      for (const text of ANWENDEN) {
        const a = v2Antworten({ text }, w);
        const ungelesen = a.rahmen.fehlendeDaten.map((x) => x.replace(/ nicht gelesen$/, ""));
        const direkt = anwendungPruefen("anwendung", gesteAusFrage(frageTyp(text)), lageAusWelt({ welt: w, L, ungelesen, karte: () => k }));
        expect(a.anwendung.erlaubt).toBe(direkt.erlaubt);
        expect(a.anwendung.gruende).toEqual([...new Set(direkt.pruefung.blockaden.map(grundText).filter(Boolean))]);
        expect(a.anwendung.ausgefuehrt).toBe(false);
        expect(direkt.ausgefuehrt).toBe(false);
      }
    }
  });
  it("contrôle complet freigegeben (toutes les conditions LUES) : dit « freigegeben », toujours rien exécuté", () => {
    const k = { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an" };
    const lage = lageAusWelt({ welt: welt({ selbst: SELBST }), L: { profil: "chefin", gelesen: true, darf: { plan: true } }, ungelesen: [], karte: () => k });
    const r = pruefen(frageTyp("Bitte trag die Schichten ein"), lage);
    expect(r).toEqual({ erlaubt: true, ausgefuehrt: false, gruende: [] });
    expect(anwendungPruefen("anwendung", gesteAusFrage(null), lage).erlaubt).toBe(true);
    const a = mitAnwendung({ gemessen: true, kopf: "K. Ausführen kann ich das nicht: du entscheidest im Wochenplan.", zeilen: [], ziel: { view: "plan" } }, "anwendung", null,
      { welt: welt({ selbst: SELBST }), L: { profil: "chefin", gelesen: true, darf: { plan: true } }, ungelesen: [], karte: () => k }, () => true);
    expect(a.kopf).toBe("K. Ausführen kann ich das nicht. Prüfung wie im Fachbildschirm: freigegeben. Ausführen kann nur eine Person im Wochenplan.");
    expect(a.zeilen.map((z) => z.text)).toEqual(["Prüfung wie im Fachbildschirm: freigegeben", "Freigegeben heißt nicht ausgeführt: du startest den Schritt im Wochenplan selbst."]);
    expect(a.anwendung.ausgefuehrt).toBe(false);
  });
  it("un chantier à accepter engage le client : annonce et délai d'opposition exigés (plus strict, jamais débloqué)", () => {
    const k = { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an" };
    const lage = lageAusWelt({ welt: welt({ selbst: SELBST }), L: { profil: "chefin", gelesen: true, darf: { plan: true } }, ungelesen: [], karte: () => k });
    const r = pruefen(frageTyp("Mach das jetzt: Baustelle annehmen"), lage);
    expect(r.erlaubt).toBe(false);
    expect(r.gruende).toEqual(["Kunde oder nicht umkehrbar: erst ankündigen, dann 24 Std. Widerspruchsfrist"]);
  });
  it("sources non lues, droits non lus, profil sans droit : chacun bloque", () => {
    const k = { [MEISTER]: "an", [domaeneSchluessel("plan")]: "an" };
    const w = welt({ selbst: SELBST });
    expect(pruefen(null, lageAusWelt({ welt: w, L: { profil: "chefin", gelesen: true, darf: { plan: true } }, ungelesen: ["Verfügbarkeit"], karte: () => k })).gruende).toEqual(["Quelle nicht gelesen: Verfügbarkeit"]);
    expect(pruefen(null, lageAusWelt({ welt: w, L: null, ungelesen: [], karte: () => k })).gruende).toEqual(["Recht nicht gelesen"]);
    expect(pruefen(null, lageAusWelt({ welt: w, L: { profil: "x", gelesen: true, darf: { plan: false } }, ungelesen: [], karte: () => k })).gruende).toEqual(["Der Verantwortliche hat dafür kein Recht", "Wer ausführt, hat dafür kein Recht"]);
    expect(pruefen(null, lageAusWelt({ welt: w, L: { profil: "chefin", gelesen: true, darf: { plan: true } }, ungelesen: [], karte: () => ({}) })).gruende).toEqual(["Schalter nicht gelesen"]);
  });
  it("jamais Projekte : le geste est toujours du domaine « plan », le réglage Projekte n'est pas lu pour lui", () => {
    for (const text of [...ANWENDEN, "Mach: Projekt anlegen"]) expect(gesteAusFrage(frageTyp(text)).domaene).toBe("plan");
    expect(seiteAusWelt({ selbst: SELBST })).toEqual({ global: 2, planung: 4, projekte: 5 });
    expect(seiteAusWelt({})).toBeNull(); expect(seiteAusWelt({ selbst: { fehler: "x" } })).toBeNull(); expect(seiteAusWelt({ selbst: {} })).toBeNull();
  });
  it("aucun nom de clé à l'écran : les blocages « Schalter » sont dits sans leur nom", () => {
    expect(grundText({ code: "meister_aus", text: `Hauptschalter ${MEISTER} ist aus` })).toBe(SCHALTER_GRUND);
    expect(grundText({ code: "x", text: "Quelle a:b_1214 fehlt" })).toBe("Ein weiterer Grund (nicht anzeigbar)");
    expect(grundText({ code: "stufe_nicht_gelesen", text: "Stufe nicht gelesen" })).toBe("Stufe nicht gelesen");
  });
  it("aucune écriture, aucun réseau, aucune porte d'exécution : le module est pur", () => {
    const src = readFileSync(new URL("../assistentAnwendung1220.js", import.meta.url), "utf8");
    expect(/fetch|supabase|localStorage|sessionStorage|insert|update\(|upsert|rpc\(|ausfuehren\(|starten\(|setzen\(|from "\.\.\/ausfuehrung/.test(src)).toBe(false);
  });
});
