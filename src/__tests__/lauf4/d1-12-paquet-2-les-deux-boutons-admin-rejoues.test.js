// ============================================================
//  LAUF 4 · D1 · PAQUET 2 DES ORPHELINS — LES DEUX BOUTONS DE LA CARTE
//  ADMINISTRATOR-WERKZEUGE, REJOUÉS. ET MA PRÉSOMPTION EST TOMBÉE.
//
//  LES DEUX CELLULES IDEMPOTENCE DU RELEVÉ DE K12, même mesure :
//  « le geste rejoué change le monde : state:admin_reset_audit ».
//    · backup.adminProtokolleLoeschen  (src/lib/backup.js:1267)
//    · backup.dashboardsZuruecksetzen  (src/lib/backup.js:1017)
//  Je les avais annoncées à la coordination comme DÉFAUTS PRÉSUMÉS. Mesurées,
//  ce sont des DÉCISIONS — et c'est la mesure qui l'a dit, pas moi.
//
//  ① CE QUE LE SECOND APPUI FAIT VRAIMENT, et pourquoi ce n'est pas un
//     non-geste : `state:eventlog`, `state:eventlog_archiv` et `state:notifv2`
//     sont DANS `STATE_KEYS`. Le second appui efface donc la ligne de Verlauf
//     que le premier venait d'écrire, puis écrit la sienne : il a bel et bien
//     un objet — la trace du précédent. Un garde ⑦ (« le non-geste ne s'écrit
//     pas ») n'avait rien à faire ici, et je l'ai retiré après l'avoir écrit.
//     ET UNE PRÉCISION QUE SEULE LA MESURE DONNE : les CLOCHES, elles,
//     survivent au banc, parce qu'en DEMO la boîte d'avis vit en mémoire
//     (`backend 'demo'`, repository.js:38) et PAS dans `state:notifv2`. Au
//     monde réel (backend `kv`) le vidage l'atteindrait. Ce banc mesure donc
//     le monde de démo, et il le dit au lieu de conclure pour l'autre.
//
//  ② ET LES DEUX MOITIÉS DU CRITÈRE DE M4 SONT RÉUNIES : la maison dit
//     POURQUOI l'audit grossit à chaque appui — Q48 · 02.09.2026, décision de
//     Wilfrid, les 245 : « l'AUDIT DES REMISES À ZÉRO survit à l'effacement
//     des protocoles […] la trace de QUI a remis l'app à zéro et POURQUOI
//     reste », et RESET-SEPTEMBER.md : « un journal qu'on efface ne prouve
//     plus rien ». ET LA PORTE SŒUR FAIT PAREIL : les deux boutons de la même
//     carte écrivent le même audit de la même façon. Deux appuis sont deux
//     actes d'administration ; l'audit en porte deux lignes EXPRÈS, et c'est
//     le seul magasin que le vidage épargne. La cellule IDEMPOTENCE accuse
//     une DÉCISION.
//
//  ③ MAIS LA MESURE A TROUVÉ UN DÉFAUT QUE LE RELEVÉ NE VOYAIT PAS, et il est
//     à moi : `dashboardsZuruecksetzen` annonçait `anzahl` — le nombre de
//     Bereiche TRAVERSÉS — sous les mots « N Bereiche MIT DATEN », au Verlauf
//     et dans la cloche de la chefin. `anzahl` vaut la même chose à chaque
//     appui, qu'un tableau ait porté quelque chose ou rien. La maison
//     annonçait donc un chiffre qu'elle n'avait jamais mesuré. Corrigé :
//     `mitDaten` compte les Bereiche dont le contenu a RÉELLEMENT changé,
//     comparés par forme stable (l'étalement `{ ...s, rechnungen: [] }`
//     réordonne les clefs : un `JSON.stringify` nu aurait dit « changé » à
//     chaque fois, et la mesure n'aurait jamais pu tenir).
//     Jamais un chiffre remonté : celui-ci DESCEND, parce qu'il est vrai.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { logEreignis, archivScheiben, liveScheiben } from "../../lib/verlauf.js";
import {
  adminProtokolleLoeschen, dashboardsZuruecksetzen, dashboardResetAudit,
  STATE_KEYS,
} from "../../lib/backup.js";

const CHEFIN = { art: "dispo", drole: "chefin" };
const ANNA = "Anna Muster";
const GRUND = "Jahreswechsel: Ordnung";

/** La boîte de la chefin porte la GRAINE DE DÉMO : on compte par DELTA.
 *  (Mon `toHaveLength(0)` du paquet 1 m'a déjà pris une fois cette nuit.) */
const avisZahl = async (typ) =>
  (await notificationsRepository.list(CHEFIN)).filter((x) => x.typ === typ).length;

const auditZahl = async (aktion) =>
  (await dashboardResetAudit()).filter((x) => x.aktion === aktion).length;

/** Les entrées de journal, comptées par les mêmes portes que l'app : la
 *  fenêtre vive et l'archive, tranches ET anciennes clefs uniques. */
async function journalEintraege() {
  const zahl = (v) => (Array.isArray(v) ? v.length : 0);
  const live = await liveScheiben();
  const archiv = await archivScheiben();
  return zahl(await sGet("state:eventlog", []))
    + zahl(await sGet("state:eventlog_archiv", []))
    + live.zeilen.reduce((s, z) => s + zahl(z.wert), 0)
    + archiv.zeilen.reduce((s, z) => s + zahl(z.wert), 0);
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("① le second appui a un OBJET : la trace du premier", () => {
  it("les journaux et la boîte aux cloches sont DANS la portée du vidage", () => {
    // C'est la raison pour laquelle le rejeu n'est pas un non-geste. Si ces
    // trois clefs sortaient de STATE_KEYS un jour, cette clause rougirait et
    // la question se reposerait — c'est exactement ce qu'on lui demande.
    expect(STATE_KEYS).toContain("state:eventlog");
    expect(STATE_KEYS).toContain("state:eventlog_archiv");
    expect(STATE_KEYS).toContain("state:notifv2");
  });

  it("le second appui efface la ligne de Verlauf du premier, puis écrit la sienne", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    const nachErstem = await journalEintraege();
    expect(nachErstem).toBeGreaterThan(0);

    await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    // Autant d'entrées qu'avant : celles du premier appui sont parties, celle
    // du second les a remplacées. Le monde a bougé — il n'a pas grossi.
    expect(await journalEintraege()).toBe(nachErstem);
  });
});

describe("② l'audit des remises à zéro grossit à chaque appui, et c'est VOULU", () => {
  // 15.10.2026 — CE TITRE DISAIT « ET UNE SEULE CLOCHE VIVANTE », ET SON
  // PROPRE CORPS MESURE DEUX. Je l'avais écrit d'après mon attente, puis la
  // mesure a dit l'inverse, et j'ai corrigé le corps en laissant le titre.
  // UN TITRE DE CLAUSE EST UNE ASSERTION COMME LES AUTRES : celui-là mentait
  // tout seul, au-dessus des lignes qui le démentaient.
  it("deux appuis = deux lignes d'audit, et DEUX cloches — une par acte", async () => {
    await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    await dashboardsZuruecksetzen({ wer: ANNA, grund: "second appui" });

    // Q48 : l'audit est le SEUL magasin que le vidage épargne. Deux actes
    // d'administration, deux lignes, chacune avec son motif.
    expect(await auditZahl("dashboards_zurueckgesetzt")).toBe(2);
    const audit = await dashboardResetAudit();
    expect(audit.map((x) => x.grund)).toEqual([GRUND, "second appui"]);

    // ET MESURÉ, CONTRE MON ATTENTE : la chefin en a DEUX. La cloche porte
    // l'id de l'entrée d'audit, et il y a deux entrées — donc deux cloches,
    // une par acte, chacune avec son motif. C'est cohérent avec la décision
    // du dessus : ce qui s'empile ici, c'est l'ACTE, pas le non-geste. Si un
    // jour la maison veut une seule cloche, c'est l'audit qu'il faudra
    // trancher d'abord, pas la cloche.
    expect(await avisZahl("dashboards_zurueckgesetzt")).toBe(2);
    expect((await notificationsRepository.list(CHEFIN))
      .filter((x) => x.typ === "dashboards_zurueckgesetzt")
      .some((x) => String(x.text).includes("second appui"))).toBe(true);
  });

  it("la porte SŒUR fait exactement pareil — la seconde moitié du critère", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await adminProtokolleLoeschen({ wer: ANNA, grund: GRUND });
    await adminProtokolleLoeschen({ wer: ANNA, grund: "second appui" });

    expect(await auditZahl("protokolle_geloescht")).toBe(2);
    expect((await dashboardResetAudit()).map((x) => x.grund))
      .toEqual([GRUND, "second appui"]);
  });

  it("et son chiffre à elle est MESURÉ avant le vidage, pas estimé", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await logEreignis({ domaene: "lohn", aktion: "lohnlauf_erstellt", akteur: ANNA });
    const n = await journalEintraege();
    expect(n).toBe(2);

    await adminProtokolleLoeschen({ wer: ANNA, grund: GRUND });
    const avis = (await notificationsRepository.list(CHEFIN))
      .filter((x) => x.typ === "protokolle_geloescht");
    expect(avis).toHaveLength(1);
    expect(avis[0].text).toContain(String(n) + " Einträge");
  });
});

describe("③ LE DÉFAUT RÉEL : un chiffre annoncé que la porte n'avait pas mesuré", () => {
  it("« Bereiche mit Daten » ne compte plus les Bereiche TRAVERSÉS", async () => {
    const e = await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    // Les deux chiffres existent désormais côte à côte et ne se confondent
    // plus. SUR UNE MAISON DE DÉMO PLEINE ILS SONT ÉGAUX — la graine remplit
    // tout, et c'est bien pour ça que le défaut ne se voyait pas au premier
    // appui : c'est au SECOND qu'ils divergent (clause suivante).
    expect(e.bereiche).toBeGreaterThan(0);
    expect(e.mitDaten).toBeGreaterThan(0);
    expect(e.mitDaten).toBeLessThanOrEqual(e.bereiche);
  });

  it("au second appui, le chiffre annoncé DESCEND, parce qu'il est vrai", async () => {
    await sSet("state:material", { inventar: [], bewegungen: [{ id: "b1", art: "ausgabe" }] });
    const premier = await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    const second = await dashboardsZuruecksetzen({ wer: ANNA, grund: "second appui" });

    // Le nombre de Bereiche traversés est le MÊME aux deux appuis — c'est
    // précisément pourquoi il ne pouvait pas dire « mit Daten ».
    expect(second.bereiche).toBe(premier.bereiche);
    expect(second.mitDaten).toBeLessThan(premier.mitDaten);
  });

  it("la cloche de la chefin porte le chiffre mesuré, pas le chiffre traversé", async () => {
    await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    // Au SECOND appui, les deux chiffres diffèrent : c'est là que la phrase
    // de la cloche se juge. Avant correction elle disait « 58 Bereiche » sur
    // un geste qui n'en avait touché qu'une poignée.
    const e = await dashboardsZuruecksetzen({ wer: ANNA, grund: "second appui" });
    expect(e.mitDaten).toBeLessThan(e.bereiche);

    const avis = (await notificationsRepository.list(CHEFIN))
      .filter((x) => x.typ === "dashboards_zurueckgesetzt"
        && String(x.text).includes("second appui"));
    expect(avis).toHaveLength(1);
    expect(avis[0].text).toContain(String(e.mitDaten) + " Bereiche");
    expect(avis[0].text).not.toContain(String(e.bereiche) + " Bereiche");
  });

  it("et le Verlauf dit la même chose que la cloche", async () => {
    await dashboardsZuruecksetzen({ wer: ANNA, grund: GRUND });
    const e = await dashboardsZuruecksetzen({ wer: ANNA, grund: "second appui" });
    const live = await liveScheiben();
    const alle = [
      ...(Array.isArray(await sGet("state:eventlog", [])) ? await sGet("state:eventlog", []) : []),
      ...live.zeilen.flatMap((z) => (Array.isArray(z.wert) ? z.wert : [])),
    ];
    const zeile = alle.find((x) => x && x.aktion === "dashboards_zurueckgesetzt");
    expect(zeile).toBeTruthy();
    expect(zeile.vorher).toBe(e.mitDaten + " Bereiche mit Daten");
    expect(zeile.details.mitDaten).toBe(e.mitDaten);
  });
});
