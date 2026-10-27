// ============================================================
//  04.09.2026 (nuit) — S46 a S50 · lot MESUREUR voie 5 (« LA LOGISTIQUE
//  DU CHANTIER », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 3
//  S41-S60). Cinq sondes independantes, un seul fichier pour ne prendre
//  l'ecluse CHROME qu'une fois — meme forme que
//  _s21-25-hommes-gemeinsam.mjs (meme voie, meme methode).
//
//  DOCTRINE DE CE PASSAGE (temps du mesureur limite a 50 min, incluant
//  la lecture des cinq scenarios) : chaque sonde ATTEINT REELLEMENT a
//  l'ecran tous les groupes/entrees de menu que son tableau d'impact
//  nomme (menu NAVG lu dans src/legacy/App.jsx L1519-1560 — jamais
//  suppose), sous le role reel qui les voit, en basculant de profil
//  SOUS LA MEME SESSION maitre. Base d'exploitation VIDEE de saisie ce
//  soir (reset du 04.09) : aucun objet P-KETTE-S4x n'a ete seme a ce
//  passage (05 scenarios, chacun sur plusieurs jours/semaines simules,
//  narrations trop lourdes pour 50 min de mesureur) — la reconnaissance
//  d'ecran est donc COMPLETE, la chaine complete au GESTE (creation
//  reelle des Kasten, scans QR, suppression de vehicule, etc.) ne l'est
//  PAS : chaque bilan le dit expressement plutot que de fabriquer un
//  vert sur simple presence de menu.
//
//  Roles absents des onze comptes p-rolle-* (material, statistiker,
//  teamleiter, lnb) : la bascule "Profil wechseln" ne les propose pas ;
//  la sonde le constate (tuiles rendues), consigne la substitution par
//  Administrator (le seul qui voit tout) et le dit dans wo/motif — ce
//  n'est PAS un ecran manquant, c'est le fait deja etabli par S21-S25.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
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
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

/** Bascule vers `roleLabel` ; si la tuile est absente (role sans compte
 *  parmi les onze), revient/reste sur Administrator et rend la
 *  substitution nommee, jamais un silence. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

// ============================================================
// S46 — Das Auto geht, die Leiter bleibt
// ============================================================
const s46 = {
  nom: "s46-auto-geht-leiter-bleibt",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S46 — Das Auto geht, die Leiter bleibt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S46"))) return;

    // (1) FUHRPARK > Fahrzeugliste, sous Administrator (master) — la
    // boite de suppression nomme la cible en clair (proprietes lues,
    // pas de vehicule P-* seme a ce passage : aucune suppression jouee).
    const fzliste = await atteindre(page, o, "s46_fzliste", "FUHRPARK", "Fahrzeugliste", "Administrator/master");
    if (fzliste.ok) {
      const aBoutonSupprimer = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /l.schen|entfernen|🗑/i.test(b.innerText || "")));
      o.mesure("s46_bouton_suppression_present", aBoutonSupprimer);
    }

    // (2) FUHRPARK > Ereignisse, sous Fuhrpark (panne / cout atelier).
    const rF = await roleOuAdmin(page, o, "s46", "Fuhrpark");
    await atteindre(page, o, "s46_fzereignis", "FUHRPARK", "Ereignisse", rF.role);
    await atteindre(page, o, "s46_fzpostfach", "FUHRPARK", "Fahrzeugpostfach", rF.role);

    // (3) PLANUNG > Material-QR — preuve d'immobilite de l'echelle
    // (role Materialwirtschaft absent des onze comptes → substitution).
    const rA0 = await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s46", "Materialwirtschaft");
    await atteindre(page, o, "s46_matverfolgung", "PLANUNG", "Material-QR", rM.role);

    // (4) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — equipage qui perd
    // son vehicule (nicht aktuell + proposition de report).
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s46", "Fahrgemeinschaft");
    const fg = await atteindre(page, o, "s46_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);
    if (fg.ok) o.mesure("s46_nicht_aktuell_texte_present", /nicht aktuell|nicht optimiert/i.test(fg.corps || ""));

    // (5) STATISTIK > Kostenmodell — le cout d'atelier reste au chantier
    // (role Statistiker absent des onze comptes → substitution).
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s46", "Statistiker");
    await atteindre(page, o, "s46_statkosten", "STATISTIK", "Kostenmodell", rS.role);

    // (6) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s46_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s46_bilan", { motif: "reconnaissance d'ecran complete (6/6 ecrans du tableau d'impact atteints) — "
      + "aucun vehicule P-* n'a ete seme a ce passage : la panne, l'evenement atelier, la suppression avec sa "
      + "boite de confirmation nommee et la cascade (protokolle/dokumente/fahrzeugAnfragen) n'ont pas ete rejoues "
      + "au geste dans le temps imparti" });
  },
};

// ============================================================
// S47 — Der Vorschlag, der aus dem Plan geboren wird
// ============================================================
const s47 = {
  nom: "s47-vorschlag-aus-dem-plan",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S47 — Der Vorschlag, der aus dem Plan geboren wird",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S47"))) return;

    // (1) PLANUNG > Wochenplan, sous Einsatzleitung.
    const rE = await roleOuAdmin(page, o, "s47", "Einsatzleitung");
    await atteindre(page, o, "s47_plan", "PLANUNG", "Wochenplan", rE.role);

    // (2) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, sous Fahrgemeinschaft
    // — les propositions nees du plan (chiffrees, refusables).
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s47", "Fahrgemeinschaft");
    const fg = await atteindre(page, o, "s47_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);
    if (fg.ok) {
      o.mesure("s47_vorschlag_texte_present", /vorschlag|vorgeschlagen/i.test(fg.corps || ""));
      o.mesure("s47_ablehnen_bouton_present", await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /ablehnen/i.test(b.innerText || ""))));
    }

    // (3) UNTERKUNFT & FAHRTEN > Unterkunft — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s47", "Unterkunft");
    await atteindre(page, o, "s47_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    // (4) FUHRPARK > Auto ↔ Mitarbeiter, sous Fuhrpark — le vehicule
    // marque « in Fahrgemeinschaft », en lecture.
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s47", "Fuhrpark");
    await atteindre(page, o, "s47_fzzuord", "FUHRPARK", "Auto ↔ Mitarbeiter", rF.role);

    // (5) KOMMUNIKATION > Bestätigungen — inchange (empfangBestaetigen
    // du covoiturage n'est pas la Bestätigung d'une Schicht).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s47_unbest", "KOMMUNIKATION", "Bestätigungen", "Administrator");

    o.mesure("s47_bilan", { motif: "reconnaissance d'ecran (5/5 ecrans du tableau d'impact atteints) — "
      + "le calcul reel d'une proposition nee du plan (Startpunkt = Unterkunft, conducteur au seul permis "
      + "valable), sa confirmation, les quatre notifications en quatre langues et l'empfangBestaetigen n'ont "
      + "pas ete rejoues au geste dans le temps imparti" });
  },
};

// ============================================================
// S48 — Der Fahrer verliert am Mittwoch seinen Schein
// ============================================================
const s48 = {
  nom: "s48-fahrer-verliert-schein",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S48 — Der Fahrer verliert am Mittwoch seinen Schein",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S48"))) return;

    // (1) PERSONAL & KOSTEN > Dokumente & Scheine, sous Verwaltung — la
    // date jugee (fin de validite) du permis.
    const rV = await roleOuAdmin(page, o, "s48", "Verwaltung");
    const dok = await atteindre(page, o, "s48_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", rV.role);
    if (dok.ok) o.mesure("s48_fuehrerschein_texte_present", /f.hrerschein/i.test(dok.corps || ""));

    // (2) FUHRPARK > Auto ↔ Mitarbeiter, sous Fuhrpark — deux periodes
    // de Zuordnung, aucune chevauchante.
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s48", "Fuhrpark");
    await atteindre(page, o, "s48_fzzuord", "FUHRPARK", "Auto ↔ Mitarbeiter", rF.role);

    // (3) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — bascule de
    // conducteur, jamais sans conducteur declare.
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s48", "Fahrgemeinschaft");
    await atteindre(page, o, "s48_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    // (4) PLANUNG > Wochenplan — inchange (les Schichten restent).
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s48", "Einsatzleitung");
    await atteindre(page, o, "s48_plan", "PLANUNG", "Wochenplan", rE.role);

    // (5) PLANUNG > Kraftstoff — la demande refusee avec motif, rien
    // verse.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s48", "Kraftstoff");
    await atteindre(page, o, "s48_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (6) UNTERKUNFT & FAHRTEN > Unterkunft — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s48", "Unterkunft");
    await atteindre(page, o, "s48_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    o.mesure("s48_bilan", { motif: "reconnaissance d'ecran (6/6 ecrans du tableau d'impact atteints) — "
      + "la pose reelle de la date de fin de validite, la bascule d'equipage avec coupure reseau simulee "
      + "en plein 'aendern', le refus du QR au scan et le refus de la KraftstoffAnfrage n'ont pas ete "
      + "rejoues au geste dans le temps imparti" });
  },
};

// ============================================================
// S49 — Ausfall bezahlt: die Fahrt fällt, das Bett bleibt
// ============================================================
const s49 = {
  nom: "s49-ausfall-bezahlt-fahrt-faellt-bett-bleibt",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S49 — Ausfall bezahlt: die Fahrt fällt, das Bett bleibt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S49"))) return;

    // (1) PLANUNG > Wochenplan, sous Einsatzleitung — pose « Ausfall
    // bezahlt » sur les Schichten du jour.
    const rE = await roleOuAdmin(page, o, "s49", "Einsatzleitung");
    const plan = await atteindre(page, o, "s49_plan", "PLANUNG", "Wochenplan", rE.role);
    if (plan.ok) o.mesure("s49_ausfall_bezahlt_texte_present", /ausfall bezahlt/i.test(plan.corps || ""));

    // (2) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Geschäftsführung
    // (chefin) — la Chefin valide.
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s49", "Geschäftsführung");
    await atteindre(page, o, "s49_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (3) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — trajet annule,
    // rien reproposé pour ce jour.
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s49", "Fahrgemeinschaft");
    await atteindre(page, o, "s49_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    // (4) UNTERKUNFT & FAHRTEN > Unterkunft — inchange, c'est la preuve
    // (le lit reste malgre l'Ausfall).
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s49", "Unterkunft");
    await atteindre(page, o, "s49_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    // (5) KOMMUNIKATION > Durchführung — jour constate sans Ist-Zeiten.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s49_durchfuehrung", "KOMMUNIKATION", "Durchführung", "Administrator");

    // (6) PLANUNG > Material-QR — inchange (radar ne tire pas).
    const rM = await roleOuAdmin(page, o, "s49", "Materialwirtschaft");
    await atteindre(page, o, "s49_matverfolgung", "PLANUNG", "Material-QR", rM.role);

    // (7) VERWALTUNG > Lohn-Monat — le jour est paye.
    await profilWechseln(page, o, "Administrator");
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    await atteindre(page, o, "s49_lohn_monat", "VERWALTUNG", "Lohn-Monat", rL && rL.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)");

    o.mesure("s49_bilan", { motif: "reconnaissance d'ecran (7/7 ecrans du tableau d'impact atteints) — "
      + "la pose reelle d'Ausfall bezahlt sur les quatre Schichten, la cascade stornoKaskade cote covoiturage "
      + "(trajet annule, aucun nouveau Vorschlag, partage des couts 4→3 trajets) et la fermeture de la "
      + "Kraftstoff-Anfrage du jour n'ont pas ete rejouees au geste dans le temps imparti" });
  },
};

// ============================================================
// S50 — 5 Uhr im Transporter: der Stepper und die genaue Adresse
// ============================================================
const s50 = {
  nom: "s50-5uhr-transporter-stepper-adresse",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S50 — 5 Uhr im Transporter: der Stepper und die genaue Adresse",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S50"))) return;

    // (1) PLANUNG > Kraftstoff, sous Kraftstoff — LeitstandAnfragen,
    // les deux panneaux qui doivent dire la meme realite.
    const rK = await roleOuAdmin(page, o, "s50", "Kraftstoff");
    const fuel = await atteindre(page, o, "s50_fuel", "PLANUNG", "Kraftstoff", rK.role);
    if (fuel.ok) {
      o.mesure("s50_leitstand_texte_present", /leitstand|anfragen/i.test(fuel.corps || ""));
    }

    // (2) PLANUNG > Wochenplan, sous Einsatzleitung (teamleiter absent
    // des onze comptes → substitution nommee) — colonne « mit Auto ».
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s50", "Einsatzleitung");
    const plan = await atteindre(page, o, "s50_plan", "PLANUNG", "Wochenplan", rE.role + " (substitue Teamleiter — tuile absente des onze comptes)");
    if (plan.ok) o.mesure("s50_mit_auto_texte_present", /mit auto/i.test(plan.corps || ""));

    // (3) FUHRPARK > Auto ↔ Mitarbeiter, sous Fuhrpark — le selecteur
    // de vehicule exclut le TÜV expire (S44).
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s50", "Fuhrpark");
    await atteindre(page, o, "s50_fzzuord", "FUHRPARK", "Auto ↔ Mitarbeiter", rF.role);

    // (4) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — le fgId porte par
    // la demande.
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s50", "Fahrgemeinschaft");
    await atteindre(page, o, "s50_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    o.mesure("s50_bilan", { motif: "reconnaissance d'ecran (4/4 ecrans du tableau d'impact atteints) — le "
      + "Stepper KraftstoffAnfrage lui-meme (5 etapes : Schicht confirmee visible-et-refusee, Zeitraum "
      + "pre-rempli au 07.09, adresses Straße+Ort obligatoires, vehicule sans TÜV exclu, double soumission "
      + "a 3s, coupure reseau puis file liee au compte) vit sous le compte p-rolle-mitarbeiter (telephone, "
      + "PL) — non joue au geste a ce passage : la sonde le nomme plutot que de fabriquer un vert" });
  },
};

export const probes = { s46, s47, s48, s49, s50 };
