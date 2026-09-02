// ============================================================
//  AGENT R08 (le RESTE du dossier) — LA COPIE DE SEMAINE ET LA
//  DUPLICATION D'UN BAUSTELLENKASTEN.
//
//  CE QUI A FAIT NAITRE CE BANC. Trois choses, toutes ecrites :
//   · le dossier R08, TEST 13 (« creer, COPIER, exporter »), A5 (« copie
//     d'une semaine vide »), A6 (« la copie double »), A13 (« qui a pose,
//     qui a retire, QUI A COPIE ») et A11 (« le plan ne paie pas, mais
//     tout ce qu'il ecrit sera paye ») ;
//   · une PISTE OUVERTE laissee au ledger le jour du n189, en toutes
//     lettres dans `src/__tests__/n189-wer-nicht-mitkommt-hat-einen-
//     namen.test.js` :
//        « PISTE OUVERTE, NON ETABLIE (P4) : `copyWeek` (App.jsx) recopie
//          une semaine entiere +7 jours sans consulter la porte UNE SEULE
//          FOIS. … Lu dans le code, JAMAIS joue. Inscrit au ledger pour
//          etre joue. »
//     Ce banc la joue.
//   · le commentaire de `delP` (App.jsx l.3178) qui pose la loi du lieu :
//        « JAMAIS de splice au milieu : les Bestätigungen (conf2) sont
//          clees par POSITION de ligne … decaler les lignes suivantes
//          ferait passer un MA vert a "offen" ».
//     `dupB` fait exactement ce splice, un cran au-dessus (les KASTEN).
//
//  CE QUI EST MESURE. `copyWeek` et `dupB` vivent dans des fermetures de
//  composant React : elles ne s'importent pas. On lit donc le TEXTE de la
//  source et on epingle la regle (test de CHAINE), puis on REJOUE a
//  l'identique la transformation qu'elles ecrivent — les deux lignes sont
//  citees verbatim — et on l'exerce sur des fonctions PURES de la maison
//  (`weekEinsaetze`, `sKey`). Rien n'est suppose : ce qui est affirme est
//  soit du texte epingle, soit une sortie calculee.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { weekEinsaetze } from "../../../lib/woche.js";
import { sKey } from "../../bestaetigung/logic.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

/** Le corps d'une fonction du plan, decoupe entre deux ancres litterales. */
const corps = (debut, fin) => {
  const a = APP.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = APP.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  return APP.slice(a, b);
};

const copyWeek = corps("const copyWeek=(srcI)=>{", "const loadFile=(f)=>{");
const dupB = corps("const dupB=(bi)=>{", "const delB=async(bi)=>{");

// ------------------------------------------------------------
//  LA TRANSFORMATION, REJOUEE VERBATIM.
//  App.jsx l.894-895 :
//    const blocks=JSON.parse(JSON.stringify(src.blocks));
//    blocks.forEach(b=>b.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";}));
// ------------------------------------------------------------
const kopiereBloecke = (srcBlocks) => {
  const blocks = JSON.parse(JSON.stringify(srcBlocks));
  blocks.forEach((b) => b.days.forEach((D) => { D.status = ""; D.kritisch = ""; D.ln = ""; D.lo = ""; D.re = ""; }));
  return blocks;
};

/** Un Kasten de la semaine source : un lundi travaille, une personne. */
const kasten = ({ titel, rechnr = "", gemeldet = "", abgerechnet = "" }) => ({
  addr: "", rechnr,
  titles: [titel, "", "", "", "", "", ""],
  days: Array(7).fill(null).map((_, d) => (d === 0
    ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "X", lo: "X", re: "X",
      status: "Durchgeführt", kritisch: "JA", tp: "", ap: "", pnr: "", shareId: "SH-2026-0001", sap: "" }
    : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
      tp: "", ap: "", pnr: "", shareId: "", sap: "" })),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "Sakra", gemeldet, abgerechnet, auto: "", maId: "", abMaId: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "" })) }],
  mat: [],
});

describe("R08 · la copie de semaine ne consulte jamais la porte (Wortlaut 171 / 33)", () => {
  it("SAIN — la porte du plan existe et elle est UNE : setP la consulte pour chaque cellule", () => {
    const setP = corps("const setP=(bi,pi,d,f,v)=>{", "const delP=(bi,pi,d)=>{");
    expect(setP).toContain("zellenEntscheidung({");
    expect(setP).toContain("if(!e.erlaubt)");
  });

  it("SAIN — la copie refuse d'ecraser une semaine cible qui existe deja (A6)", () => {
    expect(copyWeek).toContain("if(d.weeks.some(x=>x.tag===tag))");
    expect(copyWeek).toContain("Zielwoche existiert bereits");
  });

  it.fails("DEFAUT — copyWeek reporte 69 noms sur +7 jours sans poser UNE question a la porte", () => {
    // Scenario : lundi 24.08 le Kasten P-R08-BAUSTELLE porte P-R08-MA-A.
    // P-R08-MA-A a un Urlaub GENEHMIGT du 31.08 au 04.09 (R4) et son
    // Sicherheitsschein expire le 30.08 (R7). L'Einsatzleiter clique
    // « Woche kopieren → +7 Tage ». La semaine du 31.08 nait avec
    // P-R08-MA-A pose sur le lundi 31.08 : en conge ET sans document.
    // La meme pose, faite a la main dans la cellule, aurait ete REFUSEE
    // avec motif par `zellenEntscheidung`. Wortlaut 171 (« la porte du
    // planning exige un salarie enregistre ») et 33 (« un conge ne touche
    // pas au plan sans l'accord de l'Einsatzleiter) sont contournes par un
    // seul clic. Ce que doit FAIRE la copie face a un refus (ecarter la
    // cellule, la poser en rouge, demander) est une question de REGLE.
    expect(copyWeek).toMatch(/zellenEntscheidung|darfEingeplantWerden|sperrPraedikat|tuer\(/);
  });

  it.fails("DEFAUT — la copie n'ecrit aucune ligne au Verlauf : personne ne sait qui a copie (A13)", () => {
    // A13 nomme trois gestes : « qui a pose, qui a retire, QUI A COPIE ».
    // Les deux premiers ont ete instruits (n422 : `schicht_zugewiesen` /
    // `schicht_entfernt` dans setP). Le troisieme cree une semaine ENTIERE
    // de cellules — l'acte le plus large de l'ecran — et ne laisse rien.
    expect(copyWeek).toContain("logEreignis");
  });

  it.fails("DEFAUT — le garde-fou d'annee d'addWeek ne protege pas la copie (A5 : a cheval sur l'annee)", () => {
    // `addWeek` refuse une annee hors [2000, 2099] et rend le motif
    // « jahr » ; `copyWeek` fabrique son lundi par `nmon.setDate(+7)` et
    // n'interroge JAMAIS ces bornes. Copier la derniere semaine de 2099
    // fabrique une semaine de 2100 que la creation manuelle refuse.
    expect(copyWeek).toMatch(/JAHR_MIN|JAHR_MAX/);
  });
});

describe("R08 · ce que la copie emporte avec elle (A11 · l'argent, A3 · le cycle de vie)", () => {
  const source = [kasten({ titel: "P-R08-BAUSTELLE", rechnr: "26010",
    gemeldet: "P-R08-MA-A", abgerechnet: "P-R08-MA-ERSATZ" })];

  it("SAIN — la copie remet bien a zero le statut, le critique et LN/LO/RE du jour", () => {
    const b = kopiereBloecke(source)[0];
    expect(b.days[0].status).toBe("");
    expect(b.days[0].kritisch).toBe("");
    expect([b.days[0].ln, b.days[0].lo, b.days[0].re]).toEqual(["", "", ""]);
  });

  it.fails("DEFAUT — la copie emporte le NUMERO DE FACTURE du Kasten (A11)", () => {
    // Scenario : le Kasten de la semaine 35 porte rechnr « 26010 », la
    // facture reelle du chantier. On copie la semaine. Le Kasten de la
    // semaine 36 — pas encore travaillee — porte le MEME « 26010 ».
    // `geld.js#kaestenJeRechnungsNr` rend alors DEUX Kasten pour cette
    // facture, et `doppelteZuordnung` ne crie pas : elle excuse
    // explicitement « un seul chantier (meme sur plusieurs semaines) :
    // normal ». Une facture encaissee une fois est rattachee deux fois,
    // en silence. La liste des champs remis a zero (status/kritisch/
    // ln/lo/re) ne contient ni rechnr ni shareId.
    expect(kopiereBloecke(source)[0].rechnr).toBe("");
  });

  it.fails("DEFAUT — la copie emporte le shareId du jour : deux Schichten, un seul lien de partage", () => {
    expect(kopiereBloecke(source)[0].days[0].shareId).toBe("");
  });

  it.fails("DEFAUT — la copie emporte le nom ABGERECHNET, et c'est lui qui gagne dans le plan copie", () => {
    // Scenario mesure ici : semaine 35, la cellule dit gemeldet
    // « P-R08-MA-A » et abgerechnet « P-R08-MA-ERSATZ » (le remplacant
    // saisi APRES coup, un fait du passe). On copie la semaine.
    // `weekEinsaetze` applique sa convention `abgerechnet || gemeldet` :
    // l'Einsatz de la semaine 36 s'appelle « P-R08-MA-ERSATZ ». Le
    // remplacant d'un jour vecu devient le planifie d'un jour a venir,
    // sans que personne ne l'ait pose — et c'est ce nom-la que liront la
    // Bestaetigung, la notification et la paie.
    const kopie = { tag: "KW36", monday: "2026-08-31T00:00:00.000Z", blocks: kopiereBloecke(source) };
    expect(weekEinsaetze(kopie).map((e) => e.name)).toEqual(["P-R08-MA-A"]);
  });
});

describe("R08 · dupliquer un Kasten decale les index et n'en previent qu'un seul module", () => {
  it("SAIN — dupB sait que les index bougent : il deplace les fils de chat", () => {
    expect(dupB).toContain("chatRepository.bloeckeVerschieben(week.tag,bi+1)");
  });

  it("SAIN — la loi du lieu est ecrite noir sur blanc dans delP, juste a cote", () => {
    const delP = corps("const delP=(bi,pi,d)=>{", "// Material je Tag");
    expect(delP).toContain("JAMAIS de splice au milieu");
    expect(delP).toContain("aucun décalage");
  });

  it("SAIN — la SUPPRESSION d'un Kasten, elle, reindexe tous les sidecars", () => {
    const cascade = readFileSync(path.join(process.cwd(), "src", "lib", "baustelleCascade.js"), "utf8");
    expect(cascade).toContain("indexMap");
    expect(cascade).toContain("function remapPipeKey");
    expect(cascade).toContain("function remapEinsatzMap");
  });

  it.fails("DEFAUT — dupB insere a bi+1 et ne reindexe NI conf2, NI hinweise, NI ist/anwesen/psaq", () => {
    // La suppression (delB) passe par `baustellenLoeschplan` et sa
    // `indexMap` ; l'INSERTION, qui decale exactement de la meme facon, ne
    // connait que le chat.
    expect(dupB).toMatch(/conf2|bestaetigung|indexMap|hinweise/i);
  });

  it.fails("DEFAUT — consequence mesuree : une Bestaetigung verte glisse sur le Kasten voisin", () => {
    // Scenario : la semaine porte deux Kasten — bi=0 « P-R08-BAUSTELLE »,
    // bi=1 « P-R08-BAUSTELLE-NORD ». P-R08-MA-B a confirme sa Schicht du
    // lundi sur le Kasten 1 ; conf2 la range sous sa clef de POSITION
    // `b1:t0:p0` (bestaetigung/logic.js#sKey). L'Einsatzleiter duplique le
    // Kasten 0 : le clone s'insere en position 1, NORD glisse en 2.
    // La clef `b1:t0:p0` designe maintenant le CLONE — un Kasten que
    // personne n'a jamais confirme s'affiche vert, et NORD, confirme,
    // repasse « offen ».
    const bloecke = [kasten({ titel: "P-R08-BAUSTELLE" }),
      kasten({ titel: "P-R08-BAUSTELLE-NORD", gemeldet: "P-R08-MA-B" })];
    const confirme = sKey({ block: 1, tag: 0, pi: 0 });          // b1:t0:p0 → NORD
    // dupB, verbatim (App.jsx l.2738-2739) :
    const cp = JSON.parse(JSON.stringify(bloecke[0]));
    cp.days.forEach((D) => { D.status = ""; D.kritisch = ""; D.ln = ""; D.lo = ""; D.re = ""; });
    bloecke.splice(0 + 1, 0, cp);
    const zeigtAuf = (key) => {
      const bi = Number(String(key).match(/^b(\d+)/)[1]);
      const b = bloecke[bi];
      return (b.titles.find(Boolean)) || "";
    };
    expect(zeigtAuf(confirme)).toBe("P-R08-BAUSTELLE-NORD");
  });

  it.fails("DEFAUT — la duplication d'un Kasten ne passe pas davantage par la porte", () => {
    // Meme famille que copyWeek : `dupB` recopie les `pers[].perDay` du
    // Kasten source tels quels. Les noms sont reposes sur les MEMES jours,
    // donc les memes conges et les memes documents s'appliquent — et
    // pourtant aucune question n'est posee. Une equipe complete peut
    // ainsi etre dupliquee sur une seconde Baustelle le meme jour.
    expect(dupB).toMatch(/zellenEntscheidung|darfEingeplantWerden|tuer\(/);
  });

  it.fails("DEFAUT — la duplication n'ecrit rien au Verlauf non plus (A13)", () => {
    expect(dupB).toContain("logEreignis");
  });
});
