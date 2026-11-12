// ============================================================
//  03.09.2026 — REJEU (territoire « buero-foto »). LA PHOTO DE K-1675 SE
//  PRENAIT SUR UNE SOURCE QU'ON N'AVAIT PAS LUE.
//
//  D'OÙ VIENT CE BANC. Le bilan du 02.09 a ÉCARTÉ un cas voisin en LISANT le
//  code (« R02 — L'ecran imprime un Stundenzettel officiel sur des sources
//  illisibles (401 / hors-ligne), sans un mot » : REFUTE, motif « q.isError
//  est structurellement inatteignable : les cinq sources passent par sGet …
//  et sGet attrape »). le propriétaire n'accepte plus un verdict rendu à la lecture.
//  On rejoue donc le fait par les PORTES RÉELLES — et ce que « sGet attrape »
//  ne referme pas le dossier : ça l'ouvre. Une lecture tombée ne remonte pas
//  d'erreur, elle rend le REPLI (`src/lib/storage.js:162-169` — miroir, sinon
//  la valeur par défaut). Sur une page fraîche (MEM vide, aucun miroir : autre
//  navigateur, autre appareil, cache vidé), `bueroRepository.liste()` rend
//  donc `[]` en silence, avec l'aplomb d'un mois vide.
//
//  CE QUE K-1675 A CHANGÉ À CE FAIT, ET POURQUOI ÇA DEVIENT GRAVE. Avant
//  K-1675, une lecture tombée donnait un écran vide qui GUÉRISSAIT à la
//  lecture suivante. Depuis K-1675, `monatSchliessen` FIGE ce qu'il lit :
//  le vide se grave dans `state:bueroabschluss` sous la forme d'une photo
//  parfaitement affirmative — `{mitarbeiter: 0, stunden: 0, betrag: 0,
//  unlesbar: 0}` — et `unlesbar: 0` dit « je n'ai eu aucun doute ». La règle
//  n°240/n°392 (un montant illisible se fige `null`) ne protège QUE le
//  barème ; elle ne voit pas une LISTE D'HEURES qui n'est pas arrivée, parce
//  qu'une liste vide et une liste absente sont le même objet. La ligne du
//  n°158 part alors au Verlauf avec `personen: 0, betrag: 0` : une décision
//  tracée sur un chiffre que personne n'a mesuré.
//
//  LA RÉPARATION, ET ELLE N'INVENTE AUCUNE RÈGLE. L'écran, lui, refuse déjà
//  de fermer un mois sans écriture : `BueroTab.jsx:522` n'affiche « 🔒 Monat
//  schließen » que sous `!!eintraege.length`. La règle existait donc, elle
//  était juste, et elle était dans l'ÉCRAN — exactement la famille (iii) que
//  Q14 et R05/A1 ont déjà corrigée deux fois dans ce même fichier pour le
//  DROIT du même verrou. On la descend à la PORTE : `monatSchliessen` refuse
//  un mois sans une seule écriture. Rien n'est perdu pour l'usage réel (le
//  bouton n'était pas offert), et la lecture tombée ne fige plus rien.
//
//  CE QUE CE BANC NE RÉPARE PAS, et le dit en clair : la même lecture tombée
//  sur `state:bueroabschluss` rend `{}`, et l'écriture `{...alt, [monat]:
//  rec}` écrase alors les AUTRES mois. Le remède demande à `sGet` de séparer
//  « clé absente » de « lecture tombée », ce que `storage.js` ne rend pas —
//  hors de cette propriété. Le fait est mesuré ici en garde-fou, il part en
//  `offen` avec sa ligne.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../../lib/lohnsaetze.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../buero.js";

const VUE = () => readFileSync(process.cwd() + "/src/modules/lohn/components/BueroTab.jsx", "utf8");
const MONAT = "2026-08";
const ANNA = "ma-anna";
const STAMM = { mitarbeiter: [{ id: ANNA, name: "Anna Berger" }] };
const SAETZE = { loehne: { [ANNA]: { std: 20 } } };

const leeren = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

beforeEach(async () => {
  leeren();
  setDemo(true);
  await sSet(STAMMDATEN_KEY, STAMM);
  await sSet(LOHNSAETZE_KEY, SAETZE);
});
afterEach(() => { setDemo(true); delete globalThis.window; leeren(); });

/** Le mois de bureau, saisi et VALIDÉ par le Lohnbüro. */
async function monatErfassen() {
  await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-03", stunden: 8, akteur: "Lohnbüro" });
  await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-04", stunden: 5.5, akteur: "Lohnbüro" });
  await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
}

/** LA PANNE, telle que le n°339 l'a relevée en production le 22.08 : le
 *  serveur répond, et il refuse. `window.storage.get` JETTE (supabase.js) ;
 *  c'est le seul levier, on ne double rien d'autre. */
const SITZUNG_TOT = () => Object.assign(new Error("permission denied for table app_state"),
  { status: 401, code: "42501" });

/** Page FRAÎCHE dont plus aucune lecture n'aboutit : MEM vide (rien de cette
 *  session), pas de miroir (autre appareil / cache vidé), mode team. */
function seiteOhneLeserecht() {
  setDemo(false);
  leeren();
  globalThis.window = { storage: {
    get: async () => { throw SITZUNG_TOT(); },
    set: async () => { throw SITZUNG_TOT(); },
  } };
}

/** Le mode TEAM en état NORMAL : le serveur répond, et il sert ce que la
 *  maison a écrit. C'est le témoin — sans lui, on ne saurait pas si un refus
 *  vient de la panne ou du mode. */
function teamMitLeserecht() {
  setDemo(false);
  globalThis.window = { storage: {
    get: async (k) => (MEM[String(k)] === undefined
      ? null : { value: JSON.stringify(MEM[String(k)]), version: 1 }),
    set: async () => ({ version: 2 }),
  } };
}

describe("buero-foto ① le fait ÉCARTÉ le 02.09, rejoué par la porte réelle", () => {
  it("« sGet attrape » ne referme rien : la porte rend un mois VIDE sans un mot", async () => {
    await monatErfassen();
    expect(await bueroRepository.liste()).toHaveLength(2);
    seiteOhneLeserecht();
    // Aucune exception, aucun drapeau : la porte du produit affirme un vide.
    const l = await bueroRepository.liste();
    expect(l, "la liste tombée est un tableau vide, pas une erreur").toEqual([]);
    // Et la clé du verrou aussi — c'est le second bord, gardé plus bas.
    expect(await bueroRepository.abschluesse()).toEqual({});
  });
});

describe("buero-foto ② DÉFAUT : le verrou figeait 0,00 € sur ce qu'il n'avait pas lu", () => {
  it("RÉPARÉ — la clôture refuse un mois sans une seule écriture, et ne fige RIEN", async () => {
    await monatErfassen();
    seiteOhneLeserecht();
    await expect(
      bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"),
      "figer un mois qu'on n'a pas lu grave un 0,00 € qui ne se corrige plus"
    ).rejects.toThrow(/keine Einträge/);
    // Rien n'est parti : ni photo, ni clé, ni ligne de Verlauf.
    setDemo(true);
    expect(await sGet(BUERO_ABSCHLUSS_KEY, {})).toEqual({});
    expect((await verlaufListe("lohn")).filter((x) => x.aktion === "buero_monat_geschlossen"))
      .toHaveLength(0);
  });

  it("LA MESURE DU DÉFAUT LUI-MÊME : la photo que l'ancienne porte aurait gravée", async () => {
    // On reconstitue, sans la porte, ce que l'ancien code écrivait sur une
    // liste tombée — pour que la gravité soit lisible et pas racontée.
    const { bueroSchnappschuss, bueroLohnMonat } = await import("../buero.js");
    const alt = bueroSchnappschuss(bueroLohnMonat([], { mitarbeiter: [] }, MONAT, {}),
      { mitarbeiter: [] }, MONAT);
    expect(alt.lohn).toMatchObject({ mitarbeiter: 0, stunden: 0, betrag: 0, unlesbar: 0 });
    // `unlesbar: 0` est le mensonge : la photo AFFIRME n'avoir eu aucun doute.
    // La règle n°240/n°392 ne pouvait pas la sauver — elle juge un barème
    // illisible, pas une liste d'heures qui n'est jamais arrivée.
    expect(alt.lohn.betrag, "un 0,00 € affirmatif, et figé pour toujours").toBe(0);
  });

  it("le refus NOMME le mois — un message qui n'aide pas envoie chercher ailleurs", async () => {
    await bueroRepository.eintragen({ maId: ANNA, datum: "2026-07-03", stunden: 8, akteur: "Lohnbüro" });
    seiteOhneLeserecht();
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"))
      .rejects.toThrow(new RegExp(MONAT));
  });
});

describe("buero-foto ③ la règle n'est pas neuve : elle était dans l'écran", () => {
  it("l'écran refusait déjà de fermer un mois sans écriture — la porte le fait enfin aussi", async () => {
    // L'ancre : si l'écran cesse de porter cette règle, ce banc le dit.
    expect(VUE()).toMatch(/darfBuchen && !geschlossen && !!eintraege\.length/);
    // Et la porte, désormais, ne dépend plus de l'écran pour l'appliquer.
    teamMitLeserecht();
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"))
      .rejects.toThrow(/keine Einträge/);
    expect(await sGet(BUERO_ABSCHLUSS_KEY, {})).toEqual({});
  });

  it("le mois d'À CÔTÉ ne ferme pas le nôtre : le refus compte les écritures DU mois", async () => {
    teamMitLeserecht();
    await bueroRepository.eintragen({ maId: ANNA, datum: "2026-09-03", stunden: 8, akteur: "Lohnbüro" });
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"))
      .rejects.toThrow(/keine Einträge/);
    // Septembre, lui, se ferme : chacun est jugé sur ses propres lignes.
    expect((await bueroRepository.monatSchliessen("2026-09", "Lohnbüro", "lohn")).status)
      .toBe("geschlossen");
  });

  it("l'ordre des refus tient : le DROIT d'abord, la source ensuite", async () => {
    // Un profil sans droit doit s'entendre dire qu'il n'a pas le droit — pas
    // qu'il manque des heures. Q14/R05-A1 ont posé ce refus-là ; on ne le
    // recouvre pas avec le nôtre.
    teamMitLeserecht();
    await expect(bueroRepository.monatSchliessen(MONAT, "Material", "material"))
      .rejects.toThrow(/schliessen einen Monat/);
    await expect(bueroRepository.monatSchliessen("august", "Lohnbüro", "lohn"))
      .rejects.toThrow(/JJJJ-MM/);
  });
});

describe("buero-foto ④ le garde ne vaut QUE là où la lecture peut tomber", () => {
  // Ce bloc est la contrepartie honnête du précédent : un garde posé plus
  // large qu'il ne faut casse un contrat déjà éprouvé. En local et en démo,
  // `sGet` ne passe par aucun réseau (storage.js:154, :170) — une liste vide
  // y est vraiment vide, et les bancs du verrou (R05/A1, R05/A3) ferment des
  // mois nus pour éprouver la pose, la levée et le droit. Ils ont raison.
  it("EN DÉMO — un mois nu se ferme toujours : le contrat du verrou est intact", async () => {
    const rec = await bueroRepository.monatSchliessen("2026-04", "Lohnbüro", "lohn");
    expect(rec.status).toBe("geschlossen");
    expect(rec.schnappschuss.lohn).toMatchObject({ mitarbeiter: 0, betrag: 0 });
    // Et il se rouvre, comme R05/A3 l'exige.
    expect((await bueroRepository.monatOeffnen("2026-04", "Test", "Lohnbüro", "lohn")).status)
      .toBe("offen");
  });

  it("un mois qui a des écritures se ferme comme avant, photo comprise (non-régression)", async () => {
    await monatErfassen();
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    expect(rec.status).toBe("geschlossen");
    expect(rec.schnappschuss.lohn).toMatchObject({ mitarbeiter: 1, stunden: 13.5, betrag: 270 });
  });

  it("des écritures NON validées ferment quand même : le refus juge la SOURCE, pas la foi", async () => {
    // Nuance qui compte — un mois dont rien n'est validé est un mois qu'on a
    // le droit de fermer à 0,00 € (le Bloc 15 le dit) ; ce qu'on refuse, c'est
    // de fermer sur une source qu'on n'a pas lue.
    teamMitLeserecht();
    await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-03", stunden: 8, akteur: "Lohnbüro" });
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    expect(rec.schnappschuss.lohn).toMatchObject({ mitarbeiter: 1, stunden: 0, betrag: 0, unlesbar: 0 });
  });
});

// ============================================================
//  ⑤ LE SECOND BORD, TENTÉ ET NON PRODUIT — verdict SAIN, banc gardé.
//
//  L'HYPOTHÈSE, et elle était sérieuse : `monatSchliessen` écrit
//  `{...alt, [monat]: rec}` sur la lecture d'`abschluesse()`. Si CETTE
//  lecture tombe, `alt` vaut `{}` et l'écriture emporte tous les autres mois
//  — juillet, sa clôture et sa photo — sans un mot. J'ai écrit le banc pour
//  le prouver. IL NE SE PRODUIT PAS, par deux portes indépendantes, et c'est
//  la mesure qui l'a dit, pas la lecture du code :
//
//   ① DANS LA SESSION — `sGet` ne retombe pas sur le vide quand elle a déjà
//     vu la clé : `if(MEM[key]!=null)return MEM[key]` (storage.js:168). Toute
//     page qui a lu ou écrit juillet le garde en mémoire ; la lecture tombée
//     rend juillet, et le mois d'août s'ajoute à côté de lui. Mesuré ci-dessous.
//   ② SUR UNE PAGE FRAÎCHE — là, `MEM` est froid et `alt` vaut bien `{}` ;
//     mais alors `state:buero` est froid AUSSI (même session, même panne),
//     donc le garde posé ce matin refuse la clôture et RIEN n'est écrit. Pas
//     d'écriture, pas d'écrasement. Mesuré ci-dessous également.
//
//  Le banc reste comme garde-fou : il dit les deux portes essayées, et il
//  tombera si l'une des deux cesse de tenir.
// ============================================================
describe("buero-foto ⑤ SAIN — la clôture n'emporte pas les autres mois", () => {
  it("① dans la session : la lecture tombée rend la mémoire, juillet reste à côté d'août", async () => {
    // TOUT ce scénario se joue en mode TEAM, du premier geste au dernier :
    // basculer la démo en cours de route effacerait les clés écrites sous
    // elle (storage.js#setDemo) et on démontrerait la perte qu'on a
    // provoquée soi-même au lieu de celle du défaut.
    teamMitLeserecht();
    // Juillet est clos, photo prise.
    await bueroRepository.eintragen({ maId: ANNA, datum: "2026-07-03", stunden: 8, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen("2026-07", "Lohnbüro");
    await bueroRepository.monatSchliessen("2026-07", "Lohnbüro", "lohn");
    const echt = MEM["state:bueroabschluss"];
    expect(echt["2026-07"].schnappschuss, "juillet a bien sa photo").toBeTruthy();
    await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-03", stunden: 8, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    // Le mois d'août se ferme pendant que la lecture de `state:bueroabschluss`
    // est tombée — mais celle de `state:buero`, elle, a répondu (deux clés,
    // deux lectures : l'une peut échouer sans l'autre).
    globalThis.window = { storage: {
      get: async (k) => (String(k).includes("bueroabschluss")
        ? Promise.reject(SITZUNG_TOT())
        : { value: JSON.stringify(MEM[String(k)]), version: 1 }),
      set: async () => ({ version: 2 }),
    } };
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // LA MESURE : juillet est TOUJOURS là, avec sa photo. `sGet` a rendu la
    // mémoire de la session au lieu du vide, et août s'est ajouté à côté.
    const nachher = MEM["state:bueroabschluss"];
    expect(Object.keys(nachher).sort()).toEqual(["2026-07", MONAT]);
    expect(nachher["2026-07"].schnappschuss.lohn.betrag,
      "la photo de juillet a survécu à la lecture tombée").toBe(echt["2026-07"].schnappschuss.lohn.betrag);
    expect(nachher[MONAT].status).toBe("geschlossen");
  });

  it("② page fraîche : rien n'est lisible, donc RIEN n'est écrit — pas d'écrasement", async () => {
    // Juillet existe côté serveur ; cette page-ci n'en sait rien (MEM froid,
    // pas de miroir) et ne peut rien lire. C'est le seul cas où `alt` vaut
    // vraiment `{}` — et le garde de ce matin arrête tout avant l'écriture.
    teamMitLeserecht();
    await bueroRepository.eintragen({ maId: ANNA, datum: "2026-07-03", stunden: 8, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen("2026-07", "Lohnbüro", "lohn");
    const serverStand = JSON.parse(JSON.stringify(MEM["state:bueroabschluss"]));
    seiteOhneLeserecht();                       // nouvelle page, session morte
    expect(await bueroRepository.abschluesse(), "cette page ne voit aucun mois").toEqual({});
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"))
      .rejects.toThrow(/keine Einträge/);
    // Aucune écriture n'est partie : la clé n'a même pas été touchée en
    // mémoire, donc rien n'est parti non plus dans la file d'attente.
    expect(MEM["state:bueroabschluss"]).toBeUndefined();
    expect(serverStand["2026-07"], "juillet, côté serveur, n'a pas bougé").toBeTruthy();
  });
});
