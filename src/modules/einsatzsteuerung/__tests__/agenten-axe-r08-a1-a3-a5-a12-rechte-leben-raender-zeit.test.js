// ============================================================
//  03.09.2026 · BATTERIE R08 — RUBRIQUES A1 (les droits du lieu),
//  A3 (le cycle de vie), A5 (les bords) et A12 (le temps).
//
//  CE QUE LE DOSSIER DEMANDE, VERBATIM :
//   A1 · « Qui ecrit dans le plan, qui copie, qui supprime, qui exporte ; le
//        Mitarbeiter LIT son plan et ne l ecrit jamais ; ecran ET reseau. »
//   A3 · « Une Schicht : posee, confirmee, vecue, comptee ; une Baustelle :
//        creee, planifiee, fermee, supprimee en cascade documentee (40). »
//   A5 · « Semaine vide ; semaine a cheval sur l annee ; cellule au nom le
//        plus long ; 69 hommes le meme jour sur le meme chantier ; copie
//        d une semaine vide. »
//   A12 · « La porte juge a la date de la SCHICHT ; le futur sans fin (62) ;
//        le repos entre deux jours (ArbZG) compte par JOUR (n179). »
//
//  Tout se joue par les portes reelles, sur le magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import {
  weekEinsaetze, computeWeek, ruheVerstoesse, setBestaetigungsTor, schnappschuss,
  blockHatEinsatz, aktiveBaustellenNamen, weekIndexForDate,
} from "../../../lib/woche.js";
import { weekTagFor, revDate } from "../../../lib/dates.js";
import { DISPO_PLAN_SCHREIBT, maAnsichtSchreibrecht, MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { sKey, wochenStatus } from "../../bestaetigung/logic.js";
import { bestaetigungRepository, CONF2_KEY } from "../../bestaetigung/repository.js";
import { baustellenLoeschplan } from "../../../lib/baustelleCascade.js";
import {
  zellenEntscheidung, planungsKontext, darfEingeplantWerden, sperrPraedikat, leereZelle, SPERRE,
} from "../logic.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const TAG = "31.08-06.09.26";
const MONDAY = "2026-08-31T00:00:00.000Z";
const MA = "P-R08-MA-A";
const SD = { mitarbeiter: [{ id: "p-r08-a", name: MA }] };
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

const jour = (offen, uhr = "07:00-15:00") => (offen
  ? { uhrzeit: uhr, kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "",
    status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
  : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "" });

const kasten = (titel, tage, { uhr = "07:00-15:00", pers = [MA], id = "p-r08-a" } = {}) => ({
  addr: "", rechnr: "",
  titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill(null).map((_, d) => jour(tage.includes(d), uhr)),
  pers: pers.map((nom, i) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { ...leereZelle(), funktion: "Sakra", gemeldet: nom, maId: pers.length === 1 ? id : `p-r08-${i}` }
    : leereZelle())) })),
  mat: [],
});

const semaine = () => ({ tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0])] });

describe("A1 · R08 — les droits du lieu : qui ecrit dans le plan, qui n'ecrit jamais", () => {
  it("la liste de ceux qui ECRIVENT le plan est fermee, et elle ne contient aucun profil de lecture", () => {
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire » ; le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) et garde les deux VUES. Clause remplacee 1:1.
    expect(DISPO_PLAN_SCHREIBT).toEqual(["master", "chefin", "einsatzleiter"]);
    for (const nur of ["statistiker", "lohn", "kraftstoff", "fuhrpark", "verwaltung",
      "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft"]) {
      expect(DISPO_PLAN_SCHREIBT, `${nur} ne doit pas ecrire le plan`).not.toContain(nur);
    }
  });

  it("LE MITARBEITER LIT SON PLAN ET NE L'ECRIT JAMAIS : la vue empruntee n'a aucun droit d'ecriture, et elle le DIT", () => {
    expect(maAnsichtSchreibrecht(true)).toEqual({ darfSchreiben: false, grund: "fremde_ansicht" });
    expect(maAnsichtSchreibrecht(false)).toEqual({ darfSchreiben: true, grund: "eigene_ansicht" });
    expect(MA_ANSICHT_SPERRWORT, "le motif est ecrit une fois, pour les six ecrans").toBeTruthy();
    expect(MA_ANSICHT_SPERRWORT).toContain("Nur-Ansicht");
  });

  it("`nurLesen` traverse la porte d'ecriture : une decision en lecture seule ne fabrique ni depart ni arrivee", () => {
    const zelle = { ...leereZelle(), gemeldet: MA, maId: "p-r08-a" };
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: "P-R08-AUTRE",
      stammdaten: SD, nurLesen: true });
    // La porte ne consulte meme pas les verrous : rien ne s'ecrit, donc rien
    // n'est a notifier ni a tracer.
    expect(e.entfernt).toBe("");
    expect(e.zugewiesen).toBe("");
  });

  it("l'ecran du plan branche bien le droit d'ecriture sur la liste, et pas sur un role devine", () => {
    expect(APP).toContain("DISPO_PLAN_SCHREIBT");
    // La suppression d'une Baustelle est gardee par le meme verrou de lecture.
    const delB = APP.slice(APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{"), APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{") + 200);
    expect(delB).toContain("if(nurLesen)return;");
  });
});

describe("A3 · R08 — le cycle de vie : une Schicht posee, confirmee, vecue, comptee", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); });
  afterEach(() => { setDemo(false); setBestaetigungsTor(null); leereMem(); });

  it("LES QUATRE ETAPES, chacune lisible, dans l'ordre, sans en sauter aucune", async () => {
    const w = semaine();
    // 1 · POSEE — la porte accepte, la cellule porte le nom.
    const ctx = planungsKontext({ stammdaten: SD });
    const zelle = w.blocks[0].pers[0].perDay[0];
    zelle.gemeldet = ""; zelle.maId = "";
    const dec = zellenEntscheidung({ zelle, feld: "gemeldet", wert: MA, stammdaten: SD, funktion: "Sakra",
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion: fn, name: nm }) });
    expect(dec.erlaubt).toBe(true);
    Object.assign(zelle, { funktion: "Sakra" }, dec.patch);
    setBestaetigungsTor({ conf: {}, conf2: {} });
    let e = weekEinsaetze(w)[0];
    expect(wochenStatus(w, {}, {}).get(e.id).st, "posee = OFFEN").toBe("offen");

    // 2 · CONFIRMEE — par la porte reelle du module.
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(e),
      status: "bestaetigt", snap: schnappschuss(e, w.monday), quelle: "app" });
    const conf2 = await sGet(CONF2_KEY, {});
    setBestaetigungsTor({ conf: {}, conf2 });
    e = weekEinsaetze(w)[0];
    expect(wochenStatus(w, {}, conf2).get(e.id).st, "confirmee = BESTAETIGT").toBe("bestaetigt");

    // 3 · VECUE — l'Einsatzleitung constate le jour.
    w.blocks[0].days[0].status = "Erfolgreich";
    expect(weekEinsaetze(w)[0].status).toBe("Erfolgreich");

    // 4 · COMPTEE — et le chiffre arrive dans la Bilanz, une seule fois.
    const bilanz = computeWeek(w);
    expect(bilanz.schichten).toBe(1);
    expect(bilanz.net).toBe(weekEinsaetze(w)[0].net);
    expect(bilanz.status).toEqual({ Erfolgreich: 1 });
  });

  it("une Schicht STORNIERT quitte le compte mais reste au plan : morte, pas effacee", () => {
    const w = semaine();
    w.blocks[0].days[0].status = "Storniert";
    expect(weekEinsaetze(w), "elle est toujours la").toHaveLength(1);
    expect(computeWeek(w).net, "et elle ne compte plus").toBe(0);
    expect(computeWeek(w).oLN, "un Storniert n'exige plus de Nachweis").toBe(0);
  });

  it("une Baustelle : creee (un Kasten vide), planifiee (elle a un Einsatz), puis supprimee en cascade DOCUMENTEE", () => {
    const vide = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [])] };
    expect(blockHatEinsatz(vide.blocks[0]), "creee, pas encore planifiee").toBe(false);
    expect(aktiveBaustellenNamen([vide]), "une Baustelle sans jour actif n'est pas active (n400)").toEqual([]);
    const plein = semaine();
    expect(blockHatEinsatz(plein.blocks[0]), "planifiee").toBe(true);
    expect(aktiveBaustellenNamen([plein])).toEqual(["P-R08-BAUSTELLE"]);
    // Supprimee : le proces verbal existe AVANT la destruction (Wortlaut 40).
    const plan = baustellenLoeschplan([plein], { weekTag: TAG, bi: 0, baustelle: "P-R08-BAUSTELLE" });
    expect(plan.refs).toHaveLength(1);
    expect(plan.refs[0].titel).toBe("P-R08-BAUSTELLE");
    expect(plan.weeks[0].blocks).toHaveLength(0);
  });
});

describe("A5 · R08 — les bords : la semaine vide, l'annee a cheval, le nom le plus long, les 69 hommes", () => {
  it("SEMAINE VIDE : aucun Einsatz, aucun jour, aucune minute — et rien qui casse", () => {
    const vide = { tag: TAG, monday: MONDAY, blocks: [] };
    expect(weekEinsaetze(vide)).toEqual([]);
    const b = computeWeek(vide);
    expect([b.schichten, b.net, b.bstTage, b.maCount]).toEqual([0, 0, 0, 0]);
    expect(b.doppel).toEqual([]);
    expect(weekEinsaetze(null), "et une semaine ABSENTE non plus ne casse rien").toEqual([]);
  });

  it("COPIE D'UNE SEMAINE VIDE : la transformation de copyWeek, rejouee verbatim, rend une semaine vide et valide", () => {
    const vide = { tag: TAG, monday: MONDAY, blocks: [] };
    const m = revDate(vide.monday); const nmon = new Date(m); nmon.setDate(m.getDate() + 7);
    const blocks = JSON.parse(JSON.stringify(vide.blocks));
    const copie = { tag: weekTagFor(nmon), monday: nmon.toISOString(), blocks };
    expect(copie.tag).toBe("07.09-13.09.26");
    expect(weekEinsaetze(copie)).toEqual([]);
    expect(computeWeek(copie).net).toBe(0);
  });

  it("SEMAINE A CHEVAL SUR L'ANNEE : le tag porte l'annee du DIMANCHE, et la semaine se lit sans decalage (n188/n191)", () => {
    const lundi = new Date("2026-12-28T00:00:00.000Z");
    const tag = weekTagFor(lundi);
    expect(tag, "lundi en 2026, dimanche en 2027 — le tag dit 27").toBe("28.12-03.01.27");
    const w = { tag, monday: lundi.toISOString(), blocks: [kasten("P-R08-SILVESTER", [0, 6])] };
    const e = weekEinsaetze(w);
    expect(e).toHaveLength(2);
    expect(e.map((x) => x.tag)).toEqual([0, 6]);
    expect(computeWeek(w).net).toBe(e[0].net + e[1].net);
    // Et l'index par date retrouve bien CETTE semaine pour le 1er janvier.
    expect(weekIndexForDate({ weeks: [w] }, new Date("2027-01-01T09:00:00.000Z"))).toBe(0);
  });

  it("LE GARDE-FOU D'ANNEE couvre la creation ET la copie : 2100 n'existe pas (bord lointain, mais bord)", () => {
    expect(APP).toContain("const JAHR_MIN=2000,JAHR_MAX=2099;");
    const copie = APP.slice(APP.indexOf("const copyWeek=(srcI"), APP.indexOf("const loadFile=(f)=>{"));
    expect(copie, "la copie interroge les memes bornes que la creation")
      .toContain("if(jahr<JAHR_MIN||jahr>JAHR_MAX)");
  });

  it("LA CELLULE AU NOM LE PLUS LONG : 200 caracteres traversent la porte, l'Einsatz et la Bilanz sans se faire couper", () => {
    const long = "P-R08-" + "X".repeat(194);
    expect(long).toHaveLength(200);
    const sd = { mitarbeiter: [{ id: "p-long", name: long }] };
    const ctx = planungsKontext({ stammdaten: sd });
    const zelle = leereZelle();
    const dec = zellenEntscheidung({ zelle, feld: "gemeldet", wert: long, stammdaten: sd,
      tuer: (ma, fn, nm) => sperrPraedikat(ctx)(ma, { datum: new Date("2026-08-31"), funktion: fn, name: nm }) });
    expect(dec.erlaubt).toBe(true);
    expect(dec.patch.gemeldet, "aucune troncature a la porte").toHaveLength(200);
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0], { pers: [long], id: "p-long" })] };
    expect(weekEinsaetze(w)[0].name).toHaveLength(200);
    expect(computeWeek(w).maCount).toBe(1);
  });

  it("69 HOMMES LE MEME JOUR SUR LE MEME CHANTIER : 69 Einsaetze, 69 personnes, une seule Baustelle", () => {
    const noms = Array.from({ length: 69 }, (_, i) => `P-R08-MA-${String(i + 1).padStart(2, "0")}`);
    const w = { tag: TAG, monday: MONDAY, blocks: [kasten("P-R08-BAUSTELLE", [0], { pers: noms })] };
    const e = weekEinsaetze(w);
    expect(e).toHaveLength(69);
    const b = computeWeek(w);
    expect(b.schichten).toBe(69);
    expect(b.maCount, "69 personnes distinctes, pas une de plus").toBe(69);
    expect(Object.keys(b.perMA)).toHaveLength(69);
    expect(b.bstTage, "un seul jour de chantier, malgre les 69 lignes (n178 : des problemes, pas des lignes)").toBe(1);
    expect(b.doppel, "personne n'est double").toEqual([]);
  });
});

describe("A12 · R08 — le temps : la porte juge a la date de la SCHICHT, le futur sans fin, le repos par JOUR", () => {
  it("LA PORTE JUGE A LA DATE DE LA SCHICHT : le meme homme passe le 31.08 et est refuse le 02.09 (conge du 01 au 04)", () => {
    const ctx = planungsKontext({ stammdaten: SD, antraege: [
      { typ: "urlaub", status: "genehmigt", mitarbeiterId: "p-r08-a", von: "2026-09-01", bis: "2026-09-04" }] });
    const ma = SD.mitarbeiter[0];
    const avant = darfEingeplantWerden(ma, { datum: new Date("2026-08-31"), name: MA }, ctx);
    const pendant = darfEingeplantWerden(ma, { datum: new Date("2026-09-02"), name: MA }, ctx);
    expect(avant.erlaubt, "le lundi, il est libre").toBe(true);
    expect(pendant.erlaubt, "le mercredi, il est en conge approuve").toBe(false);
    expect(pendant.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
    // Le motif porte la PERIODE : l'Einsatzleiter n'a pas a aller la chercher.
    const g = pendant.gruende.find((x) => x.code === SPERRE.ABWESEND);
    expect([g.von, g.bis]).toEqual(["2026-09-01", "2026-09-04"]);
  });

  it("UNE DATE ILLISIBLE NE FAIT PLUS DIRE OUI : la porte SAIT qu'elle ne sait pas, et elle le dit", () => {
    const ctx = planungsKontext({ stammdaten: SD });
    const urteil = darfEingeplantWerden(SD.mitarbeiter[0], { datum: null, name: MA }, ctx);
    expect(urteil.erlaubt).toBe(false);
    expect(urteil.gruende.map((g) => g.code)).toContain(SPERRE.KEIN_DATUM);
  });

  it("LE FUTUR SANS FIN (Wortlaut 62) : une semaine a dix ans se cree, se lit et se juge comme les autres", () => {
    const lundi = new Date("2036-08-25T00:00:00.000Z");
    const w = { tag: weekTagFor(lundi), monday: lundi.toISOString(), blocks: [kasten("P-R08-FUTUR", [0])] };
    expect(w.tag).toBe("25.08-31.08.36");
    expect(weekEinsaetze(w)).toHaveLength(1);
    expect(computeWeek(w).schichten).toBe(1);
    // Et la porte y repond, avec la date de CETTE Schicht-la.
    const ctx = planungsKontext({ stammdaten: SD });
    expect(darfEingeplantWerden(SD.mitarbeiter[0], { datum: lundi, name: MA }, ctx).erlaubt).toBe(true);
  });

  it("LE REPOS ARBZG SE COMPTE PAR JOUR (n179) : la nuit courte entre lundi et mardi est vue, et elle NOMME sa personne", () => {
    // Lundi 14:00–22:00, mardi 05:00–13:00 : sept heures de repos.
    const w = { tag: TAG, monday: MONDAY, blocks: [
      kasten("P-R08-BAUSTELLE", [0], { uhr: "14:00-22:00" }),
      kasten("P-R08-BAUSTELLE", [1], { uhr: "05:00-13:00" })] };
    const v = ruheVerstoesse({ weeks: [w] });
    expect(v, "une violation, une seule").toHaveLength(1);
    expect(v[0].name, "le repos suit le JOUR, mais le rapport porte le NOM").toBe(MA);
    expect(v[0].gap).toBeCloseTo(7, 5);
    expect(v[0].gap).toBeLessThan(11);
    // Et deux jours normalement espaces ne declenchent rien.
    const ok = { tag: TAG, monday: MONDAY, blocks: [
      kasten("P-R08-BAUSTELLE", [0], { uhr: "07:00-15:00" }),
      kasten("P-R08-BAUSTELLE", [1], { uhr: "07:00-15:00" })] };
    expect(ruheVerstoesse({ weeks: [ok] })).toEqual([]);
  });

  it("le repos se juge PAR PERSONNE : deux hommes qui se relaient la meme nuit ne fabriquent aucune violation", () => {
    const w = { tag: TAG, monday: MONDAY, blocks: [
      kasten("P-R08-BAUSTELLE", [0], { uhr: "14:00-22:00", pers: ["P-R08-MA-A"] }),
      kasten("P-R08-BAUSTELLE", [1], { uhr: "05:00-13:00", pers: ["P-R08-MA-B"] })] };
    expect(ruheVerstoesse({ weeks: [w] })).toEqual([]);
  });
});
