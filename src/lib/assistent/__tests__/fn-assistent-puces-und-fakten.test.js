// ============================================================
//  BANC · K3/fn-assistent, reprise « corrige tout » :
//   ① les quatre questions sont ANNONCÉES (puces d'exemple + « Bekannt sind neun Fragen »)
//   ② les faits des procédures sont LUS dans le monde (zeitbefunde, abschluesse,
//      lnState) et non plus tous « nicht geprüft ».
//  Lecture seule : rien n'écrit (voir fn-assistent-die-vier-module-am-schirm).
// ============================================================
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AssistentFrage from "../../../modules/assistent/components/AssistentFrage.jsx";
import { frageStellen, FRAGEN, REFUS } from "../faktenraum.js";
import { formulieren, SATZ } from "../formulierung.js";
import { assistentCtxFuer } from "../assistCtx.js";
import { welt as basisWelt, EINSATZLEITUNG, LN_STATE, MITARBEITER, QUALIS, ANTRAEGE, VERF } from "./s8-welt.js";

const LOHN = { drole: "lohn", person: { name: "Lo Hn" } };
const W = (extra = {}) => basisWelt({ jetzt: new Date(2026, 9, 7, 9, 0, 0), ...extra });
const text = (e) => formulieren(e, "de").saetze.map((s) => s.text).join("\n");
const ZB = (tag, ist) => ({ id: "zb-" + tag, tag, person: { name: "Malik Beispiel", maId: "ma-malik" },
  ort: { weekTag: "KW40", bi: 2, d: 2, pi: 0 }, praesenz: { status: "anwesend" },
  durchfuehrung: { status: "durchgefuehrt" }, ist, korrekturen: [] });

describe("① les quatre questions sont annoncées", () => {
  it("le registre porte les quatre puces, et chaque puce obtient sa réponse", () => {
    const profil = { vergleich: EINSATZLEITUNG, simulation: EINSATZLEITUNG, anomalie: EINSATZLEITUNG, prozedur: LOHN };
    for (const id of ["vergleich", "simulation", "anomalie", "prozedur"]) {
      expect(FRAGEN[id], id).toBeTruthy();
      expect(FRAGEN[id].darf(profil[id]), id).toBeNull();
      const e = frageStellen(FRAGEN[id].beispiel, profil[id], W());
      expect(e.erkannt, id).toBe(true);
      expect(e.frage, id).toBe(id);
      expect(e.refus, id).toBeNull();
    }
  });
  it("le droit de la puce est celui de la réponse : la procédure n'est offerte qu'à qui en a une", () => {
    expect(FRAGEN.prozedur.darf(EINSATZLEITUNG)).toMatchObject({ code: "kein_recht" });
    expect(FRAGEN.prozedur.darf(LOHN)).toBeNull();
    expect(FRAGEN.prozedur.darf({ drole: "lnb" })).toBeNull();
    expect(FRAGEN.prozedur.darf({ drole: "verwaltung" })).toBeNull();
    expect(FRAGEN.vergleich.darf({ drole: null })).toMatchObject({ code: "kein_recht" });
  });
  it("l'écran de l'assistant les montre en puces cliquables (ancre existante)", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, {
      gross: true, kontext: EINSATZLEITUNG, welt: W(), speicher: null, jetzt: new Date(2026, 9, 7, 9) }));
    for (const id of ["vergleich", "simulation", "anomalie"]) {
      expect(html).toContain(FRAGEN[id].beispiel);
    }
    expect(html).not.toContain(FRAGEN.prozedur.beispiel); // Einsatzleitung : pas de procédure
    const lohn = renderToStaticMarkup(createElement(AssistentFrage, {
      gross: true, kontext: LOHN, welt: W(), speicher: null, jetzt: new Date(2026, 9, 7, 9) }));
    expect(lohn).toContain(FRAGEN.prozedur.beispiel);
  });
  it("le texte « Bekannt sind … Fragen » compte les neuf", () => {
    expect(SATZ.bekannt).toMatch(/neun Fragen/);
    expect(REFUS.nicht_erkannt.ausgang).toBe(SATZ.bekannt);
    for (const mot of ["vergleichen", "was wäre wenn", "Auffälligkeiten", "Prozedur"]) expect(SATZ.bekannt).toContain(mot);
  });
});

describe("② les faits des procédures viennent du monde lu", () => {
  const frage = (q, k, w) => frageStellen(q, k, w);
  it("Monatsabschluss : le mois d'avant « jetzt » est lu dans les Zeitbefunde (Ist fehlt → étape offen)", () => {
    const w = W({ zeitbefunde: [ZB("2026-09-30", null)] });
    const e = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(e.antwort.monat).toBe("2026-09");
    const s = e.antwort.stand.schritte.find((x) => x.id === "ist_vollstaendig");
    expect(s.stand).toBe("offen");
    expect(text(e)).toMatch(/Als Nächstes: Ist-Stunden für den Monat vollständig/);
    expect(text(e)).toMatch(/Gelesen für den Monat 2026-09/);
  });
  it("Ist complet → erledigt ; le mois nommé dans la phrase l'emporte", () => {
    const w = W({ zeitbefunde: [ZB("2026-09-30", { von: "07:00", bis: "15:00" }), ZB("2026-10-02", null)] });
    const sept = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(sept.antwort.stand.schritte.find((x) => x.id === "ist_vollstaendig").stand).toBe("erledigt");
    const okt = frage("Monatsabschluss Oktober Schritt für Schritt", LOHN, w);
    expect(okt.antwort.monat).toBe("2026-10");
    expect(okt.antwort.stand.schritte.find((x) => x.id === "ist_vollstaendig").stand).toBe("offen");
  });
  it("aucun Zeitbefund ce mois-là, ou source non lue : l'étape reste NON LUE, jamais « erledigt »", () => {
    for (const zb of [null, [], [ZB("2026-07-01", null)]]) {
      const e = frage("Monatsabschluss Schritt für Schritt", LOHN, W({ zeitbefunde: zb }));
      expect(e.antwort.stand.schritte.find((x) => x.id === "ist_vollstaendig").stand).toBe("nicht_geprueft");
    }
  });
  it("Monat geschlossen : lu dans la carte des clôtures, sinon non lu", () => {
    const zu = frage("Monatsabschluss Schritt für Schritt", LOHN, W({ abschluesse: { "2026-09": { status: "geschlossen" } } }));
    expect(zu.antwort.stand.schritte.find((x) => x.id === "monat_geschlossen").stand).toBe("erledigt");
    const offen = frage("Monatsabschluss Schritt für Schritt", LOHN, W({ abschluesse: { "2026-09": { status: "offen" } } }));
    expect(offen.antwort.stand.schritte.find((x) => x.id === "monat_geschlossen").stand).toBe("offen");
    const nicht = frage("Monatsabschluss Schritt für Schritt", LOHN, W());
    expect(nicht.antwort.stand.schritte.find((x) => x.id === "monat_geschlossen").stand).toBe("nicht_geprueft");
  });
  it("la prochaine étape ouverte offre une NAVIGATION vers une vue du profil, jamais une écriture", () => {
    const w = W({ zeitbefunde: [ZB("2026-09-30", { von: "07:00", bis: "15:00" })],
      abschluesse: { "2026-09": { status: "offen" } },
      prozedurFakten: { "lohn.abweichungen_offen_null": true, "lohn.nachweise_vorbereitet": false } });
    const e = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(text(e)).toMatch(/Als Nächstes: Nachweise des Monats vorbereitet/);
    const g = formulieren(e, "de").gesten;
    expect(g).toEqual([expect.objectContaining({ art: "navigation", ziel: { view: "lohn" } })]);
  });
  it("les faits posés par l'hôte l'emportent sur ceux que le monde laisse lire", () => {
    const w = W({ zeitbefunde: [ZB("2026-09-30", null)], prozedurFakten: { "lohn.ist_stunden_vollstaendig": true } });
    const e = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(e.antwort.stand.schritte.find((x) => x.id === "ist_vollstaendig").stand).toBe("erledigt");
  });
  it("LN et Mitarbeiter : aucun fait n'est inventé, tout reste non lu avec sa source", () => {
    const LNB = { drole: "lnb", person: { name: "Le Na" } };
    const e = frage("LNW vorbereiten Schritt für Schritt", LNB, W({ lnState: LN_STATE }));
    expect(e.antwort.stand.schritte.map((x) => x.stand)).toEqual(Array(5).fill("nicht_geprueft"));
    expect(text(e)).toMatch(/Nicht geprüft/);
  });
});

describe("③ le ctxFuer de l'écran « assistent » : la VRAIE ligne d'App.jsx, extraite du source", () => {
  //  Lignes 5973 et 6167 (les deux hôtes « assistent » de Dispo). Depuis le
  //  tour M1 le contexte vient de lib/assistent/assistCtx.js (le même code que
  //  le Wochenplan) : l'expression est évaluée avec les variables que Dispo
  //  tient. Le détail (Malik à 59 h, deux chemins) est dans
  //  fn-assistent-ein-kontext-zwei-wege.test.js.
  const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
  const ligne = (n) => SRC[n - 1];
  const ausdruck = (n) => { const m = /ctxFuer:(.*?),verfuegbarGelesen:/.exec(ligne(n)); return m ? m[1] : null; };
  const baue = (n) => {
    const data = { stammdaten: { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) }, weeks: W().data.weeks };
    const props = { verf: VERF, qualis: QUALIS };
    const vw = { laedt: false, maDokumente: [], dokumentTypen: [], schulungen: [] };
    const f = ausdruck(n);
    if (!f) return null;
    return new Function("data", "props", "antraege", "vwAssistent", "ukMenueQ", "distMenueQ", "assistentCtxFuer", "notationAssistent", `return (${f});`)(data, props, ANTRAEGE, vw, { isSuccess: true, data: [] }, { isSuccess: true, data: {} }, assistentCtxFuer, { bewertungEreignisse: [] });   // vorschlag-note 07.11 : la ligne lit la notation (V1) ; vide ici, la question du banc ne change pas
  };
  for (const n of [5973, 6167]) {
    it(`ligne ${n} : ctxFuer n'est plus null et « Was wäre wenn » est LU`, () => {
      expect(ligne(n)).toContain("welt={()=>({data,ctxFuer:");
      expect(ligne(n)).not.toContain("ctxFuer:null");
      const ctxFuer = baue(n);
      expect(typeof ctxFuer).toBe("function");
      const e = frageStellen("Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG, W({ ctxFuer, verfuegbarGelesen: false }));
      expect(e.antwort.gemessen).toBe(true);
      expect(e.antwort.ohne).toBe("Adel Muster");
    });
  }
  it("le témoin : avec ctxFuer:null la simulation reste non lue", () => {
    const e = frageStellen("Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG, W({ ctxFuer: null }));
    expect(e.antwort.gemessen).toBe(false);
  });
});
