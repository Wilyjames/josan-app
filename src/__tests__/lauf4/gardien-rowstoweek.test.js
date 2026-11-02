// ============================================================
//  LAUF 4 · GARDIEN ③ (LESER-DES-PLANS.jsonl) — rowsToWeek N'A AUCUN
//  GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE. `rowsToWeek` (src/data/repositories/planung.js:373-394),
//  quand une ligne `schichten` n'a pas de sidecar `notiz` v2kv valide (une
//  ligne écrite hors repository, chemin de SECOURS), reconstruit le lundi
//  depuis la seule colonne `datum` (l.312-313) :
//    const d = new Date(r.datum + "T00:00:00");         // lecture LOCALE
//    const mon = new Date(d - ((d.getDay()+6)%7) * 86400000);
//  C'est LE SEUL LECTEUR CLIENT QUI RECOPIE LE DÉCALAGE (LESER-DES-PLANS.
//  jsonl) : si `datum` porte la veille (le défaut mesuré en production du
//  10 au 12.10.2026, lot K14), le lundi déduit peut tomber dans la SEMAINE
//  PRÉCÉDENTE — pas seulement le mauvais jour dans la bonne semaine.
//
//  CE QU'IL N'A PAS. Le suffixe littéral « T00:00:00 » force une lecture
//  LOCALE (jamais l'UTC de minuit) : il est donc IMMUNISÉ contre l'AUTRE
//  défaut de la maison (une date nue lue en UTC, cf. constat ⑦ / 8a812b0ef).
//  Les deux défauts sont indépendants ; ce banc ne mesure que celui que
//  `rowsToWeek` porte réellement.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE du calcul
//  dans la source et énonce la loi de CETTE forme ; si elle change (par
//  exemple vers une lecture par `source_key`), la dernière clause fait
//  tomber le banc au lieu de mesurer en silence un code qu'il ne reconnaît
//  plus. Aucune heure de Berlin n'est écrite en dur : chaque attendu est
//  calculé par le MÊME calcul local que la source, jamais une chaîne figée.
//
//  Pur JS, aucune base, aucun réseau. Léger (pas de PGlite).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { rowsToWeek } from "../../data/repositories/planung.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src", "data", "repositories", "planung.js"), "utf8");
const DEFINITION = (() => {
  const i = SRC.indexOf("export function rowsToWeek");
  const j = SRC.indexOf("export function", i + 10);
  return SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /new Date\s*\(\s*r\.datum\s*\+\s*"T00:00:00"\s*\)/.test(DEFINITION)
  && /\(\s*d\.getDay\(\)\s*\+\s*6\s*\)\s*%\s*7/.test(DEFINITION)
  ? "colonne_locale_lundi_iso" : "inconnu";

/** Une ligne « hors repository » : pas de sidecar v2kv, la reconstruction
 *  minimale de rowsToWeek s'applique (l.306-324). */
const ligne = (datum) => ({ datum, notiz: null, typ: "Strecke Gardien3", von: "07:00", bis: "15:00",
  status: "abgeschlossen", kritisch: false });
/** Le lundi attendu, calculé par le MÊME calcul local que la source —
 *  jamais une chaîne figée, jamais un décalage de Berlin en dur. */
const lundiAttendu = (datumStr) => {
  const d = new Date(`${datumStr}T00:00:00`);
  return new Date(d.getTime() - ((d.getDay() + 6) % 7) * 86400000).toISOString();
};

describe("LAUF 4 · gardien ③ · rowsToWeek (le seul lecteur client qui recopie le décalage)", () => {
  it("forme connue : lecture locale de datum, puis lundi par modulo 7 jours", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_locale_lundi_iso");
  });

  it("colonne JUSTE (datum = le vrai lundi) : la semaine reconstruite porte le bon lundi", () => {
    const r = rowsToWeek("23.11-29.11.26", [ligne("2026-11-23")]);
    expect(r.monday).toBe(lundiAttendu("2026-11-23"));
    // 2026-11-23 est bien un lundi (DREHBUCH-14-TAGE.md : le 26.11 est un
    // jeudi) : la reconstruction ne décale rien quand la colonne est juste.
    expect(new Date(r.monday).getTime()).toBe(new Date("2026-11-23T00:00:00").getTime());
  });

  it("colonne DÉCALÉE d'un jour (datum = la veille, le défaut mesuré par K14) : le lundi tombe dans la semaine PRÉCÉDENTE", () => {
    // La veille d'un lundi est un dimanche : (dimanche.getDay()+6)%7 = 6,
    // donc le lundi déduit recule d'une semaine entière, pas d'un jour.
    const r = rowsToWeek("23.11-29.11.26", [ligne("2026-11-22")]);
    expect(r.monday).toBe(lundiAttendu("2026-11-22"));
    const ecartJours = (new Date("2026-11-23T00:00:00") - new Date(r.monday)) / 86400000;
    expect(ecartJours, "le défaut nommé par LESER-DES-PLANS.jsonl : pas un jour, SEPT").toBe(7);
  });

  it("immunisé contre l'AUTRE défaut de la maison : le suffixe T00:00:00 force une lecture locale, jamais l'UTC de minuit", () => {
    const avecSuffixe = new Date("2026-11-23T00:00:00").getTime();
    const sansSuffixe = new Date("2026-11-23").getTime();
    const versatzMinutes = -new Date("2026-11-23T00:00:00").getTimezoneOffset();
    if (versatzMinutes !== 0) expect(avecSuffixe).not.toBe(sansSuffixe);
    // rowsToWeek lit toujours AVEC le suffixe : la forme ⑦ (date nue en UTC)
    // ne s'applique pas à ce lecteur, et ce banc ne la lui impute pas.
    expect(DEFINITION).toContain('"T00:00:00"');
  });

  it("deux lundis de fuseaux différents (été/hiver) : la forme tient dans les deux", () => {
    for (const [datum, label] of [["2026-10-19", "lundi d'été"], ["2026-12-14", "lundi d'hiver"]]) {
      const r = rowsToWeek("probe", [ligne(datum)]);
      expect(r.monday, label).toBe(lundiAttendu(datum));
      expect(new Date(r.monday).getTime(), label).toBe(new Date(`${datum}T00:00:00`).getTime());
    }
  });
});
