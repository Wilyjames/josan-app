// ============================================================
//  AUDIT 18/02 · K3-FIX-ABWESENHEIT-REST (30.10.2026).
//
//  18-K1 · Dans le compte de congés, la colonne « Übertrag verfällt » devenait
//          en édition un champ ANNÉE (`entwurf.jahr`) sans le dire : qui
//          attendait une date changeait l'année du compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const VERW = lies("../../verwaltung/components/VerwaltungBereich.jsx");

describe("18-K1 · le champ de l'année du compte dit son nom", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.jahr}")) || "";

  it("la cellule d'édition s'appelle « Kontojahr », pas « Übertrag verfällt »", () => {
    expect(zeile).toMatch(/data-lbl=\{tt\("Kontojahr"\)\}/);
    expect(zeile).toMatch(/aria-label=\{tt\("Kontojahr"\)\}/);
    expect(zeile).not.toMatch(/data-lbl=\{tt\("Übertrag verfällt"\)\}/);
  });

  it("à côté du champ, la date de déchéance qui découle de l'année saisie", () => {
    expect(zeile).toMatch(/uebertragVerfaelltAm\(entwurf\.jahr/);
  });
});

// ============================================================
//  02-M5 · L'Antrag « Gespräch » ne sonnait qu'à la Verwaltung (repli), alors
//          que décident Chefin, Teamleiter et Master (ENTSCHEID_RECHT.gespraech).
//  02-M6 · Le dépôt d'un Antrag appelait `sende` une fois PAR destinataire :
//          quatre lectures et quatre écritures de `state:notifv2` pour un
//          Urlaubsantrag. `sendeAlle` lit une fois et écrit une fois.
// ============================================================
const APP = lies("../../../legacy/App.jsx");

describe("02-M5 · le « Gespräch » sonne chez qui décide", () => {
  const ziele = (APP.match(/const ANTRAG_ZIELE=\{[\s\S]*?\};/) || [""])[0];
  it("ANTRAG_ZIELE a une entrée `gespraech` : Teamleiter et Chefin", () => {
    expect(ziele).toMatch(/gespraech:\["dispo:teamleiter","dispo:chefin"\]/);
  });
  it("ces destinataires décident bien du « Gespräch » par défaut", async () => {
    const { kannBearbeiten } = await import("../../antraege/logic.js");
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(true);
    expect(kannBearbeiten("chefin", "gespraech")).toBe(true);
  });
});

describe("02-M6 · un dépôt, une lecture, une écriture de la cloche", () => {
  const i = APP.indexOf("for(const[i,an]of(ANTRAG_ZIELE[typ]");
  const bloc = APP.slice(i - 40, i + 900);
  it("les cloches partent en UN lot par `sendeAlle`", () => {
    expect(bloc).toMatch(/notificationsRepository\.sendeAlle\(glocken\)/);
    expect(bloc).not.toMatch(/notificationsRepository\.sende\(\{/);
  });
  it("chaque cloche garde son id, son type et sa cible", () => {
    expect(bloc).toMatch(/glocken\.push\(\{/);
    expect(bloc).toMatch(/id:"antrag:"\+antragId\+\(i\?":"\+an\.split\(":"\)\[1\]:""\)/);
    expect(bloc).toMatch(/typ:"antrag_neu"/);
  });
});

// ============================================================
//  18-M5 · « Genommen » se réécrit à la main à côté du registre
//          `gebuchteAntraege`. Le remplacer par une écriture de correction
//          (± jours, motif) change le format du compte : FRAGE au Inhaber.
//          Ce qui se fait sans rien réécrire : en édition, le champ dit ce que
//          le REGISTRE compte pour l'année du compte, et l'écart se voit.
// ============================================================
describe("18-M5 · le champ « Genommen » montre le registre à côté", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.genommen}")) || "";
  it("le registre de l'année du compte est lu par `gebuchteUrlaubstage`", () => {
    expect(VERW).toMatch(/gebuchteUrlaubstage,/);
    expect(zeile).toMatch(/gebuchteUrlaubstage\(vw\.urlaubKonto\[m\.id\]\)\.filter\(\(t\) => t\.startsWith\(String\(entwurf\.jahr\)\)\)\.length/);
  });
  it("un écart entre saisie et registre est NOMMÉ, pas caché", () => {
    expect(zeile).toMatch(/laut Register/);
    expect(zeile).toMatch(/abw-quelle|hint/);
  });
});
