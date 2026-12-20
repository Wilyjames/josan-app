// ============================================================
//  BANC · NETZ « oui les 7 » (M9, 30.11.2026) — la propriétaire a répondu ELLE-MÊME en session M9 (≈ 07:45Z) :
//  « 1 oui les 7 ». Le schutz « paie » est retiré de S05, S08, S09, F01, F02, R37 et B05 (commit 619cd38d36) ;
//  S06 (nom possible dans l'objet) et F19 (doublon de S48) le gardent. S11 Auslagen : HORS APP.
//   ① chacun des 7 : plus de schutz « paie » (S09 garde « geld ») ; décidé à 1 → 1 ; à 0 → 0 ; à 3 → ramené à 1 ;
//   ② sa VRAIE source, inventée : côté app (le fait avec son art), une seule proposition au niveau 1 ; dans
//      `netzLauf` (le passage serveur), AU PLUS une ligne au niveau 1 — et pour S05, S08, S09 (G1) aucune : la lage
//      ne porte pas l'art ; R37 ne porte que `au-eingegangen:<id>` ; B05 ne clôt qu'un dossier de même clé ;
//   ③ aucune ligne ne porte un nom ou un montant ; témoin : un nom ou un montant plantés se verraient ;
//   ④ S06 et F19 : schutz « paie », niveau 0 quel que soit le réglage, aucune ligne même décidés à 3 ;
//   ⑤ S11 : `ausserhalb` posé ; plus AUCUNE entrée ouverte dans FEHLENDE_SIGNALE.
//  ROUGE sur 2adceeabe0 (les 7 y portent « paie », S11 y est ouvert), VERT sur la pointe.
//  DONNÉES INVENTÉES. Aucun nom réel, aucun montant.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { netzLauf } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE, FEHLENDE_SIGNALE } from "../drahtVorschlaege.js";
import { verdrahten, reaktion, stufeVon, STUFE, SCHUTZ, STUFE_FREIGEGEBEN } from "../verdrahtungKern.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const FIX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"));
const ABLAEUFE = FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte }));
const SIEBEN = ["S05", "S08", "S09", "F01", "F02", "R37", "B05"];
const G1 = ["S05", "S08", "S09"];   // serverPruefbar: false — la lage ne dit pas l'art de la demande
const BLEIBEN = ["S06", "F19"];
const draht = (id) => DRAHT_VORSCHLAEGE.find((d) => d.id === id);
const MONTANT = /\b(betrag\w*|netto|brutto|summe|gehalt|stundensatz|stundenlohn|lohnsatz|zuschlag\w*|preis|kosten|euro)\b|€|\d+[.,]\d{2}\b/i;
const DIAGNOSE = /diagnos|icd|befund|krankheit|symptom/i;
const ID = "(a\\d{10,16}|[a-z0-9]{7})";   // id de demande : « a<ms> » (App.jsx) ou uid() (lib/format.js)

// Les VRAIES sources, inventées, à la forme de l'app. `app` : le fait tel que l'app le connaît (avec l'art) ;
// `lage` : ce que la lage serveur rend (Glocke = type + id ; dossiers funktion_folge).
const QUELLE = {
  S05: { app: { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:a1764572400000:p:einsatzleiter", art: "krank" },
    lage: { glocken: [{ typ: "antrag_neu", objekt: "antrag:a1764572400000:p:einsatzleiter" }] } },
  S08: { app: { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:q7w2e9r", art: "urlaub" },
    lage: { glocken: [{ typ: "antrag_neu", objekt: "antrag:q7w2e9r" }] } },
  S09: { app: { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:k3j9x2a:lohn", art: "vorschuss" },
    lage: { glocken: [{ typ: "antrag_neu", objekt: "antrag:k3j9x2a:lohn" }] } },
  F01: { app: { quelle: "ende", typ: "arbeitsunfall", objekt: "unfall_k3j9x2a" },
    lage: { dossiers: [{ id: "funktion_folge:arbeitsunfall:unfall_k3j9x2a", modell: "arbeitsunfall", anlass: "unfall_k3j9x2a",
      schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }] }] } },
  F02: { app: { quelle: "ende", typ: "urlaub_antrag", objekt: "antrag_q7w2e9r" },
    lage: { dossiers: [{ id: "funktion_folge:urlaub_antrag:antrag_q7w2e9r", modell: "urlaub_antrag", anlass: "antrag_q7w2e9r",
      schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }] }] } },
  R37: { app: { quelle: "glocke", typ: "au_eingegangen", objekt: "au-eingegangen:a1764572400000" },
    lage: { glocken: [{ typ: "au_eingegangen", objekt: "au-eingegangen:a1764572400000" }] } },
  B05: { app: { quelle: "glocke", typ: "urlaub_storniert", objekt: "urlaub-storno:a1764572400000" },
    lage: { glocken: [{ typ: "urlaub_storniert", objekt: "urlaub-storno:a1764572400000" }],
      dossiers: [{ id: "funktion_folge:urlaub_antrag:urlaub_storno_a1764572400000", modell: "urlaub_antrag",
        anlass: "urlaub_storno_a1764572400000", schritte: [{ nr: 1, stand: "offen" }] }] } },
};
const ZIEL = { S05: ["starten", "abwesenheit_ersatz"], S08: ["starten", "urlaub_antrag"], S09: ["starten", "vorschuss"],
  F01: ["starten", "abwesenheit_ersatz"], F02: ["starten", "abwesenheit_ersatz"], R37: ["melden", "abwesenheit_ersatz"],
  B05: ["beenden", "urlaub_antrag"] };
// la forme d'une ligne : seulement le type et l'id (jamais un texte, un nom ou un montant)
const FORM = {
  S05: new RegExp(`^antrag_neu:antrag:${ID}:p:[a-z_]+$`), S08: new RegExp(`^antrag_neu:antrag:${ID}$`),
  S09: new RegExp(`^antrag_neu:antrag:${ID}:lohn$`), F01: /^arbeitsunfall:unfall_[a-z0-9]{7}$/, F02: new RegExp(`^urlaub_antrag:antrag_${ID}$`),
  R37: new RegExp(`^au_eingegangen:au-eingegangen:${ID}$`), B05: new RegExp(`^urlaub_storniert:urlaub-storno:${ID}$`),
};

const D1 = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
const mit = (id, stufe) => D1.map((e) => (e.draht_id === id ? { ...e, stufe } : e));
const lauf = (id, stufe, lageTeil = QUELLE[id].lage, vorschlaege = DRAHT_VORSCHLAEGE) => netzLauf({ lage: { heute: "2026-12-01", feiertage: [],
  funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE, entscheidungen: mit(id, stufe), glocken: [], ereignisse: [], dossiers: [], ...lageTeil },
register: KERN.register, vorschlaege });
const zeilenVon = (id, stufe, ...rest) => lauf(id, stufe, ...rest).zeilen.filter((z) => z.draht_id === id).map((z) => ({ ...z }));
const app = (id, stufe, fakt = QUELLE[id].app) => {
  const v = verdrahten({ funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE, draehte: [draht(id)], register: KERN.register });
  return reaktion(v, fakt, { einstellungen: { [id]: stufe }, laufend: [] }).vorschlaege.filter((p) => p.draht === id);
};

describe("① les 7 : sans schutz « paie », niveau 1 sur décision, jamais plus", () => {
  it("aucun des 7 ne porte « paie » ; S09 garde « geld » ; les autres n'ont plus de schutz", () => {
    expect(SCHUTZ.paie).toBe(STUFE.AUS);
    expect(STUFE_FREIGEGEBEN).toBe(STUFE.VORSCHLAGEN);
    for (const id of SIEBEN) expect(draht(id), id).toBeTruthy();
    for (const id of SIEBEN) expect(draht(id).schutz || [], id).not.toContain("paie");
    expect(draht("S09").schutz).toEqual(["geld"]);
    for (const id of SIEBEN.filter((x) => x !== "S09")) expect("schutz" in draht(id), id).toBe(false);
  });
  for (const id of SIEBEN) {
    it(`${id} : décidé à 1 → 1 ; à 0 → 0 ; à 3 → ramené à 1`, () => {
      expect(stufeVon(draht(id), { [id]: 1 }).stufe, id).toBe(STUFE.VORSCHLAGEN);
      expect(stufeVon(draht(id), { [id]: 0 }).stufe, id).toBe(STUFE.AUS);
      const drei = stufeVon(draht(id), { [id]: 3 });
      expect(drei.stufe, id).toBe(STUFE.VORSCHLAGEN);
      expect(drei.gruende, id).toEqual(id === "S09" ? ["schutz:geld"] : ["nicht_freigegeben"]);
    });
  }
});

describe("② la vraie source : une proposition au niveau 1, au plus une ligne au serveur", () => {
  for (const id of SIEBEN) {
    it(`${id} : côté app, ${QUELLE[id].app.quelle}:${QUELLE[id].app.typ} → ${ZIEL[id].join(" ")} au niveau 1 ; à 0, rien`, () => {
      for (const st of [1, 3]) {
        const p = app(id, st);
        expect(p.map((x) => [x.tun, x.ablauf]), `${id}@${st}`).toEqual([ZIEL[id]]);
        if (p[0].tun !== "melden") expect(p[0].stufe, `${id}@${st}`).toBe(STUFE.VORSCHLAGEN);
        expect(p[0].anlass, id).toMatch(FORM[id]);
      }
      expect(app(id, 0), id).toEqual([]);
    });
    it(`${id} : dans netzLauf, au plus une ligne, au niveau 1 ; à 0, aucune`, () => {
      for (const st of [1, 3]) {
        const z = zeilenVon(id, st);
        expect(z.length, `${id}@${st}`).toBeLessThanOrEqual(1);
        for (const l of z) expect(l.stufe, id).toBe(STUFE.VORSCHLAGEN);
        if (G1.includes(id)) expect(z, id).toEqual([]);
        else expect(z.map((l) => [l.tun, l.ablauf_id]), id).toEqual([ZIEL[id]]);
      }
      expect(zeilenVon(id, 0), id).toEqual([]);
    });
  }
  it("S05, S08, S09 (G1) : la lage serveur ne porte pas l'art — même si le filtre G1 tombait, rien ne sortirait", () => {
    for (const id of G1) {
      expect(draht(id).serverPruefbar, id).toBe(false);
      // sans G1 (copie de banc), la Glocke de la lage, SANS art : S05 et S09 (à `art`) ne répondent pas
      const ohneG1 = DRAHT_VORSCHLAEGE.map((d) => (d.id === id ? { ...d, serverPruefbar: undefined } : d));
      const z = zeilenVon(id, 1, QUELLE[id].lage, ohneG1);
      if (draht(id).art) expect(z, id).toEqual([]);
      // et même une lage qui porterait l'art ne passe pas G1 : le lien du code n'est pas lu au serveur
      const glocken = QUELLE[id].lage.glocken.map((g) => ({ ...g, art: QUELLE[id].app.art }));
      expect(zeilenVon(id, 1, { glocken }), id).toEqual([]);
    }
  });
  it("R37 : la ligne ne porte que le fait « au-eingegangen:<id> », sans nom ni diagnostic ; l'émetteur ne met que l'id", () => {
    const [z] = zeilenVon("R37", 1);
    expect(z).toEqual({ tun: "melden", ablauf_id: "abwesenheit_ersatz", nr: 1, anlass: "au_eingegangen:au-eingegangen:a1764572400000",
      quelle: "glocke:au_eingegangen", draht_id: "R37", stufe: 1 });
    expect(JSON.stringify(z).match(DIAGNOSE)).toBe(null);
    expect(lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx")).toMatch(/typ: "au_eingegangen",\s*prioritaet: "info", id: "au-eingegangen:" \+ f\.id,/);
    expect(lies("src/modules/abwesenheit/components/MaAuNachreichen.jsx")).toMatch(/typ: "au_eingegangen",\s*prioritaet: "info", id: "au-eingegangen:" \+ antrag\.id,/);
  });
  it("B05 ne clôt presque rien : un dossier ouvert sous « antrag:<id> » (le départ S08) n'est pas clos", () => {
    const lage = { glocken: QUELLE.B05.lage.glocken, dossiers: [{ id: "funktion_folge:urlaub_antrag:antrag_a1764572400000",
      modell: "urlaub_antrag", anlass: "antrag_a1764572400000", schritte: [{ nr: 1, stand: "offen" }] }] };
    expect(zeilenVon("B05", 1, lage)).toEqual([]);
    expect(zeilenVon("B05", 1, { glocken: QUELLE.B05.lage.glocken })).toEqual([]);   // aucun dossier : rien à clore
  });
  it("F01 et F02 : la condition n'est pas jugée au serveur, elle accompagne la proposition (montrée à la GF)", () => {
    expect(draht("F01").wenn).toBe("arbeitsunfähig");
    expect(draht("F02").wenn).toBe("genehmigt und Schichten geplant");
    for (const id of ["F01", "F02"]) expect(app(id, 1)[0].wenn, id).toBe(draht(id).wenn);
  });
  it("tous les 7 décidés à 1, toutes leurs sources à la fois : au plus une ligne chacun, toute ligne ≤ 1", () => {
    const ent = D1.map((e) => (SIEBEN.includes(e.draht_id) ? { ...e, stufe: 1 } : e));
    const glocken = SIEBEN.flatMap((id) => QUELLE[id].lage.glocken || []);
    const dossiers = SIEBEN.flatMap((id) => QUELLE[id].lage.dossiers || []);
    const r = netzLauf({ lage: { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE,
      entscheidungen: ent, glocken, ereignisse: [], dossiers }, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    for (const id of SIEBEN) expect(r.zeilen.filter((z) => z.draht_id === id).length, id).toBe(G1.includes(id) ? 0 : 1);
    for (const z of r.zeilen) expect(z.stufe, z.draht_id).toBeLessThanOrEqual(STUFE.VORSCHLAGEN);
    expect(r.zeilen.filter((z) => BLEIBEN.includes(z.draht_id))).toEqual([]);
  });
});

describe("③ aucun nom, aucun montant", () => {
  it("chaque proposition (app) et chaque ligne (serveur) : la forme stricte, ni montant ni diagnostic, les seules clés", () => {
    for (const id of SIEBEN) {
      for (const p of app(id, 1)) {
        expect(p.anlass, id).toMatch(FORM[id]);
        expect(JSON.stringify(p).match(MONTANT), id).toBe(null);
      }
      for (const z of zeilenVon(id, 1)) {
        expect(z.anlass, id).toMatch(FORM[id]);
        expect(JSON.stringify(z).match(MONTANT), id).toBe(null);
        expect(JSON.stringify(z).match(DIAGNOSE), id).toBe(null);
        expect(Object.keys(z).sort(), id).toEqual(["ablauf_id", "anlass", "draht_id", "nr", "quelle", "stufe", "tun"]);
      }
    }
  });
  it("les 7 lignes du code ne lisent aucun montant", () => {
    const zeilen = lies("src/lib/zwilling/drahtVorschlaege.js").split("\n").filter((l) => /^\s*[smb]\("(S05|S08|S09|F01|F02|R37|B05)"/.test(l));
    expect(zeilen.length).toBe(7);
    for (const l of zeilen) expect(l.replace(/\/\/.*$/, "").match(MONTANT), l).toBe(null);
  });
  it("témoin : un nom planté dans l'objet se verrait (la forme le refuse) ; un montant planté aussi", () => {
    const nom = zeilenVon("R37", 1, { glocken: [{ typ: "au_eingegangen", objekt: "au-eingegangen:Erika Beispiel" }] });
    expect(nom.length).toBe(1);
    expect(nom[0].anlass).toContain("Erika_Beispiel");
    expect(nom[0].anlass).not.toMatch(FORM.R37);
    const [p] = app("B05", 1, { ...QUELLE.B05.app, objekt: "urlaub-storno:Erika Beispiel" });
    expect(p.anlass).toContain("Erika Beispiel");
    expect(p.anlass).not.toMatch(FORM.B05);
    const geld = zeilenVon("R37", 1, { glocken: [{ typ: "au_eingegangen", objekt: "au-eingegangen:betrag_120.50" }] });
    expect(geld.length).toBe(1);
    expect(JSON.stringify(geld[0]).match(MONTANT)).not.toBe(null);
  });
});

describe("④ S06 et F19 : toujours coupés", () => {
  it("schutz « paie », niveau 0 quel que soit le réglage", () => {
    for (const id of BLEIBEN) {
      expect(draht(id).schutz, id).toContain("paie");
      for (const st of [0, 1, 2, 3]) expect(stufeVon(draht(id), { [id]: st }).stufe, `${id}@${st}`).toBe(STUFE.AUS);
    }
    expect(DRAHT_VORSCHLAEGE.filter((d) => (d.schutz || []).includes("paie")).map((d) => d.id)).toEqual(BLEIBEN);
  });
  it("décidés à 3, leur source ne produit aucune ligne", () => {
    const lage = { glocken: [{ typ: "krank_aus_durchfuehrung", objekt: "krank-aus-durchfuehrung:k3j9x2a" }],
      dossiers: [{ id: "funktion_folge:monatsabschluss_lohn:monatlich_2026_11", modell: "monatsabschluss_lohn", anlass: "monatlich_2026_11",
        schritte: [{ nr: 1, stand: "erledigt" }] }] };
    const ent = D1.map((e) => (BLEIBEN.includes(e.draht_id) ? { ...e, stufe: 3 } : e));
    const r = netzLauf({ lage: { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE,
      entscheidungen: ent, ereignisse: [], ...lage }, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect(r.zeilen.filter((z) => BLEIBEN.includes(z.draht_id))).toEqual([]);
    // la copie de banc sans schutz répondrait : c'est bien le schutz qui coupe
    const ohne = DRAHT_VORSCHLAEGE.map((d) => (BLEIBEN.includes(d.id) ? { ...d, schutz: [] } : d));
    const r2 = netzLauf({ lage: { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE,
      entscheidungen: ent, ereignisse: [], ...lage }, register: KERN.register, vorschlaege: ohne });
    expect(r2.zeilen.filter((z) => BLEIBEN.includes(z.draht_id)).map((z) => z.draht_id).sort()).toEqual(["F19", "S06"]);
  });
});

describe("⑤ S11 Auslagen : hors app ; plus aucun signal ouvert", () => {
  it("`ausserhalb` posé sur S11 ; aucune entrée de FEHLENDE_SIGNALE n'est ouverte", () => {
    const s11 = FEHLENDE_SIGNALE.find((f) => f.von === draht("S11").von);
    expect(s11).toBeTruthy();
    expect(s11.ausserhalb).toMatch(/außerhalb der App/);
    expect(s11.geliefert).toBeUndefined();
    expect(FEHLENDE_SIGNALE.filter((f) => !f.geliefert && !f.ausserhalb)).toEqual([]);
  });
});

