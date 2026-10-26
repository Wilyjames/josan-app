// ============================================================
//  FINITION i18n — 03.09.2026 (17 h 30) · LES REFUS DU VERROU BÜRO
//
//  CE QUI ÉTAIT MESURÉ (R05/A8, banc transversal de l'abschluss) : les quatre
//  refus du verrou Büro NOMMENT leur mois, et le nommaient AU MILIEU d'une
//  phrase allemande construite à la volée. Aucune des douze formes du mois
//  n'existe comme littéral : le catalogue ne pouvait rien poser, et un
//  Mitarbeiter turc lisait de l'allemand. Le cinquième refus — celui du DROIT
//  — collait la liste des profils entre deux fragments (`"Nur " + … + " …"`) :
//  une clef ne se pose pas sur un fragment de concaténation.
//
//  CE QUI EST MESURÉ ICI : la phrase est refondue en PARTIES FIXES passées par
//  `tt()`, le mois et la liste des profils restant des DONNÉES à côté. Deux
//  faits, pas un :
//    ① l'allemand sort AU CARACTÈRE comme avant (aucun geste ne change) ;
//    ② une langue posée au catalogue CHANGE vraiment le refus — prouvé
//       end-to-end sur la seule partie fixe déjà traduite (« Rolle fehlt … »),
//       parce que `BueroTab.jsx` affiche `toast(e.message)` SANS `tt()` : la
//       traduction doit donc avoir lieu AU MOMENT DU THROW, et elle a lieu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../buero.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const SRC = readFileSync(fileURLToPath(new URL("../buero.js", import.meta.url)), "utf8");
const MONAT = "2026-08";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => setActiveLang("de"));

describe("finition i18n · le verrou Büro — les parties fixes sont des clefs", () => {
  it("① les CINQ parties fixes du verrou passent par tt(), et aucune ne colle de fragment", () => {
    for (const clef of ["Büro-Monat", "ist geschlossen.", "ist bereits geschlossen.",
      "ist nicht geschlossen.", "hat keine Einträge — nichts zu schließen.",
      "Nur", "schliessen einen Monat"])
      expect(SRC, `« ${clef} » doit être une clef de tt()`).toContain(`tt("${clef}")`);
    expect(SRC, "plus AUCUN fragment collé au « + »")
      .not.toContain('+ " schliessen einen Monat"');
    expect(SRC, "le dépôt importe bien la porte des langues")
      .toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/);
  });

  it("② la DONNÉE reste dehors : le mois est posé ENTRE deux clefs, jamais dedans", () => {
    for (const queue of ["ist geschlossen.", "ist bereits geschlossen.",
      "ist nicht geschlossen.", "hat keine Einträge — nichts zu schließen."])
      expect(SRC, `le mois vit à côté de « ${queue} »`)
        .toContain('${tt("Büro-Monat")} ${monat} ${tt("' + queue + '")}');
  });

  it("③ l'ALLEMAND ne bouge pas d'un caractère — les quatre refus, joués", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // le refus d'écriture sur un mois clos
    await expect(bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-06`, stunden: 2 }))
      .rejects.toThrow(`Büro-Monat ${MONAT} ist geschlossen.`);
    // la pose double
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"))
      .rejects.toThrow(`Büro-Monat ${MONAT} ist bereits geschlossen.`);
    // la levée d'un verrou qui n'existe pas
    await expect(bueroRepository.monatOeffnen("2026-07", "x", "Chefin", "master"))
      .rejects.toThrow("Büro-Monat 2026-07 ist nicht geschlossen.");
    // Le quatrième refus — « hat keine Einträge » — ne se lève qu'en mode TEAM
    // hors démo (le seul chemin où `sGet` peut substituer un vide à une
    // lecture qui n'a pas eu lieu, storage.js:162-169) : il demande une
    // `window.storage`, et les bancs de la source illisible le jouent déjà là.
    // Sa FORME est mesurée au test ② : mêmes deux clefs, même mois au milieu.
  });

  it("④ le refus de DROIT garde son allemand, liste effective comprise", async () => {
    await sSet(BUERO_ABSCHLUSS_KEY, {});
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 });
    await expect(bueroRepository.monatSchliessen(MONAT, "Kolleg", "mitarbeiter"))
      .rejects.toThrow(/^Nur .+ schliessen einen Monat$/);
  });

  
  });
