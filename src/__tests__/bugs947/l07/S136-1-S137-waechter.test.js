// ============================================================
//  BUGS-947 · L07 — LA SENTINELLE TÜV ET LE FORMULAIRE ABANDONNE.
//
//  S136-1  Passe la Frist de 6 s, « Abbrechen » revit (S46/KONF2) mais
//          `tuSpeichern` continue : en revenant, l ecriture appelait encore
//          `schliessen()` — `setForm(null)` chez le parent — et fermait le
//          formulaire ALORS ouvert, dont la saisie etait perdue.
//  S137-2  Une TÜV PERIMEE rend `stufe` 7 : la MEME cle que l etage « moins
//          d une semaine ». La cloche « TÜV ist ABGELAUFEN » ne partait donc
//          jamais dans une session qui avait deja vu l etage 7.
//  S137-1  Et la cle ne portait pas la DATE : une TÜV repoussee puis echue a
//          nouveau ne donnait aucune cloche neuve.
//  S137-3  Les cles entraient dans le cache AVANT l envoi, et le `catch` ne
//          faisait qu avertir la console : un envoi echoue n etait plus jamais
//          retente de la session.
//  S136-8  Le garde d entree sortait aussi sur une liste VIDE, donc
//          `raeumeAuf` ne tournait plus : les relances du dernier vehicule
//          supprime restaient dans les cloches.
//  S137-7  `new Date("YYYY-MM-DD")` est minuit UTC, `setHours` travaille en
//          heure LOCALE : a l ouest d UTC le jour reculait d un cran.
//
//  Les trois premiers vivent dans des composants React, et la maison tourne
//  ses bancs en node sans DOM : on les lit dans la SOURCE, comme le fait deja
//  le banc du champ de date. `tuevMeldungStufen` et `tuevInfo`, eux, sont
//  purs : ils se jouent pour de vrai.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tuevMeldungStufen, tuevInfo, tuevWartungInfo, ereignisZeitlage } from "../../../modules/fuhrpark/logic.js";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const WAECHTER = lies("src/modules/fuhrpark/components/FuhrparkWaechter.jsx");
const BEREICH = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
const LOGIC = lies("src/modules/fuhrpark/logic.js");

/** Le corps de `FahrzeugFormular`, jusqu'au composant suivant. */
const BLOC_FORM = (() => {
  const i = BEREICH.indexOf("function FahrzeugFormular(");
  const j = BEREICH.indexOf("\nfunction ", i + 10);
  return BEREICH.slice(i, j < 0 ? undefined : j);
})();

describe("S136-1 — un formulaire abandonne ne ferme plus celui du voisin", () => {
  it("« Abbrechen » leve un drapeau d abandon avant de fermer", () => {
    expect(BLOC_FORM, "un ref d abandon").toMatch(/verlassen\s*=\s*useRef\(false\)/);
    expect(BLOC_FORM).toMatch(/verlassenUndSchliessen\s*=\s*\(\)\s*=>\s*\{\s*verlassen\.current\s*=\s*true;\s*schliessen\(\);/);
    expect(BLOC_FORM, "et c est lui que le bouton appelle")
      .toMatch(/onClick=\{verlassenUndSchliessen\}/);
  });

  it("l ecriture qui revient apres l abandon ne ferme rien et ne dit rien", () => {
    const i = BLOC_FORM.indexOf("await speichern({");
    expect(i).toBeGreaterThan(0);
    const apres = BLOC_FORM.slice(i);
    const garde = apres.indexOf("if (verlassen.current) return;");
    const fermeture = apres.indexOf("schliessen();");
    expect(garde, "la garde existe").toBeGreaterThan(0);
    expect(garde, "et elle passe DEVANT la fermeture").toBeLessThan(fermeture);
    const toast = apres.indexOf('toast("✓ " + tt("Fahrzeug gespeichert")');
    expect(garde, "et devant le toast de succes").toBeLessThan(toast);
  });

  it("la remise a zero de l attente survit aux deux sorties (finally)", () => {
    expect(BLOC_FORM).toMatch(/\}\s*finally\s*\{[\s\S]*setWartet\(false\);[\s\S]*setBusy\(false\);/);
  });
});

describe("S137-2 / S137-1 — la cle dit ce que la cloche dit", () => {
  it("la cle porte la DATE et l ETAT, plus le seul etage", () => {
    expect(WAECHTER).toContain('`fz-tuev:${f.id}:${f.tuevBis || "-"}:${abgelaufen ? "abgelaufen" : stufe}`');
  });

  it("et c est bien le MEME etage que rend une TÜV perimee (la cause)", () => {
    const perime = tuevMeldungStufen({ id: "f1", tuevBis: "2026-01-01" }, new Date("2026-06-01T12:00:00"));
    const woche = tuevMeldungStufen({ id: "f1", tuevBis: "2026-06-05" }, new Date("2026-06-01T12:00:00"));
    expect(perime).toHaveLength(1);
    expect(perime[0].abgelaufen, "perimee").toBe(true);
    expect(woche.some((x) => x.stufe === perime[0].stufe),
      "le MEME etage 7 : sans `abgelaufen` dans la cle, les deux cloches se confondent").toBe(true);
    expect(woche.every((x) => x.abgelaufen === false)).toBe(true);
  });

  it("deux dates de TÜV donnent deux cles, meme a etage egal", () => {
    // La cle est une chaine de la source ; on la rejoue a la lettre.
    const cle = (f, { stufe, abgelaufen }) => `fz-tuev:${f.id}:${f.tuevBis || "-"}:${abgelaufen ? "abgelaufen" : stufe}`;
    const a = { id: "f1", tuevBis: "2026-06-05" };
    const b = { id: "f1", tuevBis: "2026-06-06" };
    const now = new Date("2026-06-01T12:00:00");
    expect(cle(a, tuevMeldungStufen(a, now)[0])).not.toBe(cle(b, tuevMeldungStufen(b, now)[0]));
  });
});

describe("S137-3 — le cache ne retient que ce qui est parti", () => {
  it("les cles neuves sont posees APRES `sendeAlle`", () => {
    const iEnvoi = WAECHTER.indexOf("await notificationsRepository.sendeAlle(lot)");
    const iCache = WAECHTER.indexOf("gesendet.current.add(k)");
    expect(iEnvoi).toBeGreaterThan(0);
    expect(iCache, "l ajout au cache suit l envoi").toBeGreaterThan(iEnvoi);
    expect(WAECHTER, "et plus aucun ajout dans la boucle de collecte")
      .not.toMatch(/gesendet\.current\.add\(key\)/);
  });
});

describe("S136-8 — une flotte vide reste une flotte a ranger", () => {
  it("le garde d entree ne sort que sur une liste NON LUE", () => {
    expect(WAECHTER).toMatch(/if \(!fp\.fahrzeuge\) return;/);
    expect(WAECHTER, "l ancien `!length` fermait aussi le rangement")
      .not.toMatch(/if \(!fp\.fahrzeuge \|\| !fp\.fahrzeuge\.length\) return;/);
  });
});

describe("S137-7 — une date nue se lit en heure locale", () => {
  it("les trois lecteurs passent par le MEME tagAnfang", () => {
    expect(LOGIC).toMatch(/function tagAnfang\(wert\)/);
    expect(LOGIC).toMatch(/\+ "T00:00:00"/);
    // Plus un seul `new Date(<brut>)` suivi d un setHours dans ces trois-la.
    for (const fn of ["tuevInfo", "tuevWartungInfo", "ereignisZeitlage"]) {
      const i = LOGIC.indexOf(`export function ${fn}(`);
      expect(i, fn).toBeGreaterThan(0);
      const corps = LOGIC.slice(i, i + 420);
      expect(corps, `${fn} lit le jour par tagAnfang`).toMatch(/tagAnfang\(/);
      expect(corps, `${fn} ne refait plus un Date brut + setHours`)
        .not.toMatch(/const d0 = new Date\(d\); d0\.setHours/);
    }
  });

  it("le jour d aujourd hui vaut bien zero jour, et une date illisible rend null", () => {
    const heute = new Date();
    const iso = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-${String(heute.getDate()).padStart(2, "0")}`;
    expect(tuevInfo(iso, heute).tage).toBe(0);
    expect(tuevWartungInfo(iso, heute).tage).toBe(0);
    expect(ereignisZeitlage(iso, heute)).toEqual({ kuenftig: false, tage: 0 });
    expect(tuevInfo("kein Datum")).toBe(null);
    expect(tuevWartungInfo("kein Datum")).toBe(null);
    expect(ereignisZeitlage("kein Datum")).toBe(null);
  });

  // La preuve du defaut lui-meme demande un fuseau NEGATIF : a l est d UTC
  // (Berlin) les deux lectures tombent sur le meme jour. Le conteneur de la
  // campagne tourne en UTC, donc cette clause ne se joue que la ou elle a un
  // sens — et elle est rouge sur le code d avant (verifie sous
  // TZ=America/New_York).
  const westlich = new Date("2026-09-10T00:00:00").getTimezoneOffset() > 0;
  it.runIf(westlich)("a l ouest d UTC, le jour ne recule plus d un cran", () => {
    const now = new Date("2026-09-10T12:00:00");   // midi LOCAL le 10
    expect(tuevInfo("2026-09-10", now).tage, "le 10 est aujourd hui").toBe(0);
    expect(tuevInfo("2026-09-11", now).tage).toBe(1);
    expect(ereignisZeitlage("2026-09-10", now)).toEqual({ kuenftig: false, tage: 0 });
  });
});
