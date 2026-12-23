// ============================================================
//  05.09.2026 — SCENARIO S55 « DIE GLOCKE DES NAMENLOSEN », REMESURE A
//  L'ECRAN (2 laufs SCHIRM, maisons P-UK-HAUS-ROSEN-S55 / -LINDEN-S55,
//  occupations P-KETTE-S55-NOWAK / -ZWEITER).
//
//  LE ROUGE REPARE ICI. Le tableau d'impact du scenario dit, mot pour
//  mot : « Notifications (168) · La cloche sonne tant que l'occupation
//  existe · Cloches `unterkunft`, `verwaltung`, Dispo · 1 cloche par
//  occupation et PAR ROLE », et son recit : « Elle part a la
//  Disposition, a la Verwaltung et a l'Unterkunft. » A l'ecran, sous
//  les trois profils, la cloche n'existait QUE chez Unterkunft
//  (`UNTERKUNFT_BELEGUNG_EMPFAENGER = ["unterkunft"]`, heritage du
//  n°102 qui n'avait ajoute QUE le profil tenant l'ecran). Les deux
//  profils manquants sont ceux qui peuvent AGIR : la `verwaltung` tient
//  `stamm`, l'ecran ou le compte absent se cree ; l'`einsatzleiter`
//  (Disposition) a envoye la personne et peut la joindre.
//
//  CE BANC LES NOMME UN PAR UN — pas par la longueur de la liste : une
//  assertion sur `EMPFAENGER.length` suivrait un retour en arriere sans
//  rien dire. Le nom de chaque profil est la mesure.
//
//  LE FAUX ROUGE, GARDE ICI EN CONTRE-EPREUVE. Le mesureur a aussi rendu
//  ROUGE le fait que la cloche ne se retire PAS quand un compte
//  correspondant (`gleicherName`, casse et espaces ignores) est cree en
//  Stammdaten. C'est la loi, pas un defaut — WORTLAUT 168, VERBATIM
//  (docs/ANFORDERUNGEN-WORTLAUT.md l.3707, decision de Proprietaire du 26.08,
//  « q14)b ») :
//    « le probleme est regle quand L'OCCUPATION DISPARAIT (maison
//      supprimee, journee retiree) — pas quand le sejour se termine,
//      PAS QUAND QUELQU'UN A ETE PREVENU AUTREMENT. […] Seuls les gestes
//      qui retirent l'occupation retirent la cloche. »
//  Le tableau d'impact du meme scenario le repete (« Notifications
//  (retrait) · Seul le retrait de l'occupation retire la cloche ·
//  presente apres `bis`, absente apres suppression ») ; seule la ligne
//  de recit du 14.09 09:00 dit l'inverse. Le banc grave la loi.
//
//  PORTES REELLES : magasin en memoire (lib/storage MEM/DEMO), le
//  repository Unterkunft, le depot de notifications NON mocke (les
//  cloches se lisent la ou l'ecran les lit).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { gleicherName } from "../../../lib/format.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { unterkunftRepository, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "P-KETTE-S55-SOMMER";
const TYP = "unterkunft_belegung_ohne_konto";
// Les trois profils que le tableau d'impact de S55 nomme, ecrits en toutes
// lettres : « Cloches unterkunft, verwaltung, Dispo ». Dispo = einsatzleiter.
const DREI = ["unterkunft", "verwaltung", "einsatzleiter"];

async function glocken(drole) {
  const list = await notificationsRepository.list({ art: "dispo", drole });
  return list.filter((n) => n && n.typ === TYP);
}
async function alleGlocken() {
  const out = [];
  for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) out.push(...await glocken(drole));
  return out;
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const haus = (name, plaetze = 5) => unterkunftRepository.anlegen({ name, typ: "Pension",
  plaetze, adresse: "P-KETTE-S55-Rosenweg 5, 67059 Ludwigshafen",
  baustelle: "BS-KETTE-S55" }, AKTEUR);

describe("S55 · la cloche du namenlos atteint les TROIS profils du tableau d'impact", () => {
  it("① le rouge mesure a l'ecran : Unterkunft, Verwaltung ET Dispo l'apprennent", async () => {
    const u = await haus("P-KETTE-S55-ROSEN");
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S55-NOWAK", von: "2026-09-07", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();

    for (const drole of DREI) {
      const g = await glocken(drole);
      expect(g, `le profil ${drole} doit l'apprendre (tableau d'impact S55)`).toHaveLength(1);
      expect(g[0].id, "id deterministe par role ET par occupation")
        .toBe(`uk-belegt-namenlos:${drole}:${b.id}`);
      expect(g[0].titel).toBe("Belegung ohne Mitarbeiter-Konto");
      expect(g[0].prioritaet, "priorite `info`, le scenario la nomme").toBe("info");
      expect(g[0].text).toContain("P-KETTE-S55-NOWAK");
      expect(g[0].text, "§39 : la cloche dit CE QUI manque").toContain("NICHT benachrichtigt");
      expect(g[0].text, "et OU la personne loge, pour qu'on puisse appeler")
        .toContain("P-KETTE-S55-ROSEN");
    }
  });

  it("② la liste des destinataires nomme les trois, et chacun peut OUVRIR la cible", async () => {
    for (const drole of DREI)
      expect(UNTERKUNFT_BELEGUNG_EMPFAENGER, drole).toContain(drole);
    // On n'envoie personne devant une porte fermee : la cloche vise
    // `view: "unterkunft"`, et les trois profils l'ont dans leur menu.
    for (const drole of DREI)
      expect(DISPO_ALLOW[drole], drole).toContain("unterkunft");
  });

  it("③ une occupation AVEC compte ne sonne chez aucun des trois", async () => {
    const u = await haus("P-KETTE-S55-LINDEN");
    await unterkunftRepository.belegen(u.id,
      { maId: "P-KETTE-S55-MA", name: "P-KETTE-S55-MIT-KONTO", von: "2026-09-07" }, AKTEUR); await _ukGlockenRuhe();
    for (const drole of DREI) expect(await glocken(drole), drole).toHaveLength(0);
  });
});

describe("S55 · WORTLAUT 168 — seule la disparition de l'occupation tait la cloche", () => {
  it("④ fin de sejour (`freigeben`, le bouton « zieht heute aus ») : elle sonne ENCORE, chez les trois", async () => {
    const u = await haus("P-KETTE-S55-LINDEN");
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S55-ZWEITER", von: "2026-09-15", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.freigeben(u.id, b.id, "2026-09-20", AKTEUR); await _ukGlockenRuhe();
    for (const drole of DREI)
      expect(await glocken(drole), `clore le sejour n'a prevenu personne (${drole})`)
        .toHaveLength(1);
  });

  it("⑤ LE FAUX ROUGE : le compte cree plus tard (casse + double espace) NE tait PAS la cloche", async () => {
    const u = await haus("P-KETTE-S55-ROSEN");
    const b = await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S55 Nowak", von: "2026-09-07", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    // Wortlaut 169, l'autorite unique par laquelle Stammdaten juge : le compte
    // saisi « p-kette-s55  nowak » (minuscules, double espace) EST cet homme.
    expect(gleicherName("p-kette-s55  nowak", "P-KETTE-S55 Nowak"),
      "la casse et les espaces ne distinguent jamais deux personnes (169)").toBe(true);
    // Le compte existe donc desormais cote Stammdaten. L'occupation, elle, vit
    // toujours — Wortlaut 168 : « pas quand quelqu'un a ete prevenu autrement ».
    // AUCUNE porte de ce module ne reconcilie sur la creation d'un compte, et
    // c'est la loi : le mesureur l'a rendu ROUGE, c'est un FAUX rouge.
    for (const drole of DREI)
      expect(await glocken(drole), `168 : l'occupation vit, la cloche sonne (${drole})`)
        .toHaveLength(1);
    // 09:02 — l'orthographe corrigee sur l'occupation elle-meme : la cloche ne
    // se DOUBLE pas (l'id porte l'occupation, pas la graphie) et ne part pas.
    await unterkunftRepository.belegungAendern(u.id, b.id,
      { name: "P-KETTE-S55 NOWAK" }, AKTEUR); await _ukGlockenRuhe();
    for (const drole of DREI) {
      const g = await glocken(drole);
      expect(g, `une seule cloche, liee a l'occupation (${drole})`).toHaveLength(1);
      expect(g[0].id).toBe(`uk-belegt-namenlos:${drole}:${b.id}`);
    }
  });

  it("⑥ l'occupation RETIREE (`tagSetzen` qui vide) : elle se tait chez les trois a la fois", async () => {
    const u = await haus("P-KETTE-S55-LINDEN");
    await unterkunftRepository.tagSetzen(
      { name: "P-KETTE-S55-TAGESGAST", datum: "2026-09-15", unterkunftId: u.id }, AKTEUR); await _ukGlockenRuhe();
    for (const drole of DREI) expect(await glocken(drole), drole).toHaveLength(1);
    await unterkunftRepository.tagSetzen(
      { name: "p-kette-s55-tagesgast", datum: "2026-09-15", unterkunftId: null }, AKTEUR); await _ukGlockenRuhe();
    for (const drole of DREI)
      expect(await glocken(drole), `retiree pour TOUS, pas pour le cliqueur seul (${drole})`)
        .toHaveLength(0);
  });

  it("⑦ la maison supprimee emporte ses cloches — 0 orpheline, pour les trois destinataires", async () => {
    const u = await haus("P-KETTE-S55-ROSEN");
    const nachbar = await haus("P-KETTE-S55-LINDEN");
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S55-NOWAK", von: "2026-09-07", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    await unterkunftRepository.belegen(nachbar.id,
      { name: "P-KETTE-S55-ZWEITER", von: "2026-09-15", bis: "" }, AKTEUR); await _ukGlockenRuhe();
    expect(await alleGlocken()).toHaveLength(2 * DREI.length);

    await unterkunftRepository.loeschen(u.id, AKTEUR, "P-KETTE-S55 Vertrag ausgelaufen"); await _ukGlockenRuhe();
    const rest = await alleGlocken();
    expect(rest.filter((n) => n.text.includes("P-KETTE-S55-NOWAK")),
      "la cloche part avec la maison, elle ne reste pas orpheline").toHaveLength(0);
    expect(rest.filter((n) => n.text.includes("P-KETTE-S55-ZWEITER")),
      "et le voisin sonne toujours").toHaveLength(DREI.length);
  });

  it("⑧ bord ④ : le geste de retrait rejoue (double clic) ne jette pas et ne retire pas deux fois", async () => {
    const u = await haus("P-KETTE-S55-ROSEN");
    await unterkunftRepository.belegen(u.id,
      { name: "P-KETTE-S55-NOWAK", von: "2026-09-07", bis: "2026-09-30" }, AKTEUR); await _ukGlockenRuhe();
    expect(await unterkunftRepository.loeschen(u.id, AKTEUR, "P-KETTE-S55 erster Klick"))
      .toBeTruthy();
    // Le second clic : la maison n'existe plus. La porte rend `false` sans
    // jeter (l'ecran n'affiche pas d'erreur au double clic, mesure S55), et
    // aucune cloche ne revient d'entre les morts.
    expect(await unterkunftRepository.loeschen(u.id, AKTEUR, "P-KETTE-S55 zweiter Klick"))
      .toBe(false); await _ukGlockenRuhe();
    expect(await alleGlocken()).toHaveLength(0);
  });
});
