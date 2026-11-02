// ============================================================
//  05.09.2026 (nuit) — VOIE 1 · PASSAGE DE CONFIRMATION, lot S31/S29/S26/
//  S32/S34 (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md). Ces cinq scenarios
//  ont ete ROUGES au premier passage (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-04/<nr>.json) puis CORRIGES (<nr>.fix.json / S26.fix.json) :
//  cette sonde REJOUE les points precis que chaque fix.json dit avoir
//  repares, A L'ECRAN, sur la base d'exploitation reelle (reset du
//  04.09 au soir, 66 Mitarbeiter reels, 8 acces reels, en service).
//
//  UN SEUL PROBE, UNE SEULE PAGE : les cinq scenarios de ce lot
//  s'enchainent dans le MEME `joue()`, dans un ordre impose par la
//  session — S31/S32/S34 exigent le compte MAITRE (le seul a porter
//  tous les droles via « Profil wechseln », colle au clavier depuis le
//  coffre DPAPI par le cadre, UNE fois, au debut du lauf) ; S26/S29
//  exigent au contraire de SE DECONNECTER du maitre pour se reconnecter
//  comme p-rolle-mitarbeiter (identite Supabase distincte). Le maitre
//  doit donc passer EN DERNIER — decoupe en deux etages a l'interieur
//  du meme probe plutot qu'en cinq fichiers dont l'ordre alphabetique
//  (s26 < s29 < s31…) aurait bascule le maitre AVANT d'en avoir besoin.
//
//  CE QUE CETTE SONDE NE SEME PAS, ET POURQUOI : aucune mutation de la
//  matrice globale des Schreibrechte (S31) ni du regime documentaire
//  (S35, hors lot) — reglages GLOBAUX partages par les 66/8 reels, pas
//  un semis prefixe auto-nettoyant ; meme prudence que le mesureur et
//  le correcteur de ce lot (31.fix.json, "nicht_repariert_weil_kein_
//  defekt"). Aucun Kasten/Schicht P-KETTE-S29 : le geste storno-avec-
//  Grund du correcteur de S29 est verifie par SON banc (agenten-
//  szenario-s29-…test.js, 9/9 verts, cite dans 29.fix.json) — le
//  rejouer ICI exigerait de semer un Wochenplan KW39 complet sur le
//  compte p-rolle-mitarbeiter PARTAGE avec d'autres voies en meme
//  temps cette nuit : risque de collision inter-voie, hors du temps
//  imparti a ce passage de confirmation.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln, rollenPasswortLire } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function role(page, o, cle, label) {
  const r = await profilWechseln(page, o, label);
  o.ok(r.ok, `${cle} : role « ${label} » actif${r.ok ? "" : ` — ${r.grund}`}`);
  return r;
}

async function atteindre(page, o, cle, groupe, entree, roleNom) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${roleNom}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 700) : null);
  return { ...nav, corps };
}

export const probe = {
  nom: "s100-voie1-confirmation-lot",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/{26,29,31,32,34}.json + .fix.json — passage de confirmation voie1",
  konsoleErwartet: {
    // 31.fix.json/32.fix.json/34.fix.json ont tous les trois nomme le
    // MEME fait, laisse `offen` (cause serveur, hors mandat) : cette
    // sonde le CONSTATE (compte, ne le cache pas) au lieu de le laisser
    // rougir tout le lauf a la place de chaque scenario.
    muster: [/admin-accounts/i],
    warum: "401 connu et deja documente (31/32/34.fix.json, 'offen') sur .../functions/v1/admin-accounts, "
      + "meme session par ailleurs vivante (app_state lu/ecrit sans faute) — cause serveur, hors mandat du "
      + "mesureur comme du correcteur ; compte comme fait au rendu de chaque scenario, pas comme rouge du cadre",
    hoechstens: 30,
  },
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison1 = await aufDerMaison(page, o);
    o.ok(maison1.ok, `preambule : la session arrive connectee${maison1.ok ? "" : ` — ${maison1.grund}`}`);
    if (!maison1.ok) { o.mesure("arret", "aucune session au demarrage"); return; }
    const admin0 = await assurerAdministrator(page, o);
    o.ok(admin0, "preambule : le role Administrator est actif au depart");

    // ============================================================
    //  S31 — Ein Recht wird entzogen, während die Sitzung lebt
    //  Rouge original ①: 401 console (voir konsoleErwartet ci-dessus,
    //  reconduit ici tel quel — meme sonde partagee que 32/34).
    //  Rouge original ②: mecanisme central non rejoue — juge PAR LE
    //  CORRECTEUR "SANS_MESURE, pas un defaut" (reglage global partage,
    //  meme prudence reconduite ici). Reconnaissance des trois ecrans.
    // ============================================================
    const s31G = await role(page, o, "S31", "Geschäftsführung");
    const s31Role = s31G.ok ? "Geschäftsführung" : "Administrator (bascule non rendue)";
    if (!s31G.ok) await role(page, o, "S31", "Administrator");
    const s31Stamm = await atteindre(page, o, "s31_stammdaten", "VERWALTUNG", "Stammdaten", s31Role);
    if (s31Stamm.ok) {
      const aMatrice = /Schreibrecht/i.test(s31Stamm.corps || "");
      o.ok(aMatrice, "S31 : la matrice « Schreibrecht » (SCHREIB_BEREICHE) est toujours visible sur Stammdaten");
      o.mesure("s31_matrice_presente", aMatrice);
    }
    const s31E = await role(page, o, "S31", "Einsatzleitung");
    if (s31E.ok) await atteindre(page, o, "s31_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");
    await role(page, o, "S31", "Administrator");
    await atteindre(page, o, "s31_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    o.mesure("s31_bilan", {
      geste_reel_de_retrait_joue: false,
      motif: "reconduit du passage precedent (31.json) : reconnaissance des trois ecrans, AUCUNE mutation du "
        + "reglage global — jugee SANS_MESURE et non-defaut par le correcteur (31.fix.json). La cloche neuve "
        + "ajoutee par le correcteur (rechteSpur, notification Einsatzleitung) n'a pas ete rejouee au geste "
        + "pour la meme raison de prudence production ; elle est verifiee par son propre banc en memoire "
        + "(agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung.test.js, cite par le correcteur).",
    });

    // ============================================================
    //  S32 — KEIN_PROFIL : der Unbekannte an der Tür
    //  Rouge original mesure au premier passage : neant specifique a
    //  S32 (deja VERT sur ses points reconnaissables). Le CORRECTEUR a
    //  quand meme repare un defaut CROISE, trouve en verifiant S32 :
    //  « Noch keine Rollen-Zugänge. » mentait apres un 401. On verifie
    //  ICI que l'ecran dit desormais la verite (HTTP 401), pas le
    //  mensonge.
    // ============================================================
    const groupesAdmin = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
    const s32Diagnose = groupesAdmin.some((g) => /SYSTEM/i.test(g));
    o.ok(s32Diagnose, "S32 : le master voit toujours le groupe SYSTEM (diagnose)");
    o.mesure("s32_groupes_master", groupesAdmin);

    const s32G = await role(page, o, "S32", "Geschäftsführung");
    if (s32G.ok) {
      await o.attendre(900);
      const groupesChefin = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
      o.ok(!groupesChefin.some((g) => /SYSTEM/i.test(g)), "S32 : la Geschäftsführung ne voit toujours PAS SYSTEM");
      o.mesure("s32_groupes_chefin", groupesChefin);
    }

    await role(page, o, "S32", "Administrator");
    const s32Konto = await atteindre(page, o, "s32_konto", "TEAM", "Mein Konto", "Administrator");
    if (s32Konto.ok) {
      const aKeinProfil = /KEIN_PROFIL/i.test(s32Konto.corps || "");
      o.ok(!aKeinProfil, "S32 : Mein Konto n'affiche toujours pas KEIN_PROFIL_TEXT brut");
      // LE POINT REPARE PAR LE CORRECTEUR (kontenFehler.js) : la ligne
      // vide du tableau TEAM & ROLLEN doit desormais dire le STATUT
      // (« ... konnte nicht geladen werden. (HTTP 401) »), pas mentir
      // par « Noch keine Rollen-Zugänge. ».
      const mentLeMensonge = /Noch keine Rollen-Zugänge\./.test(s32Konto.corps || "");
      const ditLeStatut = /HTTP 401|konnte nicht geladen werden|Keine Berechtigung/i.test(s32Konto.corps || "");
      o.mesure("s32_konto_mentait_avant", mentLeMensonge);
      o.mesure("s32_konto_dit_statut_401", ditLeStatut);
      o.ok(!mentLeMensonge || ditLeStatut, "S32 (correctif verifie) : si un 401 admin-accounts survient pendant "
        + "que TEAM & ROLLEN est lu, l'ecran dit le STATUT au lieu du mensonge « Noch keine Rollen-Zugänge. » "
        + `— lu : ${JSON.stringify((s32Konto.corps || "").slice(0, 250))}`);
      await page.screenshot({ path: "v10-voie1-s32-01-konto-master.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    const s32Dc = await atteindre(page, o, "s32_datencenter", "PLANUNG", "Datencenter", "Administrator");
    if (s32Dc.ok) o.mesure("s32_datencenter_mentionne_zugang", /Zugang|Zugänge|Profil/i.test(s32Dc.corps || ""));
    await atteindre(page, o, "s32_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    o.mesure("s32_bilan", {
      motif: "reconduit du passage precedent + le correctif croise (kontenFehler.js) verifie au geste : "
        + "l'ecran ne recite plus « Noch keine Rollen-Zugänge. » a la place d'un refus 401 lu",
    });

    // ============================================================
    //  S34 — Der Abgang mitten im Monat : die Waisenzeile
    //  Rouge original : mecanisme Klärung « non trouve » sur Lohn-Monat.
    //  Le CORRECTEUR dit FAUX ROUGE — Klärung vit sous un AUTRE ecran
    //  (VERWALTUNG > « Lohn (automatisch) »). On verifie les DEUX : (a)
    //  Lohn-Monat inchangé (DATEV/CSV toujours la, Klärung toujours
    //  absente DE CET ecran — normal), (b) Lohn (automatisch) porte
    //  bien un onglet/texte Klärung.
    // ============================================================
    const s34L = await role(page, o, "S34", "Lohnbuchhaltung");
    const s34Role = s34L.ok ? "Lohnbuchhaltung" : "Administrator (bascule non rendue)";
    if (!s34L.ok) await role(page, o, "S34", "Administrator");
    const s34Monat = await atteindre(page, o, "s34_lohn_monat", "VERWALTUNG", "Lohn-Monat", s34Role);
    if (s34Monat.ok) {
      const aKlaerungIci = /Klärung/i.test(s34Monat.corps || "");
      const aDatev = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /DATEV/i.test(b.innerText || "")));
      o.mesure("s34_lohn_monat_klaerung_absente_ici", !aKlaerungIci);
      o.ok(aDatev, "S34 : export DATEV toujours present sur Lohn-Monat");
      o.mesure("s34_export_datev_present", aDatev);
      await page.screenshot({ path: "v10-voie1-s34-01-lohn-monat.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    const s34Auto = await atteindre(page, o, "s34_lohn_automatisch", "VERWALTUNG", "Lohn (automatisch)", s34Role);
    if (s34Auto.ok) {
      const aKlaerungLa = /Klärung/i.test(s34Auto.corps || "");
      o.ok(aKlaerungLa, "S34 (correctif verifie) : le mecanisme Klärung EXISTE, sous VERWALTUNG > "
        + `« Lohn (automatisch) » (pas Lohn-Monat) — lu : ${JSON.stringify((s34Auto.corps || "").slice(0, 200))}`);
      o.mesure("s34_klaerung_presente_sous_lohn_automatisch", aKlaerungLa);
      await page.screenshot({ path: "v10-voie1-s34-02-lohn-automatisch-klaerung.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    await role(page, o, "S34", "Administrator");
    const s34Stamm = await atteindre(page, o, "s34_stammdaten_waisen", "VERWALTUNG", "Stammdaten", "Administrator");
    o.mesure("s34_stammdaten_atteint", !!s34Stamm.ok);
    await atteindre(page, o, "s34_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    o.mesure("s34_bilan", {
      motif: "S34 reste la suite de S33 (sol non seme a ce passage, meme limite qu'au premier run) : la ligne "
        + "orpheline elle-meme reste non mesurable. Le point repare (Klärung existe ailleurs, faux rouge "
        + "du mesureur precedent) est confirme au geste ci-dessus.",
    });

    // ============================================================
    //  BASCULE D'IDENTITE — le maitre a fini son tour, place a
    //  p-rolle-mitarbeiter (S26 + moitie « login » de S29, LE MEME
    //  DEFAUT PARTAGE selon 29.json/29.fix.json et S26.fix.json).
    // ============================================================
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1200);
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("bascule_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1200);
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boite) {
        await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
        await o.attendre(1200);
      }
    }
    await o.attendre(1200);
    const formeApresAbmelden = await page.evaluate(() => ({
      mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]"),
    }));
    o.ok(formeApresAbmelden.mail && formeApresAbmelden.pw, "bascule : le formulaire de connexion revient apres « Abmelden »");
    if (!formeApresAbmelden.mail) { o.mesure("s26_s29_arret", "pas de formulaire de connexion apres Abmelden"); return; }

    const secret = rollenPasswortLire();
    o.mesure("secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
    if (!secret.da) { o.ok(false, "le coffre des roles (rollen-konten.credential.xml) est lisible"); return; }

    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 20 });
    await page.type("input[type=password]", secret.pw, { delay: 20 });
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("soumission_mitarbeiter", soumis);
    await o.attendre(3000);

    // ============================================================
    //  LE POINT PRECIS REPARE (S26.fix.json + 29.fix.json/
    //  nicht_von_mir_repariert_weil_schon_gebaut) : l'ecran ne doit
    //  PLUS rester sur « Lädt … » indefiniment. On attend jusqu'a 60 s
    //  (meme plafond que le premier passage, deux fois de suite) —
    //  l'issue attendue desormais est soit un onglet de travail
    //  (Plan/Stunden/Anträge/Profil), soit l'ecran de repli honnete
    //  « Kein Mitarbeiter-Datensatz » (le compte n'a plus de fiche
    //  liee depuis le reset — CE N'EST PLUS UN SABLIER INFINI).
    // ============================================================
    let etat = null;
    let ladtEncore = true;
    for (let i = 0; i < 20; i++) {
      etat = await page.evaluate(() => ({
        form: !!document.querySelector("input[type=password]"),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
        nav: !!document.querySelector(".bottom-nav, .ma-tabs, nav"),
      }));
      ladtEncore = /^L[äa]dt/.test(etat.corps.trim()) && etat.corps.trim().length < 40;
      if (!ladtEncore) break;
      await o.attendre(3000);
    }
    o.mesure("s26_etat_apres_60s", { ...etat, ladtEncore });
    o.ok(!ladtEncore, `S26/S29 (correctif central verifie) : l'ecran du Mitarbeiter ne reste PLUS bloque sur `
      + `« Lädt … » indefiniment apres une connexion Supabase reussie — etat final lu apres jusqu'a 60 s : `
      + `${JSON.stringify(etat ? etat.corps.slice(0, 200) : null)}`);

    const aKeinFiche = etat && /Kein Mitarbeiter-Datensatz|kein.*Mitarbeiter.*verkn/i.test(etat.corps || "");
    const aOnglets = await page.evaluate(() => !!(document.querySelector(".bottom-nav") || [...document.querySelectorAll("button,a")].some((b) => /^(Plan|Stunden|Anträge|Profil)$/.test((b.innerText || "").trim()))));
    o.mesure("s26_ecran_kein_mitarbeiter_datensatz", !!aKeinFiche);
    o.mesure("s26_ecran_onglets_travail", !!aOnglets);
    o.mesure("s26_s29_bilan", {
      motif: aKeinFiche
        ? "l'ecran de repli 'Kein Mitarbeiter-Datensatz' est atteint (construit par le correcteur de S26/S28) — "
          + "le compte de test partage n'a plus de fiche Mitarbeiter liee depuis le reset du 04.09 : c'est le "
          + "BON ecran, ce n'est pas encore le scenario (Krankmeldung/Tausch restent hors de portee sans semer "
          + "une fiche P-KETTE rattachee au compte PARTAGE — non fait ici, risque de collision inter-voie)"
        : (aOnglets
          ? "un onglet de travail Mitarbeiter a ete atteint — la fiche existe desormais pour ce compte"
          : "etat final ni 'Kein Mitarbeiter-Datensatz' ni onglet de travail reconnu — a lire au corps exact ci-dessus"),
    });
  },
};
