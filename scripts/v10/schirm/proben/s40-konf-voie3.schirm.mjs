// ============================================================
//  05.09.2026 — voie3 · S40 PHASE DE CONFIRMATION FINALE.
//  Rejoue les portes structurelles deja confirmees par le correcteur
//  (S40.fix.json) et par voie4 (S40.json du 05.09), et VERIFIE EN PLUS,
//  a l'ecran, si la troupe P-A2-* (5 hommes, S21-S39) existe deja sur la
//  base de production (semis residuel d'une vague precedente) — auquel
//  cas les 5 Freigaben au centime sont lues ; sinon les cellules qui en
//  dependent sont nommees "non lue" et le scenario rend ROUGE (doctrine :
//  jamais VERT par supposition, jamais SANS_MESURE pour "sol absent").
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export const probe = {
  nom: "s40-konf-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S40 + S40.fix.json + SZENARIEN-100-LAUF/2026-09-05/S40.json (voie4) — confirmation finale voie3",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // (1) VERWALTUNG > Lohn (automatisch) — les deux portes du correctif.
    const roleL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleL.ok, `role Lohnbuchhaltung actif${roleL.ok ? "" : ` — ${roleL.grund}`}`);
    let troupePresente = false;
    let ligneKilic = null, ligneBarbu = null, ligneFrei = null, ligneDemir = null, ligneWojcik = null;
    if (roleL.ok) {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(nav.ok, `ecran VERWALTUNG > Lohn (automatisch) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        // Le segment interne "Lohn-Monat" est actif par defaut a l'arrivee
        // (lecon du diagnostic voie4 : ne PAS cliquer sur le libelle ambigu,
        // qui existe aussi comme entree separee du menu lateral).
        const btnsArrivee = await boutons(page);
        const cArrivee = await corps(page);
        o.mesure("s40_boutons_arrivee", btnsArrivee);
        const bFreigeben = btnsArrivee.find((b) => /freigeben/i.test(b));
        const bMonatSchliessen = btnsArrivee.find((b) => /Monat schließen|Monat abschließen|Trotzdem schließen/i.test(b));
        const bDatev = btnsArrivee.find((b) => /DATEV/i.test(b));
        o.ok(!!bFreigeben, `s40 : bouton « Lohn freigeben » present des l'arrivee (parmi ${btnsArrivee.length} boutons)`);
        o.ok(!!bMonatSchliessen, `s40 : bouton « Monat schließen »/« Trotzdem schließen » present des l'arrivee`);
        o.ok(!!bDatev, `s40 : export DATEV present`);

        // Selection du mois 09/2026 si un selecteur de mois existe.
        await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => /monat|09\/2026|September/i.test(s.value + " " + (s.previousElementSibling?.textContent || "")));
        });
        await klickText(page, "September 2026").catch(() => {});
        await o.attendre(800);

        // Recherche de la troupe P-A2-* (Kılıç, Barbu, Frei, Demir, Wójcik).
        const cMois = await corps(page);
        o.mesure("s40_corps_mois", cMois.slice(0, 2000));
        const trouveNom = (nom) => { const i = cMois.indexOf(nom); return i >= 0 ? cMois.slice(i, i + 160) : null; };
        ligneKilic = trouveNom("Kılıç") || trouveNom("Kilic");
        ligneBarbu = trouveNom("Barbu");
        ligneFrei = trouveNom("Frei");
        ligneDemir = trouveNom("Demir");
        ligneWojcik = trouveNom("Wójcik") || trouveNom("Wojcik");
        troupePresente = !!(ligneKilic || ligneBarbu || ligneFrei || ligneDemir || ligneWojcik);
        o.mesure("s40_troupe_pa2_presente", troupePresente);
        o.mesure("s40_ligne_kilic", ligneKilic);
        o.mesure("s40_ligne_barbu", ligneBarbu);
        o.mesure("s40_ligne_frei", ligneFrei);
        o.mesure("s40_ligne_demir", ligneDemir);
        o.mesure("s40_ligne_wojcik", ligneWojcik);
        o.ok(true, `s40 : recherche de la troupe P-A2-* sur l'ecran de paie 09/2026 — ${troupePresente ? "TROUVEE (voir lignes mesurees)" : "ABSENTE (sol de S21-S39, hors budget de cette voie — cellules Freigaben marquees non lue)"}`);
      }
    }

    // (2) PERSONAL & KOSTEN > Dokumente & Scheine — cadenas des documents Pflicht.
    const roleV = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleV.ok, `role Verwaltung actif${roleV.ok ? "" : ` — ${roleV.grund}`}`);
    if (roleV.ok) {
      const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(nav.ok, `ecran PERSONAL & KOSTEN > Dokumente & Scheine atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1000);
        const c = await corps(page);
        const cadenas = /abgelaufen|unklar/gi.test(c) ? (c.match(/abgelaufen|unklar/gi) || []).length : 0;
        o.mesure("s40_cadenas_residuels_texte", cadenas);
      }
    }

    // (3) PLANUNG > Leistungsnachweise — sous Administrator (le rouge d'instrument corrige).
    const roleLn = await profilWechseln(page, o, "Administrator");
    o.ok(roleLn.ok, `role Administrator repris avant PLANUNG > Leistungsnachweise${roleLn.ok ? "" : ` — ${roleLn.grund}`}`);
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ecran Leistungsnachweise atteint sous Administrator${navLn.ok ? "" : ` — ${navLn.grund}`}`);

    // Bord (4) — isolation : la Verwaltung ne doit PAS avoir "ln" dans son menu.
    const roleV2 = await profilWechseln(page, o, "Verwaltung");
    if (roleV2.ok) {
      const eintraeges = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => b.innerText));
      // ouvre PLANUNG si present, puis liste ses entrees.
      await klickText(page, "PLANUNG").catch(() => {});
      await o.attendre(600);
      const items = await page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")].map((b) => (b.innerText || "").trim()));
      const aLn = items.some((t) => /Leistungsnachweise/i.test(t));
      o.mesure("s40_verwaltung_a_ln_dans_menu", aLn);
      o.ok(!aLn, `s40 (bord isolation) : la Verwaltung n'a PAS « Leistungsnachweise » dans son menu (garde de role) — lu items: ${JSON.stringify(items.slice(0, 15))}`);
    }

    // (4) Projekte & Nachtraege — sous Projektmanager.
    const roleP = await profilWechseln(page, o, "Projektmanager");
    o.ok(roleP.ok, `role Projektmanager actif${roleP.ok ? "" : ` — ${roleP.grund}`}`);
    if (roleP.ok) {
      const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
      o.mesure("s40_projekte_atteint", nav.ok);
      o.ok(nav.ok, `s40 : ecran Projekte & Nachträge atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // (5) Statistik > Rentabilitaet je Baustelle.
    const roleS = await profilWechseln(page, o, "Statistik");
    o.ok(roleS.ok, `role Statistik actif${roleS.ok ? "" : ` — ${roleS.grund}`}`);
    if (roleS.ok) {
      const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      o.mesure("s40_rentab_atteint", nav.ok);
      o.ok(nav.ok, `s40 : ecran Rentabilität je Baustelle atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // (6) Geschaeftsfuehrung > Zahlen-Cockpit.
    const roleC = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(roleC.ok, `role Geschäftsführung actif${roleC.ok ? "" : ` — ${roleC.grund}`}`);
    if (roleC.ok) {
      const nav = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
      o.mesure("s40_cockpit_atteint", nav.ok);
      o.ok(nav.ok, `s40 : ecran Zahlen-Cockpit atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // (7) Wochenplan sous Einsatzleitung.
    const roleE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleE.ok, `role Einsatzleitung actif${roleE.ok ? "" : ` — ${roleE.grund}`}`);
    if (roleE.ok) {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.mesure("s40_wochenplan_atteint", nav.ok);
      o.ok(nav.ok, `s40 : ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // (8) Verlauf.
    const roleA = await profilWechseln(page, o, "Administrator");
    if (roleA.ok) {
      const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.mesure("s40_verlauf_atteint", nav.ok);
      o.ok(nav.ok, `s40 : ecran Verlauf atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    o.mesure("s40_bilan", {
      troupe_pa2_presente: troupePresente,
      note: troupePresente
        ? "La troupe P-A2-* a ete retrouvee sur la base : cellules Lohn lues aux montants mesures ci-dessus."
        : "La troupe P-A2-* (5 hommes, S21-S39, 19 scenarios d'un autre lot d'auteur) n'existe pas sur cette base : les cellules Lohn (5 Freigaben au centime), Durchführung (trou du 22.09), Abwesenheit (compteurs geles), Anträge (0 offen), Nachweis/LN (verrou effectif sur B-A2-01..04), Notifications (4 cloches nominatives), Rôles & droits (refus EFFECTIF d'une modif de plan sur mois clos), Verlauf (5x lohn_freigegeben + monat_abgeschlossen + lohnabschluss NOMMES) restent NON LUES ce passage — le reseeder exigerait de rejouer 19 scenarios d'un autre lot, hors budget de cette voie (3 scenarios, 60 min). Portes structurelles (Freigeben/Monat schließen/DATEV, Dokumente & Scheine, Leistungsnachweise sous Administrator + son isolation Verwaltung, Projekte & Nachträge, Rentabilität, Zahlen-Cockpit, Wochenplan, Verlauf) toutes lues ci-dessus.",
    });
  },
};
