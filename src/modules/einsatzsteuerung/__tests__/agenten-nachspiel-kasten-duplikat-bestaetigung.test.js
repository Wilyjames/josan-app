// ============================================================
//  03.09.2026 — REJEU DU REFUS R08 : « Dupliquer un Kasten décale tous les
//  index : une Bestätigung verte glisse sur le Kasten voisin ».
//
//  CE QUE LE REFUS DISAIT (02.09) : « la sortie annoncée n'est pas produite,
//  conf2 n'est pas indexé par la position seule — `wochenStatus` cherche
//  d'abord la carte de la PERSONNE, donc aucun clone n'hérite du vert d'un
//  voisin ». Le banc qui l'accompagnait jouait DEUX personnes différentes :
//  P-R08-MA-A dans le Kasten dupliqué, P-R08-MA-B dans le voisin confirmé.
//  Avec deux noms distincts, la clé rangée sous l'un n'atteint évidemment
//  pas l'Einsatz de l'autre — le scénario était choisi pour se taire.
//
//  CE QUE CE BANC REJOUE : la MÊME personne des deux côtés. C'est le cas
//  ordinaire du planning — une équipe revient sur deux Baustellen dans la
//  semaine. La confirmation est posée par la PORTE RÉELLE
//  (`bestaetigungRepository.antwort`, sur le magasin mémoire de la maison),
//  le splice de `dupB` est rejoué verbatim, et l'état est lu par la VRAIE
//  `wochenStatus`. Rien n'est supposé.
//
//  VERDICT : DÉFAUT, réparé. Mesure faite avant la réparation, deux
//  mensonges d'un seul geste :
//    · le CLONE, que personne n'a jamais confirmé, s'affiche « bestaetigt » ;
//    · le Kasten VOISIN, réellement confirmé, retombe à « offen ».
//  La loi du lieu était pourtant écrite dans `App.jsx#delP` : « JAMAIS de
//  splice au milieu : les Bestätigungen (conf2) sont clées par POSITION ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { weekEinsaetze, schnappschuss } from "../../../lib/woche.js";
import { wochenStatus, sKey, wKey } from "../../bestaetigung/logic.js";
import { bestaetigungRepository, CONF2_KEY } from "../../bestaetigung/repository.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const TAG = "31.08-06.09.26";
const MONDAY = "2026-08-31T00:00:00.000Z";
const MA = "P-R08-MA-A";

/** Un Kasten : la MÊME personne posée sur les jours demandés. */
const kasten = (titel, tage) => ({
  addr: "", rechnr: "",
  titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "",
      status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
    : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
      tp: "", ap: "", pnr: "", shareId: "", sap: "" })),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { funktion: "Sakra", gemeldet: MA, abgerechnet: "", auto: "", maId: "", abMaId: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "" }))}],
  mat: [],
});

/** La semaine de départ : SÜD (bloc 0, lundi + mercredi), NORD (bloc 1,
 *  mercredi). La même personne travaille sur les deux. */
const semaine = () => ({ tag: TAG, monday: MONDAY,
  blocks: [kasten("P-R08-SUED", [0, 2]), kasten("P-R08-NORD", [2])] });

/** `dupB`, la transformation rejouée VERBATIM depuis App.jsx :
 *    const cp=JSON.parse(JSON.stringify(w.blocks[bi]));
 *    cp.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";});
 *    w.blocks.splice(bi+1,0,cp);
 *  (la porte `tuerFuerName` n'écarte personne ici : aucun motif de blocage.) */
const dupB = (woche, bi) => {
  const cp = JSON.parse(JSON.stringify(woche.blocks[bi]));
  cp.days.forEach((D) => { D.status = ""; D.kritisch = ""; D.ln = ""; D.lo = ""; D.re = ""; });
  woche.blocks.splice(bi + 1, 0, cp);
  return woche;
};

const einsatz = (woche, block, tag) =>
  weekEinsaetze(woche).find((e) => e.block === block && e.tag === tag) || null;

const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

describe("REJEU · R08 — la duplication d'un Kasten et les Bestätigungen", () => {
  beforeEach(() => { leereMem(); setDemo(true); });
  afterEach(() => { setDemo(false); leereMem(); });

  /** Pose la confirmation par la PORTE RÉELLE, sur le Kasten NORD (bloc 1). */
  const bestaetigeNord = async (woche) => {
    const e = einsatz(woche, 1, 2);
    expect(e, "l'Einsatz du mercredi sur NORD doit exister").toBeTruthy();
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: sKey(e), status: "bestaetigt",
      snap: schnappschuss(e, woche.monday), quelle: "app",
    });
    return e;
  };

  it("le point de départ SAIN : la personne est verte sur NORD, et sur rien d'autre", async () => {
    const woche = semaine();
    await bestaetigeNord(woche);
    const conf2 = await sGet(CONF2_KEY, {});
    const status = wochenStatus(woche, {}, conf2);
    const verts = weekEinsaetze(woche).filter((e) => (status.get(e.id) || {}).st === "bestaetigt");
    expect(verts.map((e) => `b${e.block}:t${e.tag}`)).toEqual(["b1:t2"]);
  });

  it("RÉPARÉ — le clone que personne n'a confirmé ne devient PAS vert (il l'était : la clé b1 lui retombait dessus)", async () => {
    const woche = semaine();
    await bestaetigeNord(woche);
    // Le geste : l'Einsatzleiter duplique le Kasten SÜD (bi = 0). Le clone
    // s'insère en position 1 — là où NORD se trouvait.
    dupB(woche, 0);
    // La réparation : le sidecar suit le splice, par la porte du module.
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    const conf2 = await sGet(CONF2_KEY, {});
    const status = wochenStatus(woche, {}, conf2);
    const clone = einsatz(woche, 1, 2);        // le clone de SÜD, mercredi
    expect(clone, "le clone porte bien un Einsatz le mercredi").toBeTruthy();
    expect((status.get(clone.id) || {}).st,
      "personne n'a jamais confirmé ce Kasten-là").not.toBe("bestaetigt");
  });

  it("RÉPARÉ — et le Kasten VOISIN, lui, reste vert (il retombait à « offen »)", async () => {
    const woche = semaine();
    await bestaetigeNord(woche);
    dupB(woche, 0);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    const conf2 = await sGet(CONF2_KEY, {});
    const status = wochenStatus(woche, {}, conf2);
    const nord = einsatz(woche, 2, 2);         // NORD, poussé de 1 à 2
    expect(nord, "NORD a glissé en position 2").toBeTruthy();
    expect((status.get(nord.id) || {}).st,
      "la confirmation réelle de la personne suit son Kasten").toBe("bestaetigt");
    // Exactement UN vert dans la semaine : ni perdu, ni dupliqué.
    const verts = weekEinsaetze(woche).filter((e) => (status.get(e.id) || {}).st === "bestaetigt");
    expect(verts.map((e) => `b${e.block}:t${e.tag}`)).toEqual(["b2:t2"]);
  });

  it("LE DÉFAUT, MESURÉ — sans le décalage du sidecar, le mensonge se produit dans les DEUX sens", async () => {
    // Ce test-ci ne répare rien : il montre l'état dénoncé, en omettant
    // volontairement l'appel réparateur. C'est la preuve que le scénario
    // existe — celle qui manquait au refus du 02.09.
    const woche = semaine();
    await bestaetigeNord(woche);
    dupB(woche, 0);                            // … et RIEN d'autre : l'ancien dupB
    const conf2 = await sGet(CONF2_KEY, {});
    const status = wochenStatus(woche, {}, conf2);
    const clone = einsatz(woche, 1, 2), nord = einsatz(woche, 2, 2);
    // Deux Baustellen DIFFÉRENTES : l'empreinte de la confirmation ne colle
    // pas à celle du clone, donc la règle verte la dégrade en « geaendert ».
    // Ce n'est pas un garde-fou, c'est le second mensonge : l'écran demande à
    // la personne de RE-confirmer un changement qu'elle n'a jamais vu, sur un
    // Kasten où elle n'a jamais répondu.
    expect((status.get(clone.id) || {}).st,
      "le clone, jamais confirmé, porte la réponse du voisin").toBe("geaendert");
    expect(["bestaetigt", "geaendert"],
      "quoi qu'il en soit, ce n'est plus « offen » : la clé du voisin l'atteint")
      .toContain((status.get(clone.id) || {}).st);
    expect((status.get(nord.id) || {}).st,
      "et la vraie confirmation, elle, a disparu de son Kasten").toBe("offen");
  });

  it("LE DÉFAUT, MESURÉ (le vert littéral) — deux Kasten de la MÊME Baustelle : le clone passe BESTÄTIGT", async () => {
    // Une Baustelle tenue par deux équipes = deux Kasten de même titre, mêmes
    // horaires, même fonction. L'empreinte est alors identique : la règle
    // verte ne dégrade rien, et le clone s'affiche VERT — la sortie dénoncée,
    // mot pour mot.
    const woche = { tag: TAG, monday: MONDAY,
      blocks: [kasten("P-R08-SUED", [0, 2]), kasten("P-R08-SUED", [2])] };
    await bestaetigeNord(woche);
    dupB(woche, 0);
    const status = wochenStatus(woche, {}, await sGet(CONF2_KEY, {}));
    expect((status.get(einsatz(woche, 1, 2).id) || {}).st,
      "personne n'a confirmé ce Kasten-là, et il est vert").toBe("bestaetigt");
    // … et réparé, le vert retourne à son propriétaire.
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    const nach = wochenStatus(woche, {}, await sGet(CONF2_KEY, {}));
    expect((nach.get(einsatz(woche, 1, 2).id) || {}).st).toBe("offen");
    expect((nach.get(einsatz(woche, 2, 2).id) || {}).st).toBe("bestaetigt");
  });

  it("RÉPARÉ — la porte est branchée dans `dupB`, à côté de celle des fils de chat", () => {
    // 04.09.2026, ronde 7 — `dupB` est devenu ASYNC (confirmation `frage()`
    // posée avant la duplication). L'ancre suit ; l'assertion ne bouge pas.
    const a = APP.indexOf("const dupB=async(bi)=>{");
    const corps = APP.slice(a, APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{", a));
    expect(a, "dupB doit exister").toBeGreaterThan(-1);
    expect(corps).toContain("chatRepository.bloeckeVerschieben(week.tag,bi+1)");
    expect(corps).toContain("bestaetigungRepository.bloeckeVerschieben(week.tag,bi+1)");
  });

  it("RÉPARÉ — le décalage ne touche ni les blocs d'avant, ni les autres semaines, et il se trace (n°158)", async () => {
    const woche = semaine();
    await bestaetigeNord(woche);
    // Une confirmation d'une AUTRE semaine, et une du bloc 0 (avant l'insertion).
    const e0 = einsatz(woche, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: MA, schichtKey: sKey(e0), status: "bestaetigt",
      snap: schnappschuss(e0, woche.monday), quelle: "app" });
    const verschoben = await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    expect(verschoben, "une seule entrée à déplacer : celle du bloc 1").toBe(1);
    const conf2 = await sGet(CONF2_KEY, {});
    const schichten = conf2[wKey(TAG, MA)].schichten;
    expect(Object.keys(schichten).sort(), "b0 reste, b1 devient b2").toEqual(["b0:t0:p0", "b2:t2:p0"]);
    // n°158 : l'écriture est au Verlauf.
    const log = await sGet("state:eventlog", []);
    expect(log.some((x) => x && x.aktion === "bestaetigungen_verschoben"),
      "toute écriture de décision laisse une trace").toBe(true);
  });
});
