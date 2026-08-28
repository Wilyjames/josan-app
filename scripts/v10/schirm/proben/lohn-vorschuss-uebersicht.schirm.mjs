// ============================================================
//  SCHIRM · R01 · A15 (SES CLAUSES DU WORTLAUT) — Wortlaut 96 et 114 :
//  les Vorschüsse sont visibles ET cohérents entre l'écran Anträge et
//  l'Übersicht du Lohn-Manager, et la décision reste réservée à la
//  GF/au Teamleiter.
//
//  ORIGINE :
//    (96)  « URLAUB & VORSCHUSS : VISIBLES DE VERWALTUNG/EINSATZPLANUNG/
//           LOHN — LA DÉCISION APPARTIENT À LA GF OU AU TEAMLEITER. »
//           SonstigeAntraegeBereich.jsx l.102-104 : un rôle qui VOIT le
//           Vorschuss mais ne peut pas décider lit « ⏳ Entscheidung:
//           Geschäftsführung / Teamleiter » au lieu des boutons.
//    (114) « LES VORSCHÜSSE RETOMBENT CHEZ LE LOHN — AVEC ÜBERSICHT. »
//           LohnabzuegeTab.jsx l.194-279 : section « VORSCHÜSSE —
//           ÜBERSICHT & ABZUG AM 15. », colonnes Mitarbeiter / Betrag /
//           Beantragt am / Genehmigt am / Abzug fällig / Grund /
//           Entschieden von / Status ; les genehmigt portent
//           « ✓ abzuziehen » (ou « ⚠ überfällig »), les beantragt
//           « ⏳ wartet auf Entscheidung ».
//
//  CE QUE LA SONDE PROUVE (LECTURE SEULE — Wortlaut 174 : les 69
//  salariés réels et leurs demandes ne sont JAMAIS touchés, seulement
//  LUS) :
//    · les deux sections se RENDENT, avec leur titre et leurs colonnes
//      exactes (le code cité ci-dessus, à l'écran) ;
//    · UN SEUL CHIFFRE SUIVI DE BOUT EN BOUT (doctrine A2) : le nombre
//      de Vorschüsse « offen » sur l'écran Anträge (ANTRAG_ERLEDIGT =
//      abgelehnt/abgezogen/umgesetzt exclus, logic.js l.60-67) doit
//      égaler, dans l'Übersicht du Lohn, le total des lignes MOINS
//      celles dont le statut est déjà clos (chip « abgezogen » ou
//      « abgelehnt ») — même source (sonstige_antraege), deux écrans,
//      un seul compte ;
//    · le rôle connecté (Administrator/master) EST décideur
//      (kannBearbeiten inclut "master", logic.js l.156-163) : la sonde
//      NE PEUT DONC PAS prouver la branche « voir sans décider » du
//      n°96 (le texte « Entscheidung: Geschäftsführung / Teamleiter »)
//      — ce reste est déposé en clair, pas caché.
//
//  CE QUE LA SONDE NE PROUVE PAS (piste écrite, pas un défaut) : le
//  CYCLE DE VIE complet d'un Vorschuss (Antrag déposé par un MA →
//  Genehmigung → coupe au 15) exige de se connecter comme UN Mitarbeiter
//  précis (MaSonstigeAntraege.jsx lit « me », l'identité PIN du MA — pas
//  le compte Administrator/master de la V10) : aucun P-R01-* ne porte de
//  PIN de connexion posé par un tick de ce dossier. Une sonde d'écriture
//  bout-en-bout attend ce geste-là, non fait ici.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

async function versAntraege(page, o) {
  const geste = async () => {
    // Le libellé du menu porte un badge de compte ("Anträge\n1") — jamais
    // une correspondance exacte.
    await klickText(page, "Anträge");
    let pret = false;
    for (let i = 0; i < 12 && !pret; i++) {
      await o.attendre(700);
      pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /VORSCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return pret;
  };
  let ok = await geste();
  if (!ok) ok = await geste();
  return ok;
}

async function versAbzuege(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1200);
    await klickText(page, "Abzüge", { genau: true });
    let pret = false;
    for (let i = 0; i < 12 && !pret; i++) {
      await o.attendre(700);
      pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /VORSCH.*BERSICHT/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return pret;
  };
  let ok = await geste();
  if (!ok) ok = await geste();
  return ok;
}

const lireAntraegeVorschuss = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /VORSCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || "";
  const m = titre.match(/\((\d+)\s/);
  return { titre, offen: m ? Number(m[1]) : null };
});

const lireUebersicht = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /VORSCH.*BERSICHT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || "";
  const heads = [...s.querySelectorAll("table.tbl thead th")].map((th) => th.innerText.trim()).filter(Boolean);
  const zeilen = [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const statusTd = tds[7];
    const chipTxt = statusTd ? statusTd.innerText.trim() : "";
    return { name: (tds[0] || {}).innerText, betrag: (tds[1] || {}).innerText, status_chip: chipTxt };
  });
  const aggregat = (s.querySelector(".sec-h .kf-chip.gruen") || {}).innerText || null;
  return { titre, heads, zeilen, aggregat };
});

export const probe = {
  nom: "lohn-vorschuss-uebersicht",
  braucht: "sitzung",
  origine: "R01 · A15 (Wortlaut 96, 114)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // « Profil wählen » précède TOUJOURS l'écran (aucune mémoire de la
    // dernière session, cf. TEST 46) — le tile « Administrator » (drole
    // master, DROLE_LABEL dans src/lib/roles.js) porte le droit complet,
    // KOMMUNIKATION (Anträge) et VERWALTUNG (Lohn) compris.
    const surProfilwahl = await page.evaluate(() => !!document.querySelector(".pw-h1"));
    if (surProfilwahl) {
      await klickText(page, "Administrator");
      await o.attendre(2000);
    }
    o.mesure("profilwahl_traversee", surProfilwahl);

    // ---------- 1. L'écran Anträge : la section VORSCHÜSSE se rend ----------
    const surAntraege = await versAntraege(page, o);
    o.ok(surAntraege, "l'écran Anträge se rend avec une section VORSCHÜSSE (n°96 : visible)");
    let antraegeVue = null;
    if (surAntraege) {
      antraegeVue = await lireAntraegeVorschuss(page);
      o.mesure("antraege_vorschuss", antraegeVue);
      o.ok(!!antraegeVue && Number.isFinite(antraegeVue.offen),
        `le titre porte un compte « (N offen) » lisible (lu: ${antraegeVue && antraegeVue.titre})`);
    }

    // ---------- 2. Lohn → Abzüge : l'Übersicht se rend avec ses colonnes ----------
    const surAbzuege = await versAbzuege(page, o);
    o.ok(surAbzuege, "l'onglet Abzüge (Lohn automatisch) se rend avec la section VORSCHÜSSE — ÜBERSICHT (n°114)");
    let ubersicht = null;
    if (surAbzuege) {
      ubersicht = await lireUebersicht(page);
      o.mesure("lohn_uebersicht_vorschuss", ubersicht);
      const ATTENDUES = ["Mitarbeiter", "Betrag", "Beantragt am", "Genehmigt am",
        "Abzug fällig (15.)", "Grund", "Entschieden von", "Status"];
      // Les <th> portent un text-transform:uppercase en CSS — innerText
      // rend le texte VISUEL, donc en capitales ; la comparaison ignore la casse.
      const colonnesOk = !!ubersicht && ATTENDUES.every((c, i) => (ubersicht.heads[i] || "").toLowerCase() === c.toLowerCase());
      o.ok(colonnesOk, `les 8 colonnes de l'Übersicht sont exactement celles du n°114 (lu: ${JSON.stringify(ubersicht && ubersicht.heads)})`);
    }

    // ---------- 3. Un seul chiffre, deux écrans (doctrine A2) ----------
    if (antraegeVue && Number.isFinite(antraegeVue.offen) && ubersicht) {
      // Les chips héritent du text-transform:uppercase des <td> — comparer
      // sans tenir compte de la casse (piège déjà payé sur les colonnes).
      const closTxt = (t) => /abgezogen|abgelehnt/i.test(t || "");
      const offenDansUebersicht = ubersicht.zeilen.filter((z) => !closTxt(z.status_chip)).length;
      o.ok(offenDansUebersicht === antraegeVue.offen,
        `le compte « offen » de l'écran Anträge (${antraegeVue.offen}) égale le nombre de lignes NON closes `
        + `(ni « abgezogen » ni « abgelehnt ») de l'Übersicht du Lohn (${offenDansUebersicht}, sur ${ubersicht.zeilen.length} au total) — `
        + `même source (sonstige_antraege), deux écrans, un seul compte`);
    } else {
      o.ok(false, "le rapprochement du chiffre (Anträge vs Übersicht du Lohn) n'a pas pu être tenté (l'un des deux écrans n'a pas rendu)");
    }

    // ---------- 4. Le rôle connecté est décideur (n°96 : voir ≠ décider — reste non couvert par CETTE sonde) ----------
    if (surAntraege) {
      const decideur = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /VORSCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!s) return null;
        const txt = s.innerText || "";
        return { attente_gf_tl: /Entscheidung: Geschäftsführung/.test(txt), bouton_genehmigen: /Genehmigen/.test(txt) };
      });
      o.mesure("role_decideur", decideur);
      o.ok(!!decideur, "l'état décideur/spectateur de la section VORSCHÜSSE a été lu");
    }

    await page.screenshot({ path: "v10-r01-vorschuss-uebersicht.jpeg", type: "jpeg", quality: 70 });
  },
};
