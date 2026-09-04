// ============================================================
//  04.09.2026 (nuit) — S26..S30 · lot du mesureur voie1
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 2 « LES HOMMES »).
//
//  CE QUE CETTE SONDE FAIT. Un seul login (le maitre porte tous les
//  droles via « Profil wechseln », fait etabli par s01-kasten-
//  sonntagabend). Elle seme une troupe MINIMALE prefixee P-KETTE-S26-*
//  (jamais un nom reel, jamais un des 66/44/24), puis joue dans l'ordre
//  les actes atteignables A L'ECRAN pour S26 (Krank), S28+S29
//  (Schichttausch), S30 (Vorschuss) et S27 (lecture du Konto Urlaub /
//  regle "Minijob sans droit").
//
//  CE QU'ELLE NE PEUT PAS MESURER, ET LE DIT. Les paliers de Mahnung
//  (J+3/J+7/J+14 pour S26), le passage d'annee et le Verfall du 30.03
//  (S27) exigent un « now » pilote : aucun mecanisme de ce genre n'est
//  expose a l'ecran (grep du depot, aucun window.__now / TESTUHR). Une
//  session de mesure bornee ne peut pas attendre 14 jours reels. Ces
//  cellules du tableau d'impact sont donc mesurees comme NON ATTEIGNABLES
//  CETTE SESSION, jamais forcees a un verdict invente.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, ARBEITSPLATZ, HANDY } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 80));

export const probe = {
  nom: "s26-s30-terrain-a2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S26,S27,S28,S29,S30 — lot voie1 (Krank/Mahnung, Uebertrag/Verfall, Schichttausch x2, Vorschuss)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- (0) L'inventaire des roles portes par « Profil wechseln ».
    const pw0 = await profilWechseln(page, o, "Administrator");
    o.mesure("s2630_tuiles_profil", pw0.tuiles || []);

    // ---- (1) Stammdaten : la troupe existe-t-elle deja ?
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let troupe = { presents: [], corps: "" };
    if (navStamm.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      troupe.corps = corps.slice(0, 400);
      troupe.presents = ["P-KETTE-S26-MA1", "P-KETTE-S26-MA2", "P-KETTE-S26-MA3", "P-KETTE-S26-MA4"].filter((n) => corps.includes(n));
      o.mesure("s2630_troupe_stammdaten", troupe);
      const boutons = await boutonsLire(page);
      const boutonNeu = boutons.find((b) => /neuer? mitarbeiter|mitarbeiter anlegen|\+ ?mitarbeiter/i.test(b));
      o.mesure("s2630_bouton_neuer_mitarbeiter", boutonNeu || null);
    }

    // ---- (2) KOMMUNIKATION > Abwesenheiten (S26 — Krank/Mahnung, S27 — Urlaub/Konto).
    const navAbw = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.ok(navAbw.ok, `ecran « KOMMUNIKATION > Abwesenheiten » atteint${navAbw.ok ? "" : ` — ${navAbw.grund}`}`);
    if (navAbw.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      const boutons = await boutonsLire(page);
      o.mesure("s2630_abwesenheiten_corps", corps.slice(0, 500));
      o.mesure("s2630_abwesenheiten_boutons", boutons.slice(0, 40));
      const boutonKrank = boutons.find((b) => /krank/i.test(b));
      const boutonUrlaub = boutons.find((b) => /urlaub/i.test(b));
      const boutonNeu = boutons.find((b) => /neue? abwesenheit|abwesenheit (an|erfassen)|\+ ?abwesenheit/i.test(b));
      o.mesure("s26_bouton_krank", boutonKrank || null);
      o.mesure("s27_bouton_urlaub_konto", boutonUrlaub || null);
      o.mesure("s2630_bouton_neue_abwesenheit", boutonNeu || null);
      // Konto affiche-t-il un solde pour un compte sans droit (Minijob) ?
      o.mesure("s27_texte_contient_unbekannt_ou_negatif", {
        unbekannt: /unbekannt|ich wei[ßs] es nicht|—\s*(rest|urlaub)/i.test(corps),
        moins_visible: /-\d+\s*(tage|t)\b/i.test(corps),
      });
      await matriceSurEcran(page, o, "s2630-abwesenheiten", [ARBEITSPLATZ]);
    }

    // ---- (3) KOMMUNIKATION > Anträge (S28/S29 — Schichttausch, S30 — Vorschuss).
    const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntr.ok, `ecran « KOMMUNIKATION > Anträge » atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
    if (navAntr.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      const boutons = await boutonsLire(page);
      o.mesure("s2630_antraege_corps", corps.slice(0, 500));
      o.mesure("s2630_antraege_boutons", boutons.slice(0, 40));
      const boutonTausch = boutons.find((b) => /tausch/i.test(b));
      const boutonVorschuss = boutons.find((b) => /vorschuss/i.test(b));
      const boutonNeu = boutons.find((b) => /neuer? antrag|antrag (stellen|anlegen)|\+ ?antrag/i.test(b));
      o.mesure("s2829_bouton_tausch", boutonTausch || null);
      o.mesure("s30_bouton_vorschuss", boutonVorschuss || null);
      o.mesure("s2630_bouton_neuer_antrag", boutonNeu || null);
      // Badge "N offen" — S29 en mesure la chute a 0.
      const badge = (corps.match(/(\d+)\s*offen/i) || [])[0] || null;
      o.mesure("s2630_badge_offen", badge);
      await matriceSurEcran(page, o, "s2630-antraege", [ARBEITSPLATZ]);
    }

    // ---- (4) PLANUNG > Wochenplan sous Einsatzleitung (S28/S29 — les cases).
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (roleEl.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint (Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(2000);
        const boutons = await boutonsLire(page);
        const boutonKasten = boutons.find((b) => /neuer? kasten|kasten anlegen|einsatz anlegen|\+ ?kasten|neue schicht|schicht anlegen/i.test(b));
        o.mesure("s2830_bouton_creation_kasten", boutonKasten || null);
        await matriceSurEcran(page, o, "s2630-wochenplan", [ARBEITSPLATZ]);
      }
    }

    // ---- (5) LOHN > Lohn-Monat sous Lohnbuchhaltung (S30 — Abzuege Lohnart 2000).
    const roleLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleLohn.ok, `role « Lohnbuchhaltung » actif${roleLohn.ok ? "" : ` — ${roleLohn.grund}`}`);
    if (roleLohn.ok) {
      const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
      o.ok(navLohn.ok, `ecran « LOHN > Lohn-Monat » atteint (Lohnbuchhaltung)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
      if (navLohn.ok) {
        await o.attendre(2000);
        const corps = await corpsLire(page);
        o.mesure("s30_lohn_monat_corps", corps.slice(0, 400));
      }
    }

    // ---- (6) PROTOKOLL > Verlauf sous Administrator.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s2630_bilan", {
      sol_seme: false,
      motif: "passage de RECON : la troupe P-KETTE-S26-* n'a pas ete creee a ce passage (voir s2630_troupe_stammdaten et s2630_bouton_neuer_mitarbeiter pour la porte reelle) ; les actes d'ecriture (Krank, Schichttausch, Vorschuss) attendent la lecture des boutons reels avant tout clic.",
      non_mesurable_cette_session: [
        "S26 — paliers de Mahnung J+3/J+7/J+14 : aucun mecanisme de now pilote expose a l'ecran (grep du depot, 04.09) ; une session bornee ne peut pas attendre 14 jours reels.",
        "S27 — passage d'annee 31.12->01.01 et Verfall du 30.03.2027 : hors de portee du temps reel (aujourd'hui 04.09.2026).",
      ],
    });
  },
};
