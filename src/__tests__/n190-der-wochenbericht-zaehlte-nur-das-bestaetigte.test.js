// ============================================================
//  16.08 · TEST 24 · DÉFAUT n°190 — LA WOCHENBILANZ ET LA WOCHEN-ÜBERSICHT
//  NE MONTRAIENT QUE CE QUI ÉTAIT DÉJÀ CONFIRMÉ.
//
//  Le TEST 24, mot pour mot : « Ouvre les deux écrans. Vérifie : les chiffres
//  correspondent au plan réel — heures, coûts, effectifs ; les sections du
//  rapport hebdomadaire sont complètes ; le matériel en service exclut les
//  jours annulés ; les Schichten sans LN et sans RE sont listées ; les doubles
//  Schichten sont signalées. »
//
//  Mesuré en production, KW 34, sans manipuler quoi que ce soit. La
//  contradiction tient sur UN SEUL écran :
//
//      01 WOCHENÜBERSICHT
//         6 BAUSTELLEN-TAGE      0 SCHICHTEN
//         5 OHNE LN              0:00 NETTO-STUNDEN
//                                0 MITARBEITER
//      02 STUNDEN PRO FUNKTION : Keine Einsätze.
//      03 MITARBEITER DER WOCHE : (vide)
//
//  L'écran SAIT qu'il y a 6 jours de chantier et 5 Schichten sans LN — et il
//  annonce 0 Schicht, 0 heure, 0 Mitarbeiter. Le Wochenplan de la même semaine
//  affiche « 🕒 22:30 h geplant · Lohn ≈ 333,75 € ». Même chose côté
//  Wochen-Übersicht : « Übersicht · 1 MA · 11 Wochen », colonne KW34 VIDE,
//  alors que trois personnes y sont planifiées.
//
//  PREUVE DIFFÉRENTIELLE (P5), obtenue sans une seule écriture en production —
//  il suffisait de changer de semaine dans le sélecteur :
//
//      KW 33 (Wochenplan : « ✓ 1/2 bestätigt »)  ->  1 SCHICHT · 7:30 · 1 MA
//      KW 34 (Wochenplan : « ✓ 0/3 bestätigt »)  ->  0 SCHICHT · 0:00 · 0 MA
//
//  Le compteur « SCHICHTEN » suit exactement le nombre de CONFIRMÉES.
//
//  CAUSE, famille (i) — une porte de trop. `computeWeek` filtrait sur
//  `wirk.zaehlt`, et son commentaire disait pourtant l'intention JUSTE :
//  « Storniert / Ausfall unbezahlt / Ausfall offen zählen nirgends ». C'est le
//  Stichtag du 04.08 qui a fait diverger l'intention et l'effet, en rendant
//  `zaehlt` faux aussi pour une Schicht simplement NON CONFIRMÉE. Le filtre de
//  PAIE servait donc de filtre de RAPPORT — les deux questions du n°188, sur
//  deux écrans de plus.
//
//  ET LA MAISON AVAIT DÉJÀ TRANCHÉ, trois lignes plus bas dans la même
//  fonction : le calcul des doublons porte « Doppelschicht : se juge sur le
//  PLAN (une double réservation doit se voir avant même la confirmation), pas
//  seulement sur ce qui compte déjà ». Un seul champ avait reçu la règle ; les
//  cinq autres (schichten, net, maCount, perMA, perFn) étaient restés en
//  arrière. Deux lecteurs du même fait, un seul servi — le neuvième cas de
//  cette campagne (n°177, 180, 182, 183, 185, 186, 188, 189).
//
//  DECISION — on n'a PAS touché au défaut de `computeWeek`. Le Wortlaut du
//  04.08 (BLOC 3) n'autorise à exclure de la Wochenübersicht/Wochenbilanz que
//  « storniert/gelöscht » ; mais `computeWeek` sert aussi le Zahlen-Cockpit, le
//  Verlauf et GfCockpit — qui, lui, compte DÉJÀ `schichten` et `unbestaetigt`
//  séparément. Changer la base pour tout le monde y aurait fait un double
//  compte. On ajoute donc une base explicite, `{basis:"geplant"}`, et seuls les
//  deux écrans mesurés la demandent : ailleurs, aucun chiffre ne bouge.
//
//  PISTES OUVERTES, NON ÉTABLIES (P4) — `WhatsAppExport` et `MatTeamMsg`
//  filtrent aussi sur `wirk.zaehlt`. Mais ce sont des MESSAGES SORTANTS, et
//  leur question n'est pas la même : « qu'annonce-t-on à l'équipe » peut
//  légitimement se limiter au confirmé. Non joués à l'écran, donc non touchés.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345 : les clés perMA sont abaissées
import { describe, it, expect } from "vitest";
import { computeWeek, emptyBlock, weekEinsaetze, geplanteSchicht,
  setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } from "../lib/woche.js";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../src/legacy/App.jsx", import.meta.url), "utf8");
// APP_TRAPS : on dépouille les commentaires de LIGNE seulement — retirer les
// blocs /* */ sur ce fichier avale du code (piège payé le 16.08).
const CODE = SRC.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** KW 34 telle qu'elle vit en production : mercredi ANNULÉ à deux personnes,
 *  jeudi planifié aux deux mêmes, dimanche à une troisième. */
function kw34() {
  const b = emptyBlock();
  b.titles[2] = "P-TEST17-STORNO"; b.titles[3] = "P-TEST17-STORNO";
  b.titles[6] = "T18-BAU-NACH-KRANK";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", status: "Storniert" };
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", status: "" };
  b.days[6] = { ...b.days[6], uhrzeit: "09:00-17:00", status: "" };
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }, { perDay: PERDAY() }];
  const pose = (p, d, nom) => { b.pers[p].perDay[d] =
    { funktion: "100 SI", gemeldet: nom, abgerechnet: "", auto: "" }; };
  pose(0, 2, "T4-MA-STORNO"); pose(1, 2, "T14-MA-B");     // le mercredi ANNULÉ
  pose(0, 3, "T4-MA-STORNO"); pose(1, 3, "T14-MA-B");     // le jeudi planifié
  pose(2, 6, "T14-MA-C");                                  // le dimanche
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}

const geplant = (w) => computeWeek(w, (e) => e.ab || e.gm, { basis: "geplant" });
const zaehlend = (w) => computeWeek(w, (e) => e.ab || e.gm);
/** Tout est non confirmé — l'état RÉEL de KW 34 (« ✓ 0/3 bestätigt »). */
const mitTor = (fn) => {
  setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
  try { return fn(); } finally { setBestaetigungsTor(null); }
};

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : les deux bases de `computeWeek`, seules.
// ------------------------------------------------------------
describe("n°190 · UNIT — ce qui compte et ce qui est prévu", () => {
  it("① porte fermée, les deux bases disent la même chose", () => {
    const w = kw34();
    expect(geplant(w).schichten).toBe(zaehlend(w).schichten);
    expect(geplant(w).schichten, "le mercredi ANNULÉ est exclu des deux").toBe(3);
  });

  it("② ⭐ le défaut d'origine, REJOUÉ : rien n'étant confirmé, tout s'efface", () => {
    const s = mitTor(() => zaehlend(kw34()));
    expect(s.schichten, "mesuré à l'écran : « 0 SCHICHTEN »").toBe(0);
    expect(s.net, "« 0:00 NETTO-STUNDEN »").toBe(0);
    expect(s.maCount, "« 0 MITARBEITER »").toBe(0);
    expect(Object.keys(s.perMA), "« MITARBEITER DER WOCHE » vide").toEqual([]);
    expect(Object.keys(s.perFn), "« Keine Einsätze. »").toEqual([]);
  });

  it("③ ⭐ la base « geplant » rend le plan réel — trois Schichten, trois MA", () => {
    const s = mitTor(() => geplant(kw34()));
    expect(s.schichten).toBe(3);
    expect(s.maCount).toBe(3);
    expect(Object.keys(s.perMA).sort())
      .toEqual(["T14-MA-B", "T14-MA-C", "T4-MA-STORNO"].map(namensSchluessel).sort()); // n°345
  });

  it("④ ⭐ et le mercredi ANNULÉ reste dehors — on n'a pas trop ouvert", () => {
    // Le Wortlaut du 04.08 exclut storniert/gelöscht : c'est la SEULE exclusion
    // qu'il autorise, et elle doit survivre au correctif.
    const s = mitTor(() => geplant(kw34()));
    expect(s.perMA[namensSchluessel("T4-MA-STORNO")].count,
      "il est planifié mercredi ET jeudi ; seul le jeudi compte").toBe(1);
  });

  it("⑤ ⭐ une semaine ENTIÈREMENT annulée reste à zéro, base « geplant »", () => {
    const w = kw34();
    for (const d of [3, 6]) w.blocks[0].days[d].status = "Storniert";
    const s = mitTor(() => geplant(w));
    expect(s.schichten, "annulé n'est pas prévu").toBe(0);
    expect(s.maCount).toBe(0);
  });

  it("⑥ ⭐ le CALCUL ne bouge pas : la base par défaut est celle d'avant", () => {
    // GfCockpit, le Zahlen-Cockpit et le Verlauf appellent `computeWeek(w)`
    // sans options — ils doivent lire exactement ce qu'ils lisaient.
    const s = mitTor(() => computeWeek(kw34()));
    expect(s.schichten, "aucun chiffre créé ailleurs par le correctif").toBe(0);
    expect(s.net).toBe(0);
  });

  it("⑦ une base inconnue retombe sur le défaut — jamais sur le plus permissif", () => {
    expect(mitTor(() => computeWeek(kw34(), null, { basis: "quatsch" })).schichten).toBe(0);
    expect(mitTor(() => computeWeek(kw34(), null, {})).schichten).toBe(0);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la porte de confirmation, l'agrégat, et les deux écrans.
//  Sens 1 (porte → rapport)  : brancher le Stichtag ne doit plus vider le
//    rapport hebdomadaire ni faire disparaître un Mitarbeiter de la vue
//    d'ensemble.
//  Sens 2 (rapport → reste)  : ce que les sections « ohne LN » voyaient déjà
//    doit maintenant s'accorder avec les compteurs — c'est la contradiction
//    mesurée à l'écran qui se referme.
// ------------------------------------------------------------
describe("n°190 · KETTE — les compteurs et les listes voient enfin la même semaine", () => {
  it("⑧ ⭐ la contradiction mesurée à l'écran est levée : « ohne LN » ≠ 0 "
    + "et « Schichten » ≠ 0 en même temps", () => {
    const s = mitTor(() => geplant(kw34()));
    // `oLN` se calcule sur les JOURS (blockDays), il n'a jamais été filtré par
    // la confirmation — c'est lui qui trahissait le défaut à l'écran.
    expect(s.oLN, "trois jours tenus, aucun LN").toBeGreaterThan(0);
    expect(s.schichten, "et désormais les Schichten aussi").toBeGreaterThan(0);
  });

  it("⑨ ⭐ `bstTage` n'a jamais menti — il ne dépend pas de la confirmation", () => {
    // Mesuré : « 6 BAUSTELLEN-TAGE » alors que tout le reste était à 0.
    const avant = mitTor(() => zaehlend(kw34())).bstTage;
    const apres = mitTor(() => geplant(kw34())).bstTage;
    expect(apres).toBe(avant);
    expect(apres, "les jours du plan, annulé compris").toBeGreaterThan(0);
  });

  it("⑩ ⭐ les doublons se jugeaient DÉJÀ sur le plan — la règle existait, "
    + "elle n'avait touché qu'un champ sur six", () => {
    const w = kw34();
    // même personne, même jour, deux chantiers : une double réservation
    w.blocks[0].pers[2].perDay[3] =
      { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
    const s = mitTor(() => geplant(w));
    expect(s.doppel.map((d) => d.name), "signalé avant toute confirmation")
      .toEqual(["T4-MA-STORNO"]);
    // et il l'était déjà avec l'ancienne base : c'est bien le seul champ servi.
    expect(mitTor(() => zaehlend(w)).doppel.length).toBe(1);
  });

  it("⑪ ⭐ la Wochen-Übersicht déduit ses NOMS de la même liste — c'est "
    + "pourquoi un MA entier disparaissait", () => {
    // Reproduit `QuartalView` : names = les noms des Einsätze retenus.
    const noms = (filtre) => [...new Set(weekEinsaetze(kw34()).filter(filtre)
      .map((e) => e.name))].sort();
    expect(mitTor(() => noms((e) => e.wirk.zaehlt)),
      "mesuré : « Übersicht · 1 MA », colonne KW34 vide").toEqual([]);
    expect(mitTor(() => noms(geplanteSchicht)))
      .toEqual(["T14-MA-B", "T14-MA-C", "T4-MA-STORNO"]); // noms d'AFFICHAGE : casse d'origine, à dessein (n°345)
  });

  it("⑫ ⭐ les deux écrans demandent bien la base « geplant » dans le source", () => {
    // 04.11.2026 · AUD-D04-G2-008 : même base « geplant », moins les absences accordées.
    expect(CODE.includes('computeWeek(week,(e)=>e.ab||e.gm,{basis:"geplant",ausser:abwP})'),
      "la Wochenbilanz").toBe(true);
    expect(CODE.includes("weekEinsaetze(w).filter(geplanteSchicht)"),
      "la Wochen-Übersicht").toBe(true);
    expect(CODE.includes("weekEinsaetze(week).filter(e=>geplanteSchicht(e)&&!abwP(e))"),
      "et la liste « alle Einsätze pro Tag » de la Wochenbilanz").toBe(true);
  });

  it("⑬ ⭐ les appelants qui CALCULENT n'ont pas été touchés", () => {
    // Zahlen-Cockpit (1692/1697) et Verlauf (8642) appellent sans options.
    expect(CODE.includes("computeWeek(w).net/60"), "le Zahlen-Cockpit").toBe(true);
    // n°321 (21.08) puis 22.10.2026, ORDRE DE LE PROPRIÉTAIRE (15 h 05, volet 3 du
    // chantier ISTZEITEN) — CE PIN A ÉTÉ AJUSTÉ DEUX FOIS, ET SON INTENTION
    // EST INTACTE. Il épinglait `computeWeek(w).perMA[name]`, puis
    // `perMA[namensSchluessel(name)]` (l'espace finale du n°321). Depuis le
    // miroir du Mitarbeiter, le Verlauf par MA se regroupe depuis `all` — la
    // liste déjà filtrée `wirk.zaehlt` (la base « zählend », celle de la
    // paie) dont chaque ligne porte son reflet `spiegelFuer` (MÊME arbitre
    // que la paie). Ce qui était et reste vérifié ICI : ce lecteur compte
    // sur la base de la paie, jamais sur la base « geplant ».
    expect(CODE.includes(".filter(e=>e.date&&e.wirk.zaehlt)")
      && CODE.includes("sp:spiegelFuer(e,befund)"),
      "le Verlauf par MA lit la liste « zählend », refletée").toBe(true);
    expect(CODE.match(/const proWoche=useMemo[\s\S]{0,160}o\.net\+=e\.sp\.echt/),
      "et il somme les minutes que la paie retient").not.toBeNull();
    expect(CODE.includes("computeWeek(w,(e)=>e.ab||e.gm,{basis:\"geplant\"}).perMA"),
      "et il n'est pas passé en base « geplant » au passage").toBe(false);
  });
});
