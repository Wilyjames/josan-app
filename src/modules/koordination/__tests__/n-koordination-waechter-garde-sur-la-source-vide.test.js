// ============================================================
//  KoordinationWaechter — LA GARDE ÉTAIT SUR LE CHAMP QUI NE LE DISAIT PAS
//  (M7, 13.10.2026 ; constat de Quittance, §B.2 de RAPPORTS/
//  P3-ECRITURES-SANS-GESTE.md, « Un défaut, pas seulement un risque »).
//
//  LA MÉCANIQUE AVANT LE CORRECTIF (components/KoordinationWaechter.jsx) :
//    useEffect(() => { if (ko.laedt) return; …
//      await notificationsRepository.raeumeAuf({ praefix, typen,
//        sollIds: notifs.map(n => n.id) }); }, [notifs, ko.laedt]);
//  `ko.laedt` vaut `q.isLoading` (hooks.js:45) : il retombe à `false` aussi
//  bien après une lecture RÉUSSIE qu'après une lecture EN ERREUR — React
//  Query arrête « loading » dans les deux cas. Sur une erreur, `ko.todos`
//  retombe sur le repli `LEER.todos = []` (hooks.js:16,35), `notifs` calculé
//  par le composant vaut donc `[]`, l'émission est sautée — mais
//  `raeumeAuf({ sollIds: [] })` part QUAND MÊME, et retire TOUTES les
//  escalades déjà posées pour un fait qui n'a pourtant pas changé.
//
//  LE CHAMP QUI MANQUAIT EXISTAIT DÉJÀ : `ko.gelesen` (hooks.js:53,
//  `q.data !== undefined`), écrit exactement pour cet usage (« LA LECTURE
//  A-T-ELLE EU LIEU ? ») et déjà utilisé correctement ailleurs dans le même
//  shell (`koSchale.gelesen`, src/legacy/App.jsx:4538 et :4564) — jamais
//  câblé ici. CORRIGÉ : la garde est désormais `if (!ko.gelesen) return;`.
//
//  CE QUE CE BANC NE PEUT PAS FAIRE, ET POURQUOI. `KoordinationWaechter` est
//  un composant React non exporté : son `useEffect` ne s'importe pas, donc
//  pas d'échange littéral du fichier source façon Büro. Comme pour
//  `reAufGleicheBaustellen` (ln/hooks.js, même nuit), la preuve se fait par
//  ANCRAGE — une assertion dédiée lit le texte RÉEL du fichier — plus le
//  REJEU des deux conditions (avant/après, recopiées mot pour mot) à travers
//  les VRAIES fonctions (eskalationsFaelligeAufgaben, aufgabeEskalation-
//  Notifikationen, notificationsRepository.sendeAlle/raeumeAuf/meldungenVomTyp),
//  jamais une loi réécrite à côté.
//
//  PÉRIMÈTRE VÉRIFIÉ (pas seulement ce fichier) : aucun autre appelant de
//  `useKoordination()` ne garde une ÉCRITURE sur `.laedt` — les autres
//  usages de ce champ (GfCockpit.jsx, TeamleiterBereich.jsx, TodoEcke.jsx)
//  ne font que choisir un squelette de RENDU, jamais une écriture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { aufgabeEskalationNotifikationen, AUFGABE_ESKALATION_PRAEFIX, AUFGABE_ESKALATION_TYP }
  from "../../notifications/ereignisse.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur } from "../logic.js";

// BUGS-947 — `process.cwd()` n'existe pas dans les globals de ce depot (eslint
// ne donne que ceux du navigateur : `no-undef`, la seule ligne rouge du
// perimetre L11 sur la base). Le chemin se prend par l'idiome que les autres
// bancs de la maison tiennent deja — relatif a CE fichier, donc juste meme si
// la suite est lancee d'ailleurs.
const FICHIER = new URL("../components/KoordinationWaechter.jsx", import.meta.url)
  .pathname.replace(/^\/([A-Za-z]:)/, "$1");
const JETZT = new Date("2026-09-29T09:30:00.000Z");

/** Les deux gardes, mot pour mot, telles qu'elles vivent (ou ont vécu) dans
 *  l'effet réel — « doit-on sortir SANS balayer » (true = on sort). */
const sortAvantLeCorrectif = ({ laedt }) => laedt;
const sortApresLeCorrectif = ({ gelesen }) => !gelesen;

const todoEnRetard = (id, poseur) => ({
  id, quelle: "zugewiesen", status: "offen", gesetztVon: poseur,
  createdAt: "2026-09-28T09:30:00.000Z", titel: `Organisation ${id}`, besitzerRolle: "lohn",
});

/** Rejoue, avec les VRAIES fonctions, ce qu'un tour de l'effet ferait — sauf
 *  la décision de sortir, prise en paramètre (`sort`). */
async function tour(todos, sort) {
  const notifs = aufgabeEskalationNotifikationen(
    eskalationsFaelligeAufgaben(todos, JETZT, 24), { poseurVon: aufgabePoseur, stunden: 24 });
  if (sort) return notifs;
  if (notifs.length) await notificationsRepository.sendeAlle(notifs);
  await notificationsRepository.raeumeAuf({ praefix: AUFGABE_ESKALATION_PRAEFIX,
    typen: [AUFGABE_ESKALATION_TYP], sollIds: notifs.map((n) => n.id) });
  return notifs;
}
const poseEncore = async (id) => (await notificationsRepository.meldungenVomTyp([AUFGABE_ESKALATION_TYP]))
  .some((n) => n.id.includes(id));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
});

describe("KoordinationWaechter : la garde de la source vide (ancre + rejeu réel)", () => {
  it("ancre : le fichier réel garde désormais sur `gelesen`, plus sur `laedt` seul", () => {
    const src = readFileSync(FICHIER, "utf8");
    const i = src.indexOf("useEffect(() => {", src.indexOf("export default function KoordinationWaechter"));
    const corps = src.slice(i, src.indexOf("[notifs, ko.gelesen]", i) + 20);
    expect(corps, "la porte a changé de forme — ce banc teste cette forme, à reprendre").toContain("if (!ko.gelesen) return;");
    expect(corps).not.toMatch(/if \(ko\.laedt\) return;/);
  });

  it("AVANT (garde sur laedt) : une lecture en ERREUR (laedt=false, todos=[]) efface une escalade déjà posée", async () => {
    const id = "t-av";
    await tour([todoEnRetard(id, "teamleiter")], sortAvantLeCorrectif({ laedt: false }));
    expect(await poseEncore(id), "l'escalade est bien posée par le premier tour").toBe(true);

    // Round suivant : la lecture échoue. `laedt` (isLoading) est déjà retombé
    // à false — la porte AVANT ne regardait que lui.
    await tour([], sortAvantLeCorrectif({ laedt: false }));
    expect(await poseEncore(id),
      "LE DÉFAUT : raeumeAuf({sollIds:[]}) est parti sur une simple erreur de lecture, pas sur un fait réglé").toBe(false);
  });

  it("APRÈS (garde sur gelesen) : la MÊME erreur de lecture laisse l'escalade intacte", async () => {
    const id = "t-ap";
    await tour([todoEnRetard(id, "teamleiter")], sortApresLeCorrectif({ gelesen: true }));
    expect(await poseEncore(id)).toBe(true);

    // Round suivant : même erreur (gelesen=false cette fois) — la porte
    // APRÈS sort avant tout, `raeumeAuf` ne part jamais.
    await tour([], sortApresLeCorrectif({ gelesen: false }));
    expect(await poseEncore(id),
      "LE CORRECTIF : gelesen=false arrête l'effet avant toute écriture, l'escalade survit").toBe(true);
  });
});
