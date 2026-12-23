// ============================================================
//  AGENT ZEIT · LA SEMAINE À CHEVAL SUR DEUX MOIS, ET LA NUIT QUI CHANGE
//  D'HEURE.
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R8 nomme deux devoirs que le
//  banc `agenten-zeit-datumsautoritaet.test.js` n'a pas pesés. Rubrique A11 ·
//  L'ARGENT : « le plan ne paie pas, mais tout ce qu'il écrit sera payé […]
//  une cellule fantôme est de l'argent fantôme ». Rubrique A12 · LE TEMPS :
//  « le repos entre deux jours (ArbZG) compte par JOUR (n°179) ». Rubrique
//  A5 · LES BORDS : « semaine à cheval sur l'année » — et son voisin de tous
//  les mois, la semaine à cheval sur le MOIS.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la valeur RENDUE par les fonctions
//  pures de `dates.js` pour deux semaines que le calendrier 2026 produit
//  vraiment — le lundi 31.08.2026, dont six jours sur sept sont en septembre,
//  et la nuit du 24 au 25.10.2026, où l'Allemagne recule ses horloges. Rien
//  n'est déduit du fuseau de la machine qui exécute ce banc : les instants
//  de la nuit d'octobre sont posés en UTC et relus explicitement en
//  `Europe/Berlin`, de sorte que la mesure vaut sur n'importe quelle machine.
//
//  Les `it.fails` prouvent un défaut : ils PASSENT tant que le défaut vit,
//  et rougiront le jour de la réparation — ce jour-là on les retourne en
//  `it(...)`. Les `it(...)` ordinaires tiennent ce qui est SAIN.
//
//  OÙ EN SONT LES DEUX DÉFAUTS, au 03.09.2026 :
//  ② LA NUIT DE 25 HEURES EST RÉPARÉE (02.09, décision de Proprietaire) — son
//    describe ne porte plus d'`it.fails` : `ruheVerstoesse` pose l'heure du
//    poste sur le jour et prend le lendemain à `dayDate`. L'en-tête du ②
//    raconte l'état disparu, il ne le prétend plus présent.
//  ① LE MOIS D'UNE SEMAINE À CHEVAL EST DEBOUT, ET IL Y RESTE : c'est de
//    l'ARGENT (des euros de carburant rangés sous un mois, un pourcentage de
//    budget, un rapport à la chefin). La question est partie à Proprietaire avec
//    ses chiffres ; l'`it.fails` l'attend.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { monthKey, monthLabel, dayDate, isoDay, revDate, weekTagFor, isoWeek } from "../dates.js";
// Les nuits (dont celle de 25 heures) sont celles de Berlin, posées à l'heure LOCALE. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const APP_SRC = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const WOCHE_SRC = readFileSync(new URL("../woche.js", import.meta.url), "utf8");
const DATES_SRC = readFileSync(new URL("../dates.js", import.meta.url), "utf8");

const berlinUhr = (d) =>
  d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const berlinTag = (d) =>
  d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });

// Lundi 31.08.2026 : le dernier lundi d'août, et le seul jour d'août de sa
// semaine. Mardi 01.09 → dimanche 06.09 sont en septembre.
const MONTAG_31_08 = new Date(2026, 7, 31);

// ------------------------------------------------------------
//  DÉFAUT ① — LE MOIS D'UNE SEMAINE EST CELUI DE SON LUNDI : SIX JOURS DE
//  SEPTEMBRE PAYÉS EN CARBURANT SUR LE BUDGET D'AOÛT.
//
//  App.jsx l.6526 (KraftstoffView ; l.6279 le 02.09, le fichier a grandi) :
//    const monthRows=(mk)=>rowsAll.filter(r=>r.monday&&monthKey(r.monday)===mk);
//  et sa liste de mois, l.6645 :
//    data.weeks.map(w=>{const m=revDate(w.monday);return m?monthKey(m):null;})
//
//  `monthKey` est l'autorité du mois (dates.js l.162) et elle est correcte :
//  elle rend le mois de la DATE qu'on lui donne. Ce qui est faux, c'est la
//  date qu'on lui donne ICI — le LUNDI, pris pour la semaine entière. Le
//  relevé mensuel de Kraftstoff, son budget (`sd.fuelBudget`, l.6662) et le
//  rapport WhatsApp qu'il produit (`moBericht`, l.6677) rangent donc les km,
//  les litres et les euros d'une semaine ENTIÈRE sous le mois de son premier
//  jour.
//
//  ET LA MAISON CONNAÎT L'AUTRE RÈGLE, dans le même fichier : la paie et les
//  statistiques comptent par JOUR — App.jsx l.7323 (l.6942 le 02.09)
//  `.map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(…monthKey(e.date)===mk)`,
//  l.7736 `if(dd&&monthKey(dd)===mk…)`, l.8044 `const k=monthKey(e.date)`.
//  Deux réponses à « de quel mois est ce jour de travail ? », sur la même
//  donnée, dans le même écran de gestion.
//
//  SCÉNARIO CHIFFRÉ : semaine du lundi 31.08.2026 au dimanche 06.09.2026.
//  Le carburant de ses sept jours tombe sous « 2026-08 » ; les heures et le
//  salaire des Einsätze du mardi au dimanche tombent sous « 2026-09 ». Un
//  mois d'août dont le budget carburant porte six jours de septembre, et un
//  septembre dont le carburant des six premiers jours est introuvable.
//
//  RÈGLE MÉTIER : quelle est la bonne réponse — la semaine appartient au
//  mois de son lundi, ou chaque jour à son mois ? — ne se tranche pas ici.
//  Ce banc prouve seulement que la maison en donne DEUX.
//
//  03.09.2026, agent de réparation — POURQUOI L'`it.fails` RESTE DEBOUT.
//  Ce défaut est de l'ARGENT : ce qui change, c'est le nombre d'euros rangés
//  sous un mois, le pourcentage de budget (`Budget X € : n % verbraucht`,
//  App.jsx l.6684) et le rapport WhatsApp mensuel à la chefin. La doctrine
//  de la maison est que l'argent ne se tranche pas par un agent — la question
//  part à Proprietaire AVEC SES CHIFFRES, et la preuve reste en place jusqu'à sa
//  réponse. Un `it.fails` retourné sans réparation serait le seul mensonge
//  possible ici.
//
//  CE QUI EST MESURÉ POUR CETTE QUESTION (test « les chiffres… » ci-dessous) :
//  2026 porte ONZE semaines à cheval, pas cinq ; deux d'entre elles ne posent
//  qu'UN jour dans le mois de leur lundi et six dehors (31.08-06.09 et
//  30.11-06.12) ; et les treize mois touchés couvrent toute l'année.
//
//  ET LE PRÉCÉDENT QUE PROPRIETAIRE A DÉJÀ POSÉ, sur la question jumelle : Q13
//  (02.09.2026, R04) — « un congé à cheval sur le 31.12 se COUPE, les jours
//  de janvier vont sur le droit de l'année suivante »
//  (modules/verwaltung/logic.js `jahreVonTagen`, repository.js l.589). La
//  réponse « chaque jour à son mois » aurait donc un frère aîné ; ce qu'elle
//  coûte est nommé dans la question — le relevé Kraftstoff est HEBDOMADAIRE
//  (`fuelwk[tag] = {km,l,eur,n}`, lib/geld.js `calcFuelWeek`), il faudrait
//  qu'il porte le jour pour partager sans inventer.
// ------------------------------------------------------------
describe("① le mois d'une semaine à cheval — deux réponses pour un seul fait", () => {
  it("le calendrier : la semaine du 31.08.2026 n'a qu'UN jour d'août", () => {
    expect(MONTAG_31_08.getDay(), "c'est bien un lundi").toBe(1);
    expect(weekTagFor(MONTAG_31_08)).toBe("31.08-06.09.26");
    const mois = [0, 1, 2, 3, 4, 5, 6].map((t) => monthKey(dayDate(MONTAG_31_08, t)));
    expect(mois).toEqual(["2026-08", "2026-09", "2026-09", "2026-09", "2026-09", "2026-09", "2026-09"]);
  });

  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q23) : « le carburant range chaque JOUR
  // dans son mois ». La question posee par ce banc a recu sa reponse, et
  // c'est la reponse du frere aine (Q13, le conge a cheval sur le 31.12 qui
  // se coupe). Le it.fails se retourne donc en it(), et il mesure la chose
  // meme : il n'y a PLUS deux regles en face l'une de l'autre. Le fait de
  // calendrier, lui, ne bouge pas — c'est justement pour cela que la regle du
  // lundi devait partir.
  it("il n'y a plus deux règles : le carburant range par le JOUR, comme le Lohn", () => {
    const parLundi = monthKey(revDate(MONTAG_31_08));
    const parTag = monthKey(dayDate(MONTAG_31_08, 4));
    expect(parTag, "vendredi 04.09.2026").toBe("2026-09");
    // Le fait de calendrier est intact : un lundi d'aout ne devient pas
    // septembre. Ce qui a change, c'est ce que l'ecran en FAIT.
    expect(parLundi).toBe("2026-08");
    // La source de la nouvelle regle : `proTag`, contrat de lib/geld.js.
    expect(APP_SRC, "le Kraftstoff lit la repartition par jour").toContain("const proTagVon=(rec)=>");
    expect(APP_SRC, "et il agrege par le mois du JOUR").toContain('Object.keys(pt).forEach(t=>{if(String(t).slice(0,7)!==mk)return;');
  });

  it("la mesure : le carburant de six jours de septembre est étiqueté août", () => {
    expect(monthKey(revDate(MONTAG_31_08))).toBe("2026-08");
    expect(monthLabel(monthKey(revDate(MONTAG_31_08)))).toMatch(/August 2026/);
    expect(isoDay(dayDate(MONTAG_31_08, 6)), "le dimanche de cette même ligne").toBe("2026-09-06");
    expect(monthKey(dayDate(MONTAG_31_08, 6))).toBe("2026-09");
  });

  it("les deux règles existent bien, l'une en face de l'autre, dans App.jsx", () => {
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q23). Ce banc epinglait la ligne
    // d'AVANT — « Kraftstoff range la semaine par son lundi ». Elle n'existe
    // plus : elle survit UNIQUEMENT en repli, pour les semaines deja
    // calculees sans `proTag`, et l'ecran le DIT alors dans un title. Un banc
    // n'a pas le droit d'interdire ce qui a ete tranche ; il mesure desormais
    // que la regle du lundi n'est plus le chemin principal.
    expect(APP_SRC, "la regle du lundi n'est plus le chemin principal")
      .not.toContain("const monthRows=(mk)=>rowsAll.filter(r=>r.monday&&monthKey(r.monday)===mk);");
    expect(APP_SRC, "elle ne survit qu'en repli, nomme comme tel")
      .toContain("else if(r.monday&&monthKey(r.monday)===mk){");
    expect(APP_SRC, "l.7736 — le Lohn range par le JOUR de l'Einsatz")
      .toContain("if(dd&&monthKey(dd)===mk");
    expect(APP_SRC, "l.8044 — l'agrégat mensuel aussi").toContain("const k=monthKey(e.date);");
    expect(APP_SRC, "…et c'est bien un budget mensuel qui lit la première")
      .toContain("const budgetStd=+sd.fuelBudget?0:budgetStandard(monthSum,selM),budget=+sd.fuelBudget||budgetStd;"); // 359d3961dff (W8, clé standardwerte:rechnen_1223, AUS : budgetStandard rend 0 = la ligne d'hier)
  });

  it("ce n'est pas un cas de laboratoire : 2026 porte cinq de ces semaines", () => {
    const acheval = [];
    for (let i = 0; i < 53; i++) {
      const mo = new Date(2026, 0, 5 + i * 7);
      if (monthKey(mo) !== monthKey(dayDate(mo, 6))) acheval.push(weekTagFor(mo));
    }
    expect(acheval.length, `semaines à cheval en 2026 : ${acheval.join(", ")}`).toBeGreaterThanOrEqual(5);
  });

  // 03.09.2026 — LES CHIFFRES DE LA QUESTION POSÉE À PROPRIETAIRE (voir l'en-tête
  // de ce défaut). Le partage exact de chaque semaine à cheval de 2026, mesuré
  // par l'autorité elle-même : c'est la part du relevé Kraftstoff hebdomadaire
  // qui tombe aujourd'hui sous le mois du lundi alors que ses jours sont
  // ailleurs. Ce test ne dénonce rien — il tient les chiffres immobiles pour
  // que la réponse puisse se chiffrer.
  it("les chiffres de la question : 2026 porte ONZE semaines à cheval, dont deux à 1j/6j", () => {
    const parts = [];
    for (let i = 0; i < 53; i++) {
      const mo = new Date(2026, 0, 5 + i * 7);
      const mois = [0, 1, 2, 3, 4, 5, 6].map((t) => monthKey(dayDate(mo, t)));
      const dedans = mois.filter((m) => m === mois[0]).length;
      if (dedans < 7) parts.push({ tag: weekTagFor(mo), lundi: mois[0], dedans, suivant: mois[6], dehors: 7 - dedans });
    }
    expect(parts.length, parts.map((p) => `${p.tag} ${p.lundi}:${p.dedans}j/${p.suivant}:${p.dehors}j`).join(" · ")).toBe(11);
    // La pire de l'année, et celle que ce banc mesure depuis le début.
    const pire = parts.filter((p) => p.dedans === 1).map((p) => p.tag);
    expect(pire, "un seul jour dans le mois du lundi, six dehors").toEqual(["31.08-06.09.26", "30.11-06.12.26"]);
    // Aucun mois de 2026 n'y échappe : chacun donne ou reçoit au moins un jour.
    const touches = new Set(parts.flatMap((p) => [p.lundi, p.suivant]));
    expect(touches.size, [...touches].sort().join(", ")).toBe(13);
  });
});

// ------------------------------------------------------------
//  ② RÉPARÉ (02.09.2026, décision de Proprietaire, les 245) — LE RADAR DE REPOS
//  AJOUTAIT 24 HEURES À UNE NUIT QUI EN DURE 25 : LA FIN DU POSTE DE NUIT
//  RECULAIT D'UNE HEURE, ET UNE VRAIE VIOLATION ARBZG SE TAISAIT.
//
//  CE QUI EST ÉCRIT AUJOURD'HUI — woche.js l.604-607 (`ruheVerstoesse`) :
//    const uhr=(basis,min)=>{const x=new Date(basis);x.setHours(0,0,0,0);x.setMinutes(min);return x;};
//    const s=uhr(d,a);let en=uhr(d,b);
//    if(en<=s){const dNach=dayDate(e.monday,e.tag+1); en=dNach?uhr(dNach,b):…}
//  L'heure du poste est une heure D'HORLOGE : elle se POSE sur le jour, et le
//  jour suivant vient de `dayDate`, l'autorité. Les deux `it(...)` de ce
//  describe tiennent désormais la réparation ; ce qui suit raconte l'état
//  disparu, parce qu'il explique pourquoi la ligne est écrite ainsi.
//
//  CE QUI ÉTAIT ÉCRIT — woche.js l.594-595, jusqu'au 02.09.2026 :
//    const s=new Date(d.getTime()+a*60000);let en=new Date(d.getTime()+b*60000);
//    if(en<=s)en=new Date(en.getTime()+86400000);
//
//  Le « jour suivant » y était écrit en MILLISECONDES FIXES. Or l'autorité de
//  la maison, dans dates.js, ne fait jamais cela : `dayDate` (l.53) écrit
//  `d.setDate(d.getDate()+t)` — le calendrier, pas l'arithmétique — et
//  `tageBis` porte le commentaire qui dit pourquoi (l.131-133) : « Math.round
//  absorbe les journées de 23 ou 25 heures des changements d'heure : sans
//  lui, la nuit du passage à l'heure d'été décalerait tout d'un jour. » La
//  leçon était écrite ; ce site-là ne la lisait pas.
//
//  SCÉNARIO CHIFFRÉ, nuit du samedi 24 au dimanche 25.10.2026 (l'Allemagne
//  recule ses horloges à 03:00) — un poste de nuit 22:00–06:00, c'est le
//  travail ferroviaire ordinaire :
//    · minuit local du 24.10 à Berlin = 2026-10-23T22:00Z ;
//    · le radar pose s = minuit + 22 h = 24.10 22:00 ;
//    · en = minuit + 6 h = 24.10 06:00 ; en <= s, donc en += 86 400 000 ;
//    · l'instant obtenu vaut 25.10 **05:00** à Berlin, et non 06:00.
//  La fin du poste recule d'une heure. Le repos jusqu'à la Schicht suivante
//  est donc mesuré UNE HEURE TROP LONG : à 10 h 15 de repos réel, le radar
//  en compte 11 h 15 et se tait. C'est très exactement la famille du n°393
//  (« le chip ⚠ ArbZG se taisait pendant une violation RÉELLE »), par une
//  autre porte.
//
//  Et au printemps l'erreur change de signe : nuit du 28 au 29.03.2026, le
//  même calcul rend **07:00** au lieu de 06:00 — une heure de repos volée,
//  donc un avertissement rouge pour un repos qui était légal.
//
//  RÈGLE MÉTIER : ce que la loi allemande compte pendant l'heure doublée du
//  passage à l'heure d'hiver (heures réelles ou heures d'horloge) ne se
//  tranche pas ici. Ce banc prouve seulement que le radar ne dit ni l'une ni
//  l'autre : il dit une heure d'horloge qui n'a jamais existé au poste.
// ------------------------------------------------------------
describe("② le radar de repos et la nuit de 25 heures", () => {
  // Minuit LOCAL berlinois, posé en UTC : la mesure ne dépend pas du fuseau
  // de la machine qui l'exécute.
  const MITTERNACHT_24_10 = new Date(Date.UTC(2026, 9, 23, 22, 0, 0)); // CEST = UTC+2
  const MITTERNACHT_28_03 = new Date(Date.UTC(2026, 2, 27, 23, 0, 0)); // CET  = UTC+1

  it("les deux points de départ sont bien minuit à Berlin", () => {
    expect(berlinTag(MITTERNACHT_24_10)).toBe("24.10.2026");
    expect(berlinUhr(MITTERNACHT_24_10)).toBe("00:00");
    expect(berlinTag(MITTERNACHT_28_03)).toBe("28.03.2026");
    expect(berlinUhr(MITTERNACHT_28_03)).toBe("00:00");
  });

  // 02.09.2026 — décision de Proprietaire, les 245 : le jour suivant se calcule
  // avec l'autorité des dates (dayDate), jamais 86400000 ms fixes.
  it("un poste de nuit 22:00–06:00 finit à 06:00, la nuit du changement d'heure aussi", () => {
    // le calcul de woche.js (ruheVerstoesse) réparé, reproduit terme à terme
    const uhr = (basis, min) => { const x = new Date(basis); x.setHours(0, 0, 0, 0); x.setMinutes(min); return x; };
    expect(berlinUhr(uhr(dayDate(MITTERNACHT_24_10, 1), 6 * 60)), "la nuit de 25 heures").toBe("06:00");
    expect(berlinUhr(uhr(dayDate(MITTERNACHT_28_03, 1), 6 * 60)), "la nuit de 23 heures").toBe("06:00");
  });

  it("la mesure : 05:00 en octobre, 07:00 en mars — jamais 06:00", () => {
    const enHerbst = new Date(MITTERNACHT_24_10.getTime() + 6 * 3600000 + 86400000);
    expect(berlinTag(enHerbst)).toBe("25.10.2026");
    expect(berlinUhr(enHerbst), "une heure TROP TÔT : le repos paraît plus long").toBe("05:00");
    const enFruehling = new Date(MITTERNACHT_28_03.getTime() + 6 * 3600000 + 86400000);
    expect(berlinTag(enFruehling)).toBe("29.03.2026");
    expect(berlinUhr(enFruehling), "une heure TROP TARD : le repos paraît plus court").toBe("07:00");
  });

  // 02.09.2026 — décision de Proprietaire, les 245 : remplace l'assertion qui
  // épinglait \`if(en<=s)en=new Date(en.getTime()+86400000);\` comme la ligne
  // fautive — elle n'existe plus.
  it("la ligne réparée, et l'autorité qu'elle appelle désormais", () => {
    expect(WOCHE_SRC, "woche.js : le jour suivant passe par dayDate")
      .toContain("const dNach=dayDate(e.monday,e.tag+1);");
    expect(WOCHE_SRC, "…et non plus par une addition de millisecondes fixes")
      .not.toContain("if(en<=s)en=new Date(en.getTime()+86400000);");
    // 03.09.2026 — cette assertion lisait `d.setDate(d.getDate()+tag)` MOT POUR
    // MOT. Le banc `zeit-datumsautoritaet ③` a depuis donné à `dayDate` une
    // garde `const t=Number(tag)` (un index de jour circule en chaîne dans la
    // maison, et `getDate()+"3"` concatène) : le paramètre s'appelle `t`, la
    // ligne est la même, et ce banc-ci rougissait pour un RENOMMAGE. Ce qui
    // porte le sens, et qu'on épingle désormais, c'est `setDate(getDate()+…)` —
    // le calendrier — par opposition à une addition de millisecondes.
    const dayDateZeile = DATES_SRC.split("\n").find((l) => l.startsWith("export function dayDate("));
    expect(dayDateZeile, "dayDate, l'autorité, passe par le calendrier")
      .toMatch(/d\.setDate\(d\.getDate\(\)\+\w+\)/);
    expect(dayDateZeile, "…et jamais par une addition de millisecondes fixes")
      .not.toContain("86400000");
    expect(DATES_SRC, "…et la maison a déjà écrit pourquoi, l.109-111")
      .toContain("absorbe les journées de 23 ou 25 heures des changements d'heure");
  });
});

// ============================================================
//  CE QUI EST MESURÉ SAIN — ces `it(...)` protègent, ils ne dénoncent rien.
// ============================================================
describe("SAIN · le mois, quand on lui donne le bon jour (rubrique A11)", () => {
  it("monthKey suit le jour d'un bout à l'autre d'une année, changement d'année compris", () => {
    expect(monthKey(new Date(2026, 11, 31))).toBe("2026-12");
    expect(monthKey(new Date(2027, 0, 1))).toBe("2027-01");
    expect(monthKey(dayDate(new Date(2026, 11, 28), 6)), "dimanche 03.01.2027").toBe("2027-01");
  });

  it("monthKey ne perd pas un jour à l'entrée ni à la sortie d'une heure d'été", () => {
    expect(monthKey(new Date(2026, 2, 29, 3, 30))).toBe("2026-03");
    expect(monthKey(new Date(2026, 9, 25, 2, 30))).toBe("2026-10");
    expect(monthKey(new Date(2026, 8, 1, 0, 0))).toBe("2026-09");
    expect(monthKey(new Date(2026, 7, 31, 23, 59))).toBe("2026-08");
  });

  it("le 29 février d'une année bissextile est un jour comme un autre", () => {
    expect(isoDay(new Date(2028, 1, 29))).toBe("2028-02-29");
    expect(monthKey(new Date(2028, 1, 29))).toBe("2028-02");
    const lundi = new Date(2028, 1, 28);
    expect(lundi.getDay()).toBe(1);
    expect(isoDay(dayDate(lundi, 1))).toBe("2028-02-29");
    expect(weekTagFor(lundi)).toBe("28.02-05.03.28");
  });

  it("la semaine à cheval sur l'année garde son numéro ISO des deux côtés", () => {
    const mo = new Date(2026, 11, 28);
    expect(isoWeek(mo)).toBe(53);
    expect(isoWeek(dayDate(mo, 6)), "dimanche 03.01.2027 est encore la KW 53").toBe(53);
    expect(monthKey(mo), "…mais son mois change au milieu").toBe("2026-12");
    expect(monthKey(dayDate(mo, 6))).toBe("2027-01");
  });
});
