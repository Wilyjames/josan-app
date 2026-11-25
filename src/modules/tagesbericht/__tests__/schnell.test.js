// ============================================================
//  TAGESBERICHT · F1 « Saisie éclair » — la logique pure (schnell.js, fiche TB.2 FICHE 3). MONDE INVENTÉ.
//  Ce que ce banc prouve (les noms de cas de la fiche) :
//   4 · Erledigt d'hier jamais copié : seul le Geplant du dernier rapport sort, jamais l'Erledigt ni le Zielbezug ;
//   5 · jamais d'écrasement : anhaengen garde l'ancien texte, un saut de ligne, puis le Punkt ;
//   6 · un Punkt déjà dans le champ est reconnu (reinText normalisé) ;
//   7 · le lundi : le Geplant du vendredi (lecture −14 j) ; aucun rapport dans les 14 j → rien ;
//   8 · tâche du dernier rapport absente aujourd'hui → rien ; tâche de Vertretung présente aujourd'hui → ses Punkts ;
//  15 · Krank comme dernier statut : zuletztStatus le dit, et ce n'est pas une puce (STATUS_PUECKE) ;
//   + punkteAus (liste, `[x]` ignoré, texte entier), themenStand, naechsterOffen (Soll des 14 derniers jours), kurzDatum.
//  La vraie logique d'A2 (logic.js) : aucun double.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  letzterGeplantTag, punkteAus, anhaengen, schonDrin, zuletztStatus, themenStand, naechsterOffen, kurzDatum, tagMonat,
  STATUS_PUECKE, STATUS_OHNE_ZEIT,
} from "../schnell.js";
import { STATUS_KEYS } from "../konstanten.js";

const T1 = "t1", T2 = "t2", T4 = "t4", T5 = "t5";
const tag = (datum, eintraege = [], extra = {}) => ({ datum, status: null, von: null, bis: null, version: 1, eintraege, ...extra });
const e = (thema_id, erledigt, geplant, zielbezug = null) => ({ thema_id, erledigt, geplant, zielbezug });
const bericht = (tage, zuordnungen) => ({ profil_id: "p", tage, zuordnungen: zuordnungen || [{ funktion_id: "f", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }] });

describe("letzterGeplantTag · le dernier rapport avant le jour, pour les tâches d'aujourd'hui", () => {
  it("cas 7 · le lundi : le Geplant du vendredi (le dimanche et le samedi sont vides)", () => {
    const b = bericht([tag("2026-11-19", [e(T1, null, "Do-Plan")]), tag("2026-11-20", [e(T1, "Fr erledigt", "- Touren KW 48")])]);
    expect(letzterGeplantTag(b, "2026-11-23", [T1, T2])).toEqual({ datum: "2026-11-20", geplant: { [T1]: "- Touren KW 48" } });
  });
  it("cas 4 · seul le Geplant sort : jamais l'Erledigt, jamais le Zielbezug, ni statut ni heure", () => {
    const b = bericht([tag("2026-11-20", [e(T1, "Gestern erledigt", "Heute dran", "Ziel Z")], { status: "buero", von: "08:00", bis: "16:00" })]);
    const r = letzterGeplantTag(b, "2026-11-23", [T1]);
    expect(r).toEqual({ datum: "2026-11-20", geplant: { [T1]: "Heute dran" } });
    expect(JSON.stringify(r)).not.toMatch(/Gestern erledigt|Ziel Z|buero|08:00/);
  });
  it("un jour qui n'a qu'un Erledigt (ou un Geplant vide de marques) ne compte pas : on remonte au précédent", () => {
    const b = bericht([tag("2026-11-18", [e(T1, null, "Mi-Plan")]), tag("2026-11-20", [e(T1, "nur erledigt", "- ")]), tag("2026-11-19", [e(T1, "x", "  ")])]);
    expect(letzterGeplantTag(b, "2026-11-23", [T1])).toEqual({ datum: "2026-11-18", geplant: { [T1]: "Mi-Plan" } });
  });
  it("cas 7 · aucun rapport dans les 14 jours → null ; le 14e jour avant compte encore, le 15e non", () => {
    expect(letzterGeplantTag(bericht([tag("2026-11-08", [e(T1, null, "alt")])]), "2026-11-23", [T1])).toBeNull();
    expect(letzterGeplantTag(bericht([tag("2026-11-09", [e(T1, null, "grenze")])]), "2026-11-23", [T1])).toEqual({ datum: "2026-11-09", geplant: { [T1]: "grenze" } });
    expect(letzterGeplantTag(bericht([]), "2026-11-23", [T1])).toBeNull();
    expect(letzterGeplantTag(null, "2026-11-23", [T1])).toBeNull();
  });
  it("le jour même et les jours suivants ne comptent jamais (d < datum)", () => {
    const b = bericht([tag("2026-11-23", [e(T1, null, "heute")]), tag("2026-11-24", [e(T1, null, "morgen")])]);
    expect(letzterGeplantTag(b, "2026-11-23", [T1])).toBeNull();
  });
  it("cas 8 · une tâche du dernier rapport absente aujourd'hui : rien ; une tâche de Vertretung présente aujourd'hui : ses Punkts", () => {
    const b = bericht([tag("2026-11-20", [e(T5, null, "Altes Thema"), e(T4, null, "Post verteilen")])]);
    expect(letzterGeplantTag(b, "2026-11-23", [T1, T4])).toEqual({ datum: "2026-11-20", geplant: { [T4]: "Post verteilen" } });
    expect(letzterGeplantTag(b, "2026-11-23", [T1])).toBeNull();     // seule T5 avait un Geplant : absente aujourd'hui
    expect(letzterGeplantTag(b, "2026-11-23", [])).toBeNull();
  });
});

describe("punkteAus · un Punkt = un élément de liste, ou le texte entier", () => {
  it("les éléments de liste `- `, `1. `, `[ ] ` ; `[x] ` (déjà fait) ignoré ; la ligne ajoutée garde le préfixe `- `", () => {
    expect(punkteAus("- Touren prüfen\n1. Belege\n[ ] Anrufen\n[x] Schon erledigt\n[X] auch\n- [x] auch erledigt\n- [ ] Mailen")).toEqual([
      { text: "Touren prüfen", zeile: "- Touren prüfen", liste: true },
      { text: "Belege", zeile: "- Belege", liste: true },
      { text: "Anrufen", zeile: "- Anrufen", liste: true },
      { text: "Mailen", zeile: "- Mailen", liste: true },
    ]);
  });
  it("sans liste : le texte entier est UN Punkt (sauts de ligne gardés) ; vide ou de marques seules : aucun", () => {
    expect(punkteAus("Postfach leeren\nund sortieren")).toEqual([{ text: "Postfach leeren\nund sortieren", zeile: "Postfach leeren\nund sortieren", liste: false }]);
    expect(punkteAus("")).toEqual([]);
    expect(punkteAus(null)).toEqual([]);
    expect(punkteAus("  \n- \n**")).toEqual([]);
  });
  it("une liste avec un paragraphe : le paragraphe est un Punkt à lui seul, les éléments vides partent", () => {
    expect(punkteAus("Montag:\n- Touren\n- \n\nDanach Ablage")).toEqual([
      { text: "Montag:", zeile: "Montag:", liste: false },
      { text: "Touren", zeile: "- Touren", liste: true },
      { text: "Danach Ablage", zeile: "Danach Ablage", liste: false },
    ]);
  });
});

describe("anhaengen · cas 5 · jamais d'écrasement d'un champ rempli", () => {
  it("champ vide (ou de blancs) : le Punkt ; champ rempli : ancien texte + saut de ligne + Punkt", () => {
    expect(anhaengen("", "- Touren")).toBe("- Touren");
    expect(anhaengen(null, "- Touren")).toBe("- Touren");
    expect(anhaengen("   ", "- Touren")).toBe("- Touren");
    expect(anhaengen("Schon da", "- Touren")).toBe("Schon da\n- Touren");
    expect(anhaengen("- a\n- b", "- c")).toBe("- a\n- b\n- c");
    expect(anhaengen("Zeile\n", "- c")).toBe("Zeile\n- c");      // pas de ligne vide en plus
    expect(anhaengen("Schon da", "")).toBe("Schon da");
  });
  it("l'ancien texte est TOUJOURS le début du résultat (propriété, sur des textes variés)", () => {
    for (const alt of ["a", "**fett** x", "- eins\n[ ] zwei", "Ä ö ü ß", "x\n\n\ny"]) {
      for (const neu of ["- p", "Text", "Zwei\nZeilen"]) expect(anhaengen(alt, neu).startsWith(alt), alt + "|" + neu).toBe(true);
    }
  });
});

describe("schonDrin · cas 6 · un Punkt déjà dans le champ cible", () => {
  it("la même ligne, préfixe de liste, marques, blancs et casse ignorés", () => {
    expect(schonDrin("Erstes\n- Touren KW 48 prüfen", { text: "Touren KW 48 prüfen" })).toBe(true);
    expect(schonDrin("**Touren**   kw 48 PRÜFEN", "Touren KW 48 prüfen")).toBe(true);
    expect(schonDrin("[ ] Touren KW 48 prüfen", "Touren KW 48 prüfen")).toBe(true);
  });
  it("un mot commun ne suffit pas (pas de faux « déjà fait ») ; champ vide → non", () => {
    expect(schonDrin("Touren KW 48 prüfen und melden", "Touren")).toBe(false);
    expect(schonDrin("", "Touren")).toBe(false);
    expect(schonDrin(null, "Touren")).toBe(false);
    expect(schonDrin("x", "")).toBe(false);
  });
  it("un Punkt de plusieurs lignes : ses lignes, à la suite", () => {
    expect(schonDrin("Vorher\nPostfach leeren\nund sortieren", "Postfach leeren\nund sortieren")).toBe(true);
    expect(schonDrin("Postfach leeren", "Postfach leeren\nund sortieren")).toBe(false);
  });
});

describe("zuletztStatus · le statut du dernier rapport (proposé en « wie zuletzt », jamais choisi)", () => {
  it("le dernier jour d < datum qui a un statut, dans les 14 jours", () => {
    const b = bericht([tag("2026-11-19", [], { status: "homeoffice" }), tag("2026-11-20", [], { status: "buero" }), tag("2026-11-23", [], { status: "urlaub" })]);
    expect(zuletztStatus(b, "2026-11-23")).toBe("buero");
    expect(zuletztStatus(bericht([tag("2026-11-20", [e(T1, "x", null)])]), "2026-11-23")).toBe("");
    expect(zuletztStatus(bericht([tag("2026-11-01", [], { status: "buero" })]), "2026-11-23")).toBe("");
  });
  it("cas 15 · Krank (comme tout statut sous « Mehr ») : rendu tel quel, et ce n'est pas une puce — rien d'entouré", () => {
    const k = zuletztStatus(bericht([tag("2026-11-20", [], { status: "krank" })]), "2026-11-23");
    expect(k).toBe("krank");
    expect(STATUS_PUECKE).not.toContain(k);
  });
  it("les puces : Büro · Homeoffice · Außendienst · Urlaub, des clés du serveur ; les statuts sans heure = logic.js", () => {
    expect(STATUS_PUECKE).toEqual(["buero", "homeoffice", "aussendienst", "urlaub"]);
    for (const k of STATUS_PUECKE) expect(STATUS_KEYS).toContain(k);
    expect([...STATUS_OHNE_ZEIT].sort()).toEqual(["feiertag", "frei", "krank", "urlaub"]);
  });
});

describe("themenStand · « {x} von {n} Themen »", () => {
  it("n = les tâches du jour ; x = celles qui ont un texte (des marques seules ne comptent pas)", () => {
    const entwurf = { eintraege: { [T1]: { erledigt: "x", geplant: "", zielbezug: "" }, [T2]: { erledigt: "- ", geplant: "**", zielbezug: "" }, autre: { erledigt: "y" } } };
    expect(themenStand(entwurf, [T1, T2, T4])).toEqual({ x: 1, n: 3 });
    expect(themenStand(null, [])).toEqual({ x: 0, n: 0 });
  });
});

describe("naechsterOffen · « Nächster offener Tag » : le Soll des 14 derniers jours", () => {
  const z = [{ funktion_id: "f", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }];
  const voll = (d) => tag(d, [e(T1, "erledigt", null)]);
  it("le plus ancien jour ouvert du Soll, autre que le jour fait ; week-end, férié et jours saisis exclus", () => {
    // heute = Mo 23.11 : fenêtre 10.11–23.11 ; tout saisi sauf Do 12.11 et Fr 20.11
    const tage = ["2026-11-10", "2026-11-11", "2026-11-13", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"].map(voll);
    const b = bericht(tage, z);
    expect(naechsterOffen(b, "2026-11-23", "2026-11-23")).toBe("2026-11-12");
    expect(naechsterOffen(b, "2026-11-12", "2026-11-23")).toBe("2026-11-20");
    // un statut « sans rapport » (urlaub) compte comme saisi
    const b2 = bericht([...tage, tag("2026-11-12", [], { status: "urlaub" }), voll("2026-11-20")], z);
    expect(naechsterOffen(b2, "2026-11-23", "2026-11-23")).toBeNull();
  });
  it("seulement dans la période lue [von, bis] : un jour non lu n'est jamais déclaré ouvert", () => {
    const b = bericht([], z);
    expect(naechsterOffen(b, "2026-11-23", "2026-11-23", { von: "2026-11-19", bis: "2026-11-20" })).toBe("2026-11-19");
    expect(naechsterOffen(b, "2026-11-19", "2026-11-23", { von: "2026-11-19", bis: "2026-11-19" })).toBeNull();
    expect(naechsterOffen(b, "2026-11-23", "2026-11-23", { von: "2026-12-01", bis: "2026-12-31" })).toBeNull();
  });
  it("hors affectation : pas dû ; sans « heute » : null", () => {
    expect(naechsterOffen(bericht([], [{ funktion_id: "f", art: "haupt", gueltig_ab: "2026-11-23", gueltig_bis: null }]), "2026-11-23", "2026-11-23")).toBeNull();
    expect(naechsterOffen(bericht([], z), "2026-11-23", null)).toBeNull();
  });
});

describe("kurzDatum · « {Wochentag TT.MM.} »", () => {
  it("Fr 20.11. · Mo 23.11. · So 03.01. ; tagMonat 20.11.", () => {
    expect(kurzDatum("2026-11-20")).toBe("Fr 20.11.");
    expect(kurzDatum("2026-11-23")).toBe("Mo 23.11.");
    expect(kurzDatum("2027-01-03")).toBe("So 03.01.");
    expect(tagMonat("2026-11-20")).toBe("20.11.");
    expect(kurzDatum("x")).toBe("x");
  });
});

describe("source · pur, sans paie, sans réseau ni stockage", () => {
  it("aucun import de React, du réseau, du stockage ni de la paie ; aucune horloge", () => {
    const q = readFileSync(fileURLToPath(new URL("../schnell.js", import.meta.url)), "utf8");
    const code = q.replace(/^\s*\/\/.*$/gm, "");
    expect(code).not.toMatch(/from\s+["'][^"']*(react|supabase|repository|hooks|lohn|abwesenheit|zeitbefund|stundenzettel)/i);
    expect(code).not.toMatch(/localStorage|sessionStorage|fetch\(|Date\.now|new Date\(\)/);
  });
});
