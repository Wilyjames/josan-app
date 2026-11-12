// ------------------------------------------------------------
//  S36 · TROISIÈME OUVERTURE — « la garde définitive vit dans la porte ».
//
//  D'OÙ ELLE VIENT. Le bilan des cent scénarios la rend à le propriétaire, section
//  5.4, point 7 : la garde du chevauchement est une garde d'ÉCRAN ; elle lit
//  l'état React du poste qui saisit ; deux postes à trois secondes d'écart la
//  franchissent tous les deux, et le décompte des jours peut alors compter
//  deux fois. Décision de la session, sur mandat : la garde définitive
//  descend dans la PORTE, avec RELECTURE-AVANT-ÉCRITURE — le modèle existe
//  ailleurs dans la maison (verwaltungRepository relit avant d'écrire).
//
//  CE QUE CE BANC MESURE, et pourquoi il ne peut pas rester vert sans la
//  correction : chaque scénario commence par PROUVER que la garde d'écran
//  laisse passer (les deux postes tiennent la même liste, celle du rendu, et
//  `abwesenheitUeberschneidung` n'y voit rien). Si l'on retire la relecture
//  de la porte, la seconde écriture passe — et ces mesures rougissent.
//
//  CE QU'IL NE TOUCHE PAS. La règle du n°111 ne bouge pas d'un cran : un
//  Krank posé dans un Urlaub approuvé reste légitime, la maison PRÉVIENT et
//  ne refuse pas. Il est mesuré ici À TRAVERS LA PORTE, pas seulement sur la
//  règle pure — c'était la manière la plus facile de le désarmer sans le
//  voir.
//
//  Aucun écran, aucune sonde : le magasin est celui de la maison (`MEM` en
//  mode démo), et l'écrivain unique est simulé par la fonction qu'on lui
//  passe — exactement comme `setAntraege` en exploitation.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import {
  abwesenheitUeberschneidung, ueberschneidungZeitraum, ueberschneidungWort,
  UEBERSCHNEIDUNG_TEXT, urlaubstageImKrank,
} from "../logic.js";
import { ueberschneidungVerdikt } from "../../antraege/logic.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const ADEM = "Adem Kılıç";
const MAREK = "Marek Nowak";
/** Le congé de S36 : lundi 05.10 → vendredi 09.10.2026, cinq jours ouvrés. */
const VON = "2026-10-05", BIS = "2026-10-09";

/** L'ÉCRIVAIN UNIQUE, tel que la maison le tient : `setAntraege` écrit la
 *  clef et rend le verdict de son écriture (n°119). */
const geschrieben = [];
const schreibe = async (liste) => {
  geschrieben.push(liste);
  await sSet(ABWESENHEIT_KEY, liste);
  return true;
};

const urlaub = (id, name, von = VON, bis = BIS, status = "eingereicht") =>
  ({ id, typ: "urlaub", name, status, von, bis, erstellt: "2026-10-01T08:00:00.000Z" });

const magazin = () => sGet(ABWESENHEIT_KEY, []);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  geschrieben.length = 0;
  await sSet(ABWESENHEIT_KEY, []);
});

// ============================================================
//  ① DEUX SAISIES CONCURRENTES — la seconde relit un état déjà modifié
// ============================================================
describe("S36 ③ · la porte de la SAISIE relit juste avant d'écrire", () => {
  it("① deux postes, la même liste au rendu : la garde d'écran laisse passer les DEUX", async () => {
    // 11 h 03 min 04 s et 11 h 03 min 07 s. Les deux postes ont rendu la même
    // liste — vide — et c'est SUR ELLE que leur garde d'écran se prononce.
    const amSchirm = await magazin();
    expect(amSchirm, "le sol des deux postes est le même").toEqual([]);
    for (const wer of [urlaub("p-a", ADEM), urlaub("p-b", ADEM)])
      expect(abwesenheitUeberschneidung(amSchirm, wer),
        "la garde d'ÉCRAN ne voit rien : c'est exactement le défaut du bilan 5.4/7")
        .toBeNull();
  });

  it("② la porte, elle, n'en laisse passer qu'UNE — et l'autre NOMME la période", async () => {
    const un = await abwesenheitTor.erfassen({ neu: urlaub("p-a", ADEM), schreibe });
    expect(un.ok, "la première saisie passe").toBe(true);
    expect(un.konflikt).toBeNull();

    // Le second poste part de SA liste du rendu (vide) — la porte, elle, relit.
    const zwei = await abwesenheitTor.erfassen({ neu: urlaub("p-b", ADEM), schreibe });
    expect(zwei.ok, "la seconde ne passe pas").toBe(false);
    expect(zwei.konflikt, "et elle sait POURQUOI").toBeTruthy();
    expect(zwei.konflikt.id, "elle nomme la ligne qui occupe les jours").toBe("p-a");
    expect(zwei.konflikt.konfliktVon).toBe(VON);
    expect(zwei.konflikt.konfliktBis).toBe(BIS);
    // « un refus muet sur le chevauchement » est une signature d'échec du
    // scénario : la période se lit, et le mot vient de la maison.
    const z = ueberschneidungZeitraum(zwei.konflikt);
    expect(z, "la période en conflit est NOMMÉE").toContain("05.10");
    expect(z).toContain("09.10");
    expect(ueberschneidungWort(zwei.konflikt)).toBe(UEBERSCHNEIDUNG_TEXT.offen);

    // Et le magasin ne porte QU'UNE ligne — pas deux absences aux mêmes jours.
    expect((await magazin()).map((x) => x.id)).toEqual(["p-a"]);
  });

  it("③ le refus n'écrit RIEN : l'écrivain unique n'est même pas appelé", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("p-a", ADEM), schreibe });
    const vorher = geschrieben.length;
    const zwei = await abwesenheitTor.erfassen({ neu: urlaub("p-b", ADEM), schreibe });
    expect(zwei.konflikt).toBeTruthy();
    expect(geschrieben.length, "un refus qui écrirait quand même serait le défaut déplacé")
      .toBe(vorher);
  });

  it("④ les deux saisies lancées ENSEMBLE : la file les sépare, une seule passe", async () => {
    // La file d'écriture de la clef (`seriellesRepository`) fait de deux
    // gestes simultanés deux gestes successifs — le second relit ce que le
    // premier a écrit. C'est la moitié que la garde d'écran ne pouvait pas
    // tenir : elle n'a jamais eu de file.
    const [un, zwei] = await Promise.all([
      abwesenheitTor.erfassen({ neu: urlaub("g-1", ADEM), schreibe }),
      abwesenheitTor.erfassen({ neu: urlaub("g-2", ADEM), schreibe }),
    ]);
    expect([un.ok, zwei.ok].filter(Boolean).length, "une seule écriture tient").toBe(1);
    expect([un.konflikt, zwei.konflikt].filter(Boolean).length, "et l'autre nomme le conflit").toBe(1);
    expect((await magazin()).length).toBe(1);
  });

  it("⑤ la porte écrit la liste FRAÎCHE : ce que l'autre poste a posé survit", async () => {
    // Le poste A tient encore la liste vide du rendu. Entre-temps, le poste B
    // a saisi l'absence d'un AUTRE homme. Sans relecture, l'écriture de A
    // (`[...saListe, neu]`) effacerait celle de B : c'est la perte silencieuse
    // que la maison combat depuis le 25.07.
    const amSchirm = await magazin();
    expect(amSchirm).toEqual([]);
    await abwesenheitTor.erfassen({ neu: urlaub("b-marek", MAREK), schreibe });
    const a = await abwesenheitTor.erfassen({ neu: urlaub("a-adem", ADEM), schreibe });
    expect(a.ok, "deux hommes différents, aucun conflit").toBe(true);
    expect(a.konflikt).toBeNull();
    expect((await magazin()).map((x) => x.id).sort(),
      "la ligne de l'autre poste n'a pas disparu").toEqual(["a-adem", "b-marek"]);
  });

  it("⑥ le REJEU du même dépôt (S37) ne fabrique pas une seconde ligne", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("w-1", ADEM), schreibe });
    const wieder = await abwesenheitTor.erfassen({ neu: urlaub("w-1", ADEM), schreibe });
    expect(wieder.doppelt, "le même identifiant : le geste a déjà eu lieu").toBe(true);
    expect(wieder.konflikt, "et ce n'est pas une faute — on ne se refuse pas à soi-même").toBeNull();
    expect((await magazin()).length).toBe(1);
  });

  it("⑦ 12–13.10 passe encore : la porte n'invente aucun refus", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("f-1", ADEM), schreibe });
    const frei = await abwesenheitTor.erfassen({
      neu: urlaub("f-2", ADEM, "2026-10-12", "2026-10-13"), schreibe });
    expect(frei.ok).toBe(true);
    expect(frei.konflikt).toBeNull();
    expect((await magazin()).length).toBe(2);
  });

  it("⑧ la porte ne tient jamais la plume seule — sans écrivain, elle refuse de partir", async () => {
    // `setAntraege` reste l'UNIQUE écrivain de state:antraege (n°213). Une
    // porte qui écrirait d'elle-même en ferait un second, c'est-à-dire le
    // défaut d'à côté.
    await expect(abwesenheitTor.erfassen({ neu: urlaub("o-1", ADEM) }))
      .rejects.toThrow(/Schreiber/);
    expect((await magazin()).length, "et rien n'est écrit dans le dos de personne").toBe(0);
  });
});

// ============================================================
//  ② L'ACCORD — décision 15 : la Rückfrage, pas le refus
// ============================================================
describe("S36 ③ · la porte de la DÉCISION relit juste avant d'écrire", () => {
  /** Deux demandes ouvertes qui se chevauchent — le sol de S25. */
  const zweiOffene = async () => sSet(ABWESENHEIT_KEY, [
    urlaub("o-1", ADEM, "2026-09-14", "2026-09-18"),
    urlaub("o-2", ADEM, "2026-09-17", "2026-09-19"),
  ]);

  it("① sur la liste du RENDU, la garde d'écran du second décideur ne suspend rien", async () => {
    await zweiOffene();
    const amSchirm = await magazin();
    const zweite = amSchirm.find((x) => x.id === "o-2");
    const k = abwesenheitUeberschneidung(amSchirm,
      { typ: zweite.typ, name: zweite.name, von: zweite.von, bis: zweite.bis },
      { ignoriereId: "o-2" });
    expect(k, "il voit bien la demande voisine…").toBeTruthy();
    expect(k.inKraft, "…mais elle n'est pas encore EN VIGUEUR sur SA liste").toBe(false);
    expect(ueberschneidungVerdikt("genehmigt", k),
      "donc rien ne le suspend : c'est ainsi que les deux accords passaient").toBeNull();
  });

  it("② la porte suspend le second accord et NOMME la période — rien n'est écrit", async () => {
    await zweiOffene();
    const un = await abwesenheitTor.entscheiden({ id: "o-1", status: "genehmigt", schreibe });
    expect(un.ok, "le premier accord passe").toBe(true);
    expect(un.rueckfrage).toBe(false);

    const zwei = await abwesenheitTor.entscheiden({ id: "o-2", status: "genehmigt", schreibe });
    expect(zwei.rueckfrage, "le second tombe sur une absence devenue EN VIGUEUR").toBe(true);
    // Le verdict vient de la maison, jamais d'un `if` écrit dans la porte.
    expect(zwei.verdikt, "décision 15 : suspendre, ne pas refuser").toEqual({ status: "rueckfrage" });
    expect(zwei.konflikt.inKraft).toBe(true);
    expect(zwei.konflikt.id).toBe("o-1");
    expect(ueberschneidungZeitraum(zwei.konflikt), "la période en conflit est NOMMÉE")
      .toContain("17.09");
    expect(ueberschneidungWort(zwei.konflikt)).toBe(UEBERSCHNEIDUNG_TEXT.inKraft);

    // La demande reste VIVANTE et n'a PAS été accordée.
    const fin = await magazin();
    expect(fin.find((x) => x.id === "o-2").status,
      "un accord suspendu ne s'écrit pas quand même").toBe("eingereicht");
    expect(fin.find((x) => x.id === "o-1").status).toBe("genehmigt");
  });

  it("③ la porte ne bloque QUE l'accord : refus, examen et storno passent", async () => {
    await zweiOffene();
    await abwesenheitTor.entscheiden({ id: "o-1", status: "genehmigt", schreibe });
    for (const st of ["abgelehnt", "in_pruefung", "storniert", "rueckfrage"]) {
      const r = await abwesenheitTor.entscheiden({ id: "o-2", status: st, grund: "x", schreibe });
      expect(r.rueckfrage, `« ${st} » ne crée aucune seconde absence`).toBe(false);
      expect(r.ok).toBe(true);
      expect((await magazin()).find((x) => x.id === "o-2").status).toBe(st);
    }
  });

  it("④ re-poser le statut qu'une demande porte DÉJÀ ne la suspend pas", async () => {
    await zweiOffene();
    await abwesenheitTor.entscheiden({ id: "o-1", status: "genehmigt", schreibe });
    // Deux décideurs cliquent « Genehmigen » sur la MÊME demande : le second
    // geste est sans effet, il ne doit pas se suspendre lui-même.
    const wieder = await abwesenheitTor.entscheiden({ id: "o-1", status: "genehmigt", schreibe });
    expect(wieder.rueckfrage).toBe(false);
    expect(wieder.ok).toBe(true);
  });

  it("⑤ une demande disparue du magasin ne se décide pas — on n'invente pas la ligne", async () => {
    await zweiOffene();
    const weg = await abwesenheitTor.entscheiden({ id: "o-9", status: "genehmigt", schreibe });
    expect(weg.fehlt).toBe(true);
    expect(weg.ok).toBe(false);
    expect((await magazin()).length, "et le magasin n'a pas bougé").toBe(2);
  });
});

// ============================================================
//  ③ LE n°111 — un Krank dans un Urlaub approuvé passe TOUJOURS
// ============================================================
describe("S36 ③ · la porte ne désarme pas le n°111", () => {
  it("un Krank posé DANS un Urlaub approuvé passe la porte, et la maison PRÉVIENT", async () => {
    await abwesenheitTor.erfassen({
      neu: { ...urlaub("u-1", ADEM), status: "genehmigt" }, schreibe });
    const krank = { id: "k-1", typ: "krank", name: ADEM, status: "genehmigt",
      von: "2026-10-06", bis: "2026-10-07" };
    const r = await abwesenheitTor.erfassen({ neu: krank, schreibe });
    expect(r.ok, "deux types différents : ce n'est pas un doublon, c'est un fait").toBe(true);
    expect(r.konflikt).toBeNull();
    expect((await magazin()).map((x) => x.id).sort()).toEqual(["k-1", "u-1"]);
    // Et la règle qui prévient continue de compter SES jours ouvrés (n°111).
    expect(urlaubstageImKrank(await magazin(), krank)).toEqual(["2026-10-06", "2026-10-07"]);
  });

  it("… et l'ACCORD d'un Krank par-dessus un Urlaub en vigueur ne se suspend pas", async () => {
    await sSet(ABWESENHEIT_KEY, [
      { ...urlaub("u-2", ADEM), status: "genehmigt" },
      { id: "k-2", typ: "krank", name: ADEM, status: "eingereicht",
        von: "2026-10-06", bis: "2026-10-07" },
    ]);
    const r = await abwesenheitTor.entscheiden({ id: "k-2", status: "genehmigt", schreibe });
    expect(r.rueckfrage, "le n°111 serait désarmé si la porte suspendait ici").toBe(false);
    expect((await magazin()).find((x) => x.id === "k-2").status).toBe("genehmigt");
  });
});

// ============================================================
//  ④ LE DÉCOMPTE DES JOURS NE COMPTE JAMAIS DEUX FOIS
// ============================================================
describe("S36 ③ · un jour ne compte jamais deux fois, jusqu'au compteur", () => {
  it("la porte laisse UNE absence, donc UN seul décompte de cinq jours", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("z-1", ADEM), schreibe });
    const refus = await abwesenheitTor.erfassen({ neu: urlaub("z-2", ADEM), schreibe });
    expect(refus.konflikt).toBeTruthy();

    const r = await verwaltungRepository.urlaubVerbuchen({ maId: "ma-adem",
      antragId: "z-1", von: VON, bis: BIS, akteur: "Verwaltung" });
    expect(r.tage, "lundi → vendredi : cinq jours ouvrés").toBe(5);
    const konto = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-adem"];
    expect(konto.genommen).toBe(5);
    // La seconde absence n'existe pas : il n'y a rien à décompter deux fois.
    expect(Object.keys(konto.gebuchteAntraege)).toEqual(["z-1"]);
  });

  it("et même forcé, le compteur ne prend pas le même jour deux fois", async () => {
    // Ceinture ET bretelles : si deux absences chevauchantes existaient
    // malgré tout (une ligne déposée AVANT que la porte n'existe), le compte
    // ne compte que les jours NEUFS. Ce que l'écran montrait en double, le
    // compteur ne le doublait pas — et c'est pourquoi un compteur qui se
    // rattrape n'a jamais tenu lieu de refus.
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-adem", antragId: "z-1",
      von: VON, bis: BIS, akteur: "Verwaltung" });
    const zweite = await verwaltungRepository.urlaubVerbuchen({ maId: "ma-adem",
      antragId: "z-2", von: "2026-10-07", bis: "2026-10-09", akteur: "Verwaltung" });
    expect(zweite.tage, "les trois jours étaient déjà pris").toBe(0);
    const konto = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-adem"];
    expect(konto.genommen, "genommen ne monte pas à huit").toBe(5);
  });
});

// ============================================================
//  ⑤ L'ÉCRAN NE DÉCIDE PLUS SEUL — lu dans la source du monolithe
// ============================================================
describe("S36 ③ · l'écran prévient tôt, la porte tranche", () => {
  it("les TROIS gestes qui créent ou accordent une absence passent par la porte", () => {
    expect(APP, "le monolithe importe la porte, il ne réécrit pas sa règle")
      .toContain('import { abwesenheitTor } from "../modules/abwesenheit/repository.js"');
    // ① la saisie bureau (n°103) ; ② le dépôt du Mitarbeiter (S25) ;
    // ③ l'accord du décideur (décision 15).
    const stellen = [...APP.matchAll(/abwesenheitTor\.(erfassen|entscheiden)\(/g)].map((m) => m[1]);
    expect(stellen.filter((x) => x === "erfassen").length,
      "saisie bureau ET dépôt du Mitarbeiter").toBe(2);
    expect(stellen.filter((x) => x === "entscheiden").length, "et l'accord").toBe(1);
  });

  it("la saisie bureau attend le verdict de la porte AVANT le journal et les effets", () => {
    const i = APP.indexOf("const telErfassen=async()=>{");
    expect(i, "la saisie bureau (n°103) doit exister, et elle attend désormais").toBeGreaterThan(0);
    const j = APP.indexOf("let tor;try{tor=await abwesenheitTor.erfassen(", i)   /* LOT C 11.11 (P015-F2) : même appel, son refus se dit */;
    expect(j, "elle passe par la porte").toBeGreaterThan(i);
    const nach = APP.slice(j, APP.indexOf("const sees=(a)=>{", j));
    expect(nach, "un conflit né dans l'intervalle NOMME sa période")
      .toContain("ueberschneidungZeitraum(tor.konflikt)");
    expect(nach, "avec le mot de la maison, traduit").toContain("tt(ueberschneidungWort(tor.konflikt))");
    // n°119 : rien de conséquent ne part avant le verdict de l'écriture.
    expect(nach.indexOf("if(tor.konflikt)"),
      "la porte tranche avant la trace").toBeLessThan(nach.indexOf("logEreignis("));
    // 27.10.2026 · R3.2 : les effets passent par la suite unique (wirkung.js).
    expect(nach.indexOf("if(!tor.ok||tor.doppelt)return;")).toBeGreaterThan(0);
    expect(nach.indexOf("if(!tor.ok||tor.doppelt)return;")).toBeLessThan(nach.indexOf("await abwesenheitWirkung("));
  });

  it("l'accord applique le verdict de la porte, et la Rückfrage part avec sa question", () => {
    const i = APP.indexOf("const tor=await abwesenheitTor.entscheiden(");
    expect(i, "l'accord passe par la porte").toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("const ok=tor.ok;", i));
    expect(bloc, "le statut suspendu vient du verdict PUR, il n'est pas réécrit ici")
      .toContain("tor.verdikt.status");
    expect(bloc, "la période en conflit est nommée").toContain("ueberschneidungZeitraum(tor.konflikt)");
    expect(bloc, "et l'homme sait ce qu'on lui demande").toContain("RUECKFRAGE_UEBERSCHNEIDUNG");
  });

  it("l'écran GARDE son avertissement — il prévient tôt, avant la pièce jointe", () => {
    // La porte est le dernier mot, pas le premier : retirer la garde d'écran
    // ferait payer un aller-retour réseau à un refus déjà connu, et laisserait
    // un fichier joint sans demande derrière lui.
    expect(APP, "la saisie bureau prévient encore").toContain("abwesenheitUeberschneidung(antraege,");
    const dep = APP.indexOf("const submit=async(typ,payload)=>{");
    const vorFile = APP.slice(dep, APP.indexOf("await saveFile(", dep));
    expect(vorFile, "le dépôt prévient AVANT d'écrire le fichier")
      .toContain("abwesenheitUeberschneidung(antraege,");
  });
});
