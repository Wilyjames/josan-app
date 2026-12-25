// ------------------------------------------------------------
//  R12 · RUBRIQUE A5 (LES BORDS) — LE RESTE DE n°408, CÔTÉ ÉCRAN.
//
//  CE QUI ÉTAIT DÉJÀ RÉPARÉ (nuit du 02.09, benché par
//  n408-n418-der-schein-gilt-die-ganze-periode.test.js) : le DÉPÔT juge le
//  permis sur toute la période. `zuordnungPeriodeSpeichern` et
//  `zuordnungPeriodeBearbeiten` appellent `fuehrerscheinSperrTextFuerZeitraum`
//  et lèvent. Décision de Proprietaire du 02.09 : « valable sur TOUTE la période ».
//
//  CE QUI RESTAIT, ET QUE CE BANC PROUVE : l'ÉCRAN, lui, jugeait encore le
//  permis à `new Date()`. `periodeSpeichern` appelait `fsRefus(pMa)`, qui lit
//  `fuehrerscheinStatus(akte)` SANS date — l'instant du clic, jamais `von` ni
//  `bis`. La règle était écrite, juste, et relue par le dépôt ; rien ne
//  l'appelait à l'endroit où l'homme clique (troisième forme de défaut déjà
//  payée par la maison : le déclencheur manquant).
//
//  DEUX TORTS, PAS UN — et c'est le second qui mord :
//   ① TROP PERMISSIF (le n°408 d'origine, K-0186) : permis valable
//      AUJOURD'HUI mais expiré avant `von` → l'écran laisse passer, et c'est
//      le dépôt qui refuse, après l'aller-retour. Le refus arrive, mais après
//      le geste, alors que l'écran refuse DÉJÀ le créneau occupé avant
//      d'écrire (`zuordnungPeriodeFehler`, l.449). Deux poids, deux mesures
//      sur la même porte.
//   ② TROP SÉVÈRE, et invisible jusqu'ici : permis expiré AUJOURD'HUI, mais
//      période ENTIÈREMENT PASSÉE, à un moment où il était valable. Le dépôt
//      l'ACCEPTE (c'est de l'historique légitime, `bis` rempli ne touche pas
//      le conducteur courant). L'écran, lui, REFUSE — il juge aujourd'hui.
//      La correction d'un historique devient impossible depuis l'écran pour
//      tout homme dont le permis a expiré depuis, et le motif affiché parle
//      d'une expiration qui n'a rien à voir avec la période saisie.
//
//  Aucune règle de fond n'est décidée ici : la règle est celle de Proprietaire du
//  02.09, déjà tenue par le dépôt. On la fait tenir par l'écran aussi.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import {
  fuehrerscheinStatus, fuehrerscheinSperre,
  fuehrerscheinSperrTextFuerZeitraum, fuehrerscheinSperreFuerZeitraum,
} from "../logic.js";

const iso = (t) => {
  const d = new Date(Date.now() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// RESSERRÉ 05.09.2026 — DÉCISION DE PROPRIETAIRE n°26c-date (« la date en clair »),
// étendue aux bornes de période par le défaut S48 du Fuhrpark.
const tag = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso(t)); return `${m[3]}.${m[2]}.${m[1]}`; };
const JSX = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R12/A5 — l'écran juge le permis sur la période demandée, comme le dépôt", () => {
  it("① UNIT — la Sperre d'une période se décide sur von et bis, et dit LAQUELLE des deux bornes tombe", () => {
    const fs = { nummer: "B-1", klassen: "B", gueltigBis: iso(1) };   // valable jusqu'à demain
    // Rien ne s'oppose à une période qui tient d'un bout à l'autre.
    expect(fuehrerscheinSperreFuerZeitraum(fs, iso(0), iso(1))).toBeNull();
    // Entièrement postérieure à l'expiration : c'est la borne von qui tombe,
    // donc PAS « innerhalb der Periode » — le permis n'est pas mort pendant,
    // il était déjà mort avant de commencer.
    const nachher = fuehrerscheinSperreFuerZeitraum(fs, iso(4), iso(9));
    expect(nachher, "K-0186 : la porte acceptait").toBeTruthy();
    expect(nachher.sperre.art).toBe("abgelaufen");
    expect(nachher.imZeitraum, "tombée à von, pas pendant").toBe(false);
    // Valable à von, périmé avant bis : la borne bis tombe — le refus doit
    // pouvoir nommer la période, sinon il parle d'une date que l'écran ne
    // montre nulle part.
    const mitten = fuehrerscheinSperreFuerZeitraum(fs, iso(0), iso(5));
    expect(mitten.imZeitraum, "morte PENDANT la période").toBe(true);
    // L'absent refusé comme le périmé (Wortlaut 170).
    expect(fuehrerscheinSperreFuerZeitraum(null, iso(0), iso(2))).toBeTruthy();
  });

  it("② UNIT — le texte du dépôt n'a pas bougé : il se construit sur la même décision", () => {
    // La fonction texte est désormais assise sur la fonction structurée. Le
    // dépôt lève toujours les mêmes phrases : un banc vert de la nuit du 02.09
    // ne doit pas devenir rouge parce qu'on a fait de la place à l'écran.
    const fs = { nummer: "B-1", klassen: "B", gueltigBis: iso(1) };
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(0), iso(0))).toBeNull();
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9))).toMatch(/abgelaufen|nur gültig bis/i);
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9))).not.toContain("innerhalb der Periode");
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(0), iso(5)))
      .toContain(`innerhalb der Periode (${tag(0)} – ${tag(5)})`);
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), null), "période ouverte").toBeTruthy();
    // Le nom de l'homme reste en tête, la date du document derrière « seit »
    // (gabarit n°332 : nommer l'homme ET la date ; forme n°26c-date).
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9))).toMatch(/^Vollzeit · /);
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9))).toContain(`nur gültig bis ${tag(1)}`);
    expect(fuehrerscheinSperrTextFuerZeitraum(fs, "Vollzeit", iso(4), iso(9))).not.toContain(iso(1));
  });

  it("③ LE TORT QUI MORD — un historique passé, permis expiré depuis : le dépôt accepte, l'écran ne doit plus refuser", async () => {
    const fs = { nummer: "B-2", klassen: "B", gueltigBis: iso(-1) };   // expiré HIER
    // Ce que jugeait l'écran : aujourd'hui. Il refuse — et il a tort ici.
    expect(fuehrerscheinSperre(fuehrerscheinStatus(fs)), "l'ancien chemin de l'écran refusait").toBeTruthy();
    // Ce que juge la période demandée : entièrement dans la validité passée.
    expect(fuehrerscheinSperreFuerZeitraum(fs, iso(-10), iso(-5)), "rien ne s'y oppose").toBeNull();
    // Et le dépôt, lui, l'écrit sans broncher — donc l'écran bloquait un geste
    // que la règle autorise, ce que personne ne pouvait voir depuis l'écran.
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-A5H", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-a5h", fs);
    const ok = await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: f.id, mitarbeiterId: "ma-a5h", mitarbeiterName: "Vollzeit",
      von: iso(-10), bis: iso(-5) });
    expect(ok).toBeTruthy();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.filter((z) => z.fahrzeugId === f.id)).toHaveLength(1);
  });

  it("④ L'ÉCRAN — « Periode speichern » passe par la porte de la PÉRIODE, l'assignation SOFORT par celle d'aujourd'hui", () => {
    const periode = JSX.slice(JSX.indexOf("const periodeSpeichern"), JSX.indexOf("const periodeSpeichern") + 900);
    expect(periode, "la période se juge sur von/bis").toContain("fsRefusZeitraum(pMa, pVon, pBis || null)");
    expect(periode, "plus de jugement à l'instant du clic sur cette porte").not.toMatch(/fsRefus\(pMa\)/);
    // La porte SOFORT, elle, remet la voiture MAINTENANT : « aujourd'hui » y
    // est la bonne date, et ce banc la protège d'une correction trop large.
    const sofort = JSX.slice(JSX.indexOf("const tuZuordnen"), JSX.indexOf("const tuZuordnen") + 400);
    expect(sofort).toContain("fsRefus(mitarbeiterId)");
  });
});
