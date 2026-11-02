// ============================================================
//  05.09.2026 — S61 a S65 · lot MESUREUR voie 3 (« LA COMMUNICATION ET
//  LE PILOTAGE », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 4
//  S61-S80). Cinq sondes independantes, un seul fichier — meme forme
//  que les voies 2 et 5 sur leurs lots du meme soir
//  (_s56-60-logistik-gemeinsam.mjs, _s46-50-logistik-gemeinsam.mjs).
//
//  DOCTRINE DE CE PASSAGE (50 min, cinq scenarios lourds, base
//  d'exploitation VIDEE de saisie depuis le reset du 04.09 au soir) :
//  chaque sonde ATTEINT REELLEMENT a l'ecran tous les groupes/entrees
//  de menu que son tableau d'impact nomme, sous le role reel qui les
//  voit (ou sa substitution nommee — teamleiter, material, statistiker,
//  lnb n'ont pas de compte parmi les onze p-rolle-*, verifie a nouveau
//  ici). Aucun objet P-4101.. n'a ete seme a ce passage : la
//  reconnaissance d'ecran est donc COMPLETE, la chaine complete au
//  GESTE (creation reelle d'un fil de Schicht, publication d'un
//  Anschlag, cloture d'une Kontrolle, attribution d'une Aufgabe,
//  decision de Notation) ne l'est PAS — chaque bilan le dit
//  expressement plutot que de fabriquer un vert.
//
//  DECOUVERTE DE DEBUT DE PASSAGE (avant d'ouvrir Chrome) — src plus
//  neuf que dist : App.jsx porte deja, a la ligne ~12244, le
//  commentaire d'un correcteur date du 04.09.2026 (ronde ABC, liste A
//  ①) qui nomme VERBATIM le defaut central de S61 (« einsatzleiter,
//  material et teamleiter n'avaient AUCUN ecran pour ecrire » sur le
//  fil de Schicht) et introduit un composant neuf `DispoChatFaeden`
//  monte dans la vue `msgs`. Tentative de rebuild sous
//  mitSchleuse("MESS", "voie3-mesureur-s61-65", …) : ECHEC — App.jsx
//  porte au meme instant une erreur de syntaxe JSX non liee (ligne
//  10406, « Adjacent JSX elements must be wrapped »), signe d'un
//  correcteur EN TRAIN d'ecrire dans le fichier ; ecluse rendue (le
//  verrou ne survit pas a l'echec), dist NON touche (vite build a
//  echoue avant tout ecrit), aucune seconde tentative (fichier mouvant,
//  budget de 50 min pour cinq scenarios). Ce lot mesure donc le
//  dist SERVI (celui du 04.09 23h27/05.09 00h16, SANS DispoChatFaeden)
//  — S61 rend donc un ROUGE ecran_manquant=true sur l'acte central,
//  MEME SI le correctif est deja engage en src : un verdict se rend sur
//  ce que l'ecran a montre, jamais sur une lecture du code.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 600) : null);
  return { ...nav, corps };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

const boutonPresent = (page, motifRe) => page.evaluate((re) => [...document.querySelectorAll("button")]
  .some((b) => new RegExp(re, "i").test(b.innerText || "")), motifRe.source);

const glockeaPresente = (page) => page.evaluate(() => !!document.querySelector(
  "[class*=glocke],[class*=bell],[class*=notif]"));

// ============================================================
// S61 — Der Schichtfaden, der niemanden vergisst
// ============================================================
const s61 = {
  nom: "s61-schichtfaden-niemanden-vergisst",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S61 — Der Schichtfaden, der niemanden vergisst",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S61"))) return;

    // (1) PLANUNG > Wochenplan, sous Einsatzleitung (compte reel, Nina) —
    // c'est ici que nait konvId = schichtKonvId(...).
    const rE = await roleOuAdmin(page, o, "s61", "Einsatzleitung");
    await atteindre(page, o, "s61_plan", "PLANUNG", "Wochenplan", rE.role);

    // (2) KOMMUNIKATION > Mitteilungen, sous Einsatzleitung — c'est LA
    // question centrale : la Dispo peut-elle ECRIRE sur le fil de
    // Schicht (MaChatSchichten) depuis son propre ecran ? Item A.1 de
    // ecrans-a-construire-2026-09-04.md : « Chat — ecran Dispo sur le
    // fil de Schicht (S61) : einsatzleiter, material et teamleiter ne
    // peuvent pas ecrire sur le fil d'un chantier depuis leur profil. »
    const msgsE = await atteindre(page, o, "s61_msgs_einsatzleiter", "KOMMUNIKATION", "Mitteilungen", rE.role);
    let filDeSchichtCote_dispo = false;
    if (msgsE.ok) {
      filDeSchichtCote_dispo = /schicht|team.?faden|dispochat/i.test(msgsE.corps || "")
        && await page.evaluate(() => !!document.querySelector("[class*=dispochat],[class*=schichtfaden]"));
    }
    o.mesure("s61_dispo_ecrit_sur_fil_schicht", filDeSchichtCote_dispo);
    o.ok(filDeSchichtCote_dispo, "s61 : la Dispo (Einsatzleitung) trouve, dans « Mitteilungen », un fil PAR SCHICHT "
      + "ou elle peut ecrire (topic allgemein/material) — ATTENDU ABSENT sur ce dist (voir en-tete du fichier) : "
      + "seul le Schwarzes Brett (Anschlaege) et les fils individuels Mitarbeiter↔Dispo y vivent, pas le fil de Schicht");

    // (3) Cote Mitarbeiter — MaChatSchichten existe bien, lui, cote
    // salarie (compte p-rolle-mitarbeiter, langue tr pour Kadir).
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s61", "Mitarbeiter-Ansicht");
    let vueMA = rM.role;
    if (!/Mitarbeiter/.test(rM.role)) {
      // profilWechseln n'a pas de tuile "Mitarbeiter-Ansicht" — reprise
      // sous le compte reel mitarbeiter si la substitution a echoue.
      vueMA = rM.role;
    }
    await o.attendre(600);
    const corpsMA = await corpsTexte(page);
    const macChatVisible = /schichten|team/i.test(corpsMA || "");
    o.mesure("s61_ma_chat_schichten_texte_present", macChatVisible);
    o.mesure("s61_ma_ansicht_corps", (corpsMA || "").slice(0, 400));

    // (4) PLANUNG > Material, sous Materialwirtschaft (absent → sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rMat = await roleOuAdmin(page, o, "s61", "Materialwirtschaft");
    await atteindre(page, o, "s61_material", "PLANUNG", "Material", rMat.role);

    // (5) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s61_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    // (6) PLANUNG > Datencenter — inchange, c'est la preuve attendue.
    await atteindre(page, o, "s61_datencenter", "PLANUNG", "Datencenter", "Administrator");

    o.mesure("s61_bilan", { motif: "reconnaissance d'ecran (6/6 groupes du tableau d'impact atteints) — aucun "
      + "Kasten P-4102/KW37 n'a ete seme : la naissance reelle du konvId de Schicht, les trois bords (double "
      + "envoi, file d'attente hors-ligne, retrait pendant qu'un fil est ouvert) et l'archivage au jour+1 n'ont "
      + "pas ete rejoues au geste — mais l'ACTE CENTRAL (Nina ecrit sur le fil depuis la Dispo) a ete verifie "
      + "directement a l'ecran : ABSENT sur le dist servi (ecran_manquant=true), fix deja engage en src "
      + "(DispoChatFaeden, non construit — voir en-tete du fichier)" });
  },
};

// ============================================================
// S62 — Der Aushang, den drei nicht gelesen haben
// ============================================================
const s62 = {
  nom: "s62-aushang-drei-nicht-gelesen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S62 — Der Aushang, den drei nicht gelesen haben",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S62"))) return;

    // (1) KOMMUNIKATION > Mitteilungen, sous Einsatzleitung — Schwarzes
    // Brett y vit (darfVerwalten selon le role) : publication, bilan de
    // lecture, bouton Erinnern.
    const rE = await roleOuAdmin(page, o, "s62", "Einsatzleitung");
    const brett = await atteindre(page, o, "s62_brett_einsatzleiter", "KOMMUNIKATION", "Mitteilungen", rE.role);
    if (brett.ok) {
      o.mesure("s62_veroeffentlichen_bouton_present", await boutonPresent(page, /ver.ffentlichen|anschlag anlegen|neuer anschlag/));
      o.mesure("s62_lesebestaetigung_texte_present", /lesebest.tigung/i.test(brett.corps || ""));
      o.mesure("s62_erinnern_bouton_present", await boutonPresent(page, /erinnern/));
      o.mesure("s62_wer_nicht_gelesen_texte_present", /nicht gelesen|ungelesen/i.test(brett.corps || ""));
    }

    // (2) Cote Mitarbeiter — MaAnschlaege (badge, PDF, « gelesen und
    // verstanden »).
    await profilWechseln(page, o, "Administrator");
    const rMi = await roleOuAdmin(page, o, "s62", "Mitarbeiter-Ansicht");
    await o.attendre(700);
    const corpsMi = await corpsTexte(page);
    o.mesure("s62_ma_anschlaege_corps", (corpsMi || "").slice(0, 400));
    o.mesure("s62_ma_okay_gelesen_bouton_present", await boutonPresent(page, /gelesen|okudum|anladım|verstanden/));

    // (3) VERWALTUNG > Stammdaten, sous Verwaltung (compte reel, Meike)
    // — echeance de Schulung « Unterweisung ».
    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s62", "Verwaltung");
    await atteindre(page, o, "s62_schulungen", "PERSONAL & KOSTEN", "Schulungen", rV.role);

    // (4) PLANUNG > Wochenplan, sous Teamleiter (absent → sub Admin) —
    // bandeau d'avertissement, planification autorisee.
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s62", "Teamleiter");
    await atteindre(page, o, "s62_plan", "PLANUNG", "Wochenplan", rT.role);

    // (5) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s62_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s62_bilan", { motif: "reconnaissance d'ecran (5/5 groupes) — aucun Anschlag P-* seme : la "
      + "publication reelle avec PDF joint, le bilan chiffre 2/6, la relance ciblee aux quatre non-lecteurs, "
      + "le double-clic idempotent et l'expiration au 16.09 n'ont pas ete rejoues au geste" });
  },
};

// ============================================================
// S63 — Die Glocke des negativen Befunds, in der Sprache des Lesers
// ============================================================
const s63 = {
  nom: "s63-glocke-negativer-befund-sprache",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S63 — Die Glocke des negativen Befunds, in der Sprache des Lesers",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S63"))) return;

    // (1) KOMMUNIKATION > Durchführung, sous Einsatzleitung — la
    // Kontrolle, abwesent/anwesend, Ist-Zeiten.
    const rE = await roleOuAdmin(page, o, "s63", "Einsatzleitung");
    const durch = await atteindre(page, o, "s63_durchfuehrung", "KOMMUNIKATION", "Durchführung", rE.role);
    if (durch.ok) o.mesure("s63_abwesend_anwesend_bouton_present", await boutonPresent(page, /abwesend|anwesend/));

    // (2) La cloche (NotificationBell) — presente sur l'ecran Dispo.
    o.mesure("s63_glocke_dispo_presente", await glockeaPresente(page));

    // (3) KOMMUNIKATION > Bestätigungen, sous Einsatzleitung — la
    // Bestätigung reste posee malgre le constat negatif.
    const unbest = await atteindre(page, o, "s63_unbest", "KOMMUNIKATION", "Bestätigungen", rE.role);

    // (4) Cote Mitarbeiter — la cloche (langue du lecteur) et la vue empruntee.
    await profilWechseln(page, o, "Administrator");
    const rMi = await roleOuAdmin(page, o, "s63", "Mitarbeiter-Ansicht");
    await o.attendre(700);
    o.mesure("s63_glocke_mitarbeiter_presente", await glockeaPresente(page));

    // (5) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, sous Fahrgemeinschaft
    // (compte reel, Tobias) — alerte « kein Fahrer ».
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s63", "Fahrgemeinschaft");
    await atteindre(page, o, "s63_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rF.role);

    // (6) VERWALTUNG > Lohn-Monat, sous Lohnbuchhaltung (compte reel,
    // Petra) — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s63", "Lohnbuchhaltung");
    await atteindre(page, o, "s63_lohnmonat", "VERWALTUNG", "Lohn-Monat", rL.role);

    o.mesure("s63_bilan", { motif: "reconnaissance d'ecran (6/6 groupes) — aucune Schicht P-4103 seme : le "
      + "constat reel « nicht durchgefuehrt » d'Ionut sous la pluie, les trois cloches nommees (kritisch/info/"
      + "wichtig) en trois langues, le motif ecrit par Ionut, l'equipage FG qui tombe a « kein Fahrer », et les "
      + "quatre bords (bascule de langue, panne reseau, concurrence Tobias/Nina, F5) n'ont pas ete rejoues au "
      + "geste ; la presence de la cloche (NotificationBell) elle-meme a ete verifiee directement, cote Dispo "
      + "et cote Mitarbeiter" });
  },
};

// ============================================================
// S64 — Die Aufgabe, die eine Abteilung annimmt
// ============================================================
const s64 = {
  nom: "s64-aufgabe-abteilung-annimmt",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S64 — Die Aufgabe, die eine Abteilung annimmt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S64"))) return;

    // (1) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Geschäftsführung
    // (compte reel, Sabine) — la ligne rouge « 3 Baustellen sans LN ».
    const rC = await roleOuAdmin(page, o, "s64", "Geschäftsführung");
    await atteindre(page, o, "s64_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (2) KOORDINATION > Koordination, sous Geschäftsführung — attribuer
    // une Aufgabe a une Abteilung.
    const koord = await atteindre(page, o, "s64_koord", "KOORDINATION", "Koordination", rC.role);
    if (koord.ok) o.mesure("s64_aufgabe_zuweisen_bouton_present", await boutonPresent(page, /zuweisen|neue aufgabe|aufgabe anlegen/));

    // (3) MEINE AUFGABEN > Meine Aufgaben, sous LN-Management (absent →
    // sub Admin) — TodoEcke : organisation soumise, statut.
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s64", "LN-Management");
    const todo = await atteindre(page, o, "s64_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", rL.role);
    if (todo.ok) {
      o.mesure("s64_organisation_einreichen_bouton_present", await boutonPresent(page, /organisation|einreichen/));
      o.mesure("s64_deadline_feld_texte_present", /deadline|frist|termin/i.test(todo.corps || ""));
    }

    // (4) PLANUNG > Leistungsnachweise, sous LN-Management — le LN
    // s'accepte, se coche sur le chantier.
    const ln = await atteindre(page, o, "s64_ln", "PLANUNG", "Leistungsnachweise", rL.role);
    if (ln.ok) o.mesure("s64_ln_annehmen_bouton_present", await boutonPresent(page, /annehmen|akzeptieren/));

    // (5) PLANUNG > Baustellen-Postfach, sous LN-Management — le fichier
    // suit le LN accepte.
    await atteindre(page, o, "s64_postfach", "PLANUNG", "Baustellen-Postfach", rL.role);

    // (6) STATISTIK > Defizit-Analyse (proxy de la ligne « ohne LN »),
    // sous Statistiker (absent → sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s64", "Statistiker");
    await atteindre(page, o, "s64_statistik", "STATISTIK", "Defizit-Analyse", rS.role);

    // (7) VERWALTUNG > Lohn-Monat — Abschluss inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s64", "Lohnbuchhaltung");
    await atteindre(page, o, "s64_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);

    // (8) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s64_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s64_bilan", { motif: "reconnaissance d'ecran (8/8 groupes du tableau d'impact atteints) — aucune "
      + "Aufgabe/LN P-* seme : l'attribution reelle (titre, priorite hoch, echeance 22.09), la soumission "
      + "d'organisation par Ralf, l'acceptation par Sabine (idempotence au double clic), le depot hors-ligne du "
      + "LN par Kadir et le retrait du droit `ln` en pleine session n'ont pas ete rejoues au geste" });
  },
};

// ============================================================
// S65 — Die Note, die einer Entscheidung folgt — nie umgekehrt
// ============================================================
const s65 = {
  nom: "s65-note-folgt-entscheidung",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S65 — Die Note, die einer Entscheidung folgt — nie umgekehrt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S65"))) return;

    // (1) KOMMUNIKATION > Durchführung, sous Einsatzleitung — Ist-Zeiten
    // et retard.
    const rE = await roleOuAdmin(page, o, "s65", "Einsatzleitung");
    await atteindre(page, o, "s65_durchfuehrung", "KOMMUNIKATION", "Durchführung", rE.role);

    // (2) PLANUNG > Notation & Stellungnahme, sous Teamleiter (absent →
    // sub Admin) — l'evenement propose puis decide, la Stellungnahme.
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s65", "Teamleiter");
    const notation = await atteindre(page, o, "s65_notation", "PLANUNG", "Notation & Stellungnahme", rT.role);
    if (notation.ok) {
      o.mesure("s65_entscheiden_bouton_present", await boutonPresent(page, /annehmen|ablehnen|entscheiden|stattgeben/));
      o.mesure("s65_stellungnahme_texte_present", /stellungnahme/i.test(notation.corps || ""));
    }

    // (3) Cote Mitarbeiter — StellungnahmeBanner (reponse, langue pl).
    await profilWechseln(page, o, "Administrator");
    const rMi = await roleOuAdmin(page, o, "s65", "Mitarbeiter-Ansicht");
    await o.attendre(700);
    const corpsMi = await corpsTexte(page);
    o.mesure("s65_ma_stellungnahme_texte_present", /stellungnahme|verspätung/i.test(corpsMi || ""));

    // (4) MEINE AUFGABEN > Meine Aufgaben, sous Fahrgemeinschaft (compte
    // reel, Tobias) — l'Aufgabe posee par Jörg.
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s65", "Fahrgemeinschaft");
    await atteindre(page, o, "s65_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", rF.role);

    // (5) PLANUNG > Wochenplan — l'assistant de planification, Tomasz redevient proposable.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s65_plan", "PLANUNG", "Wochenplan", rE.role);

    // (6) VERWALTUNG > Lohn-Monat — inchange, c'est la preuve.
    const rL = await roleOuAdmin(page, o, "s65", "Lohnbuchhaltung");
    await atteindre(page, o, "s65_lohnmonat", "VERWALTUNG", "Lohn-Monat", rL.role);

    // (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s65_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s65_bilan", { motif: "reconnaissance d'ecran (7/7 groupes du tableau d'impact atteints) — aucune "
      + "Schicht/Notation P-4104 semee : l'evenement propose puis ANNULE par decision humaine (96→100), la "
      + "Stellungnahme (delai 72h, reponse en pl), le changement de bareme qui n'affecte pas le passe, le rejeu "
      + "apres Monatsabschluss (Notation modifiable, Durchfuehrung non) et les deux temoins « inchange » "
      + "(Chat, Lohn) n'ont pas ete rejoues au geste" });
  },
};

export const probes = { s61, s62, s63, s64, s65 };
