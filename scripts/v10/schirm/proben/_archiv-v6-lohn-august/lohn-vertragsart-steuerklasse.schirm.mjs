// ============================================================
//  SCHIRM · TEST 46 (VERTRAGSART ET LOHNSTEUER) — chaque type de contrat,
//  le temps partiel et ses heures contractuelles, la classe d'imposition,
//  l'effet sur le net.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.769-775 — « Teste : chaque
//  type de contrat · le temps partiel et ses heures contractuelles · la
//  classe d'imposition · l'effet sur le net. » Wortlaut 102 (les six
//  classes 1-6, libellés légaux §38b EStG, la classe VOYAGE mais le
//  CALCUL de la retenue reste chez le Steuerberater — l'app livre
//  Brutto + classe, elle n'applique pas le Programmablaufplan du BMF).
//
//  CE QUE LA SONDE PROUVE :
//    · le catalogue VERTRAGSARTEN (8 contrats) et le catalogue
//      STEUERKLASSEN (1-6, libellé légal) sont EXACTEMENT ceux du
//      catalogue source (src/lib/vertrag.js), à l'écran Stundenlöhne ;
//    · les six comptes P-R01-* posés par le PRÉALABLE (Wortlaut 174+175,
//      scripts/v10/tmp/semis-vertrag.mjs) portent TOUJOURS leur contrat
//      et leur classe — le semis RESTE, la sonde le relit ;
//    · le temps partiel a ses heures contractuelles : le Nachweis d'un
//      P-R01-VOLLZEIT (168 h), d'un P-R01-TEILZEIT80 (80 h) et d'un
//      P-R01-GERING36 (36 h) lit « Sollstunden (Vertrag) » = l'heure
//      EFFECTIVE du contrat (défaut du catalogue ou override
//      sd.vertragStunden, jamais une valeur figée) ;
//    · l'effet sur le net : la Lohnsteuerklasse à elle seule NE BOUGE
//      PAS le Lohnkosten-Gesamt (Brutto) d'un Mitarbeiter — changée de
//      1 à 5 sur P-R01-VOLLZEIT puis relue au Nachweis, restaurée à sa
//      valeur de semis ensuite (n°102 : la classe VOYAGE vers DATEV,
//      elle n'entre dans AUCUN calcul de l'app).
//
//  RÉ-EXÉCUTION : comme TEST 43, cette sonde LIT l'état avant d'agir et
//  ne suppose jamais un monde vierge — le semis-vertrag (Wortlaut
//  174+175) reste d'un lauf à l'autre.
//
//  ADAPTATION DU 03.09.2026 (nuit) — TROIS DÉFAUTS D'INSTRUMENT, aucun de
//  l'application. Rien n'est effacé de ce qui précède : c'est la suite.
//
//  ① LE MOIS DU NACHWEIS SE CHOISIT (K-1417, n°435, K-1414). Lu ce soir dans
//     src/modules/lohn/components/NachweisTab.jsx : le mois s'ouvre sur
//     `monthKey(new Date())` et la liste des mois porte TOUJOURS ce mois
//     (`monate = new Set([monat])`), même s'il ne compte aucune Schicht. La
//     preuve du n°102 (« la classe ne bouge pas le Brutto ») comparait donc
//     un Lohnkosten-Gesamt AVANT à un Lohnkosten-Gesamt APRÈS qui pouvaient
//     valoir 0,00 € tous les deux : un vert qui ne prouvait rien. La sonde
//     RECULE désormais dans le sélecteur de mois du Nachweis jusqu'à un mois
//     qui porte de l'argent, NOMME ce mois au rapport, et le REPOSE après le
//     changement de classe — l'onglet remonte entre les deux, et `monat`
//     retombe sur le mois courant. Ce sélecteur est le 2e <select> de
//     `.kf-lt-akt` : ce tableau n'a PAS la barre `.mp`, donc l'outil partagé
//     scripts/v10/schirm/lohn-monat-suchen.mjs ne s'y applique pas — le
//     geste est le même, la poignée est autre. Aucun mois n'est écrit en
//     dur : la sonde lit ce que l'écran propose (banc
//     v10.keine-sonde-friert-ein-datum-ein).
//
//  ② LE SOL SE REND SOUS TOUTES LES SORTIES (n°431, K-0498). La classe
//     s'écrivait puis se rendait vingt lignes plus bas, sans filet : toute
//     exception entre les deux (section absente, <select> disparu, onglet qui
//     ne se rend pas) laissait P-R01-VOLLZEIT en classe 5 pour le tick
//     suivant — le cliquet lui-même, remonté d'un cran par l'instrument censé
//     le mesurer. L'écriture et tout ce qui la suit vivent maintenant dans un
//     `try`, et `steuerklasseSolZurueckgeben` dans son `finally`.
//
//  ③ AUCUNE LECTURE NE SUPPOSE SA CIBLE PRÉSENTE. Les cinq `page.evaluate`
//     déréférençaient section, ligne ou <select> sans vérifier : le cadre
//     (schirm.mjs) attrapait le TypeError et rendait « exception: … », une
//     rougeur qui ne nomme ni l'écran ni le champ. Chacune rend désormais
//     `null` / `[]`, et c'est la phrase du verdict qui dit ce qui manque.
//
//  Q25 (02.09) ne change rien ici : « + Mitarbeiter » ne pré-choisit plus
//  100 SI et la carte affiche « (offen) », mais les comptes P-R01-* du semis
//  portent leur contrat, et le catalogue lu au premier rang du tableau est le
//  même pour toutes les lignes. Q27 (« — ⚠ TÜV abgelaufen » dans les <select>
//  Kfz/Versicherung/Ereignisse) ne touche pas les deux <select> du Lohn.
//
//  ============================================================
//  03.09.2026, MATIN — Q15 : CETTE SONDE EST DEVENUE UNE SONDE DE DROITS,
//  ET ELLE NE LE SAVAIT PAS.
//
//  Ce qu'elle lit — le tableau STUNDENLÖHNE JE MITARBEITER & FUNKTION —
//  vit dans `state:lohnsaetze` depuis le n°370 (28.08). Jusqu'à hier cette
//  clé tombait dans le LIKE `state:lohn%` d'`app_state_ist_lohn` : la lire
//  demandait `lohn.select`, que Q23 (02.09) venait d'ouvrir à
//  l'Einsatzleitung. Q15 (migration 20260903091000, appliquée ce matin) a
//  découpé la paie en DEUX ÉTAGES : `state:lohnsaetze` exige désormais une
//  permission NEUVE, `lohnsatz.select`, tenue aux trois seuls métiers de la
//  paie — `administrator`, `geschaeftsfuehrung`, `lohn`. L'Einsatzleitung
//  garde les euros du suivi (Q16 : BueroTab les lui affiche, et son bandeau
//  ne nomme plus `lohn.select`) et ne voit PLUS les taux horaires.
//
//  CE QUE CELA FAIT À L'INSTRUMENT, ET C'EST LE POINT. Cette sonde tourne
//  avec `--profil`, le profil Chrome propre à la V10. Si ce profil porte un
//  compte SANS `lohnsatz.select`, tout le § 1 rougit — « la section
//  STUNDENLÖHNE est rendue », les deux catalogues, les cinq lignes du semis
//  — et ces rougeurs accuseraient l'app d'un défaut alors qu'elle
//  appliquerait exactement la décision de le propriétaire. Un instrument qui ne sait
//  pas de QUI il regarde l'écran ne mesure pas un produit, il mesure un
//  droit. La sonde nomme donc son compte et sa lecture des taux AVANT de
//  juger quoi que ce soit (`profil_sieht_lohnsaetze`), et dit en toutes
//  lettres, dans la phrase du verdict, que l'absence des taux peut être Q15
//  et non un défaut. Elle ne DÉCIDE rien à la place de le propriétaire : c'est un
//  compte de mesure qui doit porter le bon rôle, pas une règle à plier.
//
//  ET LES LIGNES DE NachweisTab.jsx ONT GLISSÉ (Q4/Q11 y sont passées) :
//  les deux <select> du bandeau sont aux l.265 (Mitarbeiter) et l.272
//  (Monat), et `useState(monthKey(new Date()))` est à la l.34. La poignée
//  `.kf-lt-akt` (l.264), les titres de panneau `Lohnkosten` (l.370) et
//  `AZK` (l.419), les libellés `Lohnkosten-Gesamt` (l.400) et
//  `Sollstunden (Vertrag)` (l.427) sont inchangés, mot pour mot.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import {
  sollGrundlohn, sollSteuerklasse,
  steuerklasseBasisHerstellen, steuerklasseSolZurueckgeben,
} from "../../semis-soll.mjs";

// n°431 — ni le Grundlohn ni la Lohnsteuerklasse canoniques ne se recopient
// ici : ils se LISENT au seul endroit qui les porte (schirm/semis-soll.mjs).
// Cette table était jusqu'ici le seul endroit du dépôt à connaître ces valeurs,
// et c'est précisément parce que les sondes qui écrivent ces champs ne
// pouvaient PAS s'y référer qu'elles restauraient chacune vers sa propre
// lecture — le cliquet de n°431. Deux tables jumelles auraient reconstruit le
// même piège une marche plus loin. Seul le contrat reste ici : aucune sonde ne
// l'écrit, donc aucun cliquet ne peut le faire tourner.
const SOLL = {
  "P-R01-VOLLZEIT":    { vertrag: "vollzeit_168" },
  "P-R01-TEILZEIT80":  { vertrag: "teilzeit_80" },
  "P-R01-TZ80-OHNE-Z": { vertrag: "teilzeit_80_oz" },
  "P-R01-GERING36":    { vertrag: "geringfuegig_36" },
  "P-R01-WERKSTUDENT": { vertrag: "werkstudent_80" },
};
for (const [nom, soll] of Object.entries(SOLL)) {
  soll.std = sollGrundlohn(nom);
  soll.stkl = sollSteuerklasse(nom);
}

const VERTRAGSARTEN = [
  { id: "geringfuegig_36",  label: "Geringfügig 36 h (SAKRA)" },
  { id: "geringfuegig_40",  label: "Geringfügig 40 h" },
  { id: "teilzeit_80",      label: "Teilzeit 80 h" },
  { id: "teilzeit_80_oz",   label: "Teilzeit 80 h · ohne Zuschläge" },
  { id: "teilzeit_100",     label: "Teilzeit 100 h" },
  { id: "teilzeit_100_oz",  label: "Teilzeit 100 h · ohne Zuschläge" },
  { id: "werkstudent_80",   label: "Werkstudent 80 h" },
  { id: "vollzeit_168",     label: "Vollzeit 168 h" },
];
const STEUERKLASSE_INFO = {
  1: "ledig / geschieden / verwitwet",
  2: "alleinerziehend (Entlastungsbetrag)",
  3: "verheiratet — höheres Einkommen (mit V)",
  4: "verheiratet — beide ähnlich",
  5: "verheiratet — geringeres Einkommen (mit III)",
  6: "zweites Arbeitsverhältnis",
};

// 03.09.2026 (③) — la section peut manquer (onglet pas rendu, écran renommé) :
// `s` valait alors `undefined` et la lecture mourait en TypeError, que le cadre
// rendait « exception: … ». Une liste VIDE se raconte, une exception non.
const lireZeilen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
  if (!s) return [];
  return [...s.querySelectorAll("tbody tr")].map((tr) => {
    const sels = tr.querySelectorAll("select");
    const inps = tr.querySelectorAll("input.lohn");
    // n°122 : un Mitarbeiter avec un Funktionszusatz propre porte un badge
    // « ±N » DANS la même cellule que son nom (span.wchip, après le bouton
    // « ± Zusätze ») — trouvé sur P-R01-VOLLZEIT (posé par TEST 43). Les
    // DEUX suffixes se retirent, sinon le nom lu ne correspond plus à
    // aucun compte du semis.
    return { name: ((tr.querySelector("td.b") || {}).innerText || "").replace("± Zusätze", "").replace(/±\d+\s*$/, "").trim(),
      vertrag: sels[0] ? sels[0].value : null, stkl: sels[1] ? sels[1].value : null, std: inps[0] ? inps[0].value : null };
  });
});

// 03.09.2026 (③) — rend ce qu'elle a fait au lieu de mourir : la ligne ou le
// <select> peut manquer (Mitarbeiter filtré par la recherche, tableau pas
// rendu). L'appelant DOIT pouvoir dire « la classe n'a pas pu s'écrire » —
// c'est ce que la restauration du `finally` mesure.
async function setzeSelect(page, name, rang, val) {
  return page.evaluate((name, rang, val) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
    if (!s) return { ok: false, motif: "section STUNDENLÖHNE absente" };
    const tr = [...s.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText?.startsWith(name));
    if (!tr) return { ok: false, motif: `aucune ligne « ${name} »` };
    const el = tr.querySelectorAll("select")[rang];
    if (!el) return { ok: false, motif: `la ligne « ${name} » ne porte pas de <select> n°${rang}` };
    el.scrollIntoView({ block: "center" });
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, motif: null };
  }, name, rang, val);
}

const lireNachweis = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  const panels = [...sec.querySelectorAll(".ln-panel")];
  const lohnkosten = panels.find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const azk = panels.find((p) => /^AZK$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  // n°327bis (leçon déjà payée ailleurs) : les lignes n'ont pas toutes le
  // même nombre de cellules — Sollstunden en a DEUX (label, valeur),
  // Lohnkosten-Gesamt en a QUATRE (label, —, —, valeur). La valeur est
  // TOUJOURS la DERNIÈRE cellule, jamais un index fixe.
  const zeile = (panel, label) => {
    if (!panel) return null;
    const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === label);
    if (!tr) return null;
    const tds = tr.querySelectorAll("td");
    return tds.length ? tds[tds.length - 1].innerText.trim() : null;
  };
  return { gesamt: zeile(lohnkosten, "Lohnkosten-Gesamt"), soll: zeile(azk, "Sollstunden (Vertrag)") };
});

// 03.09.2026 (③) — même geste, deux poignées : le 1er <select> de `.kf-lt-akt`
// est le Mitarbeiter, le 2e est le MOIS (NachweisTab.jsx l.265 et l.272 ce
// matin — l.223-231 la nuit dernière, le JSX a glissé). Les deux se posent par
// valeur, et l'absence se DIT.
async function setzeKopfSelect(page, rang, wert) {
  return page.evaluate((rang, wert) => {
    const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!sec) return { ok: false, motif: "section STUNDENZETTEL absente" };
    const sel = [...sec.querySelectorAll(".kf-lt-akt select")][rang];
    if (!sel) return { ok: false, motif: `le bandeau du Nachweis ne porte pas de <select> n°${rang}` };
    if (![...sel.options].some((op) => op.value === wert)) {
      return { ok: false, motif: `« ${wert} » n'est pas proposé (offert : ${[...sel.options].map((op) => op.value).join(", ")})` };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, wert);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, motif: null };
  }, rang, wert);
}
const waehleMitarbeiter = (page, name) => setzeKopfSelect(page, 0, name);
const waehleMonat = (page, wert) => setzeKopfSelect(page, 1, wert);

// 03.09.2026 (①) — CE QUE LE SÉLECTEUR DE MOIS DU NACHWEIS PROPOSE, ET CE
// QU'IL PORTE. NachweisTab.jsx ouvre sur `monthKey(new Date())` et garantit ce
// mois dans la liste (`new Set([monat])`) même vide de Schicht : la sonde ne
// peut donc pas se fier à l'atterrissage, elle doit REGARDER. Aucun mois n'est
// écrit ici — la liste vient de l'écran (banc keine-sonde-friert-ein-datum-ein).
const monatsLage = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  const sel = [...sec.querySelectorAll(".kf-lt-akt select")][1];
  if (!sel) return null;
  return { gewaehlt: sel.value, monate: [...sel.options].map((op) => ({ value: op.value, text: op.textContent })) };
});

// « 1234,56 € » → 1234.56 ; « — » → null. Un montant illisible n'est PAS zéro :
// le confondre ferait passer pour « inchangé » deux lectures manquées.
const geld = (s) => {
  if (s == null) return null;
  const brut = String(s).replace(/[^\d,-]/g, "").replace(",", ".");
  const n = Number(brut);
  return Number.isFinite(n) && brut !== "" ? n : null;
};

export const probe = {
  nom: "lohn-vertragsart-steuerklasse",
  braucht: "sitzung",
  origine: "R01 · TEST 46 (VERTRAGSART ET LOHNSTEUER)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Stundenlöhne : catalogues + semis ----------
    // n°327bis : la production varie en latence — le clic se RÉPÈTE tant que
    // la section n'est pas rendue, au lieu d'un unique essai suivi d'un
    // sondage à durée fixe (ce qui a rougi à faux au 3e lauf de rejeu).
    const versStundenloehne = async () => {
      await klickText(page, "Lohn");
      await o.attendre(1500);
      await klickText(page, "Stundenlöhne", { genau: true });
      let pret = false;
      for (let i = 0; i < 12 && !pret; i++) {
        await o.attendre(800);
        pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      return pret;
    };
    let pret = await versStundenloehne();
    if (!pret) pret = await versStundenloehne();
    // 03.09.2026 (Q15) — LE VERDICT NOMME L'AUTRE CAUSE POSSIBLE. Depuis la
    // migration 20260903091000, `state:lohnsaetze` — d'où sort ce tableau —
    // exige `lohnsatz.select`, que seuls administrator, geschaeftsfuehrung et
    // lohn portent. Un profil de mesure passé à l'Einsatzleitung verrait ce
    // rouge, et il ne dirait RIEN de l'app. Un refus exige son motif : la
    // phrase porte les deux lectures possibles, et la mesure ci-dessous dit
    // laquelle est la bonne.
    o.mesure("profil_sieht_lohnsaetze", pret);
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue"
      + " — si elle manque, lire d'abord Q15 (03.09) : les TAUX exigent `lohnsatz.select`,"
      + " que l'Einsatzleitung n'a plus. Un profil de mesure sans ce droit rougit ici sans défaut de l'app.");
    if (!pret) return;

    // 03.09.2026 (③) — un tableau vide (aucun Mitarbeiter, ou tous filtrés) ne
    // rend plus un TypeError anonyme : la phrase dit « pas de ligne à lire ».
    // Le catalogue est le MÊME sur toutes les lignes (App.jsx:6001) : le
    // premier rang suffit, y compris depuis Q25 où un « + Mitarbeiter » frais
    // arrive sans contrat (« — kein Vertrag — » sélectionné, carte « (offen) »).
    const kataloge = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
      const tr = s ? s.querySelectorAll("tbody tr")[0] : null;
      const vSel = tr ? tr.querySelectorAll("select")[0] : null;
      const kSel = tr ? tr.querySelectorAll("select")[1] : null;
      if (!vSel || !kSel) return null;
      return {
        vertrag: [...vSel.querySelectorAll("option")].map((o) => ({ value: o.value, text: o.textContent })),
        stkl: [...kSel.querySelectorAll("option")].map((o) => ({ value: o.value, text: o.textContent })),
      };
    });
    o.ok(!!kataloge, "le tableau des Stundenlöhne porte au moins une ligne, avec ses deux <select> (Vertrag, StKl.)");
    if (!kataloge) return;
    o.mesure("catalogue_vertrag", kataloge.vertrag);
    o.mesure("catalogue_stkl", kataloge.stkl);
    o.ok(kataloge.vertrag.length === VERTRAGSARTEN.length + 1,
      `le sélecteur Vertrag porte les ${VERTRAGSARTEN.length} contrats du catalogue + « — kein Vertrag — » (lu: ${kataloge.vertrag.length})`);
    const vertragOk = VERTRAGSARTEN.every((v, i) => kataloge.vertrag[i + 1]
      && kataloge.vertrag[i + 1].value === v.id && kataloge.vertrag[i + 1].text.startsWith(v.label));
    o.ok(vertragOk, "chaque contrat du catalogue source (src/lib/vertrag.js) apparaît, dans l'ordre, avec son libellé");
    o.ok(kataloge.stkl.length === 7, `le sélecteur StKl. porte les 6 classes + « — » (lu: ${kataloge.stkl.length})`);
    const stklOk = [1, 2, 3, 4, 5, 6].every((k, i) => {
      const opt = kataloge.stkl[i + 1];
      return opt && opt.value === String(k) && opt.text === `${k} — ${STEUERKLASSE_INFO[k]}`;
    });
    o.ok(stklOk, "chaque Lohnsteuerklasse porte son libellé légal exact (§38b EStG)");

    const avant = await lireZeilen(page);
    o.mesure("semis_avant", avant.filter((l) => l.name && l.name.startsWith("P-R01")));
    for (const [nom, soll] of Object.entries(SOLL)) {
      const l = avant.find((x) => x.name === nom);
      o.ok(!!l, `${nom} existe toujours à l'écran (semis Wortlaut 174+175, jamais effacé)`);
      if (!l) continue;
      o.ok(l.vertrag === soll.vertrag && l.stkl === soll.stkl && String(l.std) === soll.std,
        `${nom} porte toujours contrat=${soll.vertrag}, StKl=${soll.stkl}, Grundlohn=${soll.std} (lu: ${JSON.stringify(l)})`);
    }

    // ---------- 2. Le volume effectif de chaque contrat (défaut ou override) ----------
    // 03.09.2026 (③) — section absente ou colonne sans champ : `inputs[i]`
    // valait `undefined` et la lecture mourait. Elle rend `[]`, et le verdict
    // suivant (« les trois volumes se lisent ») porte le fait.
    const volumen = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("VERTRAGSVOLUMEN"));
      if (!s) return [];
      const heads = [...s.querySelectorAll("thead th")].map((th) => th.getAttribute("title"));
      const inputs = [...s.querySelectorAll("tbody input")];
      return heads.map((label, i) => ({ label, valeur: inputs[i] ? inputs[i].value : null, defaut: inputs[i] ? inputs[i].placeholder : null }));
    });
    o.mesure("vertragsvolumen", volumen);
    const effektiv = (label) => {
      const v = volumen.find((x) => x.label === label);
      return v ? Number(v.valeur || v.defaut) : null;
    };
    const hVollzeit = effektiv("Vollzeit 168 h");
    const hTeilzeit80 = effektiv("Teilzeit 80 h");
    const hGering36 = effektiv("Geringfügig 36 h (SAKRA)");
    o.ok([hVollzeit, hTeilzeit80, hGering36].every((h) => Number.isFinite(h) && h > 0),
      `les trois volumes de contrat testés se lisent (Vollzeit=${hVollzeit}, Teilzeit80=${hTeilzeit80}, Gering36=${hGering36})`);

    // ---------- 3. Steuerklasse de P-R01-VOLLZEIT : la BASE, pas la lecture ----------
    // n°431 (seconde moitié) : cette sonde partait de ce qu'elle LISAIT, puis
    // restaurait vers cette lecture. Une instance concurrente jouant la même
    // sonde (cinq Reviere, même production) pouvait donc lui faire adopter sa
    // valeur de travail comme vérité et la re-poser — le cliquet, mesuré en
    // direct par K-0498 (classe restée à 5 au lieu de 1). Elle part désormais
    // de la CONSTANTE, et répare la base si une voisine l'a déplacée.
    const baseStkl = await steuerklasseBasisHerstellen({
      ma: "P-R01-VOLLZEIT",
      lire: async (m) => { const l = (await lireZeilen(page)).find((x) => x.name === m); return l ? l.stkl : null; },
      ecrire: (m, v) => setzeSelect(page, m, 1, v),
      attendre: (ms) => o.attendre(ms), o, praefix: "test46",
    });
    const stklOrigine = sollSteuerklasse("P-R01-VOLLZEIT");
    if (baseStkl.basis == null) return;   // base non établie : ne pas mesurer sur du sable

    // ---------- 4. Nachweis : les heures contractuelles, par contrat ----------
    const versNachweis = async () => {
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
    let surNachweis = await versNachweis();
    if (!surNachweis) surNachweis = await versNachweis();
    o.ok(surNachweis, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!surNachweis) return;

    // 03.09.2026 (①) — LA SONDE CHOISIT SON MOIS AVANT DE LIRE. Le Nachweis
    // s'ouvre sur le mois COURANT, qu'il porte des heures ou non (K-1417 :
    // le mois courant est toujours dans la liste). Le Lohnkosten-Gesamt, lui,
    // n'a de sens que dans un mois qui porte de l'argent : sans ce recul, la
    // preuve du n°102 comparait 0,00 € à 0,00 €. On recule dans la liste
    // (bornée à ce que l'écran propose) jusqu'au premier mois payé.
    await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
    await o.attendre(1800);
    const lage = await monatsLage(page);
    o.mesure("nachweis_monatsliste", lage);
    o.ok(!!lage, "le bandeau du Nachweis porte son sélecteur de mois (2e <select> de .kf-lt-akt)");
    let monatWahl = lage ? lage.gewaehlt : null;
    const monatBesucht = [];
    if (lage) {
      // BORNÉ : la liste peut porter une année entière, et 1,5 s par mois
      // mangerait le budget de la volée (une sonde patiente devient aveugle).
      for (const m of lage.monate.slice(0, 8)) {
        const pose = m.value === lage.gewaehlt ? { ok: true } : await waehleMonat(page, m.value);
        if (!pose.ok) continue;
        await o.attendre(1500);
        const lu = await lireNachweis(page);
        const g = geld(lu && lu.gesamt);
        monatBesucht.push({ mois: m.text, valeur: m.value, gesamt: lu && lu.gesamt });
        if (g) { monatWahl = m.value; break; }
      }
    }
    const monatBezahlt = monatBesucht.length ? geld((monatBesucht[monatBesucht.length - 1] || {}).gesamt) : null;
    // La recherche a pu laisser le <select> sur le DERNIER mois essayé et non
    // sur celui qu'on retient : sans cette repose, les trois lectures qui
    // suivent porteraient sur un mois que la sonde ne nomme pas — la cécité
    // reconstruite un pas plus loin.
    if (monatWahl && !monatBezahlt) {
      const remis = await waehleMonat(page, monatWahl);
      o.mesure("nachweis_monat_zurueckgestellt", { monat: monatWahl, ...remis });
      await o.attendre(1200);
    }
    o.mesure("nachweis_monat_gewaehlt", { monat: monatWahl, visites: monatBesucht, porte_geld: !!monatBezahlt });
    // Un mois sans argent n'est pas un défaut de l'app — c'est un semis qui ne
    // paie pas ce mois-là. Mais il faut le DIRE : sinon le § 5 rend un vert
    // qui ne compare rien (0,00 € = 0,00 €).
    o.ok(!!monatBezahlt,
      `le mois lu porte un Lohnkosten-Gesamt non nul — sans quoi « la classe ne bouge pas le Brutto » ne compare rien`
      + ` (mois retenu: ${monatWahl}, visités: ${monatBesucht.map((v) => `${v.mois}=${v.gesamt}`).join(" → ") || "aucun"})`);

    const casNachweis = [
      { nom: "P-R01-VOLLZEIT", attendu: hVollzeit },
      { nom: "P-R01-TEILZEIT80", attendu: hTeilzeit80 },
      { nom: "P-R01-GERING36", attendu: hGering36 },
    ];
    let gesamtVollzeitAvant = null;
    for (const cas of casNachweis) {
      await waehleMitarbeiter(page, cas.nom);
      await o.attendre(1800);
      const n = await lireNachweis(page);
      o.mesure(`nachweis_${cas.nom}`, { ...(n || {}), monat: monatWahl });
      o.ok(!!n, `le Nachweis de ${cas.nom} se rend`);
      if (!n) continue;
      const sollLu = Number(String(n.soll || "0").replace(/\./g, "").replace(",", "."));
      o.ok(sollLu === cas.attendu,
        `${cas.nom} : Sollstunden (Vertrag) = ${cas.attendu} h, l'heure contractuelle de son contrat (lu: ${n.soll})`);
      if (cas.nom === "P-R01-VOLLZEIT") gesamtVollzeitAvant = n.gesamt;
    }
    o.ok(gesamtVollzeitAvant != null, `le Lohnkosten-Gesamt de P-R01-VOLLZEIT (référence AVANT, mois ${monatWahl}) a été lu`);

    // ---------- 5. L'effet sur le net : la classe d'imposition seule ne bouge rien ----------
    // 03.09.2026 (②) — TOUT CE QUI SUIT L'ÉCRITURE VIT DANS UN `try`. Entre
    // le moment où la classe passe à 5 et le moment où elle revient à sa
    // valeur de semis, une exception (section absente, onglet qui ne se rend
    // pas, page fermée par le plafond du cadre) laissait la classe DÉPLACÉE
    // pour tous les ticks suivants : la sonde du cliquet de n°431 devenait
    // elle-même le cliquet. La restauration est désormais dans le `finally` —
    // elle a lieu même quand la mesure échoue, et surtout quand elle échoue.
    const nouvelleClasse = stklOrigine === "5" ? "3" : "5";
    try {
      let surStundenloehne = await versStundenloehne();
      if (!surStundenloehne) surStundenloehne = await versStundenloehne();
      o.ok(surStundenloehne, "retour sur Stundenlöhne (pour changer la classe)");
      let ecriture = { ok: false, motif: "l'écran des Stundenlöhne ne s'est pas rendu" };
      if (surStundenloehne) {
        ecriture = await setzeSelect(page, "P-R01-VOLLZEIT", 1, nouvelleClasse);
        await o.attendre(1500);
      }
      o.ok(ecriture.ok, `la classe de P-R01-VOLLZEIT s'écrit à l'écran (${ecriture.motif || "posée"})`);
      const apresChangement = surStundenloehne ? (await lireZeilen(page)).find((l) => l.name === "P-R01-VOLLZEIT") : null;
      o.ok(apresChangement && apresChangement.stkl === nouvelleClasse,
        `la classe de P-R01-VOLLZEIT passe de ${stklOrigine} à ${nouvelleClasse} (lu: ${apresChangement && apresChangement.stkl})`);

      let nApres = null;
      let monatApres = null;
      if (await versNachweis()) {
        // (①) L'onglet a REMONTÉ : `monat` est retombé sur le mois courant
        // (useState(monthKey(new Date()))). Comparer le Gesamt d'AOÛT à celui
        // de SEPTEMBRE dirait « la classe a changé le Brutto » — un faux
        // rouge de pure cécité. Le mois retenu se repose AVANT de lire.
        await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
        await o.attendre(1200);
        if (monatWahl) {
          const remis = await waehleMonat(page, monatWahl);
          o.ok(remis.ok, `le mois de la mesure (${monatWahl}) est REPOSÉ après le retour au Nachweis (${remis.motif || "posé"})`);
          await o.attendre(1500);
        }
        const lageApres = await monatsLage(page);
        monatApres = lageApres ? lageApres.gewaehlt : null;
        await o.attendre(600);
        nApres = await lireNachweis(page);
      }
      o.mesure("nachweis_P-R01-VOLLZEIT_apres_classe", { ...(nApres || {}), monat: monatApres });
      o.ok(monatApres === monatWahl,
        `les deux lectures portent sur LE MÊME mois (avant: ${monatWahl}, après: ${monatApres})`);
      o.ok(!!nApres && nApres.gesamt === gesamtVollzeitAvant,
        `Lohnkosten-Gesamt INCHANGÉ par le seul changement de classe (avant: ${gesamtVollzeitAvant}, après: ${nApres && nApres.gesamt}) — n°102 : la classe VOYAGE, elle ne calcule rien`);
    } finally {
      // ---------- 6. Restauration du semis (la classe d'origine, pour les prochains ticks) ----------
      // Le `catch` d'ici n'AVALE rien : il empêche seulement une restauration
      // impossible (page morte) de RECOUVRIR l'exception d'origine, et il la
      // NOMME au rapport. Sans lui, la vraie cause disparaîtrait derrière le
      // dernier échec venu — la faute du garde-fou qui cache le manque.
      try {
        let surStundenloehne2 = await versStundenloehne();
        if (!surStundenloehne2) surStundenloehne2 = await versStundenloehne();
        o.ok(surStundenloehne2, "retour sur Stundenlöhne (pour rendre le sol)");
        if (surStundenloehne2) {
          // n°431 : la constante, SANS CONDITION, et vérifiée contre elle — jamais
          // contre une lecture de départ qui pouvait déjà être polluée.
          await steuerklasseSolZurueckgeben({
            ma: "P-R01-VOLLZEIT",
            lire: async (m) => { const l = (await lireZeilen(page)).find((x) => x.name === m); return l ? l.stkl : null; },
            ecrire: (m, v) => setzeSelect(page, m, 1, v),
            attendre: (ms) => o.attendre(ms), o, praefix: "test46",
          });
        }
      } catch (e) {
        o.mesure("test46_sol_nicht_zurueckgegeben", String((e && e.message) || e).slice(0, 200));
        o.ok(false, `n°431 — le sol n'a PAS pu être rendu : P-R01-VOLLZEIT reste en classe ${nouvelleClasse}`
          + ` pour le tick suivant (${String((e && e.message) || e).slice(0, 140)})`);
      }
    }

    await page.screenshot({ path: "v10-r01-test46-vertragsart-steuerklasse.jpeg", type: "jpeg", quality: 70 });
  },
};
