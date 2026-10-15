// ============================================================
//  05.09.2026 — SCENARIO S53 « DAS BETT FOLGT DEM PLAN »,
//  REMESURE A L'ECRAN (maisons P-UK-HAUS-LINDEN et P-UK-HAUS-ROSEN,
//  tetes P-KETTE-S54-1 et P-KETTE-S54-2).
//
//  LE ROUGE REPARE ICI, mot pour mot le rendu du mesureur :
//    « les 2 tetes sont presentes SIMULTANEMENT a LINDEN (14→30.09) et a
//      ROSEN (14→18.09) » — attendu : « 2 lignes deplacees, pas dupliquees ».
//  Et sa cause profonde, lue dans le meme rendu : « aucun geste de fin de
//  sejour LINDEN n'a ete localise/actionne … attribution non etablie ».
//
//  CE QUI N'EST *PAS* LE DEFAUT : le champ « bis » de la ligne d'occupation
//  EXISTE (UnterkunftHaeuser.jsx, colonne `bis`, un `DatumFeld` sous
//  `darfIchSchreiben`), et `↩ auszieht heute` borne le sejour du jour. La
//  porte du raccourcissement etait la. Le banc ne construit donc pas une
//  porte de plus : ⑦ grave qu'elle existe et qu'elle repare le doublon.
//
//  LE DEFAUT REEL, celui qui a rendu le mesureur incapable de trancher :
//  l'application ne disait RIEN du double loyer. `belegen` ecrivait la
//  seconde occupation avec le meme « Belegt ✓ » qu'une premiere ; aucune
//  ligne de Verlauf ; aucune cloche ; aucune trace sur la carte apres F5 ;
//  et la banniere `doppelt` de l'Ubersicht ne regardait qu'AUJOURD'HUI —
//  un doublon ecrit le 05.09 pour le 14→18.09 restait muet neuf jours,
//  pour crier le matin ou les deux loyers sont deja engages.
//
//  La maison portait pourtant deja la regle, noir sur blanc dans
//  `tagSetzen` (repository.js) : « choisir un logement ferme proprement la
//  periode couvrante d'un AUTRE logement (l'homme a demenage) ». La porte
//  jour-par-jour demenageait ; le formulaire « einquartieren » empilait.
//
//  DOCTRINE TENUE, CITEE : REGLE 15 (Wilfrid, 04.09) — « alerte, jamais
//  blocage ». Le second sejour est ECRIT (①). On ne fabrique pas un refus
//  que Wilfrid a explicitement ecarte pour le lit doublé ; on donne au
//  double loyer la meme phrase, et les memes portes que S98 a ouvertes :
//    ② le repository REND le conflit avec le sejour,
//    ③ il l'ECRIT au Verlauf et le SONNE au profil unterkunft,
//    ④ la commande l'ANNONCE comme un effet du geste,
//    ⑤ la phrase de l'ecran se dit dans la langue du lecteur,
//    ⑥ la banniere de l'Ubersicht voit les nuits A VENIR du mois,
//    ⑦ raccourcir le sejour eteint l'avis — il meurt avec son probleme.
//
//  PORTES REELLES : magasin en memoire (lib/storage MEM/DEMO), le
//  repository Unterkunft, la commande `unterkunftZuordnen` du kernel, le
//  Verlauf et le magasin de notifications.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
import { hausKonflikte, hausWarnungText, hausKonfliktSatz, selbeKopf,
  doppelBelegungen } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "P-KETTE-S53-BRITTA";
const VON = "2026-09-14";
const BIS_ROSEN = "2026-09-18";
// Le sejour du Lindenweg a COMMENCE avant le transfert : c'est ce qui rend le
// raccourcissement possible (borner au 13.09 sans passer avant le debut).
const VON_LINDEN = "2026-09-07";
const BIS_LINDEN = "2026-09-30";
const KOPF = "P-KETTE-S54-1";

/** La cloche du profil qui peut deplacer quelqu'un — lue par la porte reelle
 *  du magasin de notifications (`list`, filtrage par destinataire). */
const glockeUnterkunft = async () =>
  notificationsRepository.list({ art: "dispo", drole: "unterkunft" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const linden = () => unterkunftRepository.anlegen({ name: "P-UK-HAUS-LINDEN-S53",
  typ: "Haus", plaetze: 8, adresse: "P-KETTE-S53-Lindenweg 7, 31139 Hildesheim",
  baustelle: "BS-KETTE-S53-BAHNHOF" }, AKTEUR);
const rosen = () => unterkunftRepository.anlegen({ name: "P-UK-HAUS-ROSEN-S53",
  typ: "Haus", plaetze: 6, adresse: "P-KETTE-S53-Rosenstraße 21, 31139 Hildesheim",
  baustelle: "BS-KETTE-S53-BRUECKE" }, AKTEUR);

/** Le sol du scenario : la tete loge au Lindenweg 14→30.09, puis on
 *  l'einquartiert a la Rosenstrasse 14→18.09 — le geste exact du mesureur. */
async function derDoppelteGriff(extra = {}) {
  const l = await linden();
  const r = await rosen();
  const bL = await unterkunftRepository.belegen(l.id,
    { name: KOPF, von: VON_LINDEN, bis: BIS_LINDEN }, AKTEUR);
  const bR = await unterkunftRepository.belegen(r.id,
    { name: KOPF, von: VON, bis: BIS_ROSEN, ...extra }, AKTEUR);
  return { l, r, bL, bR };
}

const hausVon = async (id) => (await unterkunftRepository.liste()).find((x) => x.id === id);

describe("S53 · la meme tete dans deux maisons : la maison le DIT, elle ne le refuse pas", () => {
  it("① doctrine regle 15 : le second sejour est ECRIT, jamais refuse", async () => {
    const { l, r, bR } = await derDoppelteGriff();
    expect(bR && bR.id, "regle 15 : alerte, jamais blocage").toBeTruthy();
    expect((await hausVon(l.id)).belegungen, "la tete reste inscrite au Lindenweg").toHaveLength(1);
    expect((await hausVon(r.id)).belegungen, "…et elle est inscrite a la Rosenstrasse").toHaveLength(1);
  });

  it("② LE ROUGE : le sejour rendu porte desormais le double loyer", async () => {
    const { bL, bR } = await derDoppelteGriff();
    // La premiere occupation ne heurte personne : pas de bruit.
    expect(bL.hausWarnung, "une tete qui ne dort qu'ici ne dit rien").toBe("");
    expect(bL.hausKonflikte).toEqual([]);

    expect(bR.hausKonflikte, "le conflit remonte AVEC le sejour").toHaveLength(1);
    expect(bR.hausKonflikte[0].wer).toBe(KOPF);
    expect(bR.hausKonflikte[0].haus).toContain("LINDEN");
    // Les NUITS COMMUNES, pas la periode entiere : 14→18, pas 14→30.
    expect(bR.hausKonflikte[0].von, "les nuits communes commencent le 14").toBe(VON);
    expect(bR.hausKonflikte[0].bis, "…et s'arretent le 18, pas le 30").toBe(BIS_ROSEN);
    // La phrase de la MAISON vient de la SEULE autorite du module.
    expect(bR.hausWarnung).toBe(hausWarnungText(bR.hausKonflikte));
    expect(bR.hausWarnung).toContain(KOPF);

    // Fait de LECTURE, jamais un champ du magasin : sinon il se figerait a
    // l'instant du geste et mentirait des que l'autre sejour bouge (S98).
    const stored = (await hausVon(bR.unterkunftId || (await unterkunftRepository.liste())
      .find((x) => (x.belegungen || []).some((b) => b.id === bR.id)).id))
      .belegungen.find((b) => b.id === bR.id);
    expect(Object.prototype.hasOwnProperty.call(stored, "hausWarnung")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(stored, "hausKonflikte")).toBe(false);
  });

  it("③ le fait s'ECRIT au Verlauf sur SA ligne, et SONNE au profil unterkunft", async () => {
    await derDoppelteGriff();
    const spuren = (await verlaufListe())
      .filter((e) => e && e.aktion === "haus_doppelt_belegt");
    expect(spuren, "une ligne propre — la ligne « belegt » se lit et s'oublie")
      .toHaveLength(1);
    expect(spuren[0].akteur).toBe(AKTEUR);
    expect(spuren[0].nachher).toContain(KOPF);
    expect(spuren[0].grund).toContain("Regel 15");

    const glocken = await glockeUnterkunft();
    const meine = glocken.filter((n) => n && n.typ === "unterkunft_haus_doppelt");
    expect(meine, "le seul profil qui peut deplacer quelqu'un").toHaveLength(1);
    expect(meine[0].titel).toContain(KOPF);
    expect(meine[0].text).toContain("LINDEN");
  });

  it("③b rejouer le geste REMPLACE l'avis, il ne l'empile pas (regle 19)", async () => {
    const { l, r } = await (async () => {
      const a = await linden(); const b = await rosen();
      await unterkunftRepository.belegen(a.id, { name: KOPF, von: VON_LINDEN, bis: BIS_LINDEN }, AKTEUR);
      return { l: a, r: b };
    })();
    await unterkunftRepository.belegen(r.id, { name: KOPF, von: VON, bis: BIS_ROSEN }, AKTEUR);
    // 15.10.2026 · lot D3 — CE CAS A CHANGE DE SENS, ET C EST MA GARDE QUI L A
    //  CHANGE. Jusqu ici cette clause rejouait le MEME appel a l identique et
    //  comptait DEUX occupations, qu elle appelait « deux problemes ». Depuis
    //  la garde d idempotence de `belegen` (Gate Sweep ⑦ : deux clics ne sont
    //  pas deux lits), le second appel identique retrouve son jumeau et ne cree
    //  rien — donc une seule cloche. La LOI de la clause (regle 19 : un avis
    //  rejoue se remplace, il ne s empile pas) n a pas bouge ; c est son MONTAGE
    //  qui etait faux, parce qu il prenait un double clic pour deux sejours.
    //  Les deux faits sont donc tenus separement.
    //  ① le MEME geste rejoue : un seul sejour, une seule cloche.
    await unterkunftRepository.belegen(r.id, { name: KOPF, von: VON, bis: BIS_ROSEN }, AKTEUR);
    const apresRejeu = (await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt");
    expect(apresRejeu.length, "un double clic n'est pas un second sejour").toBe(1);
    //  ② deux sejours VRAIMENT distincts (des dates qui different) : deux
    //     cloches, chacune sur SON id — l avis ne s empile pas sur un seul.
    await unterkunftRepository.belegen(r.id, { name: KOPF, von: "2026-09-20", bis: "2026-09-24" }, AKTEUR);
    const meine = (await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt");
    expect(meine.length).toBe(2);
    expect(new Set(meine.map((n) => n.id)).size, "un id par occupation").toBe(2);
    expect(l).toBeTruthy();
  });

  it("④ la commande ANNONCE le double loyer comme un effet du geste", async () => {
    const l = await linden();
    const r = await rosen();
    await unterkunftRepository.belegen(l.id, { name: KOPF, von: VON_LINDEN, bis: BIS_LINDEN }, AKTEUR);
    const { auswirkungen } = await unterkunftZuordnen({
      unterkunftId: r.id, akteur: AKTEUR, drole: "unterkunft",
      belegung: { name: KOPF, von: VON, bis: BIS_ROSEN } });
    const hdbl = auswirkungen.find((a) => a.was === "haus_doppelt");
    expect(hdbl, "l'ecran ne peut dire que ce que la commande annonce").toBeTruthy();
    expect(hdbl.konflikte).toHaveLength(1);
    expect(hdbl.konflikte[0].haus).toContain("LINDEN");
    // Les effets d'hier restent : on ajoute, on ne remplace pas.
    expect(auswirkungen.map((a) => a.was)).toContain("kosten");
    expect(auswirkungen.map((a) => a.was)).toContain("kapazitaet");
  });

  it("④b une tete qui ne dort QUE la ne declenche rien (le bruit tuerait l'alerte)", async () => {
    const l = await linden();
    const r = await rosen();
    await unterkunftRepository.belegen(l.id, { name: KOPF, von: VON_LINDEN, bis: BIS_LINDEN }, AKTEUR);
    const { auswirkungen } = await unterkunftZuordnen({
      unterkunftId: r.id, akteur: AKTEUR, drole: "unterkunft",
      belegung: { name: "P-KETTE-S54-9", von: VON, bis: BIS_ROSEN } });
    expect(auswirkungen.find((a) => a.was === "haus_doppelt"),
      "un autre homme n'est pas un doublon").toBeFalsy();
  });

  it("④c des nuits QUI NE SE TOUCHENT PAS ne sont pas un doublon", async () => {
    const l = await linden();
    const r = await rosen();
    await unterkunftRepository.belegen(l.id,
      { name: KOPF, von: "2026-09-01", bis: "2026-09-13" }, AKTEUR);
    const b = await unterkunftRepository.belegen(r.id,
      { name: KOPF, von: VON, bis: BIS_ROSEN }, AKTEUR);
    expect(b.hausKonflikte, "le 13 finit, le 14 commence — c'est un demenagement")
      .toHaveLength(0);
  });

  it("⑤ la phrase de l'ECRAN nomme l'autre maison, les nuits, et le coût", () => {
    const satz = hausKonfliktSatz([{ haus: "P-UK-HAUS-LINDEN-S53", wer: KOPF,
      von: VON, bis: BIS_ROSEN }]);
    expect(satz).toContain("P-UK-HAUS-LINDEN-S53");
    expect(satz).toContain(VON);
    expect(satz).toContain(BIS_ROSEN);
    // Signature S98 reprise : la phrase de l'ecran n'est PAS celle du
    // Verlauf — elle se recompose, ses mots passent par tt().
    expect(satz).not.toBe(hausWarnungText([{ haus: "P-UK-HAUS-LINDEN-S53", wer: KOPF,
      von: VON, bis: BIS_ROSEN }]));
    expect(hausKonfliktSatz([]), "rien a dire ⇒ rien").toBe("");
    expect(hausKonfliktSatz(null)).toBe("");
  });

  it("⑤b la tete se reconnait par maId, sinon par le nom normalise (n°319)", () => {
    expect(selbeKopf({ maId: "m1", name: "A" }, { maId: "m1", name: "B" }),
      "l'identite prime sur la graphie").toBe(true);
    expect(selbeKopf({ maId: "m1" }, { maId: "m2" })).toBe(false);
    expect(selbeKopf({ name: "ewa  nowak" }, { name: "Ewa Nowak" }),
      "casse et espaces multiples : la meme tete (n°319)").toBe(true);
    expect(selbeKopf({ name: "" }, { name: "" }), "deux vides ne sont pas une tete").toBe(false);
  });

  it("⑥ LE ROUGE DE LA BANNIERE : elle voit le doublon A VENIR, pas seulement ce soir", async () => {
    await derDoppelteGriff();
    const liste = await unterkunftRepository.liste();
    // Le 05.09, jour du geste : l'ancien calcul (le jour seul) ne voyait RIEN.
    expect(doppelBelegungen(liste, "2026-09-05"),
      "le jour seul : le doublon n'a pas encore commence").toHaveLength(0);
    // La fenetre du mois, celle que l'Ubersicht chiffre partout ailleurs.
    const mitFenster = doppelBelegungen(liste, "2026-09-05", { bis: "2026-09-30" });
    expect(mitFenster, "le double loyer est DEJA ecrit — il se lit").toHaveLength(1);
    expect(mitFenster[0].ma).toBe(KOPF);
    expect(mitFenster[0].orte.sort().join("|")).toContain("LINDEN");
    expect(mitFenster[0].von, "les nuits communes, nommees").toBe(VON);
    expect(mitFenster[0].bis).toBe(BIS_ROSEN);
    expect(mitFenster[0].kuenftig, "elle DIT que c'est a venir — sinon on cherche ce soir")
      .toBe(true);
    // Le jour venu, elle parle au present : la ligne ne ment jamais.
    expect(doppelBelegungen(liste, VON)[0].kuenftig).toBe(false);
  });

  it("⑥b deux sejours dans la MEME maison ne sont pas un double loyer", async () => {
    const l = await linden();
    await unterkunftRepository.belegen(l.id, { name: KOPF, von: VON, bis: BIS_ROSEN, bett: "B1" }, AKTEUR);
    await unterkunftRepository.belegen(l.id, { name: KOPF, von: VON, bis: BIS_ROSEN, bett: "B2" }, AKTEUR);
    const liste = await unterkunftRepository.liste();
    expect(doppelBelegungen(liste, VON, { bis: BIS_LINDEN }),
      "c'est le LIT qui parle alors (bettKonflikte), pas la maison").toHaveLength(0);
  });

  it("⑦ LE GESTE DU SCENARIO : raccourcir le sejour d'ici EFFACE le doublon…", async () => {
    const { l, r, bL } = await derDoppelteGriff();
    // Britta Sommer borne le sejour du Lindenweg a la veille du transfert :
    // c'est le champ « bis » de la ligne (UnterkunftHaeuser), rien d'autre.
    const nb = await unterkunftRepository.belegungAendern(l.id, bL.id,
      { bis: "2026-09-13" }, AKTEUR);
    expect(nb.hausKonflikte, "l'homme ne dort plus deux fois").toHaveLength(0);
    expect(nb.hausWarnung).toBe("");
    const liste = await unterkunftRepository.liste();
    expect(doppelBelegungen(liste, "2026-09-05", { bis: "2026-09-30" }),
      "…et la bannière se tait").toHaveLength(0);
    expect(hausKonflikte(liste,
      (await hausVon(r.id)).belegungen[0], { ausserHaus: r.id })).toHaveLength(0);
  });

  it("⑦b …et l'avis MEURT AVEC SON PROBLEME (n°315), des deux cotes", async () => {
    const { l, bL } = await derDoppelteGriff();
    expect((await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt"),
    "l'avis est ne").toHaveLength(1);
    await unterkunftRepository.belegungAendern(l.id, bL.id, { bis: "2026-09-13" }, AKTEUR);
    expect((await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt"),
    "l'avis pose sur l'AUTRE maison part quand c'est ICI qu'on raccourcit")
      .toHaveLength(0);
  });

  it("⑦c « ↩ auszieht heute » eteint le meme avis — les deux portes s'accordent", async () => {
    const { l, bL } = await derDoppelteGriff();
    await unterkunftRepository.freigeben(l.id, bL.id, "2026-09-13", AKTEUR);
    expect((await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt"),
    "la cloche ne survit pas selon la porte empruntee").toHaveLength(0);
  });

  it("⑧ la maison supprimee emporte l'avis — jamais d'orpheline (regle S55)", async () => {
    const { r } = await derDoppelteGriff();
    await unterkunftRepository.loeschen(r.id, AKTEUR, "P-KETTE-S53 · fin de mesure");
    expect((await glockeUnterkunft())
      .filter((n) => n && n.typ === "unterkunft_haus_doppelt"),
    "une cloche qui nomme une maison disparue ne s'explique plus").toHaveLength(0);
  });
});
