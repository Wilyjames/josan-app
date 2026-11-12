// ============================================================
//  SCHIRM · TEST 45 (UP, KRANK, URLAUB, FEIERTAG) — calcul individuel et
//  cumul du mois.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.763-768 — « Teste ces quatre
//  natures de journée : calcul individuel et cumul du mois. » Wortlaut
//  104 (grille Absenz × Vertragsart : Krank payé UNIQUEMENT en Vollzeit
//  par défaut — défaut d'origine, RECTIFIÉ pour Urlaub par le n°153/179
//  ci-dessous), Wortlaut 152 (le Feiertag n'existe QUE si un Einsatz réel
//  a eu lieu ce jour-là côté chantier — RIEN sinon — ou si le côté Büro a
//  un jour validé ce mois), Wortlaut 153 (19.08 — Urlaub et Krank : SEUL
//  le contrat Vollzeit y a droit, côté Baustelle), Wortlaut 179 (27.08 —
//  la même règle vaut aussi côté Büro, sans exception : n°153 avait
//  explicitement laissé ce régime en réserve, n°179 la referme), Wortlaut
//  63 (les statuts remontent AUSSI dans le Lohn, pas seulement le
//  Nachweis — même moteur, kategorienLohn, deux portes).
//
//  SEMIS (posé par ce tick, hors de cette sonde — doctrine « les sondes
//  qui exigent un semis appartiennent à la campagne » — REJOUÉ, jamais
//  recréé, ici) :
//    · P-R01-VOLLZEIT  · Krank 2026-08-10→11 (2 j)   — standard : PAYÉ
//    · P-R01-TEILZEIT80· Krank 2026-08-12   (1 j)    — standard : PAS payé
//    · P-R01-TEILZEIT80· Urlaub 2026-08-17→18 (2 j)  — standard : PAS payé (n°153/179)
//    · P-R01-GERING36  · UP (Schulung) 2026-08-19    — payé pour tous
//    · P-R01-BUERO     · Büro-Tag validé 2026-12-21 (6h) — ouvre le
//      Feiertag du 25.12 (déjà configuré dans sd.zuschlaege.feiertage,
//      AUCUNE date n'a été ajoutée par ce tick — zéro risque pour les
//      69 Mitarbeiter réels, dont ce même calendrier global vaut déjà).
//
//  CE QUE LA SONDE PROUVE :
//    · calcul individuel — chaque catégorie posée se lit dans le panneau
//      Lohnkosten du Nachweis, PAYÉE ou PAS PAYÉE selon la règle exacte ;
//    · Feiertag (n°152/n272) — P-R01-VOLLZEIT (chantier, aucun Einsatz le
//      25.12) ne porte AUCUNE ligne Feiertag ; P-R01-BUERO (jour Büro
//      validé ce mois) porte la ligne Feiertag PAYÉE ;
//    · cumul du mois (Wortlaut 63) — le Lohn-Monat (écran légataire du
//      DATEV) porte le même montant « Abw. bez. » que celui lu au
//      Nachweis, pour le même Mitarbeiter, le même mois — deux portes,
//      un seul chiffre, jamais deux calculs qui divergent.
//
//  ------------------------------------------------------------------
//  03.09.2026 (tick d'adaptation, registre K-1414 / K-1417) — CE QUE
//  CETTE SONDE CROYAIT ET QUI N'EST PLUS VRAI. Trois cécités d'instrument
//  vivaient ici ; aucune ne disait quoi que ce soit de l'application.
//
//  ① LE MOIS DU LOHN-MONAT N'EST PAS « CELUI PAR DÉFAUT ». L'en-tête
//    ci-dessous portait, verbatim : « cette sonde relit le mois par défaut
//    du module (2026-08, celui où le Krank a été semé) ». C'était un pari
//    sur l'atterrissage. LohnBereich.jsx#MonatTab (l.160-171) ouvre sur le
//    MOIS COURANT dès qu'il porte des données, sinon sur le DERNIER mois
//    qui en porte — et depuis K-1417 le mois courant est TOUJOURS dans la
//    barre. En septembre 2026, « le mois par défaut » n'est plus août : la
//    sonde lisait une autre ligne du même témoin, ou pas de ligne du tout,
//    et rendait ROUGE le Wortlaut 63. Elle RECULE désormais jusqu'à
//    « August 2026 » par l'outil partagé lohn-monat-suchen.mjs, et un
//    échec NOMME les mois visités (monatFehlschlagSatz).
//
//  ② « Lohn-Monat » DÉSIGNE DEUX ÉCRANS. `klickText(page, "Lohn-Monat")`
//    ne tranchait pas entre le bouton de segment du module
//    (LohnBereich.jsx l.1273, `.plan-toolbar .seg2`) et l'entrée de la
//    barre latérale « lohnmonat » qui ouvre le LEGACY (App.jsx l.1294 →
//    section LOHN-GRUNDLAGE). Les DEUX portent `tr.lm-row`, `.mp .mp-l` et
//    la puce « Abw. bez. » : la sonde pouvait mesurer le legacy en croyant
//    prouver le module, sans qu'aucune assertion ne s'en aperçoive. Le
//    geste vise maintenant le bouton de segment, et la sonde EXIGE la
//    section « LOHN-MONAT — AUTOMATISCH » avant de lire.
//
//  ③ UN CHOIX QUI N'A PAS PRIS SE DIT. `waehleMitarbeiter`/`waehleMonat`
//    posaient `select.value` sans regarder si l'option existait, et sans
//    garde si la section manquait (TypeError avalée en rejet d'evaluate,
//    la sonde entière morte). Le Nachweis ne propose QUE les mois qui
//    portent un Einsatz, plus celui déjà choisi (NachweisTab.jsx l.198 :
//    `new Set([monat])`) : « 2026-12 » n'y est offert que si un Einsatz de
//    décembre existe — le Büro-Tag du semis, lui, n'est PAS un Einsatz.
//    Une valeur refusée laissait l'écran sur le choix précédent, en
//    silence : la sonde lisait août en croyant lire décembre et accusait
//    l'application de son propre aveuglement. Les deux gestes rendent
//    désormais ce qu'ils ont obtenu ET ce qui était offert.
//
//  Les mois « 2026-08 » / « 2026-12 » restent écrits : ce sont les mois du
//  SEMIS, un étalon daté — le banc v10.keine-sonde-friert-ein-datum-ein
//  n'interdit que la date en dur donnée pour « le mois courant ».
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
// 03.09.2026 (K-1414) : le geste du mois est celui de l'outil partagé,
// jamais une copie locale — il vit HORS de proben/ (K-0087).
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";

// Les mois du SEMIS, nommés une fois : l'étalon est daté, il le dit.
const MOIS_ABSENZEN = "2026-08";
const MOIS_FEIERTAG = "2026-12";
const LABEL_ABSENZEN = /August 2026/i;

const lireKategorieZeile = (page, kuerzel) => page.evaluate((kuerzel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === kuerzel);
  if (!tr) return { existe: false };
  const tds = [...tr.querySelectorAll("td")].map((t) => t.innerText.trim());
  return { existe: true, stunden: tds[1], satz: tds[2], summe: tds[3] };
}, kuerzel);

const lireGesamt = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  if (!tr) return null;
  const tds = tr.querySelectorAll("td");
  return tds[tds.length - 1].innerText.trim();
});

async function versNachweis(page, o) {
  const geste = async () => {
    // « Profil wählen » précède TOUJOURS l'écran (aucune mémoire de la
    // dernière session) : le clic substring sur « Lohn » choisit la tuile
    // Lohnbuchhaltung — même geste que TEST 46 (versStundenloehne).
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// un geste par appel (leçon du 27.08) : Mitarbeiter, PUIS mois, jamais
// les deux dans le même bloc synchrone.
//
// 03.09.2026 (③ de l'en-tête) : le geste rend son résultat. `angeboten` ne
// recopie PAS les 69 Mitarbeiter réels au rapport — seulement les témoins de
// la campagne R01 et le compte total : un rapport lisible, pas un annuaire.
async function waehleMitarbeiter(page, name) {
  return page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { gesetzt: false, grund: "aucune section STUNDENZETTEL à l'écran", zeugen: [], anzahl: 0 };
    const sel = s.querySelectorAll(".kf-lt-akt select")[0];
    if (!sel) return { gesetzt: false, grund: "le choix du Mitarbeiter est absent de la barre", zeugen: [], anzahl: 0 };
    const werte = [...sel.options].map((op) => op.value).filter(Boolean);
    const rapport = { zeugen: werte.filter((v) => /^P-R01-/.test(v)), anzahl: werte.length };
    if (!werte.includes(name)) return { gesetzt: false, grund: `« ${name} » n'est pas proposé par le choix du Nachweis`, ...rapport };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { gesetzt: sel.value === name, grund: sel.value === name ? null : `le choix est retombé sur « ${sel.value} »`, ...rapport };
  }, name);
}
async function waehleMonat(page, monat) {
  return page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { gesetzt: false, grund: "aucune section STUNDENZETTEL à l'écran", angeboten: [] };
    const sel = s.querySelectorAll(".kf-lt-akt select")[1];
    if (!sel) return { gesetzt: false, grund: "le choix du mois est absent de la barre", angeboten: [] };
    const angeboten = [...sel.options].map((op) => op.value).filter(Boolean);
    if (!angeboten.includes(monat)) return { gesetzt: false, grund: `le mois ${monat} n'est PAS proposé`, angeboten };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, monat);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { gesetzt: sel.value === monat, grund: sel.value === monat ? null : `le mois est retombé sur « ${sel.value} »`, angeboten };
  }, monat);
}

// 03.09.2026 : la phrase d'un choix manqué dit d'où vient la rougeur — de
// l'instrument, jamais de l'application tant qu'on n'a pas lu le bon écran.
const wahlFehlschlag = (quoi, r) =>
  `${quoi} : le choix n'a PAS pris — ${(r && r.grund) || "raison inconnue"}`
  + (r && r.angeboten ? ` · offerts : ${r.angeboten.join(", ") || "aucun"}` : "")
  + (r && r.zeugen ? ` · témoins R01 offerts : ${r.zeugen.join(", ") || "aucun"} (sur ${r.anzahl} Mitarbeiter)` : "")
  + " — cécité d'instrument, AUCUN verdict sur l'application";

// ---------- Lohn-Monat (module, cumul du mois — Wortlaut 63) ----------
// n°327bis (leçon reprise) : sans filtre, l'écran ne rend qu'une poignée
// de lignes « actives » — un P-R01-* au repos (aucun Einsatz, seulement
// des catégories) reste invisible tant que la recherche ne le nomme pas.
//
// 03.09.2026 (② de l'en-tête) : le segment, PAS `klickText("Lohn-Monat")` —
// la barre latérale porte le MÊME libellé et ouvre le legacy LOHN-GRUNDLAGE.
// Et le témoin de présence n'est plus `input.search` : ce champ vit dans la
// `.plan-toolbar` COMMUNE à tous les segments du Lohn (LohnBereich.jsx
// l.1284) — il était déjà là avant le clic, il ne prouvait rien.
async function versLohnMonatModul(page, o) {
  const geste = async () => {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
        .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
      if (!btn) return false;
      btn.scrollIntoView({ block: "center" });
      btn.click();
      return true;
    });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function sucheSetzen(page, name) {
  return page.evaluate((name) => {
    const inp = document.querySelector(".plan-toolbar input.inp.search");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, name);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, name);
}

// n°327bis (CSS text-transform) : la cellule du nom est affichée en
// minuscules (style visuel) mais `innerText` en hérite — comparaison
// insensible à la casse, comme le reste de cette sonde depuis TEST 46.
//
// 03.09.2026 : la lecture est SCOPÉE à la section du module et à `tr.lm-row`.
// `table.tbl tbody tr` balayait toutes les tables de la page — y compris
// celles du legacy et du Prüfassistent, qui portent les mêmes puces.
const lireAbwBezeile = (page, name) => page.evaluate((name) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { existe: false, grund: "la section LOHN-MONAT — AUTOMATISCH n'est pas à l'écran" };
  const rows = [...s.querySelectorAll("tr.lm-row")]
    .filter((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase()));
  if (!rows.length) return { existe: false, grund: null };
  const row = rows[0];
  // n°327bis (text-transform, comme le nom) : le chip s'affiche en
  // MAJUSCULES à l'écran — comparaison insensible à la casse.
  const chip = [...row.querySelectorAll(".wchip")].find((c) => /abw\. bez\./i.test(c.innerText || ""));
  return { existe: true, abwBez: chip ? chip.innerText.trim() : null, zeile: row.innerText.replace(/\n/g, " | ").slice(0, 200) };
}, name);

export const probe = {
  nom: "lohn-absenzen-kategorien",
  braucht: "sitzung",
  origine: "R01 · TEST 45 (UP, KRANK, URLAUB, FEIERTAG)",
  joue: async (page, o) => {
    // 03.09.2026 : la photo se prend TOUJOURS, même quand la sonde renonce
    // en chemin — une sortie anticipée emportait jusqu'ici la seule preuve
    // visuelle de l'état où l'écran a été laissé.
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await o.attendre(3000);
      const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
      o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
      if (!surLaMaison) return;

      const pret = await versNachweis(page, o);
      o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
      if (!pret) return;

      // ---------- 1. P-R01-VOLLZEIT · Krank standard PAYÉ ----------
      const wVZ = await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
      o.mesure("wahl_p_r01_vollzeit", wVZ);
      o.ok(wVZ.gesetzt, wVZ.gesetzt
        ? "P-R01-VOLLZEIT est choisi au Nachweis"
        : wahlFehlschlag("P-R01-VOLLZEIT (Nachweis)", wVZ));
      await o.attendre(1000);
      const wM8 = await waehleMonat(page, MOIS_ABSENZEN);
      o.mesure("wahl_monat_absenzen", wM8);
      o.ok(wM8.gesetzt, wM8.gesetzt
        ? `le mois du semis (${MOIS_ABSENZEN}) est choisi au Nachweis`
        : wahlFehlschlag(`mois ${MOIS_ABSENZEN} (Nachweis)`, wM8));
      await o.attendre(1800);

      // Les lectures qui suivent n'ont de sens que sur le bon couple
      // (témoin, mois) : sans lui, toute rougeur parlerait de l'instrument.
      if (wVZ.gesetzt && wM8.gesetzt) {
        const krankVZ = await lireKategorieZeile(page, "Krank");
        o.mesure("krank_vollzeit_2026_08", krankVZ);
        o.ok(krankVZ && krankVZ.existe, "P-R01-VOLLZEIT porte une ligne Krank en 2026-08 (semis du 27.08)");
        o.ok(krankVZ && krankVZ.satz !== "—" && krankVZ.summe !== "—",
          `P-R01-VOLLZEIT (Vollzeit) : Krank PAYÉ (standard n°64/104) — lu satz=${krankVZ && krankVZ.satz}, summe=${krankVZ && krankVZ.summe}`);
      }

      // ---------- 2. P-R01-TEILZEIT80 · Krank standard NON PAYÉ, Urlaub NON PAYÉ ----------
      const wTZ = await waehleMitarbeiter(page, "P-R01-TEILZEIT80");
      o.mesure("wahl_p_r01_teilzeit80", wTZ);
      o.ok(wTZ.gesetzt, wTZ.gesetzt
        ? "P-R01-TEILZEIT80 est choisi au Nachweis"
        : wahlFehlschlag("P-R01-TEILZEIT80 (Nachweis)", wTZ));
      await o.attendre(1800);
      if (wTZ.gesetzt && wM8.gesetzt) {
        const krankTZ = await lireKategorieZeile(page, "Krank");
        o.mesure("krank_teilzeit80_2026_08", krankTZ);
        o.ok(krankTZ && krankTZ.existe, "P-R01-TEILZEIT80 porte une ligne Krank en 2026-08 (documentée même si non payée — n°104)");
        o.ok(krankTZ && krankTZ.satz === "—" && krankTZ.summe === "—",
          `P-R01-TEILZEIT80 (non-Vollzeit) : Krank NON PAYÉ (standard n°64/104) — lu satz=${krankTZ && krankTZ.satz}, summe=${krankTZ && krankTZ.summe}`);

        // n°371/153/179 (27.08 soir) : le SOLL de cette assertion a changé de
        // sens. K-0023 l'avait écrite contre le défaut d'origine du n°104
        // (« Urlaub payé pour tous »), qui datait d'avant le n°153 (19.08) —
        // lequel réservait EXPLICITEMENT le régime du Büro. le propriétaire a tranché
        // ce soir-là, verbatim : « le urlaub n'est que pour les vertrag vollzeit
        // pour les mitarbeiter du baustelle comme ceux du bureau » (n°179).
        // L'état de production (Urlaub décoché sur les sept contrats
        // non-Vollzeit) N'EST PAS un écart plus : c'est la règle. La sonde
        // affirme donc NON PAYÉ, même mécanique que Krank ci-dessus.
        const urlaubTZ = await lireKategorieZeile(page, "Urlaub");
        o.mesure("urlaub_teilzeit80_2026_08", urlaubTZ);
        o.ok(urlaubTZ && urlaubTZ.existe, "P-R01-TEILZEIT80 porte une ligne Urlaub en 2026-08 (documentée même si non payée — n°153/179)");
        o.ok(urlaubTZ && urlaubTZ.satz === "—" && urlaubTZ.summe === "—",
          `P-R01-TEILZEIT80 (non-Vollzeit) : Urlaub NON PAYÉ (standard n°153/179) — lu satz=${urlaubTZ && urlaubTZ.satz}, summe=${urlaubTZ && urlaubTZ.summe}`);
      }

      // ---------- 3. P-R01-GERING36 · UP PAYÉ ----------
      const wGE = await waehleMitarbeiter(page, "P-R01-GERING36");
      o.mesure("wahl_p_r01_gering36", wGE);
      o.ok(wGE.gesetzt, wGE.gesetzt
        ? "P-R01-GERING36 est choisi au Nachweis"
        : wahlFehlschlag("P-R01-GERING36 (Nachweis)", wGE));
      await o.attendre(1800);
      if (wGE.gesetzt && wM8.gesetzt) {
        const upGER = await lireKategorieZeile(page, "UP");
        o.mesure("up_gering36_2026_08", upGER);
        o.ok(upGER && upGER.existe && upGER.satz !== "—" && upGER.summe !== "—",
          `P-R01-GERING36 : UP (Schulung) PAYÉ, payé pour tous (n°104) — lu ${JSON.stringify(upGER)}`);
      }

      // ---------- 4. Feiertag (Wortlaut 152/n272) : les DEUX cas, décembre 2026 ----------
      const wVZ2 = await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
      o.ok(wVZ2.gesetzt, wVZ2.gesetzt
        ? "P-R01-VOLLZEIT est repris pour le cas Feiertag"
        : wahlFehlschlag("P-R01-VOLLZEIT (retour, Nachweis)", wVZ2));
      await o.attendre(1000);
      // 03.09.2026 : décembre n'est offert que s'il porte un Einsatz
      // (NachweisTab.jsx l.198-202) — le Büro-Tag du semis n'en est PAS un.
      // Un mois absent de la liste est un fait de SEMIS, pas un défaut de
      // calcul : il se nomme, il ne se lit pas comme une ligne manquante.
      const wM12 = await waehleMonat(page, MOIS_FEIERTAG);
      o.mesure("wahl_monat_feiertag", wM12);
      o.ok(wM12.gesetzt, wM12.gesetzt
        ? `le mois du Feiertag (${MOIS_FEIERTAG}) est choisi au Nachweis`
        : wahlFehlschlag(`mois ${MOIS_FEIERTAG} (Nachweis)`, wM12));
      await o.attendre(1800);

      if (wM12.gesetzt) {
        if (wVZ2.gesetzt) {
          const feiertagVZ = await lireKategorieZeile(page, "Feiertag");
          o.mesure("feiertag_vollzeit_2026_12", feiertagVZ);
          o.ok(feiertagVZ && !feiertagVZ.existe,
            `P-R01-VOLLZEIT (chantier, AUCUN Einsatz le 25.12) : AUCUNE ligne Feiertag — cas ② du n°152 (lu: ${JSON.stringify(feiertagVZ)})`);
        }

        const wBU = await waehleMitarbeiter(page, "P-R01-BUERO");
        o.mesure("wahl_p_r01_buero", wBU);
        o.ok(wBU.gesetzt, wBU.gesetzt
          ? "P-R01-BUERO est choisi au Nachweis"
          : wahlFehlschlag("P-R01-BUERO (Nachweis)", wBU));
        await o.attendre(1800);
        if (wBU.gesetzt) {
          const feiertagBU = await lireKategorieZeile(page, "Feiertag");
          o.mesure("feiertag_buero_2026_12", feiertagBU);
          o.ok(feiertagBU && feiertagBU.existe && feiertagBU.satz !== "—" && feiertagBU.summe !== "—",
            `P-R01-BUERO (jour Büro validé ce mois) : Feiertag PAYÉ — cas ③ du n°152 (lu: ${JSON.stringify(feiertagBU)})`);
          const gesamtBU = await lireGesamt(page);
          o.mesure("lohnkosten_gesamt_buero_2026_12", gesamtBU);
          o.ok(!!gesamtBU && gesamtBU !== "0,00 €",
            `P-R01-BUERO 2026-12 : Lohnkosten-Gesamt non nul (Büro-Tag + Feiertag) — lu ${gesamtBU}`);
        }
      }

      // ---------- 5. Cumul du mois (Wortlaut 63) : le Lohn-Monat porte le même fait ----------
      const surModul = await versLohnMonatModul(page, o);
      o.ok(surModul, "l'écran Lohn-Monat (module, section « LOHN-MONAT — AUTOMATISCH ») se rend");
      if (!surModul) return;

      const gesucht = await sucheSetzen(page, "P-R01-VOLLZEIT");
      o.ok(gesucht, "la recherche commune du Lohn (.plan-toolbar input.inp.search) accepte le nom du témoin");
      await o.attendre(900);

      // K-1414/K-1417 : l'écran atterrit sur le mois COURANT dès qu'il porte
      // des données — jamais « par défaut » sur août. On va CHERCHER le mois
      // du semis, et si on ne l'atteint pas, on le dit avec les mois visités.
      const auf = await monatSuchenNachLabel(page, o, LABEL_ABSENZEN);
      o.mesure("lohnmonat_monatsuche", auf);
      o.ok(auf.trouve, auf.trouve
        ? `le Lohn-Monat est posé sur ${auf.mois} (${auf.zeilen} ligne(s))`
        : monatFehlschlagSatz("August 2026 (mois du semis)", auf));
      if (!auf.trouve) return;

      const abwVZ = await lireAbwBezeile(page, "P-R01-VOLLZEIT");
      o.mesure("lohnmonat_abw_bez_vollzeit", abwVZ);
      o.ok(abwVZ && abwVZ.existe,
        `P-R01-VOLLZEIT apparaît dans le Lohn-Monat d'août 2026${abwVZ && abwVZ.grund ? ` — ${abwVZ.grund}` : ""}`);
      o.ok(abwVZ && !!abwVZ.abwBez,
        `Wortlaut 63 : le Lohn-Monat porte AUSSI le chip « Abw. bez. » (les statuts remontent, pas seulement au Nachweis) — lu ${JSON.stringify(abwVZ)}`);
    } finally {
      await page.screenshot({ path: "v10-r01-test45-absenzen-kategorien.jpeg", type: "jpeg", quality: 70 });
    }
  },
};
