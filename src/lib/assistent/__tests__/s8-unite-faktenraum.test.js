// ============================================================
//  S8 · ÉTAGE UNIT — LE FAKTENRAUM, QUESTION PAR QUESTION.
//  (Concept concret v1 §3 ; entreprise vivante v1 §11 ; Wortlaut 268 et
//   Wortlaut 274 ; décision 56.) Banc de LOGIQUE : il ne voit aucun écran.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  frageStellen, frageErkennen, datumAus, uhrzeitAus, funktionAus, ortAus, kwAus,
  FRAGE, FRAGEN, SITUATION, PRAEZISIERUNG, REFUS, SPRACHEN, ruheFuerAnfrage,
} from "../faktenraum.js";
import { kandidatenBefund } from "../../planungsAssistent.js";
import { lnWarteschlange } from "../../../modules/ln/dossier.js";
import { sakraMappe } from "../../sakra-mappe.js";
import { welt, woche, EINSATZLEITUNG, LN_MANAGEMENT, MALIK, LN_STATE } from "./s8-welt.js";

/** La même question dans les six langues de l'app. */
export const FRAGE_1 = {
  de: "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?",
  fr: "Qui peut faire la SA le 2 octobre de 22 h à 6 h à Musterstadt ?",
  en: "Who can do the SA on 2 October from 22 to 6 in Musterstadt?",
  tr: "2 Ekim'de 22'den 6'ya kadar Musterstadt'ta SA'yı kim yapabilir?",
  pl: "Kto może 2 października od 22 do 6 w Musterstadt zrobić SA?",
  ro: "Cine poate face SA pe 2 octombrie de la 22 la 6 în Musterstadt?",
};
export const FRAGE_2 = {
  de: "Bereite den LN der KW 40 für Musterbahn vor",
  fr: "Prépare les LN de Musterbahn pour la KW 40",
  en: "Prepare the LN for Musterbahn for week 40",
  tr: "Musterbahn için KW 40 LN hazırla",
  pl: "Przygotuj LN dla Musterbahn na KW 40",
  ro: "Pregătește LN pentru Musterbahn pentru KW 40",
};
export const FRAGE_3 = {
  de: "Was fehlt für meine Schicht?",
  fr: "Qu'est-ce qui manque pour terminer ma vacation ?",
  en: "What is missing for my shift?",
  tr: "Vardiyam için ne eksik?",
  pl: "Czego brakuje do mojej zmiany?",
  ro: "Ce lipsește pentru tura mea?",
};

describe("S8 · la reconnaissance — trois questions, six langues, aucun modèle", () => {
  for (const s of SPRACHEN) {
    it(`${s} : les trois questions sont reconnues`, () => {
      expect(frageErkennen(FRAGE_1[s])).toMatchObject({ id: FRAGE.WER_KANN });
      expect(frageErkennen(FRAGE_2[s])).toMatchObject({ id: FRAGE.LN_VORBEREITEN });
      expect(frageErkennen(FRAGE_3[s])).toMatchObject({ id: FRAGE.WAS_FEHLT });
    });
    it(`${s} : la question ① donne les mêmes paramètres`, () => {
      const d = datumAus(FRAGE_1[s]);
      expect(d).toMatchObject({ tag: 2, monat: 10, jahr: null });
      expect(uhrzeitAus(FRAGE_1[s], d.roh)).toEqual({ von: "22:00", bis: "06:00" });
      expect(funktionAus(FRAGE_1[s])).toBe("150 SA");
      expect(ortAus(FRAGE_1[s])).toBe("Musterstadt");
    });
    it(`${s} : la question ② donne la KW 40`, () => {
      expect(kwAus(FRAGE_2[s])).toBe(40);
    });
  }
  it("une phrase qui n'est aucune des trois reçoit un refus qui NOMME les questions connues", () => {
    const r = frageStellen("Wie wird das Wetter morgen?", EINSATZLEITUNG, welt());
    expect(r.erkannt).toBe(false);
    expect(r.refus).toBe(REFUS.nicht_erkannt);
    expect(r.refus.ausgang).toMatch(/drei Fragen/);
    expect(r.antwort).toBeNull();
  });
  it("le registre porte les trois questions, chacune avec sa source et son droit", () => {
    expect(Object.keys(FRAGEN).sort()).toEqual([FRAGE.LN_VORBEREITEN, FRAGE.WAS_FEHLT, FRAGE.WER_KANN].sort());
    for (const q of Object.values(FRAGEN)) {
      expect(typeof q.darf).toBe("function");
      expect(q.quelle).toBeTruthy();
      expect(q.beispiel).toBeTruthy();
    }
  });
});

describe("S8 · question ① — les candidats et leurs raisons (tableau du §3)", () => {
  const w = welt();
  const r = frageStellen(FRAGE_1.de, EINSATZLEITUNG, w);
  const a = r.antwort;
  const lage = (n) => a.personen.find((p) => p.name === n);

  it("l'année manquante est établie par les semaines chargées, et la réponse le dit", () => {
    expect(r.parameter).toMatchObject({ datum: "2026-10-02", jahrQuelle: "wochen", von: "22:00", bis: "06:00",
      funktion: "150 SA", ort: "Musterstadt" });
    expect(a.gemessen).toBe(true);
  });
  it("les faits sont EXACTEMENT ceux de l'écran : le même `kandidatenBefund`, mêmes refus", () => {
    const wk = w.data.weeks[0];
    const ecran = kandidatenBefund(wk, 4, w.ctxFuer(new Date(2026, 9, 2)), { funktion: "150 SA", adresse: "Musterstadt" });
    expect(a.befund).toEqual(ecran);
    expect(a.personen.filter((p) => p.frei).map((p) => p.name)).toEqual(ecran.kandidaten);
    expect(a.personen.filter((p) => !p.frei).map((p) => p.name)).toEqual(ecran.gesperrt.personen.map((p) => p.name));
  });
  it("Adel compatible, Stefan repos insuffisant, Ion pièce échue, Malik à demander, Gerda refusée", () => {
    expect(lage("Adel Muster").situation).toBe(SITUATION.KOMPATIBEL);
    expect(lage("Stefan Beispiel").situation).toBe(SITUATION.RUHE);
    expect(lage("Stefan Beispiel").ruhe).toMatchObject({ minuten: 420, erlaubt: 660, verstoss: true });
    expect(lage("Ion Muster").situation).toBe(SITUATION.DOKUMENT);
    expect(lage("Malik Beispiel").situation).toBe(SITUATION.VERFUEGBARKEIT_OFFEN);
    expect(lage("Gerda Beispiel").situation).toBe(SITUATION.ABWESEND);
    expect(lage("Gerda Beispiel").gruende[0].code).toBe("abwesend");
  });
  it("Adel est proposé, et les trois gestes du concept sont offerts", () => {
    expect(a.vorschlag).toBe("Adel Muster");
    expect(a.gesten.map((g) => g.id)).toEqual(["warum", "ersatz_vorbereiten", "fragen"]);
    const fragen = a.gesten.find((g) => g.id === "fragen");
    expect(fragen.person).toBe("Malik Beispiel");
    expect(fragen.meldung).toMatchObject({ an: "ma:ma-malik", typ: "verfuegbarkeit_anfrage" });
    expect(fragen.meldung.titel).toBe("Verfügbarkeit angefragt");
  });
  it("« Préparer le remplacement » ouvre le Wochenplan sans chaîne S3, la chaîne quand l'hôte la porte", () => {
    expect(a.gesten.find((g) => g.id === "ersatz_vorbereiten")).toMatchObject({ ueber: "wochenplan", ziel: { view: "plan", tag: 4 } });
    const mit = frageStellen(FRAGE_1.de, EINSATZLEITUNG, welt({ ersatzKette: true })).antwort;
    expect(mit.gesten.find((g) => g.id === "ersatz_vorbereiten")).toMatchObject({ ueber: "kette", ziel: { art: "kette", ersatz: "Adel Muster" } });
  });
  it("le repos se mesure par `arbzgMessung` de la maison, sur une COPIE de la semaine", () => {
    const wk = woche();
    const avant = JSON.stringify(wk);
    const ruhe = ruheFuerAnfrage(wk, 4, { name: "Stefan Beispiel", von: "22:00", bis: "06:00", funktion: "150 SA", ort: "Musterstadt" });
    expect(ruhe.minuten).toBe(420);
    expect(JSON.stringify(wk)).toBe(avant);
    // Adel a fini mercredi à 15 h : 55 heures de repos, aucune violation.
    expect(ruheFuerAnfrage(wk, 4, { name: "Adel Muster", von: "22:00", bis: "06:00" })).toMatchObject({ minuten: 3300, verstoss: false });
    // Une personne SANS aucune Schicht : aucune lacune neuve, rien à juger.
    expect(ruheFuerAnfrage(wk, 4, { name: "Neu Muster", von: "22:00", bis: "06:00" })).toMatchObject({ minuten: null, verstoss: false });
  });
  it("une semaine que le plan ne porte pas se dit non chargée, jamais « personne »", () => {
    const r2 = frageStellen("Wer kann am 2.10.2027 von 22 bis 6 Uhr die SA machen?", EINSATZLEITUNG, welt());
    expect(r2.antwort).toMatchObject({ gemessen: false, grund: "woche_nicht_geladen" });
  });
  it("sans contexte du Planungsassistent, aucun candidat n'est nommé", () => {
    const { ctxFuer, ...ohne } = welt();
    void ctxFuer;
    expect(frageStellen(FRAGE_1.de, EINSATZLEITUNG, ohne).antwort).toMatchObject({ gemessen: false, grund: "kontext_ungelesen" });
  });
  it("une disponibilité non lue n'est ni « libre » ni « refusée »", () => {
    const a2 = frageStellen(FRAGE_1.de, EINSATZLEITUNG, welt({ verfuegbarGelesen: false })).antwort;
    expect(a2.personen.find((p) => p.name === "Malik Beispiel").situation).toBe(SITUATION.VERFUEGBARKEIT_UNGELESEN);
    expect(a2.vorschlag).toBeNull();
  });
});

describe("S8 · les précisions — un paramètre manquant reçoit sa question", () => {
  it("sans fonction : « Welche Funktion? »", () => {
    const r = frageStellen("Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt?", EINSATZLEITUNG, welt());
    expect(r.praezisierung).toBe(PRAEZISIERUNG.funktion);
    expect(r.antwort).toBeNull();
  });
  it("sans plan chargé, l'année d'un jour sans année n'est pas établie : « Welches Jahr? »", () => {
    const r = frageStellen(FRAGE_1.de, EINSATZLEITUNG, {});
    expect(r.fehlend).toEqual(["jahr"]);
    expect(r.praezisierung).toBe(PRAEZISIERUNG.jahr);
  });
  it("le LN sans chantier ni année : « Welche Baustelle, welches Jahr? » (§11)", () => {
    const r = frageStellen("Bereite den LN der KW 40 vor", LN_MANAGEMENT, {});
    expect(r.fehlend.sort()).toEqual(["baustelle", "jahr"]);
    expect(r.praezisierung).toBe("Welche Baustelle, welches Jahr?");
  });
  it("le LN sans chantier, l'année établie par le plan : « Welche Baustelle oder welcher Kunde? »", () => {
    const r = frageStellen("Bereite den LN der KW 40 vor", LN_MANAGEMENT, welt());
    expect(r.fehlend).toEqual(["baustelle"]);
    expect(r.praezisierung).toBe(PRAEZISIERUNG.baustelle);
  });
});

describe("S8 · question ② — les dossiers de la KW, jamais un second LN", () => {
  const w = welt();
  const r = frageStellen(FRAGE_2.de, LN_MANAGEMENT, w);
  const a = r.antwort;
  it("trois dossiers Musterbahn : un accepté, un retour reçu, un brouillon (exemple du §3)", () => {
    expect(r.parameter).toMatchObject({ kw: 40, jahr: 2026, jahrQuelle: "wochen", kunde: "Musterbahn" });
    expect(a.dossiers.map((d) => [d.titel, d.status])).toEqual(expect.arrayContaining([
      ["Musterstadt Nord", "akzeptiert"], ["Musterstadt Süd", "rueckgabe_erhalten"], ["Musterstadt West", "entwurf"],
    ]));
    expect(a.dossiers).toHaveLength(3);
  });
  it("les faits sont ceux de la file du LN-Manager (`lnWarteschlange`), Beispielbau écarté", () => {
    const file = lnWarteschlange(w.data.weeks, LN_STATE, { stammdaten: w.data.stammdaten })
      .filter((d) => d.kunde === "Musterbahn").map((d) => d.id);
    expect(a.dossiers.map((d) => d.id)).toEqual(file);
  });
  it("le brouillon du mercredi : les heures réelles restent à confirmer (Zeitbefund)", () => {
    const west = a.dossiers.find((d) => d.titel === "Musterstadt West");
    expect(west.fehlt).toEqual([{ datum: "2026-09-30", was: "ist", person: "Malik Beispiel" }]);
  });
  it("Zeitbefunde non lus : `fehlt` vaut null, jamais []", () => {
    const a2 = frageStellen(FRAGE_2.de, LN_MANAGEMENT, welt({ zeitbefunde: null })).antwort;
    expect(a2.zeitbefundeGelesen).toBe(false);
    expect(a2.dossiers.every((d) => d.fehlt === null)).toBe(true);
  });
  it("un dossier qui traverse deux KW n'apparaît qu'UNE fois, et les deux KW désignent le même", () => {
    const d = { id: "d:a-9:0:2026-09-24:2026-10-01", titel: "Musterstadt Ost", kunde: "Musterbahn",
      weekTag: "KW39", bi: 0, zeitraum: { von: "2026-09-24", bis: "2026-10-01" }, status: "entwurf",
      tage: [], checkliste: [] };
    const w2 = welt({ dossiers: [d, { ...d }] });
    const kw39 = frageStellen("Bereite den LN der KW 39 2026 für Musterbahn vor", LN_MANAGEMENT, w2).antwort;
    const kw40 = frageStellen(FRAGE_2.de, LN_MANAGEMENT, w2).antwort;
    expect(kw39.dossiers.map((x) => x.id)).toEqual([d.id]);
    expect(kw40.dossiers.map((x) => x.id)).toEqual([d.id]);
    expect(kw40.dossiers[0].ueberKw).toBe(true);
  });
  it("aucun geste n'ANLEGT un Nachweis : on ouvre et on prépare le dossier existant", () => {
    const ids = a.dossiers.flatMap((d) => d.gesten.map((g) => g.id));
    expect([...new Set(ids)].sort()).toEqual(["dossier_oeffnen", "im_dossier_vorbereiten"]);
    expect(JSON.stringify(a.dossiers.flatMap((d) => d.gesten))).not.toMatch(/anlegen|neu/);
  });
  it("sans `state:ln` lu, rien n'est conclu", () => {
    expect(frageStellen(FRAGE_2.de, LN_MANAGEMENT, welt({ lnState: null })).antwort)
      .toMatchObject({ gemessen: false, grund: "ln_ungelesen" });
  });
});

describe("S8 · question ③ — la Sakra ne voit que sa Schicht, ni coût ni collègue", () => {
  const quellen = { jetzt: new Date(2026, 8, 30, 10), lnState: LN_STATE, dokumente: [],
    materialErwartet: [{ name: "Warnweste" }], materialBeiMir: [] };
  const w = welt({ mappeQuellen: quellen });
  const r = frageStellen(FRAGE_3.de, MALIK, w);
  const a = r.antwort;
  it("la réponse porte sur LA Schicht du jour, lue par `sakraMappe`", () => {
    const m = sakraMappe(w.data, "Malik Beispiel", quellen);
    expect(a.schichten).toHaveLength(m.schichten.length);
    expect(a.schichten[0].einsatz).toMatchObject({ baustelle: "Musterstadt West", uhrzeit: "22:00-06:00" });
  });
  it("le Nachweis à déposer et le matériel attendu sont nommés ; l'Einweisung non lue se dit non mesurée", () => {
    const arten = a.schichten[0].punkte.map((p) => p.art);
    expect(arten).toEqual(expect.arrayContaining(["nachweis", "material"]));
    expect(a.schichten[0].stumm).toContain("einweisung");
    expect(a.schichten[0].kopfGelesen).toBe(false);
  });
  it("ni le collègue de la Schicht, ni un montant, ni un taux n'entrent dans la réponse", () => {
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/Ion Muster/);
    expect(json).not.toMatch(/€/);
    // Les CLÉS de la réponse, toutes profondeurs : aucune ne parle d'argent.
    const cles = new Set();
    const lauf = (x) => { if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { cles.add(k); lauf(v); } };
    lauf(r);
    const verboten = [...cles].filter((k) => /^(satz|lohn\w*|\w*kosten|rate|betrag|stundensatz|cent\w*)$/i.test(k));
    expect(verboten).toEqual([]);
  });
  it("sans personne de session, la question se refuse en nommant sa sortie", () => {
    const r2 = frageStellen(FRAGE_3.de, { drole: "einsatzleiter" }, w);
    expect(r2.refus).toBe(REFUS.keine_person);
    expect(r2.refus.ausgang).toBeTruthy();
  });
});

describe("S8 · les droits — jugés AVANT toute lecture", () => {
  it("la Lohnbuchhaltung ne pose pas la question ① ; la réponse ne fuit pas par une précision", () => {
    const r = frageStellen("Wer kann am 2. Oktober die SA machen?", { drole: "lohn", person: { name: "Lara Muster" } }, welt());
    expect(r.refus).toBe(REFUS.kein_recht_planung);
    expect(r.praezisierung).toBeNull();
    expect(r.antwort).toBeNull();
  });
  it("la Materialwirtschaft ne pose pas la question ② ; le LN-Management oui", () => {
    expect(frageStellen(FRAGE_2.de, { drole: "material", person: { name: "Mia Muster" } }, welt()).refus).toBe(REFUS.kein_recht_ln);
    expect(frageStellen(FRAGE_2.de, LN_MANAGEMENT, welt()).refus).toBeNull();
  });
  it("un profil inconnu n'hérite d'aucun droit (« constructor » n'est pas un profil)", () => {
    expect(frageStellen(FRAGE_1.de, { drole: "constructor", person: { name: "X Muster" } }, welt()).refus).toBe(REFUS.kein_recht_planung);
    expect(frageStellen(FRAGE_2.de, { drole: "constructor", person: { name: "X Muster" } }, welt()).refus).toBe(REFUS.kein_recht_ln);
  });
});

describe("S8 · banc de SOURCE — aucun fait ne vient d'ailleurs que de la maison", () => {
  const racine = path.resolve(process.cwd(), "src");
  const lire = (f) => fs.readFileSync(path.join(racine, f), "utf8");
  const imports = (code) => [...code.matchAll(/^import[^"']*["']([^"']+)["']/gm)].map((m) => m[1]);
  it("faktenraum.js n'importe que src/lib et la logique pure d'un module", () => {
    const quelle = imports(lire("lib/assistent/faktenraum.js"));
    expect(quelle.length).toBeGreaterThan(5);
    for (const imp of quelle) {
      const abs = path.resolve(racine, "lib/assistent", imp);
      const rel = path.relative(racine, abs).split(path.sep).join("/");
      const erlaubt = rel.startsWith("lib/") || /^modules\/[a-z]+\/logic\.js$/.test(rel) || rel === "modules/ln/dossier.js";
      expect(erlaubt, rel).toBe(true);
      expect(rel, rel).not.toMatch(/repository|storage|components|supabase|fetch/i);
    }
  });
  it("aucun appel réseau, aucun modèle, aucune voix dans les trois fichiers de l'assistant", () => {
    for (const f of ["lib/assistent/faktenraum.js", "lib/assistent/formulierung.js", "lib/assistent/geste.js"]) {
      const code = lire(f).replace(/\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/\bfetch\(|XMLHttpRequest|WebSocket|speechSynthesis|SpeechRecognition|openai|anthropic/i);
    }
  });
  it("geste.js n'importe RIEN : les portes viennent de l'hôte", () => {
    expect(imports(lire("lib/assistent/geste.js"))).toEqual([]);
  });
  it("aucun `|| {}` dans les trois fichiers (le garde-fou qui cache le manque)", () => {
    for (const f of ["lib/assistent/faktenraum.js", "lib/assistent/formulierung.js", "lib/assistent/geste.js"]) {
      expect(lire(f).replace(/\/\/.*$/gm, ""), f).not.toMatch(/\|\|\s*\{\s*\}/);
    }
  });
});
