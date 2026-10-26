// ============================================================
//  BUGS-947 · L13 — LES DEUX CHAINES QUI PASSENT PAR KRAFTSTOFF.
//
//  POURQUOI CE BANC EXISTE. A la fusion de la campagne, deux bancs de ce
//  module sont tombes alors qu ils etaient verts sur la base ET sur chaque
//  branche prise seule :
//    · k345-der-demo-samen-doppelt-nichts  « une demande au-dessus du budget
//      doit se voir » : expected +0 to be 1 ;
//    · w269-tankgeld-oder-unterkunft ⑰ : l ancre
//      data-anker="kraftstoff.anfrage.unterkunft-pruefung" manquait.
//
//  Les deux mesurent un RESULTAT au bout d une chaine de six maillons, dont
//  cinq appartiennent a kraftstoff. Quand un maillon bouge, le resultat
//  tombe a 0 — et un 0 ne dit pas lequel. C est le pire des silences : le
//  depassement de budget ne se voit plus, et personne n apprend pourquoi.
//
//  CE BANC NE MESURE PAS LE RESULTAT. Il mesure CHAQUE MAILLON, un par un,
//  pour que la prochaine fusion nomme le maillon casse au lieu de rendre un
//  zero muet. Il ne remplace pas les deux bancs d origine : il les explique.
//
//  Aucune donnee reelle : le semis de demonstration, et des noms « P-L13-… ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { demoData } from "../../../lib/demoData.js";
import { lageVon } from "../../../lib/demoWeltOktober.js";
import { seede } from "../../../lib/demo/unterkunftPruefung.demodata.js";
import { unterkunftEntscheidungRepository } from "../../../modules/unterkunft/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { missionTank, tankTagIso, tankBaustelle,
  tankDerWoche } from "../../../modules/unterkunft/tankgeld.js";
import { betragDerAnfrage, GENEHMIGT_STATUS,
  schichtKoordinaten } from "../../../modules/kraftstoff/logic.js";
import { neubewertung } from "../../../modules/unterkunft/neubewertung.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ============================================================
//  ① LA CHAINE DU « budget_ueber » DU SEMIS DE DEMONSTRATION.
//
//  Le semis pose une demande de 180 € sur une decision budgetee a 60 €, et
//  la regle doit en tirer « budget_ueber ». Pour cela il faut que SIX faits
//  tiennent. Les voici, nommes.
// ============================================================
describe("Chaine ① — le depassement de budget du semis, maillon par maillon", () => {
  const monde = async () => {
    const l = lageVon(demoData());
    await seede(l);
    const weeks = [l.w0, l.w1, l.w2].filter(Boolean);
    const s = await kraftstoffRepository.leitstand();
    const anfragen = (s && s.anfragen) || [];
    const e = await unterkunftEntscheidungRepository.liste();
    // La decision au budget SERRE : celle dont le semis dit qu elle doit
    // devenir « a reevaluer ». 20 + 20 + 20 = 60 €.
    const serre = e.find((x) => x && x.tankBudget
      && Number(x.tankBudget.anreiseEuro) === 20) || null;
    const ueber = anfragen.find((a) => betragDerAnfrage(a) === 180) || null;
    return { l, weeks, anfragen, e, serre, ueber };
  };

  it("maillon 1 — la porte du Tank CREE bien les deux demandes, avec leurs montants", async () => {
    const { anfragen } = await monde();
    expect(anfragen, "sans demande, il n y a rien a depasser").toHaveLength(2);
    expect(anfragen.map((a) => betragDerAnfrage(a)).sort((p, q) => p - q)).toEqual([45, 180]);
  });

  it("maillon 2 — le statut ecrit par `annehmen` est un statut ENGAGE", async () => {
    const { anfragen } = await monde();
    // Si kraftstoff change son vocabulaire de statuts, `missionTank` cesse de
    // sommer et le budget n est plus jamais depasse — en silence.
    for (const a of anfragen)
      expect(GENEHMIGT_STATUS, `statut « ${a.status} » hors de la liste engagee`)
        .toContain(a.status);
  });

  it("maillon 3 — la demande porte un JOUR, et ce jour est celui de la mission", async () => {
    // 26.10.2026 — CE MAILLON ROUGISSAIT TOUS LES LUNDIS. Le monde de démo
    // s'ancre sur le lundi de la semaine RÉELLE (`demoData.js:40`, today0), la
    // mission tombe ce lundi-là, et le dépôt s'horodate « maintenant ». Un
    // lundi, les deux jours coïncident et la dernière assertion (« le jour vient
    // de la Schicht, pas du dépôt ») ne peut plus rien distinguer : elle
    // tombait sans qu'une ligne de l'app ait changé (mesuré : '2026-10-26' des
    // deux côtés). On fige donc l'HORLOGE seule — pas les minuteurs, les `await`
    // du semis restent réels — sur un mercredi midi, le temps du semis, et on la
    // rend aussitôt. Rien de ce que le maillon mesure n'est affaibli : il juge
    // la même chaîne, un jour où sa question a un sens.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-28T10:00:00.000Z"));
    let m;
    try { m = await monde(); } finally { vi.useRealTimers(); }
    const { weeks, ueber, serre } = m;
    expect(ueber, "la demande a 180 € doit exister").toBeTruthy();
    expect(serre, "la decision budgetee a 60 € doit exister").toBeTruthy();
    // ============================================================
    //  TEMOIN RETOURNE, et il faut dire ce que la nouvelle forme GARDE.
    //
    //  Ce maillon exigeait `schichtKoordinaten(ueber.schichtId) === null`,
    //  en expliquant que « le semis pose `schichtId: null`, donc le repli
    //  sur `createdAt` est le seul chemin ». C etait vrai, et c etait le
    //  DEFAUT : j epinglais la faiblesse du decor comme si elle etait une
    //  propriete a conserver. Le banc passait tant que le calendrier reel
    //  tombait dans la periode de la mission — il n a pas commence a avoir
    //  tort le 16.10, il avait tort depuis le debut, et la date l a revele.
    //
    //  Le semis NOMME desormais sa Schicht (le jour et le mois se lisent
    //  d elle, `createdAt` reste celle de la maison, et S152-8 n est pas
    //  touche). Ce maillon garde donc tout ce qu il mesurait, en PLUS
    //  FORT — ce n est pas une mise a vide :
    //   · la demande porte un jour LISIBLE (c etait deja exige) ;
    //   · ce jour tombe dans la periode de la decision (c etait deja
    //     exige, et c est lui qui rougissait) ;
    //   · et ce jour vient maintenant de la SCHICHT, par construction, au
    //     lieu de dependre d une date que l appelant s etait choisie.
    //  Ce que je perds est la seule chose qui ne meritait pas d etre
    //  gardee : la garantie que le decor restait faible.
    // ============================================================
    const k = schichtKoordinaten(ueber.schichtId);
    expect(k, "le semis doit NOMMER la Schicht de la mission").toBeTruthy();
    const w = weeks.find((x) => x && x.tag === k.tag);
    expect(w, `aucune semaine du plan ne porte le tag « ${k.tag} »`).toBeTruthy();
    const tag = tankTagIso(ueber, weeks);
    expect(tag, "aucun jour lisible sur la demande").toBeTruthy();
    const von = String(serre.von).slice(0, 10), bis = String(serre.bis).slice(0, 10) || von;
    expect(tag >= von && tag <= bis,
      `le jour ${tag} doit tomber dans ${von} → ${bis}`).toBe(true);
    // Et le jour ne vient PLUS du depot : la porte horodate a l instant du
    // semis, et ce jour-la n a aucune raison de tomber dans la mission.
    const depot = String(ueber.createdAt || "").slice(0, 10);
    expect(tag, "le jour vient de la Schicht, pas de l horodatage du depot")
      .not.toBe(depot);
  });

  it("maillon 4 — la demande porte la BAUSTELLE de la decision", async () => {
    const { ueber, serre } = await monde();
    // `schichtInfo` est absent (pas de Schicht) : la Baustelle ne peut venir
    // que de `baustellen[primaer]`. Si la porte cesse de la garder,
    // `missionTank` ecarte la demande.
    expect(tankBaustelle(ueber).toLowerCase()).toBe(String(serre.baustelle).toLowerCase());
  });

  it("maillon 5 — `missionTank` somme donc 180 € contre un budget de 60 €", async () => {
    const { weeks, anfragen, serre } = await monde();
    const m = missionTank({ anfragen, weeks, maId: serre.mitarbeiterId || "",
      maName: serre.mitarbeiterName || "", baustelle: serre.baustelle,
      entscheidung: { ...serre, wahl: "unterkunft" } });
    expect(m.budgetEuro, "20 + 20 + 20").toBe(60);
    expect(m.freigegebenEuro, "un zero ici = un depassement MUET").toBe(180);
    expect(m.freigegebenEuro).toBeGreaterThan(m.budgetEuro);
  });

  it("maillon 6 — et la decision CONFORME ne depasse rien, elle ne relance rien", async () => {
    const { weeks, anfragen, e } = await monde();
    const large = e.find((x) => x && x.tankBudget
      && Number(x.tankBudget.anreiseEuro) === 40) || null;
    expect(large).toBeTruthy();
    const m = missionTank({ anfragen, weeks, maId: large.mitarbeiterId || "",
      maName: large.mitarbeiterName || "", baustelle: large.baustelle,
      entscheidung: { ...large, wahl: "unterkunft" } });
    expect(m.budgetEuro, "40 + 30 + 40").toBe(110);
    expect(m.freigegebenEuro).toBe(45);
    expect(m.freigegebenEuro).toBeLessThan(m.budgetEuro);
  });
});

// ============================================================
//  ② LA CHAINE DE L ALERTE DE LA CARTE KRAFTSTOFF (banc ⑰).
//
//  L ancre « kraftstoff.anfrage.unterkunft-pruefung » ne s affiche que si
//  `tankUnterkunftPruefung` rend `aktiv`. Et dans le cas ⑰, `aktiv` ne vient
//  PAS du plan ni du repos : il vient du SEUIL, bati sur le seul `tank`.
//  C est ce fait-la qu il faut nommer, pour qu une correction du plan (ou du
//  repli du plan, comme S200-1) ne soit plus suspectee a tort.
// ============================================================
describe("Chaine ② — l alerte de la carte vient du seuil, pas du plan", () => {
  const MA = { id: "p-l13-ma", name: "P-L13-MITARBEITER" };
  const BS = "P-L13-BAUSTELLE";
  const TAG = "pl13kw41";
  const MONTAG = "2099-10-05T12:00:00";
  const ISO = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"];
  const woche = (tage) => {
    const titles = Array(7).fill(""), days = Array(7).fill(null).map(() => ({ status: "", uhrzeit: "07:00 - 16:00" }));
    const perDay = Array(7).fill(null);
    for (const d of tage) { titles[d] = BS; perDay[d] = { gemeldet: MA.name }; }
    return { tag: TAG, monday: MONTAG, blocks: [{ titles, days, pers: [{ perDay }] }] };
  };
  const anfrage = (d, betrag, o = {}) => ({
    id: `p${d}`, maId: MA.id, name: MA.name, status: "angenommen",
    schichtId: `${TAG}_0_${d}_0`, schichtInfo: { baustelle: BS },
    betragVorschlag: betrag, betragFreigegeben: betrag, hinRueck: true, kmBerechnet: 480,
    createdAt: ISO[d] + "T06:00:00.000Z", ...o,
  });

  it("le jour d une demande se lit de sa SCHICHT, et la Schicht se parse", () => {
    const weeks = [woche([0, 1, 2, 3, 4])];
    const a = anfrage(3, 87.5);
    // Si kraftstoff change le format de `schichtId` ou son analyseur, le jour
    // se perd ; `tankUnterkunftPruefung` sort alors VIDE (aktiv: false) et
    // l ancre de la carte disparait sans qu aucun chiffre ne l explique.
    expect(schichtKoordinaten(a.schichtId)).toMatchObject({ tag: TAG, bi: 0, d: 3, pi: 0 });
    expect(tankTagIso(a, weeks)).toBe(ISO[3]);
    expect(tankBaustelle(a)).toBe(BS);
  });

  it("le Tank de la semaine porte a lui seul le seuil qui allume l alerte", () => {
    const weeks = [woche([0, 1, 2, 3, 4])];
    const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5), anfrage(2, 87.5),
      anfrage(3, 87.5, { status: "eingereicht" })];
    const t = tankDerWoche({ anfragen, weeks, maId: MA.id, maName: MA.name,
      baustelle: BS, tagIso: ISO[3] });
    // Les deux moities du seuil (`tageBasis`, `betragBasis`) sont des
    // `Math.max` qui partent de CES deux nombres : 4 jours ≥ 2 et 350 € ≥ 150
    // suffisent, quoi que le plan dise. Le plan ne peut donc pas eteindre
    // l alerte du cas ⑰ — ni son repli.
    expect(t.tage).toBe(4);
    expect(t.summe).toBe(350);
    expect(t.tage).toBeGreaterThanOrEqual(2);
    expect(t.summe).toBeGreaterThanOrEqual(150);
  });
});

// ============================================================
//  ③ LE VRAI SILENCE QUE CE ROUGE A DECOUVERT, ET QUI EST LE MIEN.
//
//  La cause immediate du rouge ① etait chez kraftstoff. Mais en suivant la
//  chaine j ai trouve un trou dans MON module, qui n attend aucune panne
//  d un autre lot : `missionTank` rend `freigegebenEuro: 0` aussi bien quand
//  l homme n a rien demande que quand AUCUNE de ses demandes ne tombe dans
//  la periode controlee. En aval, `neubewertung` comparait `0 > budget` —
//  faux — et concluait « dans le budget » SANS UN MOT.
//
//  Il suffit qu une Schicht soit deplacee ou une mission re-datee pour que
//  le controle du budget porte sur une fenetre vide et se taise. Un
//  depassement qui ne se voit plus est grave ; un controle qui n a pas eu
//  lieu et qui se presente comme fait l est autant.
//
//  Une absence et un zero ne disent pas la meme chose — la regle de la
//  campagne, appliquee a la somme du Tank.
// ============================================================
describe("③ une fenetre vide ne se dit plus « dans le budget »", () => {
  const MA = { id: "p-l13-b", name: "P-L13-BUDGET" };
  const BS = "P-L13-BS-BUDGET";
  const ent = (o = {}) => ({ id: "e1", wahl: "unterkunft", zurueckgenommen: false,
    schritt: "beendet", mitarbeiterId: MA.id, mitarbeiterName: MA.name, baustelle: BS,
    von: "2099-10-12", bis: "2099-10-14", kostenEuro: 240, naechte: 2,
    tankBudget: { anreiseEuro: 20, lokaleFahrtenEuro: 20, abreiseEuro: 20 }, ...o });
  const anfrage = (tag, betrag, o = {}) => ({
    id: `b-${tag}`, maId: MA.id, name: MA.name, status: "angenommen",
    schichtId: null, baustellen: [{ baustelle: BS, primaer: true }],
    betragVorschlag: betrag, betragFreigegeben: betrag,
    createdAt: `${tag}T08:00:00.000Z`, ...o,
  });
  const nb = (anfragen) => neubewertung({ entscheidung: ent(), fall: null,
    unterkuenfte: [], zuordnungen: [], anfragen, weeks: [], heute: "2099-10-20" });
  const arten = (r) => (r.aenderungen || []).map((x) => x.art);
  const zweifel = (r) => (r.nichtVergleichbar || []).find((x) => x.art === "budget_ueber") || null;

  it("le defaut, mesure sans le code : zero n est pas plus grand qu un budget", () => {
    expect(0 > 60, "donc rien ne se disait").toBe(false);
  });

  it("une demande DANS la periode et au-dessus : le depassement se voit, comme avant", () => {
    const r = nb([anfrage("2099-10-13", 180)]);
    expect(arten(r), "le dossier se rouvre").toContain("budget_ueber");
    expect(zweifel(r), "et ce n est pas un doute, c est un fait").toBeNull();
  });

  it("une demande DANS la periode et conforme : rien ne se dit, et c est voulu", () => {
    const r = nb([anfrage("2099-10-13", 45)]);
    expect(arten(r)).not.toContain("budget_ueber");
    expect(zweifel(r), "une demande conforme ne releve aucun doute").toBeNull();
  });

  it("AUCUNE demande du tout : rien ne se dit — il n a rien demande", () => {
    const r = nb([]);
    expect(arten(r)).not.toContain("budget_ueber");
    expect(zweifel(r), "« il n a rien demande » est un fait tranquille").toBeNull();
  });

  it("des demandes HORS de la periode et aucune dedans : le doute SE DIT", () => {
    // La Schicht a bouge, ou la mission a ete re-datee : les 180 € existent,
    // mais pas dans la fenetre controlee. Avant, « dans le budget », muet.
    const r = nb([anfrage("2099-10-20", 180), anfrage("2099-10-21", 180)]);
    expect(arten(r), "un doute ne rouvre pas le dossier").not.toContain("budget_ueber");
    const z = zweifel(r);
    expect(z, "le controle n a pas eu lieu, et il le dit").toBeTruthy();
    expect(z.warum).toMatch(/keine Tank-Anfrage im Zeitraum/);
  });

  it("et les deux nombres que la somme a vus sont lisibles", () => {
    const m = missionTank({ anfragen: [anfrage("2099-10-13", 45), anfrage("2099-10-20", 180)],
      weeks: [], maId: MA.id, maName: MA.name, baustelle: BS,
      entscheidung: ent() });
    expect(m.gezaehlt, "une demande dans la fenetre").toBe(1);
    expect(m.ausserhalb, "une demande dehors").toBe(1);
    expect(m.fensterLeer).toBe(false);
    expect(m.freigegebenEuro, "la somme ne change pas d un centime").toBe(45);
  });

  it("une fenetre vide se nomme, et la somme reste zero pour qui l affiche", () => {
    const m = missionTank({ anfragen: [anfrage("2099-10-20", 180)],
      weeks: [], maId: MA.id, maName: MA.name, baustelle: BS, entscheidung: ent() });
    expect(m.gezaehlt).toBe(0);
    expect(m.ausserhalb).toBe(1);
    expect(m.fensterLeer).toBe(true);
    expect(m.freigegebenEuro).toBe(0);
  });
});
