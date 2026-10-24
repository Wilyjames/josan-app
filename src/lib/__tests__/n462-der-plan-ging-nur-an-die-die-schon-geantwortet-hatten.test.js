// ============================================================
//  DÉFAUT n°462 — L'ÉCRAN D'ENVOI N'ÉCRIVAIT QU'À CEUX QUI AVAIENT
//  DÉJÀ RÉPONDU, ET LEUR ENVOYAIT UN PLAN AMPUTÉ.
//
//  Wortlaut 389 (07.10.2026, Wilfrid) : « il ya un probleme avec ces onglet
//  whassap .. dabord il ya repetion dans ces 2 onglet et deplus .. le message
//  qui doit etre envoyer sur whassap n est pas complet. dans le module whassap
//  tout les mitarbeiter ne sont pas localiser ... c est comme ci il ne recoit
//  pas la liste des mitarbeiter ... et dans le module durchfuhrung le message
//  n est ps complet ».
//
//  MESURÉ À L'ÉCRAN, KW 41 (05.10-11.10.26), à deux clics l'un de l'autre :
//      onglet WhatsApp ......... « 1/5 gesendet · 0/5 bestätigt », CINQ noms
//      onglet Bestätigungen .... « WER HAT NICHT BESTÄTIGT (24) »
//  et, sous le premier nom de la liste, « 0 Einsätze » au-dessus d'un message
//  d'une seule journée : « Montag — Fällt aus · Bitte nicht anreisen. »
//
//  UNE SEULE CAUSE POUR LES TROIS SYMPTÔMES. L'écran lisait
//  `weekEinsaetze(week).filter(e => e.wirk.zaehlt)`. Or `zaehlt` est FAUX tant
//  qu'une Schicht n'est pas confirmée : c'est la porte du 04.08 qui le pose
//  (`woche.js`, `NICHT_BESTAETIGT`). L'écran dont le SEUL but est d'obtenir la
//  confirmation excluait donc exactement la population qui ne l'avait pas
//  donnée — le cycle ne pouvait pas commencer. Les cinq rescapés étaient des
//  Ausfall PAYÉS, les seuls `zaehlt` qui n'attendent aucune promesse : d'où le
//  « 0 Einsätze » et le message réduit à une annulation.
//
//  Et le même filtre mutilait le TEXTE : `eins` est l'argument de
//  `planNachricht`, qui en tire les jours, l'équipe (`👥 Team`), les
//  conducteurs (`🚗 Fahrgemeinschaft`) et le Sakra. Un collègue non confirmé
//  disparaissait de l'équipe affichée à TOUS les autres.
//
//  L'autorité existe depuis le n°190 et s'appelle `geplanteSchicht` (« ce qui
//  est PRÉVU » : `zaehlt || unbestaetigt`). Le board des Bestätigungen
//  l'applique déjà. Les deux écrans comptent désormais la même population.
//
//  QUATRIÈME SYMPTÔME, la relance : elle partait avec « • Mo 07:00-15:00 ·
//  Bf Offenbach Main » et rien d'autre. On demandait à l'homme de confirmer un
//  travail dont on venait de lui retirer la description.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze, geplanteSchicht, setBestaetigungsTor } from "../woche.js";
import { planNachricht, planErinnerung, planEmpfaenger, planNachrichtenAlle } from "../planNachricht.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const BOARD = readFileSync(
  new URL("../../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");
// 24.10.2026 — L'ENVOI A DEMENAGE, PAS DISPARU. Le plan part desormais par UN
// fabricant (`modules/einsatzsteuerung/planSenden.js#planAnAlleSenden`, l.183),
// et plus depuis App.jsx. La clause ⑪ lisait App.jsx : elle rougissait pour la
// position du code, pas pour son comportement. Elle SUIT le code au lieu de se
// relacher — la regle gardee est la meme, et elle est gardee la ou elle vit.
const SENDEN = readFileSync(
  new URL("../../modules/einsatzsteuerung/planSenden.js", import.meta.url), "utf8");

// Lundi 06.10.2026 — après le Stichtag du 04.08, donc la porte juge.
const MONTAG = new Date(2026, 9, 6);

const SD = { mitarbeiter: [
  { id: "m1", name: "Ali Arbeiter", tel: "4917612345678", sprache: "de" },
  { id: "m2", name: "Bea Bauer", tel: "4917687654321", sprache: "fr" },
  { id: "m3", name: "Cem Celik", tel: "4917611112222", sprache: "de" },
] };

const MO = 0;
const machePers = (funktion, name, auto = "") => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion, gemeldet: name, abgerechnet: "", auto };
  return { perDay };
};

/** Une semaine : un Kasten, trois hommes le lundi, aucun n'a confirmé. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Kaiserstraße 1, Offenbach";
  b.titles[MO] = "Bf Offenbach Main";
  b.days[MO] = { ...b.days[MO], uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-4711",
    status: "", tp: "Bf Offenbach Main, Gleis 3", ap: "Herr Meier" };
  b.pers = [
    machePers("100 SI", "Ali Arbeiter", "X"),
    machePers("150 SA", "Bea Bauer"),
    machePers("100 SI", "Cem Celik"),
  ];
  return { tag: "06.10-12.10.26", monday: MONTAG.toISOString(), blocks: [b] };
}

describe("n°462 · la population de l'écran d'envoi", () => {
  it("①  la porte branchée, personne n'a confirmé : `zaehlt` vide la liste, `geplanteSchicht` la rend", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const alle = weekEinsaetze(w);
      expect(alle.length, "trois hommes sont planifiés le lundi").toBe(3);
      // L'ANCIEN filtre : exactement ce que l'écran lisait.
      const alt = alle.filter((e) => e.wirk.zaehlt);
      expect(alt, "l'ancien filtre ne voyait personne — c'est le défaut").toHaveLength(0);
      // LE NOUVEAU : l'autorité du n°190.
      const neu = alle.filter(geplanteSchicht);
      expect(neu, "les trois sont PRÉVUS, confirmés ou non").toHaveLength(3);
      expect(planEmpfaenger(neu)).toEqual(["Ali Arbeiter", "Bea Bauer", "Cem Celik"]);
      expect(planEmpfaenger(alt), "et l'ancien n'écrivait à personne").toEqual([]);
    } finally { setBestaetigungsTor(null); }
  });

  it("②  le message amputé : sans les non confirmés, l'équipe et le Sakra disparaissent", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const geplant = weekEinsaetze(w).filter(geplanteSchicht);
      const msg = planNachricht("Ali Arbeiter", w, geplant, 0, {}, SD);
      expect(msg, "son jour est là").toContain("07:00-15:00");
      expect(msg, "son équipe aussi").toContain("Bea Bauer");
      expect(msg, "…avec son numéro").toContain("4917687654321");
      expect(msg, "et le Sakra de la Schicht est nommé").toMatch(/⭐ Sakra: Bea Bauer/);
      expect(msg, "le Treffpunkt").toContain("Bf Offenbach Main, Gleis 3");
      // 21.10.2026, Wortlaut 552 : Ali tient le 100 SI. L'Ansprechpartner va au
      // Sakra, au SAS et au BÜP ; le message de Bea, Sakra, le porte, entier.
      expect(msg, "l'Ansprechpartner reste au Sakra").not.toContain("Herr Meier");
      const msgBea = planNachricht("Bea Bauer", w, geplant, 0, {}, SD);
      expect(msgBea, "l'Ansprechpartner").toContain("Herr Meier");
      // 07.10 — le jour DIT qu'il attend encore une réponse.
      expect(msg, "…et le jour nomme ce qu'on attend de lui").toContain("Noch nicht bestätigt");
    } finally { setBestaetigungsTor(null); }
  });

  it("③  l'ancien filtre rendait un message VIDE de jours — le symptôme vu à l'écran", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const alt = weekEinsaetze(w).filter((e) => e.wirk.zaehlt);
      const msg = planNachricht("Ali Arbeiter", w, alt, 0, {}, SD);
      expect(msg, "0 Einsätze — le chiffre de la capture").toContain("0 Einsätze");
      expect(msg, "aucun horaire : le document ne dit plus où aller").not.toContain("07:00-15:00");
    } finally { setBestaetigungsTor(null); }
  });
});

describe("n°462 · la relance porte le plan, pas son index", () => {
  it("④  `planErinnerung` nomme ce qui attend ET redonne tout le plan", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const geplant = weekEinsaetze(w).filter(geplanteSchicht);
      const wartend = geplant.filter((e) => e.name === "Ali Arbeiter");
      const txt = planErinnerung({ name: "Ali Arbeiter", week: w, eins: geplant,
        wi: 0, hinweise: {}, sd: SD, wartend, stufe: 2 });
      expect(txt.startsWith("⏰"), "c'est un rappel, et il le dit d'abord").toBe(true);
      expect(txt, "il nomme le jour attendu").toMatch(/• Montag, 06\.10\./);
      // …et tout ce que l'ancienne relance taisait :
      expect(txt, "le Treffpunkt").toContain("Bf Offenbach Main, Gleis 3");
      expect(txt, "le Sakra").toContain("Bea Bauer");
      // 21.10.2026, Wortlaut 552 : Ali tient le 100 SI. L'Ansprechpartner,
      // l'adresse et le client vont au Sakra, au SAS et au BÜP : la relance de
      // Bea, Sakra, est le MÊME corps et les porte tous.
      for (const weg of ["Herr Meier", "Kaiserstraße 1", "A-Nr. A-4711"]) expect(txt, weg).not.toContain(weg);
      const txtBea = planErinnerung({ name: "Bea Bauer", week: w, eins: geplant, wi: 0, hinweise: {}, sd: SD,
        wartend: geplant.filter((e) => e.name === "Bea Bauer"), stufe: 2 });
      expect(txtBea, "l'Ansprechpartner").toContain("Herr Meier");
      expect(txtBea, "l'adresse du chantier").toContain("Kaiserstraße 1");
      expect(txtBea, "le client et son A-Nr.").toContain("A-Nr. A-4711");
    } finally { setBestaetigungsTor(null); }
  });

  it("⑤  au troisième cran, la relance dit que l'Einsatzleitung cherche un remplaçant", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const geplant = weekEinsaetze(w).filter(geplanteSchicht);
      const wartend = geplant.filter((e) => e.name === "Cem Celik");
      const zwei = planErinnerung({ name: "Cem Celik", week: w, eins: geplant, wi: 0,
        hinweise: {}, sd: SD, wartend, stufe: 2 });
      const drei = planErinnerung({ name: "Cem Celik", week: w, eins: geplant, wi: 0,
        hinweise: {}, sd: SD, wartend, stufe: 3 });
      expect(zwei).not.toContain("Eskalation");
      expect(drei, "le troisième cran se dit à l'homme, pas seulement au board")
        .toContain("Eskalation Teamleitung");
    } finally { setBestaetigungsTor(null); }
  });
});

describe("n°462 · un homme, un message", () => {
  it("⑥  deux graphies du même nom ne font plus deux destinataires", () => {
    const eins = [
      { name: "Hans Müller", tag: 0, net: 450, block: 0, pi: 0, wirk: { zaehlt: true } },
      { name: "hans müller", tag: 1, net: 450, block: 0, pi: 1, wirk: { zaehlt: true } },
      { name: "Bea Bauer", tag: 0, net: 450, block: 0, pi: 2, wirk: { zaehlt: true } },
    ];
    expect(planEmpfaenger(eins), "le nom AFFICHÉ reste celui de la première cellule")
      .toEqual(["Bea Bauer", "Hans Müller"]);
  });

  it("⑦  le bloc « Alle Texte » en porte autant que de destinataires", () => {
    const w = macheWoche();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    try {
      const geplant = weekEinsaetze(w).filter(geplanteSchicht);
      const alle = planNachrichtenAlle(w, geplant, 0, {}, SD);
      expect(alle.split("=========================")).toHaveLength(3);
      // la langue de la FICHE, pas celle de l'écran : Bea est en « fr », et
      // son jour s'écrit donc « Lundi » quand les deux autres lisent « Montag ».
      expect(alle, "le message de Bea passe par sa langue").toContain("*Lundi, 06.10.*");
      expect(alle, "…et ceux d'Ali et Cem restent en allemand").toContain("*Montag, 06.10.*");
    } finally { setBestaetigungsTor(null); }
  });
});

// ============================================================
//  LA FRONTIÈRE DES DEUX ÉCRANS — ce que Wilfrid appelle « la répétition ».
//  Chacun portait sa relance et sa saisie de confirmation ; celle de l'écran
//  d'envoi n'inscrivait aucune Erinnerung (le cran d'escalade ne montait
//  jamais) et posait la clé v1 sans motif, sans canal, sans procuration.
// ============================================================
describe("n°462 · un geste, un seul écran", () => {
  it("⑧  l'écran d'envoi lit l'autorité du plan, plus `wirk.zaehlt`", () => {
    expect(APP).toContain("const eins=useMemo(()=>weekEinsaetze(week).filter(geplanteSchicht),[week]);");
    expect(APP, "le filtre fautif a disparu de cet écran")
      .not.toContain("const eins=useMemo(()=>weekEinsaetze(week).filter(e=>e.wirk.zaehlt),[week]);");
  });

  it("⑨  la relance n'est plus refaite dans l'écran d'envoi : il y MÈNE", () => {
    // `nachfass` était la seconde relance, muette pour l'escalade.
    expect(APP, "plus de seconde relance").not.toMatch(/const nachfass=async\(\)=>/);
    expect(APP, "le bouton mène à l'écran qui relance pour de bon")
      .toMatch(/onClick=\{\(\)=>go\("unbest"\)\}/);
  });

  it("⑩  la POSE manuelle de la confirmation a quitté l'écran d'envoi, la REPRISE y reste", () => {
    expect(APP, "plus de bascule qui écrit la clé v1 toute seule")
      .not.toMatch(/const toggleConf=async\(name\)=>/);
    expect(APP, "la reprise, elle, garde son motif obligatoire")
      .toMatch(/const rueckName=async\(name\)=>/);
    expect(APP).toContain("bestaetigungRepository.zuruecknehmen(week.tag,name,a.text.trim())");
  });

  it("⑪  l'envoi in-app démarre la deadline que le board lit", () => {
    // `state:wa` est la date d'envoi : sans elle, le board affiche « Plan noch
    // nicht gesendet » pour vingt-quatre hommes qui viennent de le recevoir.
    // 16.10.2026 (BUGS-947 L01) — cette ecriture suit une ATTENTE (la question
    // posee a l'homme), donc repartir du `waState` capture au rendu ECRASAIT ce
    // qui etait arrive entre-temps. Elle est passee en mise a jour FONCTIONNELLE.
    // CE QUE LA NOUVELLE FORME GARDE est le fait de ce cas, en plus solide :
    // chaque homme a qui le plan part recoit SA date d'envoi, sous la clef unique
    // `wKey`, et plus rien d'autre n'est efface au passage.
    // Mise a jour FONCTIONNELLE (depuis `p`), jamais depuis la valeur du rendu :
    // l'espacement du fabricant ne doit pas decider du verdict, la forme si.
    const nu = (t) => t.replace(/\s+/g, "");
    const envoi = nu(SENDEN).match(/setWaState\(\(?p\)?=>\{constws=\{\.\.\.\(p\|\|\{\}\)\};([\s\S]{0,240}?)returnws;\}\);/);
    expect(envoi, "l'envoi in-app n'ecrit plus la date d'envoi").not.toBeNull();
    expect(envoi[1], "la date d'envoi n'est plus posee sous wKey pour chaque ajoute")
      .toContain(nu("add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; });"));
    // Ni le fabricant ni l'ecran ne reviennent a la valeur capturee au rendu.
    for (const [wo, t] of [["le fabricant", SENDEN], ["App.jsx", APP]])
      expect(nu(t), `l'ecriture repart de la valeur du rendu (${wo})`).not.toContain(nu("const ws={...waState};"));
    //  24.10.2026, AJOUT DE LA COORDINATION — « UN SEUL » NE SE GARDE PAS SANS
    //  COMPTER. Les deux mesures ci-dessus disent que le fabricant ecrit BIEN,
    //  et qu'aucun des deux fichiers ne repart du rendu. Elles ne disent pas
    //  qu'il n'y a QU'UN seul ecrivain : si l'ecran se rouvrait une seconde
    //  mise a jour fonctionnelle de `state:wa`, correcte dans sa forme, les
    //  deux clauses resteraient vertes et le fait de ce cas — une date d'envoi,
    //  une seule autorite — serait defait sans qu'aucun banc ne bouge. La
    //  lecon du 24.10 : un motif qui existe en plusieurs exemplaires n'en garde
    //  aucun tant qu'on ne les COMPTE pas.
    expect(nu(APP), "l'ecran ne rouvre pas une seconde adresse qui ecrit la date d'envoi")
      .not.toMatch(/setWaState\(\(?p\)?=>\{constws=/);
  });

  it("⑫  le board fabrique son texte chez le même fabricant", () => {
    expect(BOARD).toMatch(/import \{ planErinnerung, spracheVon \} from "\.\.\/\.\.\/\.\.\/lib\/planNachricht\.js"/);
    expect(BOARD, "la Mitteilung in-app porte le document, plus six mots")
      .toContain("text: erinnerText(z), ts: now");
    expect(BOARD, "plus de texte écrit sur place")
      .not.toMatch(/bitte bestätige deinen Wochenplan/);
  });
});
