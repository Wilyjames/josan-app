// ============================================================
//  VT2609 · RECETTE — LES DEUX REGISTRES DU CAHIER SE LISENT À L'ÉCRAN.
//
//  POURQUOI CETTE RECETTE EXISTE (ordre de le propriétaire, 11.09.2026). Le cahier
//  V10 nomme deux registres au §16 : le Gate Sweep des portes de repository
//  et leurs onze contrôles (bloc BF), et la couverture des 191 pages du PDF
//  d'Abbildung (bloc BE). Le 07.10, la sonde des gestes libres du master
//  (rz-frei-master) rendait BLOCKED sur ce geste, motif écrit noir sur
//  blanc : « aucun composant ne porte 604 portes ni 191 pages ». Les deux
//  registres sont désormais produits au banc et affichés dans la Diagnose du
//  Master. Cette recette va les LIRE là où le Master les lit, et ne rend
//  PASS que si l'écran montre EXACTEMENT ce que les deux JSON contiennent.
//
//  CE QU'ELLE MESURE, ET DANS QUEL ORDRE :
//   ① la section « GATE SWEEP » existe, et ses cinq compteurs (portes, vert,
//     rouge, sans objet, contrôles) sont ceux de src/diagnose/gate-sweep.json ;
//   ② sa table rend des lignes, et le filtre de module en rend le compte
//     exact du registre pour ce module — la preuve que l'écran lit le
//     registre entier, et pas une poignée de lignes cousues à la main ;
//   ③ la section « SEITEN-ABDECKUNG » existe, et ses cinq compteurs (pages,
//     fonctions, PASS, taux, non joué) sont ceux de
//     src/diagnose/seiten-abdeckung.json ;
//   ④ ses deux filtres (profil, résultat) rendent les comptes du registre ;
//   ⑤ la date de production est affichée : un registre sans date ne dit pas
//     de quand il parle.
//
//  ELLE N'ÉCRIT RIEN. Aucun bouton de la Diagnose n'est touché (Werksreset,
//  Demo, Backup, Dashboards zurücksetzen sont tous destructeurs ou globaux) ;
//  seuls deux <select> de filtre changent, et un filtre ne touche aucun
//  magasin. Interdits §4 des REZEPTE respectés : staging seulement, aucun
//  semis, aucun mot de passe, aucune modification de l'application.
//
//  Usage (le pupitre déploie d'abord, cette recette se joue ensuite) :
//    node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre rz-master-gate-sweep
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { naviZu } from "./_a9-navi.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
// AUDIT 8, 08.10.2026 : les deux filtres de chaque section sont des JosanWahl
// (GateSweepTafel.jsx, clause 459), plus des <select>. Le geste passe par le
// sélecteur de la maison.
import { waehlen } from "./_hauswahl.mjs";

const lis = (rel) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8"));
const GATE = lis("../../../../src/diagnose/gate-sweep.json");
const ABDECKUNG = lis("../../../../src/diagnose/seiten-abdeckung.json");

const MAX_ZEILEN = 120;                       // le plafond que l'écran s'impose
const TITEL_GATE = "GATE SWEEP";
const TITEL_SEITEN = "SEITEN-ABDECKUNG";

/** Une section de la Diagnose, reconnue par son titre : ses compteurs (la
 *  première ligne `.kf-item-z`), le nombre de lignes de sa table, ses
 *  <select> et la date affichée en tête. */
const sektionLesen = (page, titel) => page.evaluate((titel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-t") || {}).innerText).includes(titel));
  if (!s) return { da: false };
  const erste = s.querySelector(".sec-b .kf-item-z");
  // Les compteurs sont les ENFANTS DIRECTS de la ligne (un span par compteur,
  // GateSweepTafel.jsx) : `querySelectorAll("span")` compterait aussi un span
  // imbriqué un jour, et décalerait tous les rangs.
  const zahlen = erste ? [...erste.children].filter((x) => x.tagName === "SPAN").map((x) => nu(x.innerText)) : [];
  const kopf = nu((s.querySelector(".sec-act") || {}).innerText);
  return {
    da: true,
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    kopf,
    zaehler: zahlen,
    zeilen: s.querySelectorAll("table.tbl tbody tr").length,
    spalten: s.querySelectorAll("table.tbl thead th").length,
    // Les listes de choix de la section, sous leurs deux formes possibles.
    selects: s.querySelectorAll("select, .jw-knopf").length,
    weitere: nu((s.querySelector(".sec-b .fns:last-of-type") || {}).innerText),
  };
}, titel);

/** Poser un filtre de la section. AUDIT 8, 08.10.2026 : les deux filtres sont
 *  des JosanWahl (GateSweepTafel.jsx l.88 et l.204) ; le setter de
 *  `HTMLSelectElement` ne trouvait plus de balise et rendait false à chaque
 *  appel. On choisit l'option par son TEXTE affiché, en égalité stricte
 *  (le module, le profil et « PASS » s'affichent tels que le registre les
 *  écrit), ou par son RANG pour « Alle … » (rang 0, libellé traduit).
 *  Un geste par appel : on pose ICI, on mesure APRÈS. Rend un booléen, et
 *  le motif d'un refus part dans les mesures. */
const filterSetzen = async (page, o, titel, index, texte) => {
  const r = await waehlen(page, o,
    { innerhalb: { sel: "section.sec", textSel: ".sec-t", text: titel, genau: false }, index },
    texte === "" ? 0 : texte,
    { genau: true, marke: `${titel}_${index}` });
  if (!r.ok) o.mesure(`filtre_refuse_${index}`, { titel, texte, grund: r.grund });
  return r.ok;
};

/** « 459 » se lit dans « Tore: 459 » quelle que soit la langue du compte. */
const zahlAus = (txt) => {
  const m = String(txt || "").match(/(-?\d[\d.\s]*(?:,\d+)?)\s*%?\s*$/);
  if (!m) return null;
  const brut = m[1].replace(/[\s.]/g, "").replace(",", ".");
  const n = Number(brut);
  return Number.isFinite(n) ? n : null;
};

const erwartet = (zaehler, werte) => werte.map((w, i) => ({ soll: w, ist: zahlAus(zaehler[i]), roh: zaehler[i] || "" }));
const stimmt = (paare) => paare.every((p) => p.ist !== null && Math.abs(p.ist - p.soll) < 0.05);

// ------------------------------------------------------------
//  ① + ② LE GATE SWEEP
// ------------------------------------------------------------
async function gateSweep(page, o) {
  const s = await sektionLesen(page, TITEL_GATE);
  o.mesure("gate_sektion", s);
  o.ok(s.da, `la section « ${TITEL_GATE} » est rendue dans la Diagnose du Master${s.da ? "" : " — absente de l'écran"}`);
  if (!s.da) return;

  const soll = GATE.summe;
  const paare = erwartet(s.zaehler, [soll.portes, soll.gruen, soll.rot, soll.ohne, GATE.kontrollen.length]);
  o.mesure("gate_zaehler", paare);
  o.ok(stimmt(paare),
    `les cinq compteurs de l'écran sont ceux du registre (portes ${soll.portes}, vert ${soll.gruen}, `
    + `rouge ${soll.rot}, sans objet ${soll.ohne}, contrôles ${GATE.kontrollen.length}) — lu ${JSON.stringify(s.zaehler)}`);

  // Onze contrôles = onze colonnes, plus module, porte, fichier et ligne.
  o.ok(s.spalten === 4 + GATE.kontrollen.length,
    `la table porte les onze contrôles en colonnes (${4 + GATE.kontrollen.length} en tout) — lu ${s.spalten}`);
  o.ok(s.zeilen === Math.min(MAX_ZEILEN, soll.portes),
    `la table rend ses ${Math.min(MAX_ZEILEN, soll.portes)} premières portes — lu ${s.zeilen}`);
  o.ok(/\d/.test(s.kopf), `la date de production est affichée en tête de section — lu ${JSON.stringify(s.kopf)}`);

  // Le filtre de module : la preuve que l'écran lit le REGISTRE ENTIER.
  const module = [...new Set(GATE.tore.map((t) => t.modul))];
  const probe = module.includes("kraftstoff") ? "kraftstoff" : module[0];
  const sollZeilen = Math.min(MAX_ZEILEN, GATE.tore.filter((t) => t.modul === probe).length);
  const gesetzt = await filterSetzen(page, o, TITEL_GATE, 0, probe);
  await o.attendre(600);
  const nach = await sektionLesen(page, TITEL_GATE);
  o.mesure("gate_filter", { probe, sollZeilen, gesetzt, gelesen: nach.zeilen });
  o.ok(gesetzt && nach.zeilen === sollZeilen,
    `le filtre de module « ${probe} » rend les ${sollZeilen} portes que le registre lui donne — lu ${nach.zeilen}`);
  await page.screenshot({ path: "v10-rz-master-gate-sweep.jpeg" });

  // On rend l'écran tel qu'on l'a trouvé : aucun filtre laissé posé.
  await filterSetzen(page, o, TITEL_GATE, 0, "");
  await o.attendre(400);
}

// ------------------------------------------------------------
//  ③ + ④ LA COUVERTURE DES 191 PAGES
// ------------------------------------------------------------
async function seitenAbdeckung(page, o) {
  const s = await sektionLesen(page, TITEL_SEITEN);
  o.mesure("seiten_sektion", s);
  o.ok(s.da, `la section « ${TITEL_SEITEN} » est rendue dans la Diagnose du Master${s.da ? "" : " — absente de l'écran"}`);
  if (!s.da) return;

  const soll = ABDECKUNG.summe;
  // AUDIT 8, 08.10.2026 : la ligne des compteurs n'a PAS cinq places fixes.
  // Entre « Funktionen » et « PASS », GateSweepTafel.jsx l.191 à l.199 insère
  // « aus der Abbildung » et « nach der Abbildung » quand le registre les
  // porte (il les porte : 469 et 296). Lus par rang, les trois derniers
  // compteurs comparaient PASS à 469 et le taux à 296. Le compteur PASS
  // s'écrit par une constante non traduite (PASS_WORT) : il sert de repère,
  // et le taux puis « nicht gespielt » le suivent toujours.
  const iPass = s.zaehler.findIndex((z) => /^PASS\s*:/.test(z));
  const lus = iPass >= 0
    ? [s.zaehler[0], s.zaehler[1], s.zaehler[iPass], s.zaehler[iPass + 1], s.zaehler[iPass + 2]]
    : [s.zaehler[0], s.zaehler[1], undefined, undefined, undefined];
  const paare = erwartet(lus, [soll.seiten, soll.funktionen, soll.pass, soll.quote, soll.nichtGespielt]);
  o.mesure("seiten_zaehler", paare);
  o.ok(stimmt(paare),
    `les cinq compteurs de l'écran sont ceux du registre (pages ${soll.seiten}, fonctions ${soll.funktionen}, `
    + `PASS ${soll.pass}, taux ${soll.quote} %, non joué ${soll.nichtGespielt}) — lu ${JSON.stringify(s.zaehler)}`);
  o.ok(s.zeilen === Math.min(MAX_ZEILEN, soll.funktionen),
    `la table rend ses ${Math.min(MAX_ZEILEN, soll.funktionen)} premières fonctions — lu ${s.zeilen}`);
  o.ok(/\d/.test(s.kopf), `la date de production est affichée en tête de section — lu ${JSON.stringify(s.kopf)}`);

  // Filtre par profil.
  const profile = [...new Set(ABDECKUNG.zeilen.map((z) => z.profil))];
  const pProbe = profile.includes("kraftstoff") ? "kraftstoff" : profile[0];
  const sollProfil = Math.min(MAX_ZEILEN, ABDECKUNG.zeilen.filter((z) => z.profil === pProbe).length);
  const gesetztP = await filterSetzen(page, o, TITEL_SEITEN, 0, pProbe);
  await o.attendre(600);
  const nachP = await sektionLesen(page, TITEL_SEITEN);
  o.mesure("seiten_filter_profil", { pProbe, sollProfil, gesetztP, gelesen: nachP.zeilen });
  o.ok(gesetztP && nachP.zeilen === sollProfil,
    `le filtre de profil « ${pProbe} » rend les ${sollProfil} fonctions que le registre lui donne — lu ${nachP.zeilen}`);

  // Filtre par résultat, sur le même profil : c'est la colonne Result du
  // bloc BE, celle qui vient des registres de la campagne.
  const sollPass = Math.min(MAX_ZEILEN, ABDECKUNG.zeilen.filter((z) => z.profil === pProbe && z.result === "PASS").length);
  const gesetztR = await filterSetzen(page, o, TITEL_SEITEN, 1, "PASS");
  await o.attendre(600);
  const nachR = await sektionLesen(page, TITEL_SEITEN);
  o.mesure("seiten_filter_result", { pProbe, sollPass, gesetztR, gelesen: nachR.zeilen });
  o.ok(gesetztR && nachR.zeilen === sollPass,
    `le filtre « PASS » sur « ${pProbe} » rend les ${sollPass} fonctions vertes du registre — lu ${nachR.zeilen}`);
  await page.screenshot({ path: "v10-rz-master-seiten-abdeckung.jpeg" });

  await filterSetzen(page, o, TITEL_SEITEN, 1, "");
  await o.attendre(300);
  await filterSetzen(page, o, TITEL_SEITEN, 0, "");
  await o.attendre(300);
}

export const probe = {
  nom: "rz-master-gate-sweep",
  braucht: "sitzung",
  origine: "VT2609 · cahier §16 blocs BF et BE — les deux registres lus à l'écran du Master (Diagnose)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.ok(nav.ok, `écran System-Health / Diagnose atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);
    await gateSweep(page, o);
    await seitenAbdeckung(page, o);
  },
};
