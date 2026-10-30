// ============================================================
//  R05 · A1 — L'ÉCRAN DU BÜRO NE NOMMAIT PAS SON MOIS. RÉPARÉ LE 03.09.2026.
//
//  CE QUI A ÉTÉ MESURÉ ET NON RÉPARÉ À 15 H (dossier R05, VII, « ce qui
//  reste ouvert », point 2) :
//   « `BueroTab.jsx` (l.312) (Revier voisin) devrait passer son `monat`
//     sélectionné à `konditionSetzen` : sans lui, la garde neuve protège le
//     mois COURANT, pas le mois affiché. Un écran ouvert sur juillet clos
//     laisse encore poser la condition. »
//
//  POURQUOI C'EST DE L'ARGENT. `konditionSetzen(maId, patch, akteur, monat)`
//  retombe sur `laufenderMonat()` quand l'appelant se tait — et c'est le bon
//  défaut par défaut : une condition posée aujourd'hui vaut pour aujourd'hui.
//  Mais cet écran-là a un SÉLECTEUR de mois (`<input type="month">`, l.371) :
//  il regarde un mois nommé, il affiche la ventilation de CE mois, et le
//  bouton « speichern » de son panneau Konditionen agit sur CE mois. Poser
//  `{modus:"fix", fixgehalt: 2400}` en regardant un juillet clos déplaçait la
//  ventilation du mois clos (`bueroLohnMonat` écrase le calcul horaire par le
//  Fixgehalt) — le verrou existait, il gardait la mauvaise porte.
//
//  L'écran ne peut pas être RENDU ici (`@testing-library` n'est pas une
//  dépendance du dépôt) : on prouve donc les deux moitiés séparément — la
//  SOURCE nomme le mois affiché, et le DÉPÔT, appelé comme l'écran l'appelle,
//  refuse le mois clos et accepte le mois ouvert.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bueroRepository, bueroLohnMonat } from "../buero.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const SCHIRM = readFileSync(
  new URL("../components/BueroTab.jsx", import.meta.url), "utf8");

const laufend = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
/** Le mois AFFICHÉ du cas : un mois passé, clos, et jamais le mois courant. */
const ANGEZEIGT = "2026-07";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Ce que fait `konditionSpeichern` de l'écran, argument pour argument. */
const schirmSpeichert = (monat) => bueroRepository.konditionSetzen(
  "m1", { modus: "fix", fixgehalt: 2400, stundenTag: null, stundenWoche: null,
    stundenMonat: null, notiz: "" }, "Lohnbüro", monat);
/** Et ce qu'il faisait AVANT la réparation : le même appel, sans le mois. */
const schirmSpeichertAlt = () => bueroRepository.konditionSetzen(
  "m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");

describe("R05 ① — la SOURCE : le bouton nomme le mois qu'il affiche", () => {
  it("`konditionSetzen` reçoit un QUATRIÈME argument, et c'est `monat`", () => {
    expect(SCHIRM).toMatch(/bueroRepository\.konditionSetzen\(/);
    // L'appel se ferme sur `}, wer, monat)` : l'acteur PUIS le mois affiché.
    expect(SCHIRM, "le mois affiché part avec la condition")
      .toMatch(/konditionSetzen\([\s\S]{0,900}?\}, wer, monat\)/);
  });

  it("le mois passé est bien CELUI DU SÉLECTEUR, pas une seconde source", () => {
    // `monat` est l'état du `<input type="month">` de ce panneau — le même que
    // celui qui calcule la ventilation affichée (`bueroLohnMonat(... monat ...)`)
    // et le même que celui qui lit le verrou. Un écran, un mois.
    expect(SCHIRM).toMatch(/const \[monat, setMonat(?:Lokal)?\] = useState\((?:gemeinsamerMonat \|\| )?monthKey\(new Date\(\)\)\)/);   // 30.10 · 16-M1 : le mois partagé de LohnBereich, toujours l'état du sélecteur
    expect(SCHIRM).toMatch(/type="month" value=\{monat\} onChange=\{\(e\) => setMonat\(e\.target\.value\)\}/);
    expect(SCHIRM).toMatch(/bueroLohnMonat\(liste, sd, monat, bkonfig\)/);
  });
});

describe("R05 ② — le DÉPÔT, appelé comme l'écran l'appelle", () => {
  it("un mois CLOS affiché refuse la kondition, en nommant son motif", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    await expect(schirmSpeichert(ANGEZEIGT))
      .rejects.toThrow(`Büro-Monat ${ANGEZEIGT} ist geschlossen.`);
  });

  it("le refus n'écrit RIEN — ni condition, ni ligne de Verlauf", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    const avant = (await verlaufListe("lohn")).length;
    await expect(schirmSpeichert(ANGEZEIGT)).rejects.toThrow();
    expect(await bueroRepository.konfigListe(), "aucune condition posée").toEqual({});
    expect((await verlaufListe("lohn")).length, "un refus ne trace pas").toBe(avant);
  });

  it("et la ventilation du mois clos ne bouge pas d'un centime", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    const liste = await bueroRepository.liste();
    for (const e of liste) await bueroRepository.pruefen(e.id, "Lohnbüro");
    const sd = { mitarbeiter: [{ id: "m1", name: "Anna", bueroStundenlohn: 15 }] };
    const vorher = bueroLohnMonat(await bueroRepository.liste(), sd, ANGEZEIGT, {});
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    await expect(schirmSpeichert(ANGEZEIGT)).rejects.toThrow();
    const nachher = bueroLohnMonat(await bueroRepository.liste(), sd,
      ANGEZEIGT, await bueroRepository.konfigListe());
    expect(nachher, "le Fixgehalt n'est jamais entré").toEqual(vorher);
  });

  it("le mois COURANT ouvert, lui, accepte — même quand un autre mois est clos", async () => {
    const jetzt = laufend();
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    const k = await schirmSpeichert(jetzt);
    expect(k.modus).toBe("fix");
    expect(k.fixgehalt).toBe(2400);
    expect((await bueroRepository.konfigListe()).m1.fixgehalt).toBe(2400);
  });

  it("et le mois affiché redevient accueillant dès qu'on le rouvre", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    await expect(schirmSpeichert(ANGEZEIGT)).rejects.toThrow();
    await bueroRepository.monatOeffnen(ANGEZEIGT, "Korrektur der Kondition", "Lohnbüro", "lohn");
    expect((await schirmSpeichert(ANGEZEIGT)).fixgehalt).toBe(2400);
  });
});

describe("R05 ③ — la contre-épreuve : ce que l'écran faisait la veille", () => {
  it("SANS le mois, la garde protégeait le mois COURANT et laissait passer le mois clos affiché", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    // L'ancien appel à trois arguments : accepté, parce qu'il parle d'un mois
    // que personne n'a fermé — pendant que l'écran, lui, montrait juillet.
    const k = await schirmSpeichertAlt();
    expect(k.fixgehalt, "voilà le défaut mesuré à 15 h").toBe(2400);
    expect(laufend(), "et il ne s'agissait pas du mois affiché").not.toBe(ANGEZEIGT);
  });

  it("le même geste, le mois nommé : refusé — c'est toute la réparation", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${ANGEZEIGT}-06`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(ANGEZEIGT, "Lohnbüro", "lohn");
    await expect(schirmSpeichert(ANGEZEIGT)).rejects.toThrow();
    expect(await bueroRepository.konfigListe()).toEqual({});
  });
});
