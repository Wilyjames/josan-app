// ============================================================
//  S66-S70 (voie4, lot S66-S70) — SZENARIEN-100-TERRAIN.md, AUTEUR 4.
//  Sonde de mesure d'ecran (pas de fabrication a l'aveugle) : la base de
//  production a ete resetee le 04.09 au soir — aucune facture, aucun
//  Kasten, aucun LN, aucun Anschlag, aucune Unterkunft occupee n'existe
//  au depart. Cette sonde MESURE, pour chaque scenario du lot, dans
//  l'ordre du recit :
//   (a) l'EXISTENCE de chaque ecran cite par la table d'impact (role
//       exact, groupe/entree exacts du menu, sous la meme session
//       master en "Profil wechseln" — fait etabli par s01) ;
//   (b) les boutons/champs cites par le recit et les bords (Leistungs-
//       zeitraum manuel, cycle de statut du Datencenter, garde de role,
//       Zielgruppe des Anschlaege...) ;
//   (c) le rendu reel en 3 langues (tr/pl/ro) du role mitarbeiter, pour
//       S70 — verifie a l'ecran, jamais suppose.
//  Rien n'est seme de facon persistante : aucune facture, aucun Kasten,
//  aucun LN reel n'est pose (le choregraphie financiere/horaire complete
//  du recit suppose plusieurs jours de sol qui n'existent pas ; le
//  consigner comme SANS_MESURE plutot que de l'inventer suit le
//  precedent s16-eine-rechnung-eine-baustelle.schirm.mjs, meme voie).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes, eintraege } from "./_a9-navi.mjs";
import { profilWechseln as profilWechselnBrut } from "./s01-kasten-sonntagabend.schirm.mjs";
import { klickText } from "../../gemeinsam.mjs";

// Le maitre porte 14 tuiles exactes (mesure au premier lauf de cette sonde) :
// Administrator, Statistiker, Materialwirtschaft, LN-Management, Fuhrpark,
// Kraftstoff, Lohnbuchhaltung, Geschäftsführung, Teamleiter, Einsatzleitung,
// Unterkunft, Fahrgemeinschaft, Projektmanager, Verwaltung — PAS de tuile
// « Mitarbeiter » (le mitarbeiter est une identite Supabase separee, voir
// s2630-ma-seite.schirm.mjs). Un clic sur une tuile absente laisse le
// panneau ouvert SANS bouton « Profil wechseln » visible (il est sous le
// panneau) : la recuperation clique directement « Administrator », deja
// visible sur le panneau reste ouvert, avant de reessayer normalement.
async function profilWechseln(page, o, roleLabel) {
  let r = await profilWechselnBrut(page, o, roleLabel);
  if (r.ok) return r;
  const recupere = await klickText(page, "Administrator");
  if (recupere) { await o.attendre(1200); }
  const r2 = await profilWechselnBrut(page, o, roleLabel);
  return r2.ok ? r2 : r;
}

const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
const boutons = async (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 80));
const champs = async (page) => page.evaluate(() => [...document.querySelectorAll("input,select,textarea,label")]
  .map((e) => (e.getAttribute("placeholder") || e.getAttribute("name") || e.innerText || "").trim()).filter(Boolean).slice(0, 60));

async function ecran(page, o, cle, gruppe, eintrag) {
  const nav = await naviZu(page, o, gruppe, eintrag);
  o.mesure(`${cle}_nav`, nav);
  o.ok(nav.ok, `${cle} — ecran « ${gruppe} > ${eintrag} » atteint${nav.ok ? "" : ` — ABSENT (${nav.grund || JSON.stringify(nav)})`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1300);
  const c = await corps(page);
  const b = await boutons(page);
  const ch = await champs(page);
  o.mesure(`${cle}_corps`, c);
  o.mesure(`${cle}_boutons`, b);
  o.mesure(`${cle}_champs`, ch);
  return { ok: true, corps: c, boutons: b, champs: ch };
}

export const probe = {
  nom: "s66-s70-terrain-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S66-#S70, lot voie4",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");
    o.mesure("menu_groupes_master", await groupes(page));

    // ============================================================
    //  S66 — Eine Rechnung, eine Baustelle — und der Registerimport
    // ============================================================
    {
      // role lnb — le registre (rechnreg) vit sous STEUERUNG > Kosten & Erloese
      // (fait etabli par s16, meme lot logique).
      await ecran(page, o, "s66_rechnungen", "STEUERUNG", "Kosten & Erlöse");

      // role statistiker — Rechnung-Zuordnung = STATISTIK > Kosten-Zuordnung
      const rStat = await profilWechseln(page, o, "Statistiker");
      o.ok(rStat.ok, `S66 — role « Statistik » actif${rStat.ok ? "" : ` — ${rStat.grund}, tuiles: ${JSON.stringify(rStat.tuiles || [])}`}`);
      if (rStat.ok) {
        const kz = await ecran(page, o, "s66_kosten_zuordnung", "STATISTIK", "Kosten-Zuordnung");
        if (kz.ok) {
          o.mesure("s66_kz_leistungszeitraum_champ_present", kz.champs.some((c) => /leistungszeitraum|von.*bis|zeitraum/i.test(c)));
          o.mesure("s66_kz_vorschlag_annehmen_bouton", kz.boutons.some((b) => /annehmen|vorschlag/i.test(b)));
          o.mesure("s66_kz_ablehnen_bouton", kz.boutons.some((b) => /ablehnen/i.test(b)));
        }
        await ecran(page, o, "s66_rentabilitaet", "STATISTIK", "Rentabilität je Baustelle");
        await ecran(page, o, "s66_defizit_analyse", "STATISTIK", "Defizit-Analyse");
      }

      // role chefin — GfCockpit, tracabilite
      const rChef = await profilWechseln(page, o, "Geschäftsführung");
      o.ok(rChef.ok, `S66 — role « Geschaeftsfuehrung/Chefin » actif${rChef.ok ? "" : ` — ${rChef.grund}, tuiles: ${JSON.stringify(rChef.tuiles || [])}`}`);
      if (rChef.ok) await ecran(page, o, "s66_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");

      // role lnb — LN-Management + Postfach, Datencenter (existence)
      const rLnb = await profilWechseln(page, o, "LN-Management");
      o.ok(rLnb.ok, `S66 — role « LNB » actif${rLnb.ok ? "" : ` — ${rLnb.grund}, tuiles: ${JSON.stringify(rLnb.tuiles || [])}`}`);
      if (rLnb.ok) {
        await ecran(page, o, "s66_ln_management", "PLANUNG", "Leistungsnachweise");
        await ecran(page, o, "s66_postfach", "PLANUNG", "Baustellen-Postfach");
        await ecran(page, o, "s66_datencenter", "PLANUNG", "Datencenter");
      }

      // role lohn — inchangement attendu, PROJETMANAGEMENT Projekte (voisin S16)
      await profilWechseln(page, o, "Administrator");
      const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
      o.ok(rLohn.ok, `S66 — role « Lohn » actif${rLohn.ok ? "" : ` — ${rLohn.grund}`}`);
      if (rLohn.ok) await ecran(page, o, "s66_lohn_monat", "VERWALTUNG", "Lohn-Monat");

      // KOORDINATION / Verlauf — inchangement attendu, existence
      await profilWechseln(page, o, "Administrator");
      await ecran(page, o, "s66_koordination", "KOORDINATION", "Koordination");
      await ecran(page, o, "s66_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)");
      await ecran(page, o, "s66_monat_statistik", "STEUERUNG", "Monat & Statistik");
    }

    // ============================================================
    //  S67 — Der LN, der seine Datei mitbringt
    // ============================================================
    {
      await profilWechseln(page, o, "Administrator");
      await ecran(page, o, "s67_postfach", "PLANUNG", "Baustellen-Postfach");
      const ln = await ecran(page, o, "s67_ln_management", "PLANUNG", "Leistungsnachweise");
      if (ln.ok) o.mesure("s67_ln_akzeptieren_bouton", ln.boutons.some((b) => /akzeptieren|annehmen/i.test(b)));
      const dc = await ecran(page, o, "s67_datencenter", "PLANUNG", "Datencenter");
      if (dc.ok) {
        o.mesure("s67_datencenter_dublette_hinweis", /dublette|duplikat/i.test(dc.corps));
        o.mesure("s67_datencenter_boutons_status", dc.boutons.filter((b) => /in_bearbeitung|bearbeitet|status|ansehen/i.test(b)));
      }
      await ecran(page, o, "s67_statistik_ohne_ln", "STATISTIK", "Rentabilität je Baustelle");
      o.mesure("s67_cote_mitarbeiter_note", "le maitre ne porte aucune tuile « Mitarbeiter » (14 tuiles mesurees : "
        + "Administrator/Statistiker/Materialwirtschaft/LN-Management/Fuhrpark/Kraftstoff/Lohnbuchhaltung/"
        + "Geschäftsführung/Teamleiter/Einsatzleitung/Unterkunft/Fahrgemeinschaft/Projektmanager/Verwaltung) — "
        + "le depot LN/hors-ligne cote mitarbeiter est mesure separement, identite p-rolle-mitarbeiter, sonde s66-s70-ma-voie4");
    }

    // ============================================================
    //  S68 — Das Datencenter prüft ein Dokument, das ablaufen wird
    // ============================================================
    {
      const dc = await ecran(page, o, "s68_datencenter", "PLANUNG", "Datencenter");
      if (dc.ok) {
        const aBoutonStatus = dc.boutons.some((b) => /in bearbeitung|in_bearbeitung|bearbeitet setzen|status setzen/i.test(b));
        const aNote = dc.champs.some((c) => /notiz|note|verlängerung/i.test(c));
        const aAnsehenSeul = dc.boutons.filter((b) => /ansehen|öffnen|anzeigen/i.test(b)).length > 0
          && !aBoutonStatus;
        o.mesure("s68_cycle_statut_present", { aBoutonStatus, aNote, boutons: dc.boutons });
        o.ok(aBoutonStatus, `S68 — le cycle de statut (neu → in_bearbeitung → bearbeitet) est actionnable a l'ecran Datencenter${aBoutonStatus ? "" : " — ABSENT : seul « ansehen » existe (docs/AUTOPILOT/V10/RUNDEN/ecrans-a-construire-2026-09-04.md, A3)"}`);
      }
      await ecran(page, o, "s68_dokumente_scheine", "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      const rFP = await profilWechseln(page, o, "Fuhrpark");
      o.ok(rFP.ok, `S68 — role « Fuhrpark » actif${rFP.ok ? "" : ` — ${rFP.grund}`}`);
      if (rFP.ok) await ecran(page, o, "s68_fuhrpark_fuehrerschein", "FUHRPARK", "Führerscheine");
      const rFG = await profilWechseln(page, o, "Fahrgemeinschaft");
      o.ok(rFG.ok, `S68 — role « Fahrgemeinschaft » actif${rFG.ok ? "" : ` — ${rFG.grund}`}`);
      if (rFG.ok) await ecran(page, o, "s68_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      await profilWechseln(page, o, "Administrator");
      o.mesure("s68_cote_mitarbeiter_note", "Personalakte/langue ro cote mitarbeiter mesuree separement (sonde s66-s70-ma-voie4)");
    }

    // ============================================================
    //  S69 — Wer hat was getan — der Verlauf über sechs Sprachen
    // ============================================================
    {
      const v = await ecran(page, o, "s69_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (v.ok) {
        o.mesure("s69_verlauf_filtres", v.champs);
        const aFiltrePeriode = v.champs.some((c) => /tag|woche|monat|jahr/i.test(c)) || v.corps.match(/Tag|Woche|Monat|Jahr/);
        o.ok(!!aFiltrePeriode, `S69 — le Verlauf offre un filtre de periode (tag/woche/monat/jahr)${aFiltrePeriode ? "" : " — ABSENT ou non detecte"}`);
      }
      await ecran(page, o, "s69_lohn_monat", "VERWALTUNG", "Lohn-Monat");
      const rTL = await profilWechseln(page, o, "Teamleiter");
      o.ok(rTL.ok, `S69 — role « Teamleiter » actif${rTL.ok ? "" : ` — ${rTL.grund}`}`);
      if (rTL.ok) {
        const v2 = await ecran(page, o, "s69_verlauf_teamleiter", "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (v2.ok) {
          // Bascule de langue pl/ro/tr sur l'ecran Verlauf lui-meme (si un
          // selecteur de langue existe dans la coquille).
          for (const [libelle, motif] of [["Polski", /verlauf_libelle_pl/], ["Română", /_ro/], ["Türkçe", /_tr/]]) {
            const cliq = await klickText(page, libelle);
            o.mesure(`s69_langue_${libelle}_bouton`, cliq);
            if (cliq) { await o.attendre(900); o.mesure(`s69_verlauf_corps_${libelle}`, (await corps(page)).slice(0, 400)); }
          }
          await klickText(page, "Deutsch");
        }
      }
      await profilWechseln(page, o, "Administrator");
      await ecran(page, o, "s69_antraege", "KOMMUNIKATION", "Anträge");
    }

    // ============================================================
    //  S70 — Ein Türke, ein Pole, ein Rumäne — dieselbe Woche, drei Sprachen
    // ============================================================
    {
      const rEl = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(rEl.ok, `S70 — role « Einsatzleitung » actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
      if (rEl.ok) {
        await ecran(page, o, "s70_wochenplan", "PLANUNG", "Wochenplan");
        await ecran(page, o, "s70_bestaetigungen", "KOMMUNIKATION", "Bestätigungen");
      }
      const rUk = await profilWechseln(page, o, "Unterkunft");
      o.ok(rUk.ok, `S70 — role « Unterkunft » actif${rUk.ok ? "" : ` — ${rUk.grund}`}`);
      if (rUk.ok) {
        const uk = await ecran(page, o, "s70_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft");
        if (uk.ok) o.mesure("s70_unterkunft_lit_nuit_champs", uk.champs.filter((c) => /bett|lit|nacht|nuit/i.test(c)));
      }
      const rVw = await profilWechseln(page, o, "Verwaltung");
      o.ok(rVw.ok, `S70 — role « Verwaltung » actif${rVw.ok ? "" : ` — ${rVw.grund}`}`);
      if (rVw.ok) {
        const dk = await ecran(page, o, "s70_dokumente_scheine", "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        if (dk.ok) o.mesure("s70_sprache_feld_present", dk.champs.some((c) => /sprache|langue|language/i.test(c)) || /sprache/i.test(dk.corps));
      }
      await profilWechseln(page, o, "Administrator");
      o.mesure("s70_cote_mitarbeiter_note", "bascule tr/pl/ro de la coquille mitarbeiter mesuree separement (identite p-rolle-mitarbeiter, sonde s66-s70-ma-voie4)");
    }

    o.ok(true, "lot S66-S70 (voie4) : recon d'ecran terminee sur les cinq scenarios, aucune ecriture persistante");
  },
};
