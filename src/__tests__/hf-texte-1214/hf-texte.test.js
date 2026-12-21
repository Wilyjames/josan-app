// ============================================================
//  HOTFIX 14.12 — clé hotfix:texte_1214 (lib/hotfixTexte1214.js, gemeinsam/hfTexte1214.js, fiche docs/schalter/hotfix-texte-1214.md).
//   AUS : le Cockpit du Netz rend l'emoji et le texte d'hier ; aucun fichier de paie n'importe le hotfix.
//   AN  : « 7,5 h » → « 7,5 Std. » (les exemples relevés à l'écran), l'horloge reste, « im Regler » → « in der
//         Zwilling-Steuerung », un stand illisible ne dit plus « Testbetrieb », l'emoji devient l'icône au trait.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { HF_TEXTE_SCHALTER, hfTexteAn, stdEinheit, reglerWort, texteNeu, istPaieView, PAIE_VIEWS, menuWort, MENU_WORT } from "../../lib/hotfixTexte1214.js";
import { wasText, COCKPIT_TEXT, WAS_TEXT_UNBEKANNT } from "../../modules/tagesbericht/netzCockpit.js";
import { netzIc } from "../../modules/tagesbericht/netzLinien.jsx";

afterEach(() => { schalterLeserSetzen(null); });
const karte = (k) => schalterLeserSetzen(() => k);

describe("hotfix:texte_1214 — la clé", () => {
  it("seul « an » allume ; absente, « aus », « AN », carte illisible : éteinte", () => {
    expect(hfTexteAn()).toBe(false);
    for (const v of ["aus", "AN", "ein", true, 1]) { karte({ [HF_TEXTE_SCHALTER]: v }); expect(hfTexteAn()).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(hfTexteAn()).toBe(false);
    karte({ [HF_TEXTE_SCHALTER]: "an" }); expect(hfTexteAn()).toBe(true);
  });
});

describe("stdEinheit — les durées en « Std. »", () => {
  const faelle = [
    ["7,5 h", "7,5 Std."],                                  // Lage, Assistent
    ["24 h", "24 Std."],                                    // Wochenplan
    ["312,5 h", "312,5 Std."],                              // Wochen-Übersicht
    ["46 h", "46 Std."],                                    // Monat & Statistik
    ["0,5 h", "0,5 Std."], ["Ruhezeit nur 11 h (ArbZG: 11 h)", "Ruhezeit nur 11 Std. (ArbZG: 11 Std.)"],   // Unterkunft
    ["5h", "5 Std."], ["9h", "9 Std."],                     // Stammdaten
    ["7:30 h", "7:30 Std."], ["−2:15 h", "−2:15 Std."],
    ["1.234,5 h", "1.234,5 Std."], ["60 h/W", "60 Std./W"], ["Ende nach 11 h.", "Ende nach 11 Std."],
    ["7,5 h", "7,5 Std."],
  ];
  for (const [ein, aus] of faelle) it(`${JSON.stringify(ein)} → ${JSON.stringify(aus)}`, () => expect(stdEinheit(ein)).toBe(aus));

  it("l'horloge, les mots et les autres unités ne bougent pas", () => {
    for (const t of ["7:30", "07:30 Uhr", "Schicht 06:00–14:30", "hallo", "5 hPa", "3 Hz", "Woche 12", "50 km/h", "h", "7 Std.", "B4h", "Hoch 7 h30"]) {
      expect(stdEinheit(t)).toBe(t);
    }
  });

  it("React coupe « {x} h » en deux nœuds : le « h » suit un nombre", () => {
    expect(stdEinheit(" h", "7,5")).toBe(" Std.");
    expect(stdEinheit("h", "7,5")).toBe(" Std.");
    expect(stdEinheit("h · geplant", "24 ")).toBe("Std. · geplant");
    expect(stdEinheit(" h", "Woche")).toBe(" h");
    expect(stdEinheit(" hier", "7")).toBe(" hier");
    expect(stdEinheit(" h", "Typ B4")).toBe(" h");
  });

  it("jamais « Std.. » : un seul point, aussi quand React coupe le texte", () => {
    expect(stdEinheit("Woche: 37,5 Std..")).toBe("Woche: 37,5 Std.");
    expect(stdEinheit("7 Std.. Danach frei")).toBe("7 Std. Danach frei");
    expect(stdEinheit(".", "7 Std.")).toBe("");
    expect(stdEinheit(". Weiter", "37,5 Std.")).toBe(" Weiter");
    expect(stdEinheit("Bitte warten …")).toBe("Bitte warten …");
    expect(stdEinheit("Std...")).toBe("Std...");
    expect(stdEinheit(".", "Kapitel 7")).toBe(".");
  });

  // DOK ③ (14.12) : seul le motif durée. La liste des faux positifs écartés, et ceux qui restent des durées.
  it("DOK ③ — jamais réécrits : mots, unités, heures d'horloge, composés", () => {
    for (const t of [
      "50 km/h", "120 km/h Höchstgeschwindigkeit", "5 hPa", "3 Hz", "B4h", "Typ H7h", "7 h30", "Hoch 7 h30", "h", "hallo",
      "Schicht 06:00–14:30", "07:30 Uhr", "um 22:00 h", "Um 6:30 h", "ab 06:30 h", "bis 22:00 h", "gegen 5:45 h",
      "Treffpunkt 6:30 h", "Treffpunkt: 6:30 h", "Treff 5:00 h", "Beginn: 7:00 h", "Abfahrt 4:30 h", "06:30 h", "07:00 h",
      "24h-Service", "8 h-Schicht", "Mo–Fr 7–16", "h-Wert 3",
    ]) expect(stdEinheit(t), t).toBe(t);
    expect(stdEinheit(" h", "um 22:00")).toBe(" h");
    expect(stdEinheit(" h", "06:30")).toBe(" h");
    expect(stdEinheit(" h", "Treffpunkt 6:30 ")).toBe(" h");
  });
  it("DOK ③ — restent des durées : H:MM sans zéro devant, sans mot d'heure", () => {
    expect(stdEinheit("2 Einsätze · 15:00 h netto")).toBe("2 Einsätze · 15:00 Std. netto");
    expect(stdEinheit("22:00 h im Monat")).toBe("22:00 Std. im Monat");
    expect(stdEinheit("Saldo −43:06 h")).toBe("Saldo −43:06 Std.");
    expect(stdEinheit("Dauer 10:30 h")).toBe("Dauer 10:30 Std.");
    expect(stdEinheit(" h", "7:30")).toBe(" Std.");
    expect(stdEinheit("Ruhezeit 11 h ab Schichtende")).toBe("Ruhezeit 11 Std. ab Schichtende");
    expect(stdEinheit("-2,5 h")).toBe("-2,5 Std.");
  });
  it("DOK ④ — idempotent sur tout le corpus : une réécriture ne se réécrit jamais (pas de boucle)", () => {
    const corpus = ["7,5 h", "5h", "24 h/W", "Woche: 37,5 Std..", "15:00 h netto", "um 22:00 h", "im Regler, 7,5 h", "Std...", "Ende nach 11 h.", "1.234,5 h"];
    for (const t of corpus) { const a = texteNeu(t); expect(texteNeu(a), t).toBe(a); }
    for (const [t, v] of [[" h", "7,5"], [".", "7 Std."], ["h · geplant", "24 "]]) { const a = stdEinheit(t, v); expect(stdEinheit(a, v), t).toBe(a); }
  });

  it("idempotent", () => { for (const t of ["7,5 h", "5h", "24 h/W"]) expect(stdEinheit(stdEinheit(t))).toBe(stdEinheit(t)); });
});

describe("reglerWort — le nom du menu", () => {
  it("« im Regler » → « in der Zwilling-Steuerung », majuscule gardée, identifiants intacts", () => {
    expect(reglerWort("Die Einstellungen stehen jetzt im Regler: Übersicht")).toBe("Die Einstellungen stehen jetzt in der Zwilling-Steuerung: Übersicht");
    expect(reglerWort("Im Regler speichern")).toBe("In der Zwilling-Steuerung speichern");
    expect(reglerWort("zwilling_regler")).toBe("zwilling_regler");
    expect(reglerWort("Funktionsregler im Reglerfeld")).toBe("Funktionsregler im Reglerfeld");
    expect(texteNeu("Übung im Regler, 7,5 h")).toBe("Übung in der Zwilling-Steuerung, 7,5 Std.");
  });
});

describe("menuWort — trois libellés du menu", () => {
  it("seul le libellé exact d'aujourd'hui, sous sa vue, change", () => {
    expect(menuWort("bestaetigungen", "Bestätigungen")).toBe("Bestätigungen je Person");
    expect(menuWort("kosten", "Kosten")).toBe("Personalkosten");
    expect(menuWort("medizinisch", "Medizin. Unterlagen")).toBe("Medizinische Unterlagen");
    expect(menuWort("kosten", " Kosten ")).toBe(" Personalkosten ");
  });
  it("la même chaîne sous une autre vue, ou un autre texte sous la vue : intacts", () => {
    expect(menuWort("unbest", "Bestätigungen")).toBe("Bestätigungen");          // Kommunikation garde son mot
    expect(menuWort(null, "Kosten")).toBe("Kosten");
    expect(menuWort("kosten", "Kosten der Woche")).toBe("Kosten der Woche");
    expect(menuWort("kosten", "4")).toBe("4");                                  // la pastille de compte
    expect(menuWort("toString", "Kosten")).toBe("Kosten");
    expect(menuWort("lohnauto", "Lohnabrechnungen")).toBe("Lohnabrechnungen");  // aucune entrée de paie
  });
  it("aucune vue de paie dans la table ; idempotent", () => {
    for (const v of Object.keys(MENU_WORT)) expect(istPaieView(v)).toBe(false);
    for (const [v, [, neu]] of Object.entries(MENU_WORT)) expect(menuWort(v, neu)).toBe(neu);
  });
});

describe("la paie reste sur l'ancien chemin", () => {
  it("les vues de paie ne sont jamais réécrites", () => {
    for (const v of ["lohnauto", "lohnmonat", "lohn", "loehne", "abwesenheiten"]) expect(istPaieView(v)).toBe(true);
    for (const v of ["lage", "plan", "quartal", "monat", "unterkunft", "stamm", "tagesberichte_team"]) expect(istPaieView(v)).toBe(false);
    expect(PAIE_VIEWS.length).toBe(5);
  });
  it("aucun fichier de paie n'importe le hotfix", () => {
    const fichiers = [];
    const tour = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) tour(p); else fichiers.push(p); } };
    tour("src/modules/lohn");
    for (const f of readdirSync("src/lib")) if (/^lohn/.test(f) && statSync(join("src/lib", f)).isFile()) fichiers.push(join("src/lib", f));
    for (const f of fichiers) expect(readFileSync(f, "utf8"), f).not.toMatch(/hotfixTexte1214|hfTexte1214/);
  });
});

describe("Abläufe (Cockpit du Netz)", () => {
  it("AUS : « unbekannt » garde le texte d'hier ; AN : aucun mode affirmé", () => {
    expect(wasText("unbekannt")).toBe(COCKPIT_TEXT.was_text_test);
    karte({ [HF_TEXTE_SCHALTER]: "an" });
    expect(wasText("unbekannt")).toBe(WAS_TEXT_UNBEKANNT);
    expect(WAS_TEXT_UNBEKANNT).not.toMatch(/Testbetrieb/);
    expect(wasText("test")).toBe(COCKPIT_TEXT.was_text_test);   // un vrai Testbetrieb le dit toujours
    expect(wasText("pausiert")).toBe(COCKPIT_TEXT.was_text_test);
    expect(wasText("auto")).toBe(COCKPIT_TEXT.was_text);
    expect(wasText("fragt")).toBe(COCKPIT_TEXT.was_text_fragt);
  });
  it("AUS : l'emoji, le même ; AN : l'icône au trait", () => {
    expect(netzIc("💡 ", false)).toBe("💡 ");
    expect(netzIc("🎛️", false, { solo: true })).toBe("🎛️");
    karte({ [HF_TEXTE_SCHALTER]: "an" });
    expect(typeof netzIc("💡 ", false)).toBe("object");
    expect(typeof netzIc("🎛️", false, { solo: true })).toBe("object");
    expect(netzIc("🎉", false)).toBe("🎉");   // sans icône de la maison : l'emoji reste
  });
});
