// ============================================================
//  03.09.2026 · BATTERIE R08 — RUBRIQUES A6 (la repetition) et A10
//  (orphelins et cascades), plus les volets TRANSVERSAUX « integrite et
//  cascades » et « repetition ».
//
//  CE QUE LE DOSSIER DEMANDE, VERBATIM :
//   A6 · « Le meme nom pose deux fois le meme jour ; la copie double ; F5 en
//        pleine pose ; la suppression double. »
//   A10 · « La suppression d une Baustelle planifiee : la cascade nommee,
//        comptee, documentee (40, 77, l etalon n326) ; aucune consigne morte
//        ne survit chez personne. »
//
//  ET LA CONSIGNE DE LA VAGUE DE REJEU DU 03.09 (14 h), nommee par un autre
//  agent : « Le rejeu a repare "dupliquer un Kasten decale les
//  Bestaetigungen" (App.jsx#dupB, trace bestaetigungen_verschoben) :
//  prouve-le par ta batterie (A6, A10). » C'est ce que fait la seconde
//  moitie de ce banc — non pas en rejouant le banc du rejeu, mais en posant
//  les DEUX questions de MES rubriques sur la reparation :
//    · A6 — le geste REPETE (dupliquer deux fois de suite) tient-il ? Aucune
//      Bestaetigung perdue, aucune ecrasee, la trace deux fois posee.
//    · A10 — apres la duplication, la CASCADE de suppression retrouve-t-elle
//      le bon Kasten, et ne laisse-t-elle aucun orphelin ?
//
//  Tout se joue sur le magasin en memoire de la maison (MEM/DEMO), par les
//  portes reelles : `bestaetigungRepository`, `wochenStatus`,
//  `baustellenLoeschplan`, `verlaufListe`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { weekEinsaetze, computeWeek, schnappschuss, setBestaetigungsTor } from "../../../lib/woche.js";
import { sKey, wKey, wochenStatus } from "../../bestaetigung/logic.js";
import { bestaetigungRepository, CONF2_KEY } from "../../bestaetigung/repository.js";
import { baustellenLoeschplan } from "../../../lib/baustelleCascade.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { zellenEntscheidung, planungsKontext, sperrPraedikat, leereZelle } from "../logic.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const TAG = "31.08-06.09.26";
const MONDAY = "2026-08-31T00:00:00.000Z";
const MA = "P-R08-MA-A";
const SD = { mitarbeiter: [{ id: "p-r08-a", name: MA }] };

const jour = (offen) => (offen
  ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "",
    status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
  : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "" });

/** Un Kasten : la MEME personne sur les jours demandes. */
const kasten = (titel, tage) => ({
  addr: "", rechnr: "",
  titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill(null).map((_, d) => jour(tage.includes(d))),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { ...leereZelle(), funktion: "Sakra", gemeldet: MA, maId: "p-r08-a" }
    : leereZelle())) }],
  mat: [],
});

/** SUED (bloc 0 : lundi + mercredi), NORD (bloc 1 : mercredi). */
const semaine = () => ({ tag: TAG, monday: MONDAY,
  blocks: [kasten("P-R08-SUED", [0, 2]), kasten("P-R08-NORD", [2])] });

/** `dupB`, la transformation rejouee VERBATIM depuis App.jsx (la porte
 *  n'ecarte personne ici : aucun motif de blocage sur ce sol). */
const dupB = (w, bi) => {
  const cp = JSON.parse(JSON.stringify(w.blocks[bi]));
  cp.days.forEach((D) => { D.status = ""; D.kritisch = ""; D.ln = ""; D.lo = ""; D.re = ""; });
  w.blocks.splice(bi + 1, 0, cp);
  return w;
};

const einsatz = (w, block, tag) => weekEinsaetze(w).find((e) => e.block === block && e.tag === tag) || null;
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };
const ctx = planungsKontext({ stammdaten: SD });

describe("A6 · R08 — la repetition : le meme nom, le meme geste, deux fois", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("le MEME nom pose deux fois le meme jour : la porte laisse passer, et la double reservation est NOMMEE", () => {
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-SUED", [0]), kasten("P-R08-NORD", [0])] };
    // Deux Kasten, le meme lundi, le meme homme : c'est un fait du plan, pas
    // un verrou — mais il ne doit JAMAIS passer inapercu.
    const doppel = computeWeek(w).doppel;
    expect(doppel, "la double reservation est vue").toHaveLength(1);
    expect(doppel[0].name).toBe(MA);
    expect(doppel[0].tag).toBe(0);
    expect(doppel[0].list).toHaveLength(2);
  });

  it("re-poser le MEME nom dans la MEME cellule ne fabrique ni depart ni arrivee (aucun faux mouvement a tracer)", () => {
    const zelle = { ...leereZelle(), gemeldet: MA, maId: "p-r08-a" };
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: MA, stammdaten: SD,
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion: fn, name: nm }) });
    expect(e.erlaubt).toBe(true);
    expect(e.entfernt, "personne ne « part » quand on retape le meme nom").toBe("");
    expect(e.zugewiesen).toBe("p-r08-a");
  });

  it("F5 EN PLEINE POSE : le refus n'a rien ecrit, donc le rechargement ne retrouve rien a doubler", async () => {
    const w = semaine();
    const zelle = w.blocks[0].pers[0].perDay[1];       // le mardi, encore vide
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: "P-R08-INCONNU", stammdaten: SD,
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-09-01"), funktion: fn, name: nm }) });
    expect(e.erlaubt).toBe(false);
    expect(e.patch).toBeNull();
    // Rien n'a ete pose : le magasin est vierge, un F5 ne ressuscite rien.
    expect(Object.keys(MEM)).toHaveLength(0);
    expect(weekEinsaetze(w).filter((x) => x.tag === 1)).toHaveLength(0);
  });

  it("LA SUPPRESSION DOUBLE : le meme plan de cascade rejoue deux fois rend le meme resultat, sans rien detruire de plus", () => {
    const w = semaine();
    const p1 = baustellenLoeschplan([w], { weekTag: TAG, bi: 1, baustelle: "P-R08-NORD" });
    expect(p1.refs.map((r) => r.bi)).toEqual([1]);
    expect(p1.weeks[0].blocks).toHaveLength(1);
    // Deuxieme clic sur la meme corbeille, sur le plan DEJA applique.
    const p2 = baustellenLoeschplan(p1.weeks, { weekTag: TAG, bi: 1, baustelle: "P-R08-NORD" });
    expect(p2.refs, "il n'y a plus rien a supprimer : la cascade ne mord pas dans le voisin").toHaveLength(0);
    expect(p2.weeks[0].blocks).toHaveLength(1);
    expect(p2.weeks[0].blocks[0].titles.find(Boolean)).toBe("P-R08-SUED");
  });

  it("LA COPIE DOUBLE : la regle « Zielwoche existiert bereits » est ecrite dans copyWeek, avant toute ecriture", () => {
    const corps = APP.slice(APP.indexOf("const copyWeek=(srcI"), APP.indexOf("const loadFile=(f)=>{"));
    expect(corps).toContain("if(d.weeks.some(x=>x.tag===tag))");
    expect(corps).toContain("Zielwoche existiert bereits");
    // … et le garde-fou d'annee, qui protegeait la creation seulement, protege
    // maintenant la copie aussi (A5, defaut D8 de la campagne, repare).
    expect(corps).toContain("jahr<JAHR_MIN||jahr>JAHR_MAX");
  });

  it("REJEU DU 03.09 (A6) — DUPLIQUER DEUX FOIS DE SUITE : aucune Bestaetigung perdue, aucune ecrasee", async () => {
    const w = semaine();
    const nord = einsatz(w, 1, 2);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(nord),
      status: "bestaetigt", snap: schnappschuss(nord, w.monday), quelle: "app" });
    const sued = einsatz(w, 0, 0);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(sued),
      status: "bestaetigt", snap: schnappschuss(sued, w.monday), quelle: "app" });

    // Premier geste : dupliquer SUED. Second geste : le dupliquer ENCORE.
    dupB(w, 0); await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    dupB(w, 0); await bestaetigungRepository.bloeckeVerschieben(TAG, 1);

    expect(w.blocks).toHaveLength(4);
    const conf2 = await sGet(CONF2_KEY, {});
    const schichten = conf2[wKey(TAG, MA)].schichten;
    // Deux entrees a l'arrivee comme au depart : ni perte, ni doublon, ni
    // collision de clefs (le decalage part toujours du plus grand index).
    expect(Object.keys(schichten).sort(), "b0 immobile, b1 pousse deux fois jusqu'a b3")
      .toEqual(["b0:t0:p0", "b3:t2:p0"]);
    const status = wochenStatus(w, {}, conf2);
    const verts = weekEinsaetze(w).filter((e) => (status.get(e.id) || {}).st === "bestaetigt");
    expect(verts.map((e) => `b${e.block}:t${e.tag}`).sort(),
      "les deux verts de depart, et eux seuls").toEqual(["b0:t0", "b3:t2"]);
  });

  it("REJEU DU 03.09 (A6/A13) — le geste repete laisse DEUX traces, chacune comptant ce qu'elle a deplace", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Einsatzleitung" });
    try {
      const w = semaine();
      const nord = einsatz(w, 1, 2);
      await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(nord),
        status: "bestaetigt", snap: schnappschuss(nord, w.monday), quelle: "app" });
      dupB(w, 0); const n1 = await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
      dupB(w, 0); const n2 = await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
      expect([n1, n2], "une entree deplacee a chaque coup").toEqual([1, 1]);
      const spuren = (await verlaufListe()).filter((x) => x.aktion === "bestaetigungen_verschoben");
      expect(spuren, "garde n158 : chaque ecriture de decision laisse SA ligne").toHaveLength(2);
      expect(spuren.every((x) => x.akteur === "le propriétaire")).toBe(true);
      expect(spuren.every((x) => x.details && x.details.verschoben === 1 && x.details.abBlock === 1)).toBe(true);
      expect(spuren.every((x) => x.ref === TAG)).toBe(true);
    } finally { setVerlaufAkteur(null); }
  });

  it("REJEU DU 03.09 (A6) — un decalage SANS RIEN A DECALER n'ecrit rien et ne trace rien (pas de bruit)", async () => {
    const w = semaine();
    const sued = einsatz(w, 0, 0);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(sued),
      status: "bestaetigt", snap: schnappschuss(sued, w.monday), quelle: "app" });
    const n = await bestaetigungRepository.bloeckeVerschieben(TAG, 1);   // rien en b>=1
    expect(n).toBe(0);
    expect((await verlaufListe()).filter((x) => x.aktion === "bestaetigungen_verschoben")).toHaveLength(0);
    const schichten = (await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten;
    expect(Object.keys(schichten)).toEqual(["b0:t0:p0"]);
  });
});

describe("A10 · R08 — orphelins et cascades : ce que la suppression emporte, et ce qu'elle ne laisse pas derriere", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("la cascade NOMME et COMPTE ce qu'elle va detruire avant de le detruire (Wortlaut 40, etalon n326)", () => {
    const w = semaine();
    const plan = baustellenLoeschplan([w], { weekTag: TAG, bi: 0, baustelle: "P-R08-SUED" });
    // Etalon n326 : la corbeille ne promet plus une Schicht en emportant une
    // Baustelle — elle dit d'avance combien de Kasten, et lesquels.
    expect(plan.baustelle).toBe("P-R08-SUED");
    expect(plan.refs).toHaveLength(1);
    expect(plan.refs[0]).toMatchObject({ weekTag: TAG, bi: 0, titel: "P-R08-SUED" });
    expect(plan.refs[0].anrs, "et les numeros d'ordre qu'elle emporte").toEqual(["A-4711"]);
    expect(plan.baustellen).toEqual(["P-R08-SUED"]);
  });

  it("la cascade porte une CARTE DE REINDEXATION : les Kasten survivants savent ou ils atterrissent", () => {
    const w = { tag: TAG, monday: MONDAY,
      blocks: [kasten("P-R08-SUED", [0]), kasten("P-R08-NORD", [2]), kasten("P-R08-OST", [4])] };
    const plan = baustellenLoeschplan([w], { weekTag: TAG, bi: 1, baustelle: "P-R08-NORD" });
    const map = plan.maps.get(TAG);
    expect([...map.entfernen]).toEqual([1]);
    expect([...map.indexMap.entries()], "0 reste 0, 2 devient 1 — rien n'est laisse au hasard")
      .toEqual([[0, 0], [2, 1]]);
    expect(plan.weeks[0].blocks.map((b) => b.titles.find(Boolean))).toEqual(["P-R08-SUED", "P-R08-OST"]);
  });

  it("la cascade ne mord JAMAIS chez le voisin : un autre nom, une autre semaine, restent intacts", () => {
    const w1 = semaine();
    const w2 = { tag: "07.09-13.09.26", monday: "2026-09-07T00:00:00.000Z",
      blocks: [kasten("P-R08-NORD", [0])] };
    const plan = baustellenLoeschplan([w1, w2], { weekTag: TAG, bi: 0, baustelle: "P-R08-SUED" });
    // Le nom vise est le meme partout : SUED n'existe que dans la semaine 1.
    expect(plan.refs.map((r) => `${r.weekTag}|${r.bi}`)).toEqual([`${TAG}|0`]);
    expect(plan.weeks[1].blocks, "la semaine voisine n'est pas touchee").toHaveLength(1);
    expect(plan.weeks[0].blocks.map((b) => b.titles.find(Boolean))).toEqual(["P-R08-NORD"]);
  });

  it("REJEU DU 03.09 (A10) — apres la duplication, la CASCADE vise bien le clone, et le voisin garde son vert", async () => {
    const w = semaine();
    const nord = einsatz(w, 1, 2);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(nord),
      status: "bestaetigt", snap: schnappschuss(nord, w.monday), quelle: "app" });
    dupB(w, 0);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    expect(w.blocks.map((b) => b.titles.find(Boolean)))
      .toEqual(["P-R08-SUED", "P-R08-SUED", "P-R08-NORD"]);

    // On supprime le CLONE (bi = 1). La cascade travaille par NOM : les deux
    // SUED partent ensemble — c'est la loi du Wortlaut 40 (« TOUT est exclu »),
    // et le plan le DIT d'avance au lieu de le decouvrir apres coup.
    const plan = baustellenLoeschplan([w], { weekTag: TAG, bi: 1, baustelle: "P-R08-SUED" });
    expect(plan.refs.map((r) => r.bi), "les deux Kasten du meme nom, nommes").toEqual([0, 1]);
    const map = plan.maps.get(TAG);
    expect([...map.indexMap.entries()], "NORD, seul survivant, redescend en 0").toEqual([[2, 0]]);
    expect(plan.weeks[0].blocks.map((b) => b.titles.find(Boolean))).toEqual(["P-R08-NORD"]);
  });

  it("REJEU DU 03.09 (A10) — AUCUNE CONSIGNE MORTE : la Bestaetigung ne reste pas accrochee a un Kasten disparu", async () => {
    const w = semaine();
    const nord = einsatz(w, 1, 2);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(nord),
      status: "bestaetigt", snap: schnappschuss(nord, w.monday), quelle: "app" });
    dupB(w, 0);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    const conf2 = await sGet(CONF2_KEY, {});
    // La clef vit sous b2 — et b2 EXISTE, c'est NORD. Une clef qui designe un
    // Kasten inexistant serait l'orphelin de A10 ; il n'y en a pas.
    const clefs = Object.keys(conf2[wKey(TAG, MA)].schichten);
    expect(clefs).toEqual(["b2:t2:p0"]);
    for (const k of clefs) {
      const bi = Number(/^b(\d+):/.exec(k)[1]);
      expect(w.blocks[bi], `la clef ${k} doit designer un Kasten reel`).toBeTruthy();
    }
    const status = wochenStatus(w, {}, conf2);
    expect((status.get(einsatz(w, 2, 2).id) || {}).st, "le vert est reste sur son proprietaire").toBe("bestaetigt");
    expect((status.get(einsatz(w, 1, 2).id) || {}).st, "et le clone n'a rien vole").toBe("offen");
  });

  it("REJEU DU 03.09 — la reparation est BRANCHEE dans dupB, a cote de celle des fils de chat (les deux cotes)", () => {
    // 04.09.2026, ronde 7 — `dupB` est devenu ASYNC (App.jsx : la confirmation
    // `frage()` posée avant la duplication, réclamée par l'audit chat). Le
    // banc suit l'ancre, il ne la fige pas : l'assertion mesurée en dessous ne
    // bouge pas d'un mot.
    const a = APP.indexOf("const dupB=async(bi)=>{");
    expect(a, "dupB doit exister").toBeGreaterThan(-1);
    const corps = APP.slice(a, APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{", a));
    expect(corps).toContain("chatRepository.bloeckeVerschieben(week.tag,bi+1)");
    expect(corps).toContain("bestaetigungRepository.bloeckeVerschieben(week.tag,bi+1)");
    // Et la loi du lieu, celle que dupB violait, est toujours ecrite dans delP.
    expect(APP).toContain("JAMAIS de splice au milieu");
  });
});
