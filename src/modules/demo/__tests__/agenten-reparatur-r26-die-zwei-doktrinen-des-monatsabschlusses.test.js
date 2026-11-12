// ============================================================
//  R26 × R05 · LES DEUX DOCTRINES DE `state:monatsabschluss` — TRANCHÉES ET
//  PROUVÉES, LE 03.09.2026.
//
//  CE QUI A ÉTÉ MESURÉ ET NON TRANCHÉ À 15 H (dossier R26, VII, transversal
//  « frontières nommées ») :
//   « R5 (les verrous survivent) : DEUX DOCTRINES MESURÉES. Le bouton
//     "tableaux" garde `state:monatsabschluss` (il est hors STATE_KEYS) ; la
//     sortie d'usine l'EMPORTE — la clé est dans KOMPLETT_LEEREN,
//     src/modules/demo/global.js:228, hors de ma propriété. […] Le test ㉗
//     épingle l'état du 03.09 : il rougira le jour où le voisin tranche. »
//
//  LA RÈGLE POSÉE (n°41bis / TEST 100, celle qui décide déjà de `qualis`,
//  `dispoprofiles`, `lohnkonfig` et du droit à congé) : CE QUI SE PARAMÈTRE
//  RESTE, CE QUI SE SAISIT PART. Une clôture de mois est une SAISIE — elle ne
//  règle rien pour l'avenir, elle PORTE sur des données saisies (les heures et
//  les euros d'un mois) et elle en fige la photo.
//   ⒜ La SORTIE D'USINE l'EMPORTE : une base neuve n'a plus ces heures ni ces
//      euros, et un verrou qui leur survivrait fermerait un mois vide — la
//      paie refuserait des saisies neuves au nom d'un mois de recette.
//      L'acte reste réversible (la clé est photographiée).
//   ⒝ Le bouton « TABLEAUX » la GARDE : ce n'est pas un reset, c'est un
//      vidage des tableaux opérationnels, et il ne touche à AUCUN mois.
//      Effacer le verrou en laissant la matière du mois debout ROUVRIRAIT un
//      mois clos sans qu'un homme l'ait décidé — or la réouverture est un
//      acte tracé, motivé, réservé à trois profils (R05).
//
//  L'IMPLÉMENTATION NE CONTREDIT PAS LA RÈGLE : elle la portait déjà, sans un
//  mot pour le dire. La réparation est donc l'ÉCRIT — les deux doctrines
//  documentées AU MÊME ENDROIT (`demo/global.js`, dans `KOMPLETT_LEEREN`) — et
//  ce banc, qui prouve CHACUNE par un geste réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import {
  sammleBackup, backupWiederherstellen, dashboardsZuruecksetzen,
  STATE_KEYS, ZUSATZ_BACKUP_KEYS,
} from "../../../lib/backup.js";
import { werksReset, KOMPLETT_LEEREN } from "../global.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";

const BUERO_ABSCHLUSS_KEY = "state:bueroabschluss";
const GLOBAL_QUELLE = readFileSync(new URL("../global.js", import.meta.url), "utf8");

const VERROU = { "2026-07": { gesperrt: true, wer: "le propriétaire", grund: null,
  ts: "2026-08-01T08:00:00.000Z" } };
const VERROU_BUERO = { "2026-07": { status: "geschlossen", wer: "le propriétaire" } };

/** L'entreprise la veille du geste : un mois clos, et la MATIÈRE de ce mois. */
async function remplir() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet(ABSCHLUSS_KEY, VERROU);
  await sSet(BUERO_ABSCHLUSS_KEY, VERROU_BUERO);
  // La matière que le verrou ferme — des SAISIES, elles aussi :
  await sSet("state:wa", { "KW28|0|0": { gemeldet: "Anna" } });
  await sSet("state:buero", [{ id: "b1", maId: "m1", datum: "2026-07-06", stunden: 4 }]);
  // Et un RÉGLAGE, pour que la ligne de partage ait deux côtés :
  await sSet("state:lohnkonfig", { nachtzuschlag: 25 });
}

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplir();
});
afterEach(() => { setGlobalDemo(false); });

describe("⒜ DOCTRINE DE LA SORTIE D'USINE — une clôture est une SAISIE, elle part", () => {
  it("le Werksreset emporte le mois clôturé, du chantier ET du bureau", async () => {
    expect(await sGet(ABSCHLUSS_KEY, null), "le verrou est là la veille").toEqual(VERROU);
    await werksReset("le propriétaire", "master");
    expect(await sGet(ABSCHLUSS_KEY, null), "plus aucun mois clos").toEqual({});
    expect(await sGet(BUERO_ABSCHLUSS_KEY, null),
      "entrée 143 : le Nachweis du bureau suit la même loi, séparément").toEqual({});
  });

  it("…parce que la MATIÈRE du mois part avec : un verrou survivant fermerait un mois vide", async () => {
    await werksReset("le propriétaire", "master");
    expect(await sGet("state:wa", null), "les semaines saisies partent").toEqual({});
    expect(await sGet("state:buero", null), "les heures de bureau saisies partent").toEqual([]);
    // Et la règle de partage tient son autre moitié : le RÉGLAGE reste.
    expect(await sGet("state:lohnkonfig", null),
      "ce qui se PARAMÈTRE reste — c'est la même règle qui décide des deux").toEqual({ nachtzuschlag: 25 });
  });

  it("et l'acte reste réversible : la clé est photographiée avant le ménage", async () => {
    expect(ZUSATZ_BACKUP_KEYS, "la sauvegarde l'emporte…").toContain(ABSCHLUSS_KEY);
    expect(ZUSATZ_BACKUP_KEYS).toContain(BUERO_ABSCHLUSS_KEY);
    const photo = await sammleBackup();
    await werksReset("le propriétaire", "master");
    expect(await sGet(ABSCHLUSS_KEY, null)).toEqual({});
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet(ABSCHLUSS_KEY, null), "…et la rend au mois près").toEqual(VERROU);
    expect(await sGet(BUERO_ABSCHLUSS_KEY, null)).toEqual(VERROU_BUERO);
  });
});

describe("⒝ DOCTRINE DU BOUTON « TABLEAUX » — il ne touche à aucun mois, il le garde", () => {
  it("un mois clos survit au vidage des tableaux, intact, octet pour octet", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette du 03.09" });
    expect(await sGet(ABSCHLUSS_KEY, null), "le verrou du chantier survit").toEqual(VERROU);
    expect(await sGet(BUERO_ABSCHLUSS_KEY, null), "celui du bureau aussi").toEqual(VERROU_BUERO);
  });

  it("…et c'est cohérent : ce bouton ne regarde même pas la clé (elle est hors STATE_KEYS)", async () => {
    expect(STATE_KEYS).not.toContain(ABSCHLUSS_KEY);
    expect(STATE_KEYS).not.toContain(BUERO_ABSCHLUSS_KEY);
  });

  it("la RAISON, mesurée : le vidage des tableaux ne rouvre jamais un mois clos en douce", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "recette du 03.09" });
    const v = await sGet(ABSCHLUSS_KEY, null);
    expect(v["2026-07"].gesperrt, "le mois est encore fermé après le geste").toBe(true);
    expect(v["2026-07"].wer, "et il porte toujours le nom de qui l'a fermé").toBe("le propriétaire");
  });
});

describe("LA RÈGLE EST ÉCRITE, ET AU MÊME ENDROIT QUE LES DEUX PORTÉES", () => {
  it("les deux doctrines sont documentées dans `KOMPLETT_LEEREN`, avec leur motif", () => {
    const i = GLOBAL_QUELLE.indexOf("LES DEUX DOCTRINES DE `state:monatsabschluss`");
    expect(i, "le commentaire existe").toBeGreaterThan(0);
    const j = GLOBAL_QUELLE.indexOf("export const KOMPLETT_LEEREN");
    const k = GLOBAL_QUELLE.indexOf('"state:monatsabschluss"', j);
    expect(j, "…et il vit DANS la liste qui décide, pas trois écrans plus loin")
      .toBeLessThan(i);
    expect(i).toBeLessThan(k);
    // Il nomme les DEUX boutons — un lecteur qui n'en connaît qu'un se
    // retrouverait devant la même question dans six mois.
    const bloc = GLOBAL_QUELLE.slice(i, k);
    expect(bloc).toContain("dashboardsZuruecksetzen");
    expect(bloc).toContain("werksReset");
    // Et il nomme la règle qui tranche, mot pour mot.
    expect(bloc).toContain("SE PARAMÈTRE RESTE, CE QUI SE SAISIT PART");
  });

  it("les trois listes disent la même chose que les deux gestes", () => {
    expect(KOMPLETT_LEEREN, "la sortie d'usine l'emporte").toContain(ABSCHLUSS_KEY);
    expect(KOMPLETT_LEEREN).toContain(BUERO_ABSCHLUSS_KEY);
    expect(STATE_KEYS, "le bouton « tableaux » ne la voit pas").not.toContain(ABSCHLUSS_KEY);
    expect(ZUSATZ_BACKUP_KEYS, "et rien ne se vide sans être photographié")
      .toContain(ABSCHLUSS_KEY);
  });
});
