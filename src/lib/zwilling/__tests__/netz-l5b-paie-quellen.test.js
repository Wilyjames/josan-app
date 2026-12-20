// ============================================================
//  BANC · NETZ L5b (M9, 30.11.2026) — les SOURCES de trois liens de paie (défauts A de la coordination).
//   S05 (Krank) écoutait `antrag_krank` (la démo seule), S09 (Vorschuss) `vorschuss` (jamais émise), B05 (fin d'un
//   Urlaub) `antrag_entfallen` (Vorschuss / Tausch seulement). Ils écoutent désormais les VRAIES cloches :
//   S05 et S09 `antrag_neu` filtrée par l'art (`art`, ajout pur du noyau), B05 `urlaub_storniert`.
//   ① (a) la vraie cloche de la bonne forme est reconnue comme leur source (ROUGE sur bec7b8b69e) ;
//   ② (b) une cloche `antrag_neu` d'une autre art (ou sans art) n'est PAS reconnue ; l'ancienne source non plus ;
//   ③ (c) M9 (30.11) : Inhaberin « oui les 7 » — le schutz « paie » est retiré : décidé à 1 (ou plus), le lien du
//      code propose UNE ligne au niveau 1 pour sa vraie cloche, jamais plus ; au serveur, S05 et S09 restent muets (G1,
//      la lage ne porte pas l'art) et B05 ne clôt qu'un dossier de clé « urlaub_storno_<id> »
//      (hier : le niveau reste 0, avec le schutz « paie », quel que soit le réglage ; aucune ligne au serveur) ;
//   ④ (d) aucun nom, aucun montant dans l'objet : les émetteurs ne mettent que l'id de la demande ;
//   ⑤ le filtre `art` du noyau : un lien sans `art` ne change pas ; un fait sans art ne répond jamais à un lien à `art`.
//  La reconnaissance (①) se prouve sur une COPIE de banc du lien sans schutz (le noyau saute tout lien à 0) :
//  la définition (source, filtre, cible) est celle du code ; depuis « oui les 7 » (30.11), le code n'a plus le schutz
//  « paie » non plus (③ ; S09 garde « geld »).
//  DONNÉES INVENTÉES. Aucun nom.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { netzLauf } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import { verdrahten, reaktion, stufeVon, STUFE, SCHUTZ } from "../verdrahtungKern.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const FIX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"));
const ABLAEUFE = FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte }));
const IDS = ["S05", "S09", "B05"];
const draht = (id) => DRAHT_VORSCHLAEGE.find((d) => d.id === id);
// la copie de banc : la définition du code, sans schutz (pour voir si la source répond) — jamais réinjectée dans le code
const ohneSchutz = (id) => ({ ...draht(id), schutz: [] });
const vVon = (draehte) => verdrahten({ funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE, draehte, register: KERN.register });
const antwort = (draehte, fakt, einstellungen = {}) => reaktion(vVon(draehte), fakt, { einstellungen, laufend: [] }).vorschlaege;
const drahtIds = (vs) => vs.map((p) => p.draht).filter(Boolean).sort();

// des cloches INVENTÉES de la forme réelle (type + id d'objet, comme la lage les rend au serveur ; `art` : l'art de la demande)
const KRANK = { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:a1764572400000:p:einsatzleiter", art: "krank" };
const VORSCHUSS = { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:k3j9x2a:lohn", art: "vorschuss" };
const URLAUB = { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:q7w2e9r", art: "urlaub" };
const STORNO = { quelle: "glocke", typ: "urlaub_storniert", objekt: "urlaub-storno:a1764572400000" };
const QUELLE_FUER = { S05: KRANK, S09: VORSCHUSS, B05: STORNO };
const ZIEL = { S05: ["starten", "abwesenheit_ersatz"], S09: ["starten", "vorschuss"], B05: ["beenden", "urlaub_antrag"] };

describe("① (a) la vraie cloche est reconnue comme leur source", () => {
  for (const id of IDS) {
    it(`${id} : ${QUELLE_FUER[id].typ}${QUELLE_FUER[id].art ? ` (art « ${QUELLE_FUER[id].art} »)` : ""} → ${ZIEL[id].join(" ")}`, () => {
      const v = vVon([ohneSchutz(id)]);
      expect(v.befunde.filter((b) => b.draht === id), id).toEqual([]);   // ni source inconnue, ni cible inconnue
      expect(v.startet.map((d) => d.id), id).toEqual([id]);
      const p = antwort([ohneSchutz(id)], QUELLE_FUER[id]).filter((x) => x.draht === id);
      expect(p.map((x) => [x.tun, x.ablauf]), id).toEqual([ZIEL[id]]);
      expect(p[0].anlass, id).toBe(`${QUELLE_FUER[id].typ}:${QUELLE_FUER[id].objekt}`);
    });
  }
  it("la source du code est la vraie cloche (et plus l'ancienne)", () => {
    expect(draht("S05")).toMatchObject({ von: "glocke:antrag_neu", art: "krank", nach: "abwesenheit_ersatz", wirkung: "startet" });
    expect(draht("S09")).toMatchObject({ von: "glocke:antrag_neu", art: "vorschuss", nach: "vorschuss", wirkung: "startet" });
    expect(draht("B05")).toMatchObject({ von: "glocke:urlaub_storniert", nach: "urlaub_antrag", wirkung: "beendet" });
    expect(draht("B05").art).toBeUndefined();
  });
  it("les cloches citées existent bien dans le code de l'app (émetteurs réels, hors démo)", () => {
    expect(lies("src/modules/antraege/repository.js")).toMatch(/typ: "antrag_neu", prioritaet: "wichtig",\s*titel: neu\.typ === "vorschuss" \? "Neuer Vorschuss-Antrag"/);
    expect(lies("src/legacy/App.jsx")).toMatch(/typ:"antrag_neu",prioritaet:typ==="krank"\?"kritisch":"wichtig"/);
    expect(lies("src/modules/abwesenheit/wirkung.js")).toMatch(/typ: "antrag_neu", prioritaet: "kritisch",\s*id: "antrag:" \+ a\.id, titel: "Neu: Krankmeldung"/);
    expect((lies("src/modules/verwaltung/repository.js").match(/typ: "urlaub_storniert",/g) || []).length).toBe(2);
  });
});

describe("② (b) une autre art, aucune art, ou l'ancienne source : non reconnue", () => {
  it("antrag_neu d'une autre art : ni S05 ni S09 ; chacun ignore l'art de l'autre", () => {
    const beide = [ohneSchutz("S05"), ohneSchutz("S09")];
    expect(drahtIds(antwort(beide, URLAUB))).toEqual([]);
    expect(drahtIds(antwort(beide, { ...URLAUB, art: "tausch" }))).toEqual([]);
    expect(drahtIds(antwort(beide, KRANK))).toEqual(["S05"]);
    expect(drahtIds(antwort(beide, VORSCHUSS))).toEqual(["S09"]);
  });
  it("antrag_neu SANS art (ce que le serveur voit) : ni S05 ni S09", () => {
    const { art, ...ohneArt } = KRANK;
    expect(art).toBe("krank");
    expect(drahtIds(antwort([ohneSchutz("S05"), ohneSchutz("S09")], ohneArt))).toEqual([]);
  });
  it("les anciennes sources ne répondent plus ; antrag_entfallen ne clôt pas l'Urlaubsantrag", () => {
    const alle = IDS.map(ohneSchutz);
    expect(drahtIds(antwort(alle, { quelle: "glocke", typ: "antrag_krank", objekt: "antrag:k1" }))).toEqual([]);
    expect(drahtIds(antwort(alle, { quelle: "glocke", typ: "vorschuss", objekt: "antrag:k1" }))).toEqual([]);
    expect(drahtIds(antwort(alle, { quelle: "glocke", typ: "antrag_entfallen", objekt: "antrag-entfallen:k1:dispo" }))).toEqual([]);
    expect(drahtIds(antwort(alle, { ...STORNO, typ: "urlaub_genehmigt" }))).toEqual([]);
  });
});

describe("③ (c) sans schutz « paie » : niveau 1 sur décision, jamais plus ; au serveur, G1 pour S05 et S09", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : « le niveau reste 0, avec le schutz « paie », quel que soit le réglage »)
  it("schutz « paie » retiré du code ; S09 garde « geld » ; le noyau coupe toujours la paie ; 0 → 0, 1 → 1, 3 → 1", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : « schutz « paie » dans le code »)
    expect(SCHUTZ.paie).toBe(STUFE.AUS);
    for (const id of IDS) expect(draht(id).schutz || [], id).not.toContain("paie");   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : toContain("paie"))
    expect(draht("S09").schutz).toEqual(["geld"]);   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : ["paie", "geld"])
    for (const id of IDS) for (const st of [0, 1, 2, 3]) {
      expect(stufeVon(draht(id), { [id]: st }).stufe, `${id}@${st}`).toBe(st === 0 ? STUFE.AUS : STUFE.VORSCHLAGEN);   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : toujours STUFE.AUS)
    }
  });
  it("le lien du code, décidé à 3, propose UNE ligne au niveau 1 pour sa vraie cloche ; décidé à 0, rien", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : « ne propose rien »)
    for (const id of IDS) {
      const p = antwort([draht(id)], QUELLE_FUER[id], { [id]: 3 }).filter((x) => x.draht === id);   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : toEqual([]))
      expect(p.map((x) => [x.tun, x.ablauf, x.stufe]), id).toEqual([[...ZIEL[id], STUFE.VORSCHLAGEN]]);
      expect(antwort([draht(id)], QUELLE_FUER[id], { [id]: 0 }).filter((x) => x.draht === id), id).toEqual([]);
    }
  });
  it("au serveur : toutes les décisions à 1, les vraies cloches et un Urlaubsantrag ouvert → S05 et S09 muets (G1), B05 une ligne « beenden » au niveau 1", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) (hier : « aucune ligne S05, S09, B05 »)
    const ent = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e, stufe: 1 }));
    const glocken = Object.values(QUELLE_FUER).map(({ typ, objekt }) => ({ typ, objekt }));
    const dossiers = [{ id: "funktion_folge:urlaub_antrag:urlaub_storno_a1764572400000", modell: "urlaub_antrag",
      anlass: "urlaub_storno_a1764572400000", schritte: [{ nr: 1, stand: "offen" }] }];
    const r = netzLauf({ lage: { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [], ablaeufe: ABLAEUFE,
      entscheidungen: ent, glocken, ereignisse: [], dossiers }, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect(r.zeilen.length).toBeGreaterThan(0);
    expect(r.zeilen.filter((z) => ["S05", "S09"].includes(z.draht_id))).toEqual([]);   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) : G1, la lage ne porte pas l'art (hier : S05, S09 et B05)
    expect(r.zeilen.filter((z) => z.draht_id === "B05").map((z) => ({ ...z }))).toEqual([   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S09, B05 sans schutz paie) : B05 ouvert, clôt le dossier de même clé (hier : aucune ligne)
      { tun: "beenden", ablauf_id: "urlaub_antrag", nr: null, anlass: "urlaub_storniert:urlaub-storno:a1764572400000", quelle: "glocke:urlaub_storniert", draht_id: "B05", stufe: 1 }]);
    for (const z of r.zeilen) expect(z.stufe).toBeLessThanOrEqual(STUFE.VORSCHLAGEN);
  });
  it("S05 et S09 portent la marque G1 (serverPruefbar: false) : la lage ne dit pas l'art", () => {
    expect(draht("S05").serverPruefbar).toBe(false);
    expect(draht("S09").serverPruefbar).toBe(false);
    expect("serverPruefbar" in draht("B05")).toBe(false);
  });
});

describe("④ (d) aucun nom, aucun montant dans l'objet", () => {
  const MONTANT = /\b(betrag\w*|netto|brutto|summe|gehalt|stundensatz|stundenlohn|lohnsatz|zuschlag\w*|preis|kosten|euro)\b|€/i;
  it("l'objet d'antrag_neu : « antrag:<id de la demande> » (+ le profil lecteur), jamais le texte ni le montant", () => {
    const logic = lies("src/modules/antraege/logic.js");
    expect(logic).toMatch(/export const antragGlockenId = \(antragId, drole\) => "antrag:" \+ antragId\n\s*\+ \(ANTRAG_ALT_SCHLUESSEL\[drole\] !== undefined \? ANTRAG_ALT_SCHLUESSEL\[drole\] : ":p:" \+ drole\);/);
    expect(lies("src/modules/antraege/repository.js")).toMatch(/an: "dispo:" \+ drole, id: antragGlockenId\(neu\.id, drole\) \}\);/);
    expect(lies("src/legacy/App.jsx")).toMatch(/id:antragGlockenId\(antragId,an\.split\(":"\)\[1\]\),/);
  });
  it("l'objet d'urlaub_storniert : « urlaub-storno:<id de la demande> » (ou l'id du MA), jamais un nom", () => {
    const ids = [...lies("src/modules/verwaltung/repository.js").matchAll(/typ: "urlaub_storniert",\s*id: `([^`]*)`/g)].map((m) => m[1]);
    expect(ids).toEqual(["urlaub-storno:${antragId}", "urlaub-storno:${antragId || maId}"]);
  });
  it("la proposition (copie de banc) ne porte que le type et l'id ; les trois lignes du code ne lisent aucun montant", () => {
    const FORM = /^(antrag_neu:antrag:[a-z0-9]{7,16}(:lohn|:gf|:p:[a-z_]+)?|urlaub_storniert:urlaub-storno:[a-z0-9]{7,16})$/;
    for (const id of IDS) {
      const [p] = antwort([ohneSchutz(id)], QUELLE_FUER[id]).filter((x) => x.draht === id);
      expect(p.anlass, id).toMatch(FORM);
      expect(JSON.stringify(p).match(MONTANT), id).toBe(null);
    }
    const zeilen = lies("src/lib/zwilling/drahtVorschlaege.js").split("\n").filter((l) => /^\s*[sb]\("(S05|S09|B05)"/.test(l));
    expect(zeilen.length).toBe(3);
    for (const l of zeilen) expect(l.replace(/\/\/.*$/, "").match(MONTANT), l).toBe(null);
  });
  it("témoin : un nom planté dans l'objet se verrait (la forme le refuse)", () => {
    const [p] = antwort([ohneSchutz("B05")], { ...STORNO, objekt: "urlaub-storno:Erika Beispiel" }).filter((x) => x.draht === "B05");
    expect(p.anlass).toContain("Erika Beispiel");
    expect(p.anlass).not.toMatch(/^urlaub_storniert:urlaub-storno:[a-z0-9]{7,16}$/);
  });
});

describe("⑤ le filtre `art` du noyau (ajout pur)", () => {
  const MIT = { id: "T01", von: "glocke:antrag_neu", nach: "vorschuss", wirkung: "startet", art: "vorschuss" };
  const OHNE = { id: "T02", von: "glocke:antrag_neu", nach: "urlaub_antrag", wirkung: "startet" };
  it("un lien sans `art` répond comme avant, à toute art et sans art ; un lien à `art` à la sienne seule", () => {
    for (const f of [KRANK, VORSCHUSS, URLAUB, { quelle: "glocke", typ: "antrag_neu", objekt: "antrag:x1" }]) {
      expect(drahtIds(antwort([OHNE], f)), JSON.stringify(f)).toEqual(["T02"]);
    }
    expect(drahtIds(antwort([MIT, OHNE], VORSCHUSS))).toEqual(["T01", "T02"]);
    expect(drahtIds(antwort([MIT, OHNE], KRANK))).toEqual(["T02"]);
    expect(drahtIds(antwort([MIT], { ...VORSCHUSS, art: " vorschuss " }))).toEqual(["T01"]);
  });
  it("`art` n'est gardé que posé : les liens sans art n'ont pas la clé ; l'empreinte du câblage ne la lit pas", () => {
    const v = vVon([MIT, OHNE]);
    expect(v.startet.find((d) => d.id === "T01").art).toBe("vorschuss");
    expect("art" in v.startet.find((d) => d.id === "T02")).toBe(false);
    expect(vVon([{ ...MIT, art: "krank" }, OHNE]).fingerabdruck).toBe(v.fingerabdruck);
  });
  it("seuls S05 et S09 portent un `art` dans le code (S08 et S10 inchangés)", () => {
    expect(DRAHT_VORSCHLAEGE.filter((d) => "art" in d).map((d) => [d.id, d.art])).toEqual([["S05", "krank"], ["S09", "vorschuss"]]);
  });
});
