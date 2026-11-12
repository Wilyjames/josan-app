// ============================================================
//  05.09.2026 — S40 « Der Monat schließt über den Männern » — lecture
//  reelle et directe des ecrans structurels (pas de reconnaissance
//  passive : chaque bouton est CHERCHE et son etat NOMME). La troupe
//  P-A2-* (5 hommes, cadenas, Freigaben au centime) appartient au sol de
//  S21-S39 — 19 scenarios d'un AUTRE lot, hors budget de cette voie —
//  et n'est donc PAS rejouee ici : les cellules qui en dependent sont
//  marquees "non jouee" ci-dessous, jamais SANS_MESURE pour le scenario.
//
//  05.09, PASSE DU CORRECTEUR — les trois ROUGES du lauf du 05.09 etaient des
//  ROUGES D'INSTRUMENT, aucun defaut de l'app (banc jumeau :
//  src/modules/lohn/__tests__/agenten-szenario-s40-tueren-am-richtigen-schirm
//  .test.js, 6 verts) :
//   ① et ② « Freigeben » / « Monat schließen » absents  → mauvais ecran de
//     paie : `lohnmonat` (V1) au lieu de `lohnauto` (« Lohn (automatisch) »),
//     et le libelle « Trotzdem schließen » (mois avec points ouverts, l'etat
//     NORMAL) n'etait pas cherche ;
//   ③ « Leistungsnachweise » absent de PLANUNG → la sonde etait restee sur le
//     profil Verwaltung, qui n'a pas « ln » (DISPO_ALLOW) ;
//   et « Personalakte » n'est le nom d'aucune entree de menu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export const probe = {
  nom: "s40-jouer",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S40 — lecture directe des portes structurelles",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    //  (1) LE MOIS DE PAIE — SUR LE BON DES TROIS ECRANS DE PAIE.
    //
    //  05.09, CORRECTION D'INSTRUMENT (rouges ① et ② du lauf du 05.09) : la
    //  sonde ouvrait « Lohn-Monat » et n'y trouvait ni « Freigeben » ni
    //  « Monat schließen » parmi 63 boutons — et rendait ROUGE. `lohnmonat`
    //  est l'ecran de paie V1 (legacy/App.jsx l.9391 : segments « Alle
    //  Mitarbeiter / Mitarbeiter-Verlauf / Zuschläge & Feiertage », bouton
    //  « LO setzen ✓ » par jour). Les DEUX portes du tableau d'impact S40
    //  vivent sur « Lohn (automatisch) » (`lohnauto` → LohnBereich) : la
    //  Freigabe par salarie (LohnBereich l.678-682) et le panneau
    //  MONATSABSCHLUSS (l.633). Les trois entrees de paie restent au menu
    //  (n°60 du 04.08, le propriétaire) — c'est la SONDE qui doit viser la bonne.
    //  Banc jumeau : agenten-szenario-s40-tueren-am-richtigen-schirm.test.js
    // ============================================================
    const roleL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleL.ok, `role Lohnbuchhaltung actif${roleL.ok ? "" : ` — ${roleL.grund}`}`);
    if (roleL.ok) {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(nav.ok, `ecran VERWALTUNG > Lohn (automatisch) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1200);
        // Le segment du mois : le tableau des hommes ET le panneau de cloture.
        // (« Alle Mitarbeiter » est un segment de l'ecran V1, pas de celui-ci.)
        await klickText(page, "Lohn-Monat");
        await o.attendre(1500);
        const btns = await boutons(page);
        const c = await corps(page);
        o.mesure("s40_lohn_monat_boutons", btns);
        o.mesure("s40_lohn_monat_corps", c.slice(c.indexOf("SEPTEMBER") >= 0 ? c.indexOf("SEPTEMBER") : 0, (c.indexOf("SEPTEMBER") >= 0 ? c.indexOf("SEPTEMBER") : 0) + 400));
        const bFreigeben = btns.find((b) => /freigeben/i.test(b));
        // Le panneau rend DEUX libelles selon l'etat du mois : « Monat
        // schließen » quand tous les points sont en ordre, « Trotzdem
        // schließen » quand il en reste d'ouverts (MonatsAbschluss.jsx). Le
        // second est l'etat NORMAL d'un mois en cours : le rater, c'est
        // declarer absente une porte qui est la.
        const bMonatSchliessen = btns.find((b) => /Monat schließen|Monat abschließen|Trotzdem schließen/i.test(b));
        const bDatev = btns.find((b) => /DATEV/i.test(b));
        const bBuero = btns.find((b) => /Büro|Buero/i.test(b));
        o.mesure("s40_bouton_freigeben", bFreigeben || null);
        o.mesure("s40_bouton_monat_schliessen", bMonatSchliessen || null);
        o.mesure("s40_bouton_datev", bDatev || null);
        o.mesure("s40_bouton_buero_monat", bBuero || null);
        const videAttendu = /keine (Löhne|Zeilen|Einträge)|keine\s+eins[aä]tze|0 Mitarbeiter/i.test(c) || !/\d,\d{2}\s*€/.test(c);
        o.mesure("s40_ecran_vide", videAttendu);
        o.ok(!!bMonatSchliessen, `s40 : le bouton « Monat schließen »/« Trotzdem schließen » est present dans Lohn (automatisch) (lu parmi ${btns.length} boutons)`);
        o.ok(!!bFreigeben, `s40 : la porte « Lohn freigeben » est presente sur la ligne d'un homme (lu parmi ${btns.length} boutons)`);
        o.ok(!!bDatev, `s40 : le bouton d'export DATEV est present`);
      }
    }

    // (2) Verwaltung — les cadenas de paie (documents Pflicht du 09 h 00).
    //  05.09, correction d'instrument : « Personalakte » n'est le nom d'AUCUNE
    //  entree de menu. Le dossier des hommes que la Verwaltung ouvre s'appelle
    //  « Dokumente & Scheine », groupe « PERSONAL & KOSTEN » (App.jsx l.1618) —
    //  c'est la que se lisent `abgelaufen` / `unklar`, donc les cadenas.
    const roleV = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleV.ok, `role Verwaltung actif${roleV.ok ? "" : ` — ${roleV.grund}`}`);
    if (roleV.ok) {
      const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(nav.ok, `ecran PERSONAL & KOSTEN > Dokumente & Scheine atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      o.mesure("s40_dokumente_atteint", nav.ok);
    }

    // (3) LN — verrou (structure).
    //  05.09, correction d'instrument (rouge ③) : la sonde restait sur le
    //  profil VERWALTUNG apres l'acte (2) et cherchait « Leistungsnachweise »
    //  dans SON menu. `DISPO_ALLOW.verwaltung` ne porte pas « ln » : l'entree
    //  etait absente parce que la garde de role fait son travail, pas parce
    //  qu'un ecran manque. On revient a l'Administrator avant de la chercher.
    const roleLn = await profilWechseln(page, o, "Administrator");
    o.ok(roleLn.ok, `role Administrator repris avant le LN${roleLn.ok ? "" : ` — ${roleLn.grund}`}`);
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ecran Leistungsnachweise atteint sous Administrator${navLn.ok ? "" : ` — ${navLn.grund}`}`);

    // (4) Projekte & Nachtraege — sous Projektmanager.
    const roleP = await profilWechseln(page, o, "Projektmanager");
    o.ok(roleP.ok, `role Projektmanager actif${roleP.ok ? "" : ` — ${roleP.grund}`}`);
    if (roleP.ok) {
      const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
      o.mesure("s40_projekte_atteint", nav.ok);
    }

    // (5) Statistik > Rentabilitaet.
    const roleS = await profilWechseln(page, o, "Statistik");
    o.ok(roleS.ok, `role Statistik actif${roleS.ok ? "" : ` — ${roleS.grund}`}`);
    if (roleS.ok) {
      const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      o.mesure("s40_rentab_atteint", nav.ok);
    }

    // (6) Geschaeftsfuehrung > Zahlen-Cockpit.
    const roleC = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(roleC.ok, `role Geschäftsführung actif${roleC.ok ? "" : ` — ${roleC.grund}`}`);
    if (roleC.ok) {
      const nav = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
      o.mesure("s40_cadenas_atteint", nav.ok);
    }

    // (7) Wochenplan sous Einsatzleitung — mois clos refuse une modif : AUCUN
    // mois n'est clos ce passage (P-A2-* non seme) : lu tel quel.
    const roleE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleE.ok, `role Einsatzleitung actif${roleE.ok ? "" : ` — ${roleE.grund}`}`);
    if (roleE.ok) {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.mesure("s40_wochenplan_atteint", nav.ok);
    }

    // (8) Verlauf.
    const roleA = await profilWechseln(page, o, "Administrator");
    if (roleA.ok) {
      const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.mesure("s40_verlauf_atteint", nav.ok);
    }

    o.mesure("s40_bilan", {
      note: "S40 consomme le sol P-A2-* de S21-S39 (19 scenarios d'un autre lot d'auteur, hors budget de cette voie3=S40-S42) : "
        + "les cellules 'Lohn' (5 Freigaben au centime), 'Abwesenheit' (compteurs geles), 'Anträge' (0 offen), 'Nachweis/LN' "
        + "(verrou pose sur 4 LN reels), 'Notifications' (4 cloches nominatives), 'Rôles & droits' (refus mois clos EFFECTIF) "
        + "et les deux verrous ordonnes ne sont donc PAS lues ce passage (aucun mois n'est clos sur des hommes reels, aucune "
        + "Freigabe possible sans troupe). Les portes STRUCTURELLES (boutons Freigeben/Monat schließen/DATEV, ecrans "
        + "Projekte/Rentabilitaet/Zahlen-Cockpit/Wochenplan/Verlauf) sont lues directement ci-dessus, au bouton, pas en reconnaissance passive.",
    });
  },
};
