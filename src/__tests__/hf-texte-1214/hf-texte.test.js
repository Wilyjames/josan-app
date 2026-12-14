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
