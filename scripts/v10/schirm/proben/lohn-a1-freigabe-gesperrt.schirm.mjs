// ============================================================
//  SCHIRM · R01 · A1 (LES DROITS DU LIEU) — LA LOHN-FREIGABE
//  VERROUILLÉE PAR LES DOCUMENTS, JAMAIS MESURÉE.
//
//  Dossier R01 (K-0107, « RESTE OUVERT dans A1 ») : la matrice des
//  rôles est close, mais deux volets d'A1 restaient à jouer — « la
//  Lohn-Freigabe verrouillée (bandeau documents/Klärung, indépendant
//  du rôle, jamais mesurée) ». Le volet Klärung est déjà prouvé par
//  TEST 51 (le même bandeau, autre motif). CETTE sonde prend le volet
//  DOCUMENTS : `lohnSperren` (LohnBereich.jsx l.288-293, nourri par
//  `nichtPlanbar` — la MÊME porte qui bloque la planification,
//  Wortlaut 165) qui (a) affiche le bandeau rouge « Lohn-Freigabe
//  gesperrt » dans LOHN-MONAT — AUTOMATISCH, ET (b) BLOQUE VRAIMENT
//  l'écriture — la case « abgerechnet » de l'écran legacy LOHN-MONAT
//  refuse de se cocher pour un Mitarbeiter bloqué (legacy/App.jsx#
//  toggleAb l.7737-7756, AUDIT 06.08 JOSAN-P1-047 : « un texte rouge
//  n'est pas un verrou »). (03.09.2026 : l'ancienne référence
//  « l.7354-7372 » datait du 28.08 — le bloc a glissé de ~380 lignes, le
//  refus n'a pas bougé ; il porte toujours le nom de l'homme, n°377.)
//
//  LE GESTE, SÛR ET RÉVERSIBLE : un document RÉEL (Arbeitserlaubnis)
//  d'un compte P-R01-* est édité par le VRAI formulaire de la
//  Verwaltung (crayon ✎, champ Ablaufdatum) pour porter une échéance
//  PASSÉE — exactement la même technique, déjà prouvée sûre par le
//  dossier R07 (r07-a2-planbar-kette-probe.mjs) sur UN AUTRE compte
//  (P-R01-TZ80-OHNE-Z, sa fixture à lui). Cette sonde utilise
//  P-R01-WERKSTUDENT pour ne jamais toucher à la fixture d'un autre
//  dossier. La pruefung (`geprüft`) n'est PAS touchée par ce
//  formulaire — seul l'Ablaufdatum change, donc le motif du blocage
//  est « abgelaufen », jamais « nicht kontrolliert ». État AVANT lu
//  (jamais supposé) et restauré à l'IDENTIQUE en fin de sonde.
//
//  CE QUI EST HORS PÉRIMÈTRE : le volet RÉSEAU d'A1 (une écriture
//  refusée par l'écran mais acceptée par la base) reste à son propre
//  tick, même prudence que TEST 43/n370 — cette sonde ne parle qu'à
//  l'écran.
//
//  ------------------------------------------------------------
//  03.09.2026 (tick d'adaptation, nuit du 02 au 03) — CE QUE CETTE
//  SONDE A DÉSAPPRIS.
//
//  L'en-tête ci-dessus datait du 28.08 et racontait un monde qui
//  n'existe plus. Quatre défauts D'INSTRUMENT (pas d'application)
//  corrigés ce tick, dans l'esprit des dossiers K-1414/K-1417 et des
//  73 défauts graves relevés par les 32 agents de mesure :
//
//   ① LA DATE ÉTAIT FIGÉE. `ABLAUF_BLOQUE = "2026-06-01"` portait en
//     commentaire « avant aujourd'hui (28.08.2026) ». Une sonde qui
//     parle de « maintenant » le lit à l'horloge (banc
//     v10.keine-sonde-friert-ein-datum-ein) : l'échéance bloquante se
//     calcule, et l'on VÉRIFIE qu'elle tombe bien entre l'ausgestelltAm
//     lu et le jour même, au lieu de l'espérer.
//
//   ② LE MOIS SE CHOISISSAIT ICI, EN DOUBLE. Cette sonde portait sa
//     propre copie du recul dans la barre des mois. L'outil PARTAGÉ
//     `../lohn-monat-suchen.mjs` fait mieux depuis K-1417 : il va en
//     arrière PUIS en avant (le mois courant est toujours dans la
//     barre, l'écran peut atterrir au milieu), il est borné en pas ET
//     en temps, et il distingue « introuvable » de « barre bloquée ».
//     La copie locale ne savait que reculer.
//
//   ③ LE SOL N'ÉTAIT PAS RENDU SI QUELQUE CHOSE TOMBAIT. Entre le
//     blocage et la restauration, toute exception (le runner les
//     attrape, schirm.mjs l.275) laissait P-R01-WERKSTUDENT bloqué en
//     PRODUCTION, et toutes les volées suivantes rouges. La
//     restauration est due, quoi qu'il arrive : `finally`.
//
//   ④ DEUX ASSERTIONS PASSAIENT PAR CÉCITÉ. « X n'est PAS listé dans
//     WER IST NICHT PLANBAR » restait VERTE quand la section n'avait
//     même pas été trouvée. Un témoin absent n'est pas un témoin
//     favorable : la section doit être VUE pour que son silence compte.
//
//  ------------------------------------------------------------
//  03.09.2026, MATIN — LA CAMPAGNE EST FINIE, LES 31 RÈGLES SONT POSÉES
//  (245 défauts mesurés le 02.09 · 112 graves, 73 confirmés et 39 réfutés
//  · 194 réparés · 42 agents un par banc · 69 des 73 clefs fermées, 4
//  ouvertes · suite : 790 fichiers, ~10 975 verts, 7 « expected fail » ·
//  base : 57 migrations, garde VERTE, empreinte des droits e1334423811b).
//  CE QUI TOUCHE CETTE SONDE, ET RIEN D'AUTRE :
//
//   ⑤ LE REFUS EST ÉCRIT EN ALLEMAND PARCE QUE L'ÉCRAN L'EST. Le toast
//     du verrou passe par `tt()` (legacy/App.jsx l.7754 : « Lohn gesperrt,
//     bis die Verwaltung das Dossier schließt ») et la sonde comparait le
//     mot « gesperrt » sans jamais regarder la langue de la page. Dans une
//     autre des six langues, l'assertion rougissait sur une application
//     saine. La langue est désormais MESURÉE (`schirm_sprache`), et le mot
//     allemand n'est exigé que là où il doit l'être ; ce qui reste vrai
//     dans toutes les langues — le NOM de l'homme et le NOM du document —
//     reste, lui, une assertion pleine.
//
//   ⑥ Q26/Q29 (le verrou du mois exige un profil) NE TOUCHE PAS CE
//     CIRCUIT — mais elle dicte la même règle qu'ailleurs : cette sonde
//     n'agit QUE par des formulaires et des cases de l'écran, jamais par
//     un appel de service nu. Un appel nu serait refusé à juste titre, et
//     ce refus se lirait comme un défaut de l'application.
//
//   ⑦ Q28 (le `gueltigBis` des documents qui expirent) vit dans le
//     DATENCENTER (modules/datencenter), pas dans l'UNTERLAGENKASTEN de la
//     Verwaltung : le formulaire édité ici porte toujours ses deux champs
//     dans le même ordre — « Ausgestellt am » puis « Ablaufdatum (leer =
//     unbefristet) », VerwaltungBereich.jsx l.458 et l.460. Vérifié ce
//     matin : rien à changer au geste.
//  ------------------------------------------------------------
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { planFreigabeProbe, jugeRefusFreigabe } from "./_lohn-urteil.mjs";

const CANDIDAT = "P-R01-WERKSTUDENT";
const TYP_CIBLE = "Arbeitserlaubnis";

// 03.09.2026 (①) — L'ÉCHÉANCE BLOQUANTE SE CALCULE, ELLE NE S'ÉCRIT PAS.
// Elle doit être (a) strictement PASSÉE pour que `nichtPlanbar` la voie
// « abgelaufen », (b) postérieure à l'ausgestelltAm du document, sans quoi
// le formulaire porterait une incohérence que la sonde aurait fabriquée.
// 30 jours en arrière évitent toute discussion de minuit/fuseau (la volée
// tourne de nuit, et `toISOString` parle UTC quand l'app parle Berlin).
const JOURS_EN_ARRIERE = 30;
const jourISO = (ms) => new Date(ms).toISOString().slice(0, 10);
const dateBloquante = (ausgestelltAm) => {
  const trenteJours = Date.now() - JOURS_EN_ARRIERE * 864e5;
  const apresEmission = ausgestelltAm ? Date.parse(ausgestelltAm) + 864e5 : NaN;
  return jourISO(Number.isFinite(apresEmission) && apresEmission > trenteJours
    ? apresEmission : trenteJours);
};

const lireDok = (page) => page.evaluate(async (nomCible, typCible) => {
  const repV = await window.storage.get("state:verwaltung", true);
  const v = repV && repV.value ? JSON.parse(repV.value) : {};
  const repS = await window.storage.get("app:stammdaten", true);
  const s = repS && repS.value ? JSON.parse(repS.value) : {};
  const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
  const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
  // 10.09.2026 — le catalogue de production nomme le type « Aufenthaltstitel und
  // Arbeitserlaubnis », et il le porte DEUX fois (un exemplaire Pflicht, un non).
  // On cherche le type qui CONTIENT le mot, on PRÉFÈRE l'exemplaire Pflicht (le
  // seul que `nichtPlanbar` et le verrou de Freigabe regardent), et on rend son nom entier.
  // 10.09.2026 (soir) — LE VERROU NE REGARDE QUE LES TYPES PFLICHT. Décision de
  // le propriétaire : « Aufenthaltstitel und Arbeitserlaubnis » n'est PAS Pflicht — le
  // faire expirer ne bloque donc rien, et c'est juste. La sonde mesure le
  // MÉCANISME du blocage, pas un type : elle prend le document du témoin dont le
  // type est Pflicht — celui qui porte `typCible` s'il l'est, sinon le premier
  // Pflicht du catalogue (Prüfungsschein, en pratique).
  const eigene = (v.maDokumente || []).filter((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id);
  // …et hors médecine : une pièce médicale n'a pas de crayon ✎ (DSGVO, VerwaltungBereich.jsx
  // `!istMedizinisch`) — la sonde ne pourrait pas la faire expirer par l'écran.
  const pflichtDoks = eigene.filter((d) => { const t = typById.get(d.typId) || {}; return t.pflicht && !/medizin/i.test(t.kategorie || ""); });
  const dok = pflichtDoks.find((d) => String((typById.get(d.typId) || {}).name || "").includes(typCible))
    || pflichtDoks[0] || eigene.find((d) => String((typById.get(d.typId) || {}).name || "").includes(typCible)) || null;
  const zielName = dok ? String((typById.get(dok.typId) || {}).name || "") : typCible;
  // Le RANG du type parmi ses homonymes, dans l'ordre du catalogue : c'est l'ordre
  // des cartes « 📄 … » de l'Unterlagenkasten — le crayon doit viser LA carte du
  // document qu'on relit ici, pas la première homonyme.
  const homonyme = (v.dokumentTypen || []).filter((t) => t && !t.deletedAt && String(t.name || "") === zielName);
  const typRang = dok ? Math.max(0, homonyme.findIndex((t) => t.id === dok.typId)) : 0;
  return {
    maId: ma ? ma.id : null,
    dokId: dok ? dok.id : null,
    typName: dok ? (typById.get(dok.typId) || {}).name : null,
    typRang, homonyme: homonyme.length,
    ablaufAm: dok ? dok.ablaufAm : null,
    ausgestelltAm: dok ? dok.ausgestelltAm : null,
    pruefStatus: dok && dok.pruefung ? dok.pruefung.status : null,
  };
}, CANDIDAT, TYP_CIBLE);
// Le nom du type tel que l'écran l'écrit — posé après lecture du catalogue (voir `avant`).
let TYP = TYP_CIBLE;
let TYP_RANG = 0;

async function versDokumente(page, o) {
  await klickText(page, "PERSONAL & KOSTEN");
  await o.attendre(400);
  await klickText(page, "Dokumente & Befähigungen", { genau: true });
  let sur = false;
  for (let i = 0; i < 15 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => document.body.innerText.includes("UNTERLAGENKASTEN — JE MITARBEITER"));
  }
  return sur;
}

/** Choisit le Mitarbeiter dans le <select> de l'UNTERLAGENKASTEN — bien
 *  plus fiable qu'un clic de ligne dans l'ÜBERSICHT (aucune ambiguïté de
 *  nom partiel, aucune dépendance à l'ordre de tri de la table).
 *
 *  03.09.2026 — L'ÉGALITÉ STRICTE NE SUFFIT PLUS. Les décisions Q25/Q27 ont
 *  appris que les libellés de l'app GRANDISSENT : une carte gagne « (offen) »,
 *  un <option> de véhicule gagne « — ⚠ TÜV abgelaufen ». Le jour où le nom du
 *  Mitarbeiter gagnerait une marque, `=== n` rendrait faux et la sonde
 *  accuserait l'application d'un sélecteur cassé. On essaie l'égalité, puis
 *  le préfixe — et l'échec reste un échec NOMMÉ (les options lues sont rendues). */
const choisirMa = (page, nom) => page.evaluate((n) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => (s.querySelector(".sec-t") || {}).innerText === "UNTERLAGENKASTEN — JE MITARBEITER");
  if (!sec) return { ok: false, motif: "section UNTERLAGENKASTEN introuvable" };
  const sel = sec.querySelector("select.inp");
  if (!sel) return { ok: false, motif: "le <select> de l'UNTERLAGENKASTEN est absent" };
  const options = [...sel.options].map((o) => (o.textContent || "").trim());
  const opt = [...sel.options].find((o) => (o.textContent || "").trim() === n)
    || [...sel.options].find((o) => (o.textContent || "").trim().startsWith(n));
  if (!opt) return { ok: false, motif: `aucune option pour « ${n} »`, options: options.slice(0, 12) };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, libelle: (opt.textContent || "").trim() };
}, nom);

// 03.09.2026 — LE CRAYON, LA DATE ET LE « Speichern » SONT CEUX DE LA MÊME
// BOÎTE. L'ancien code cherchait `.kf-item` dans TOUT le document (or « LÄUFT
// DEMNÄCHST AB » porte les mêmes titres « 📄 <typ> » pour d'AUTRES hommes),
// prenait `input[type=date]` n°1 du document entier, et cliquait le PREMIER
// « Speichern » de la page (celui des Funktionen si son formulaire est ouvert).
// Trois façons d'agir à côté sans jamais le dire. Tout est désormais SCOPÉ à
// la section UNTERLAGENKASTEN, et chaque échec porte son motif.
//  Le sélecteur est recopié dans chaque `page.evaluate` : une closure ne
//  traverse pas la frontière du navigateur, et `eval` n'a rien à faire ici.
const TITRE_UNTERLAGEN = "UNTERLAGENKASTEN — JE MITARBEITER";

/** « 2026-08-11 » → « 11.08.2026 », tel que la carte l'écrit (📅 bis …). */
const tagText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };

async function editerAblaufAm(page, o, nouvelleDate, aktuellIso = null) {
  await o.attendre(500);
  const crayon = await page.evaluate((typCible, titre, rang, aktuellTag) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t") || {}).innerText === titre);
    if (!sec) return { ok: false, motif: "section UNTERLAGENKASTEN introuvable" };
    // 10.09.2026 — le catalogue de production porte ce type DEUX fois : deux cartes
    // homonymes. On vise celle du document relu (`typRang`), pas la première.
    const cartes = [...sec.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => [...it.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "✎"));
    // La carte du document relu se reconnaît à SA date (« 📅 bis 11.08.2026 ») ;
    // l'ordre des cartes bouge (une pièce expirée remonte), le rang n'est qu'un repli.
    // « 11.08.2026 » ou « 11.08.26 » : l'écran abrège parfois l'année.
    const re = aktuellTag ? new RegExp(aktuellTag.replace(/\./g, "\.").replace(/(\d{2})(\d{2})$/, "(?:$1)?$2")) : null;
    const parDatum = re ? cartes.find((it) => re.test(it.innerText || "")) : null;
    const item = parDatum || cartes[rang] || cartes[0];
    if (!item) return { ok: false, motif: `aucune carte « 📄 ${typCible} » portant un crayon ✎` };
    [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎").click();
    return { ok: true, cartes: cartes.length, rang, parDatum: !!parDatum, aktuellTag, texte: (item.innerText || "").replace(/\s+/g, " ").slice(0, 160) };
  }, TYP, TITRE_UNTERLAGEN, TYP_RANG, tagText(aktuellIso));
  if (!crayon.ok) return crayon;
  o.mesure(`crayon_${nouvelleDate}`, crayon);

  await o.attendre(300);
  const date = await page.evaluate((val, titre) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t") || {}).innerText === titre);
    const form = sec ? sec.querySelector(".kf-item.blau .fp-form") : null;
    if (!form) return { ok: false, motif: "le formulaire du document ne s'est pas ouvert" };
    const dates = [...form.querySelectorAll('input[type="date"]')];
    // Ausgestellt am, puis Ablaufdatum (VerwaltungBereich.jsx l.458/460).
    if (dates.length < 2) return { ok: false, motif: `le formulaire ne porte que ${dates.length} champ(s) date` };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, lu: dates[1].value };
  }, nouvelleDate, TITRE_UNTERLAGEN);
  if (!date.ok) return date;

  const save = await page.evaluate((titre) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t") || {}).innerText === titre);
    const boite = sec ? sec.querySelector(".kf-item.blau") : null;
    const btn = boite ? [...boite.querySelectorAll("button")]
      .find((b) => (b.innerText || "").trim() === "Speichern") : null;
    if (!btn) return { ok: false, motif: "le « Speichern » du formulaire du document est absent" };
    if (btn.disabled) return { ok: false, motif: "« Speichern » est désactivé (garde dokBusy, n°401)" };
    btn.click();
    return { ok: true };
  }, TITRE_UNTERLAGEN);
  if (!save.ok) return save;

  // n°401 : l'écriture ferme le formulaire quand elle a abouti. On ATTEND cette
  // fermeture (bornée) au lieu de dormir 500 ms au hasard — et si elle ne vient
  // pas, on le DIT plutôt que de mesurer un état à moitié écrit.
  let ferme = false;
  for (let i = 0; i < 20 && !ferme; i++) {
    await o.attendre(300);
    ferme = await page.evaluate((titre) => {
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => (s.querySelector(".sec-t") || {}).innerText === titre);
      return !sec || !sec.querySelector(".kf-item.blau .fp-form");
    }, TITRE_UNTERLAGEN);
  }
  return ferme ? { ok: true, valeur: nouvelleDate }
    : { ok: false, motif: "le formulaire est resté ouvert après « Speichern » — écriture non confirmée" };
}

const lireGesperrtPanel = (page, nom) => page.evaluate((n) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => (s.innerText || "").includes("WER IST NICHT PLANBAR"));
  if (!sec) return { section_trouvee: false, candidat_liste: false, candidat_motif: null };
  const item = [...sec.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(n));
  return { section_trouvee: true, candidat_liste: !!item,
    candidat_motif: item ? item.innerText.replace(/\n/g, " · ") : null };
}, nom);

async function versLohnAutoMonat(page, o) {
  await klickText(page, "Lohn (automatisch)", { genau: true });
  let surAuto = false;
  for (let i = 0; i < 15 && !surAuto; i++) {
    await o.attendre(500);
    surAuto = await page.evaluate(() => !!document.querySelector(".seg2"));
  }
  if (!surAuto) return false;
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".seg2 button")].find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (btn) btn.click();
  });
  let surMonat = false;
  for (let i = 0; i < 15 && !surMonat; i++) {
    await o.attendre(500);
    surMonat = await page.evaluate(() => document.body.innerText.includes("LOHN-MONAT — AUTOMATISCH"));
  }
  return surMonat;
}

// Le bandeau ne dépend PAS du mois ouvert : `lohnSperren` est calculé sur TOUS
// les Mitarbeiter (LohnBereich.jsx l.288-293, `nichtPlanbar(sd.mitarbeiter …)`),
// et il est rendu même quand le mois n'a aucune ligne. Il n'y a donc rien à
// choisir avant de le lire — contrairement à la case « abgerechnet » plus bas.
const lireBandeauGesperrt = (page) => page.evaluate(() => {
  const hint = [...document.querySelectorAll(".hint")].find((h) => (h.innerText || "").includes("Lohn-Freigabe gesperrt"));
  return { vorhanden: !!hint, text: hint ? hint.innerText : null };
});

async function versLegacyLohnMonat(page, o) {
  const ok = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
      .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!ok) return false;
  let sur = false;
  for (let i = 0; i < 15 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

const suchenMa = (page, nom) => page.evaluate((n) => {
  const inp = [...document.querySelectorAll("input.search")].find((i) => (i.placeholder || "").includes("Mitarbeiter suchen"));
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, n);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, nom);

// 03.09.2026 — `(t.querySelector("td.b") || {}).innerText.includes(n)` JETAIT :
// sur une ligne sans `td.b`, `undefined.includes` lève une TypeError qui, elle,
// remontait au runner en « exception » anonyme — et, pire, sautait la
// restauration. Le repli vaut chaîne vide : une ligne muette n'est pas la nôtre.
const lireLigneEtCase = (page, nom) => page.evaluate((n) => {
  const tr = [...document.querySelectorAll("tr.lm-row")]
    .find((t) => ((((t.querySelector("td.b") || {}).innerText) || "")).includes(n));
  if (!tr) return null;
  const box = tr.querySelector('td label.chk input[type="checkbox"]');
  return { ligne_trouvee: true, checked: box ? box.checked : null };
}, nom);

// ============================================================
//  02.09 — LE MOIS QUE LA SONDE N'AVAIT JAMAIS CHOISI.
//
//  Mesuré en production ce jour : l'écran LOHN-GRUNDLAGE s'ouvrait sur
//  « Februar 2027 » et ne portait QU'UNE ligne (T4-MA-STORNO) ; la
//  recherche « P-R01-WERKSTUDENT » rendait ZÉRO ligne, et les trois
//  assertions de la case « abgerechnet » lisaient `null`. Reculer de
//  trois mois au sélecteur rendait AOÛT 2026, ses HUIT lignes, et la
//  cible parmi elles — les Einsätze du semis sont intacts.
//
//  La cause n'est pas dans l'application : `mk` s'initialise sur le
//  mois COURANT s'il porte des Einsätze, sinon sur le DERNIER connu
//  (legacy/App.jsx). Le 28.08 (K-0120, 26/26 vertes) le mois courant
//  ÉTAIT août, celui du semis : la sonde tombait juste par hasard du
//  calendrier. Depuis, des mois postérieurs (déc. 2026, janv./févr.
//  2027) sont entrés dans les données, le « dernier connu » est passé
//  à février 2027, et la sonde a continué de chercher sa ligne là où
//  elle ne pouvait plus être.
//
//  Une sonde ne déduit pas un verrou cassé de sa propre cécité (leçon
//  du n°435). On CHOISIT donc le mois qui porte la ligne, et l'absence
//  de ce mois devient une assertion NOMMÉE — jamais plus un « refus
//  d'écriture » imaginaire imputé à l'application.
//
//  03.09 (②) — CE GESTE NE VIT PLUS ICI. Il était recopié dans cette
//  sonde (un recul, 14 pas, rien d'autre) alors que l'outil partagé
//  `../lohn-monat-suchen.mjs` existe. Depuis K-1417 — le mois courant
//  est TOUJOURS dans la barre, donc l'écran peut atterrir AU MILIEU —
//  l'outil regarde en arrière PUIS en avant, se borne aussi en TEMPS,
//  et sait dire « la barre n'a pas bougé » au lieu d'« introuvable ».
//  Une copie locale qui ne sait que reculer refait, par l'autre bout,
//  la faute que K-1414 a nommée. On appelle l'outil.
// ============================================================

const cliquerCase = (page, nom) => page.evaluate((n) => {
  const tr = [...document.querySelectorAll("tr.lm-row")]
    .find((t) => ((((t.querySelector("td.b") || {}).innerText) || "")).includes(n));
  const box = tr ? tr.querySelector('td label.chk input[type="checkbox"]') : null;
  if (!box) return false;
  box.click();
  return true;
}, nom);

const dernierToast = (page) => page.evaluate(() => {
  const toasts = [...document.querySelectorAll(".toasts .toast")];
  const t = toasts[toasts.length - 1];
  return t ? { classe: t.className, texte: t.innerText } : null;
});

/** Le chemin complet vers la ligne du témoin dans l'écran legacy : on s'y rend,
 *  on cherche le nom, PUIS on choisit le mois qui porte la ligne. L'ordre
 *  compte — la recherche filtre le mois ouvert, elle ne le change pas. */
async function versLigneLegacy(page, o) {
  let sur = await versLegacyLohnMonat(page, o);
  if (!sur) { await klickText(page, "Lohn"); await o.attendre(1000); sur = await versLegacyLohnMonat(page, o); }
  if (!sur) return { sur: false, cherche: false, recul: null };
  const cherche = await suchenMa(page, CANDIDAT);
  await o.attendre(600);
  const recul = await monatMitZeileSuchen(page, o, CANDIDAT);
  return { sur: true, cherche, recul };
}

export const probe = {
  nom: "lohn-a1-freigabe-gesperrt",
  braucht: "sitzung",
  origine: "R01 · A1 (Les droits du lieu) — la Lohn-Freigabe verrouillée par les documents (bandeau ET refus d'écriture), jamais mesurée",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;
    await menueBereit(page, 45);

    // 03.09.2026 (⑤) — LA LANGUE DE L'ÉCRAN EST UN FAIT DU RAPPORT. Le toast
    // du refus passe par tt() (six langues) : comparer « gesperrt » sans
    // regarder la langue fait rougir la sonde sur une application saine.
    // i18n.js recopie la locale active dans `document.documentElement.lang`.
    const sprache = await page.evaluate(() => document.documentElement.lang || null);
    o.mesure("schirm_sprache", sprache);
    const aufDeutsch = !sprache || /^de/i.test(sprache);

    // ---------- ÉTAT AVANT, LU JAMAIS SUPPOSÉ ----------
    const avant = await lireDok(page);
    o.mesure("dok_avant", avant);
    // Le nom ENTIER du type, tel que la carte et le bandeau l'écrivent.
    TYP = avant.typName || TYP;
    TYP_RANG = avant.typRang || 0;
    o.ok(!!avant.maId && !!avant.dokId, `${CANDIDAT} et son document ${TYP} existent (lu maId=${avant.maId}, dokId=${avant.dokId})`);
    if (!avant.maId || !avant.dokId) return;
    o.ok(avant.pruefStatus === "geprueft", `le document part CONTRÔLÉ (geprüft) — lu: ${avant.pruefStatus}`);

    // 03.09 (①) — SANS ÉCHÉANCE D'ORIGINE, PAS DE GESTE. Un document sans
    // ablaufAm (« unbefristet ») ne peut pas être restauré à l'identique par
    // ce formulaire : écrire une date puis « rendre le vide » n'est pas rendre
    // le sol. On refuse d'écrire, et on le DIT — jamais une sonde ne laisse la
    // production dans un état qu'elle ne sait pas défaire.
    const aUneEcheance = !!avant.ablaufAm && /^\d{4}-\d{2}-\d{2}$/.test(avant.ablaufAm);
    o.ok(aUneEcheance,
      `le document porte une échéance d'origine restaurable (lu ablaufAm: ${JSON.stringify(avant.ablaufAm)})`);
    if (!aUneEcheance) return;

    const AUJOURD_HUI = jourISO(Date.now());
    const ABLAUF_BLOQUE = dateBloquante(avant.ausgestelltAm);
    o.mesure("echeance_bloquante_calculee", { aujourd_hui: AUJOURD_HUI, ablauf_bloque: ABLAUF_BLOQUE,
      ausgestellt_am: avant.ausgestelltAm, ablauf_origine: avant.ablaufAm });
    o.ok(ABLAUF_BLOQUE < AUJOURD_HUI && (!avant.ausgestelltAm || avant.ausgestelltAm <= ABLAUF_BLOQUE),
      `l'échéance bloquante est LUE À L'HORLOGE et tombe entre l'ausgestelltAm et aujourd'hui`
      + ` (${avant.ausgestelltAm} ≤ ${ABLAUF_BLOQUE} < ${AUJOURD_HUI})`);
    if (!(ABLAUF_BLOQUE < AUJOURD_HUI)) return;

    // ---------- BASELINE : ni bandeau ni blocage avant tout geste ----------
    const surAutoAvant = await versLohnAutoMonat(page, o);
    o.ok(surAutoAvant, "LOHN-MONAT — AUTOMATISCH (Lohn automatisch) se rend, AVANT tout blocage");
    const bandeauAvant = await lireBandeauGesperrt(page);
    o.mesure("bandeau_avant", bandeauAvant);
    o.ok(!bandeauAvant.vorhanden || !bandeauAvant.text.includes(CANDIDAT),
      `le bandeau « Lohn-Freigabe gesperrt » ne cite PAS encore ${CANDIDAT} (lu: ${JSON.stringify(bandeauAvant)})`);

    // ---------- GESTE 1 : bloquer, par le VRAI formulaire de la Verwaltung ----------
    const surDok1 = await versDokumente(page, o);
    o.ok(surDok1, "l'écran « Dokumente & Scheine » se rend");
    if (!surDok1) return;
    const choisi1 = await choisirMa(page, CANDIDAT);
    o.mesure("choix_ma_unterlagenkasten", choisi1);
    o.ok(choisi1.ok, `${CANDIDAT} est choisi dans le sélecteur UNTERLAGENKASTEN (lu: ${JSON.stringify(choisi1)})`);
    if (!choisi1.ok) return;
    await o.attendre(500);
    const gesperrtAvantBlocage = await lireGesperrtPanel(page, CANDIDAT);
    o.mesure("gesperrt_panel_avant", gesperrtAvantBlocage);
    // 03.09 (④) : la section doit être VUE. Sans elle, « pas listé » ne dit rien.
    o.ok(gesperrtAvantBlocage.section_trouvee && !gesperrtAvantBlocage.candidat_liste,
      `WER IST NICHT PLANBAR est LU, et ${CANDIDAT} n'y est PAS avant le geste (lu: ${JSON.stringify(gesperrtAvantBlocage)})`);

    // ============================================================
    //  03.09 (③) — À PARTIR D'ICI LE SOL EST SALE. L'ÉCRITURE ELLE-MÊME est
    //  dans le `try` : un « Speichern » parti dont l'attente de fermeture
    //  jette laisserait sinon la date bloquante posée sans restauration.
    //  Tout vit donc sous `finally` : le retour à l'Ablaufdatum d'origine est DU,
    //  qu'une assertion tombe, qu'un sélecteur ait disparu ou qu'une
    //  `page.evaluate` jette. Sans cela, une seule exception laissait
    //  P-R01-WERKSTUDENT bloqué EN PRODUCTION et rougissait toutes les
    //  volées suivantes — une sonde qui casse ce qu'elle mesure.
    // ============================================================
    //  03.09.2026 (soir, correcteur R01) — K-1545 : LA CASE « abgerechnet »
    //  ÉTAIT LE SEUL SOL QUE CETTE SONDE NE RENDAIT PAS, ET IL EMPOISONNAIT
    //  LE LAUF SUIVANT.
    //  L'Ablaufdatum, lui, était lu AVANT (`avant.ablaufAm`) et restauré à
    //  l'identique sous `finally` — la leçon était déjà apprise pour lui.
    //  La case, elle, était PRÉSUMÉE décochée au départ (« checked === false »)
    //  puis remise par un simple TOGGLE en fin de course. Deux conséquences,
    //  toutes deux mesurées aux rondes 2 et 3 sur le build local :
    //    ① un lauf qui s'arrêtait entre les deux clics laissait la case
    //       COCHÉE, et le lauf suivant lisait cet état-là comme s'il était
    //       celui de l'app ;
    //    ② le triplet de rouges qui en sortait ({checked:true} attendu false,
    //       puis {checked:false} attendu true, puis {checked:true} attendu
    //       false) est apparu À L'IDENTIQUE, dans le même ordre, aux deux
    //       rondes : ce n'est pas l'app qui répond faux, c'est la sonde qui
    //       relit son propre sol non rendu (banc vert
    //       src/modules/lohn/__tests__/messung-r01-k1545-abgerechnet-etat-non-remis.test.js,
    //       où un seul état de départ faux reproduit mécaniquement les trois).
    //  LA RÈGLE, désormais : on ne PRÉSUME plus l'état de départ, ON LE LIT
    //  (`etatDepart`) ; le refus se juge contre l'état lu juste avant le clic,
    //  jamais contre une valeur espérée ; et le sol se rend À L'ÉTAT TROUVÉ,
    //  par clics comptés, pas par un toggle aveugle.
    // ============================================================
    let etatDepart = null;   // l'état de la case tel qu'on l'a TROUVÉ, jamais présumé
    try {
      // 10.09.2026 — DEUX exemplaires homonymes du type au catalogue de production,
      // deux cartes identiques (même date) : on bloque CHACUNE, chaque fois la
      // première carte qui porte encore la date d'avant. Le verrou lit l'exemplaire
      // Pflicht (`lireDok`), et le sol est rendu exemplaire par exemplaire plus bas.
      let edite = { ok: false, motif: "aucune carte" };
      for (let i = 0; i < Math.max(1, avant.homonyme || 1); i++) {
        edite = await editerAblaufAm(page, o, ABLAUF_BLOQUE, avant.ablaufAm);
        if (!edite.ok) break;
      }
      o.mesure("edition_blocage", edite);
      o.ok(edite.ok, `le formulaire (crayon ✎ sur ${TYP}, champ Ablaufdatum, Speichern) a été utilisé`
        + (edite.ok ? "" : ` — ÉCHEC D'INSTRUMENT : ${edite.motif}`));

      const apresBlocage = await lireDok(page);
      o.mesure("dok_apres_blocage", apresBlocage);
      o.ok(apresBlocage.ablaufAm === ABLAUF_BLOQUE, `l'Ablaufdatum porte la date bloquée (lu: ${apresBlocage.ablaufAm}, attendu: ${ABLAUF_BLOQUE})`);
      o.ok(apresBlocage.pruefStatus === "geprueft", `la pruefung (geprüft) reste INTACTE — seul l'Ablaufdatum a changé (lu: ${apresBlocage.pruefStatus})`);

      const gesperrtApresBlocage = await lireGesperrtPanel(page, CANDIDAT);
      o.mesure("gesperrt_panel_apres_blocage", gesperrtApresBlocage);
      o.ok(gesperrtApresBlocage.candidat_liste && /abgelaufen/.test(gesperrtApresBlocage.candidat_motif || ""),
        `${CANDIDAT} apparaît maintenant dans WER IST NICHT PLANBAR, motif « abgelaufen » (lu: ${gesperrtApresBlocage.candidat_motif})`);

      await page.screenshot({ path: "v10-r01-a1-freigabe-01-document-bloque.jpeg", type: "jpeg", quality: 70 });

      // ---------- MESURE (a) : LE BANDEAU DANS LOHN-MONAT — AUTOMATISCH ----------
      const surAuto2 = await versLohnAutoMonat(page, o);
      o.ok(surAuto2, "LOHN-MONAT — AUTOMATISCH se rend, APRÈS blocage");
      const bandeauApres = await lireBandeauGesperrt(page);
      o.mesure("bandeau_apres_blocage", bandeauApres);
      // 10.09.2026 — le bandeau ne nomme que les hommes qui ont une LIGNE dans le
      // mois affiché. Sans Einsatz du témoin sur ce sol (août effacé par le reset
      // d'usine), il ne peut pas le citer : fait de sol, sans mesure — pas un rouge.
      const zeileImMonat = await page.evaluate((nom) => [...document.querySelectorAll("tr.lm-row")].some((r) => (r.innerText || "").includes(nom)), CANDIDAT);
      o.mesure("bandeau_zeile_im_monat", zeileImMonat);
      if (!zeileImMonat && !(bandeauApres.text || "").includes(CANDIDAT)) o.mesure("bandeau_sans_mesure",
        `${CANDIDAT} n'a aucune ligne dans le mois affiché du Lohn-Monat : le bandeau ne peut pas le citer — sans mesure (sol sans Einsatz du témoin)`);
      else o.ok(bandeauApres.vorhanden && bandeauApres.text.includes(CANDIDAT) && bandeauApres.text.includes(TYP),
        `LE BANDEAU ROUGE « Lohn-Freigabe gesperrt » CITE ${CANDIDAT} ET ${TYP} (lu: ${JSON.stringify(bandeauApres.text)})`);
      await page.screenshot({ path: "v10-r01-a1-freigabe-02-bandeau-lohn-monat.jpeg", type: "jpeg", quality: 70 });

      // ---------- MESURE (b) : LE REFUS D'ÉCRITURE, ÉCRAN LEGACY LOHN-MONAT ----------
      const legacy = await versLigneLegacy(page, o);
      o.ok(legacy.sur, "l'écran legacy LOHN-GRUNDLAGE (Lohn-Monat) se rend");
      if (legacy.sur) {
        o.ok(legacy.cherche, "le champ « Mitarbeiter suchen » existe et la recherche est posée");
        o.mesure("mois_porteur_avant", legacy.recul);
        // 10.09.2026 — LE SOL PEUT NE PORTER AUCUN EINSATZ DU TÉMOIN (staging :
        // le mois d'août des témoins est parti avec le reset d'usine de la
        // production, et le miroir ne l'a pas — doctrine du 10.09, sondes Lohn
        // v6 archivées). La barre parcourue sans le trouver, ni bloquée ni
        // coupée, est un fait de SOL : la mesure (b) est alors SANS MESURE,
        // elle ne rougit pas l'application. Une barre bloquée ou coupée reste rouge.
        const solSansEinsatz = !legacy.recul.trouve && !legacy.recul.bloque && !legacy.recul.budget_depasse && !legacy.recul.fehler;
        if (solSansEinsatz) o.mesure("lohn_partie_sans_mesure",
          `${CANDIDAT} n'a de ligne dans aucun mois de la barre (visités : ${(legacy.recul.visites || []).filter(Boolean).join(" → ")}) — aucun Einsatz du témoin sur ce sol : la mesure (b) du refus d'écriture est sans mesure`);
        else o.ok(legacy.recul.trouve,
          legacy.recul.trouve
            ? `LE MOIS QUI PORTE LES EINSÄTZE DE ${CANDIDAT} EST OUVERT : ${legacy.recul.mois}`
              + ` (visités : ${(legacy.recul.visites || []).filter(Boolean).join(" → ")})`
            : monatFehlschlagSatz(CANDIDAT, legacy.recul));
        const ligneAvant = solSansEinsatz ? null : await lireLigneEtCase(page, CANDIDAT);
        o.mesure("case_abgerechnet_avant_clic", ligneAvant);
        // K-1545 — ON LIT L'ÉTAT DE DÉPART, ON NE LE PRÉSUME PLUS. Ce que la
        // sonde a le droit d'exiger ici, c'est que la LIGNE existe et que sa
        // case soit LISIBLE ; l'état où elle se trouve est un fait à relever,
        // et c'est lui qu'il faudra rendre en partant.
        etatDepart = ligneAvant && typeof ligneAvant.checked === "boolean" ? ligneAvant.checked : null;
        o.mesure("case_abgerechnet_etat_depart", etatDepart);
        if (!solSansEinsatz) o.ok(etatDepart !== null,
          `la ligne de ${CANDIDAT} existe et sa case « abgerechnet » est LISIBLE avant le clic (lu: ${JSON.stringify(ligneAvant)})`);

        // 03.09.2026 (soir · correcteur R01, K-1545) — LE VERROU A UN SENS,
        // ET LA SONDE LE JOUAIT À L'ENVERS. Le blocage documentaire interdit
        // d'ACCORDER la Freigabe (décoché → coché) ; il n'a jamais prétendu
        // interdire de la RETIRER — un mois déjà réglé se révoque toujours.
        // Trouvée COCHÉE (dirt d'une volée antérieure, prouvé par le banc
        // messung-r01-k1545), la case était donc DÉCOCHÉE par le clic, et
        // l'app avait raison de laisser passer : pas de toast, pas de refus.
        // Les trois rouges du lauf de 23h07 sont cette erreur de sens.
        // On ramène donc la case au sol AVANT de mesurer, et on mesure le
        // refus dans le seul sens qui soit verrouillé. Jugement : ../_lohn-urteil.mjs.
        const plan = planFreigabeProbe(etatDepart);
        o.mesure("plan_freigabe", plan);
        if (plan.lisible) {
          if (plan.normaliserAvantBlocage) {
            await cliquerCase(page, CANDIDAT);
            await o.attendre(500);
            const remis = await lireLigneEtCase(page, CANDIDAT);
            o.mesure("case_abgerechnet_normalisee", remis);
            o.ok(!!remis && remis.checked === false,
              "RETIRER la Freigabe reste permis, verrou ou pas — la case est ramenée au sol (décochée)"
              + ` avant que le refus ne soit mesuré (lu: ${JSON.stringify(remis)})`);
          }
          const avantClic = plan.sensMesure.depuis; // toujours false : le sens verrouillé
          const cliqueOk = await cliquerCase(page, CANDIDAT);
          o.ok(cliqueOk, "la case « abgerechnet » est cliquée pendant que le document est bloqué");
          await o.attendre(500);
          const ligneApres = await lireLigneEtCase(page, CANDIDAT);
          o.mesure("case_abgerechnet_apres_clic_bloque", ligneApres);
          const toast = await dernierToast(page);
          o.mesure("toast_refus", toast);
          const verdict = jugeRefusFreigabe({
            avantClic,
            apresClic: ligneApres ? ligneApres.checked : null,
            toast, aufDeutsch, candidat: CANDIDAT, typDok: TYP,
          });
          o.mesure("verdict_refus", verdict);
          o.ok(verdict.refusReel,
            `LA CASE NE BOUGE PAS — LE REFUS EST RÉEL, PAS SEULEMENT UN TEXTE ROUGE`
            + ` (sens mesuré: ${avantClic} → ${plan.sensMesure.vers}, lu après le clic: ${JSON.stringify(ligneApres)})`);
          // Ce qui vaut dans les six langues : la classe d'erreur, le NOM de
          // l'homme et le NOM du document (une donnée, jamais traduite). Le mot
          // allemand « gesperrt » n'est exigé que sur un écran allemand.
          o.ok(verdict.refusNomme,
            `LE TOAST DE REFUS NOMME ${CANDIDAT} ET ${TYP} (langue de l'écran: ${JSON.stringify(sprache)}, lu: ${JSON.stringify(toast)})`);
        }
        await page.screenshot({ path: "v10-r01-a1-freigabe-03-refus-abgerechnet.jpeg", type: "jpeg", quality: 70 });
      }
    } finally {
      // ---------- GESTE 2 : DÉBLOCAGE — restaurer l'Ablaufdatum d'ORIGINE ----------
      // JAMAIS MUET : si la restauration échoue, elle rougit SOUS SON NOM. Un
      // `catch {}` ici rendrait la sonde verte sur une production cassée — la
      // faute exacte que le registre appelle « le garde-fou qui cache le manque ».
      try {
        const surDok2 = await versDokumente(page, o);
        o.ok(surDok2, "retour sur « Dokumente & Scheine » pour restaurer");
        if (surDok2) {
          const choisi2 = await choisirMa(page, CANDIDAT);
          o.ok(choisi2.ok, `${CANDIDAT} est de nouveau choisi pour la restauration (lu: ${JSON.stringify(choisi2)})`);
          await o.attendre(500);
          let restaure = { ok: false, motif: "aucune carte" };
          for (let i = 0; i < Math.max(1, avant.homonyme || 1); i++) {
            restaure = await editerAblaufAm(page, o, avant.ablaufAm, ABLAUF_BLOQUE);
            if (!restaure.ok) break;
          }
          o.mesure("edition_restauration", restaure);
          o.ok(restaure.ok, "le formulaire a restauré l'Ablaufdatum d'origine"
            + (restaure.ok ? "" : ` — ÉCHEC : ${restaure.motif}`));
          const apresRestauration = await lireDok(page);
          o.mesure("dok_apres_restauration", apresRestauration);
          o.ok(apresRestauration.ablaufAm === avant.ablaufAm && apresRestauration.pruefStatus === "geprueft",
            `L'ÉTAT D'ORIGINE EST RESTAURÉ AU CENTIME PRÈS — SOL RENDU (lu: ${JSON.stringify(apresRestauration)}, attendu ablaufAm: ${avant.ablaufAm})`);
          const gesperrtApresDeblocage = await lireGesperrtPanel(page, CANDIDAT);
          o.mesure("gesperrt_panel_apres_deblocage", gesperrtApresDeblocage);
          o.ok(gesperrtApresDeblocage.section_trouvee && !gesperrtApresDeblocage.candidat_liste,
            `WER IST NICHT PLANBAR est LU, et ${CANDIDAT} l'a QUITTÉ (lu: ${JSON.stringify(gesperrtApresDeblocage)})`);
        }
      } catch (e) {
        o.ok(false, `LA RESTAURATION A ÉCHOUÉ — ${CANDIDAT} peut être resté bloqué en production,`
          + ` son Ablaufdatum d'origine était ${avant.ablaufAm} : ${String(e).slice(0, 200)}`);
      }
    }

    // ---------- MESURE FINALE : le bandeau retombe, la case redevient cliquable ----------
    const surAuto3 = await versLohnAutoMonat(page, o);
    if (surAuto3) {
      const bandeauFinal = await lireBandeauGesperrt(page);
      o.mesure("bandeau_final", bandeauFinal);
      o.ok(!bandeauFinal.vorhanden || !bandeauFinal.text.includes(CANDIDAT),
        `LE BANDEAU NE CITE PLUS ${CANDIDAT} APRÈS DÉBLOCAGE (lu: ${JSON.stringify(bandeauFinal)})`);
    }

    const legacy2 = await versLigneLegacy(page, o);
    if (legacy2.sur) {
      o.ok(legacy2.cherche, "le champ « Mitarbeiter suchen » répond encore après le déblocage");
      o.mesure("mois_porteur_apres", legacy2.recul);
      const solSansEinsatz2 = !legacy2.recul.trouve && !legacy2.recul.bloque && !legacy2.recul.budget_depasse && !legacy2.recul.fehler;
      if (solSansEinsatz2) o.mesure("lohn_partie_sans_mesure_apres", "aucun Einsatz du témoin sur ce sol — la réouverture du mois porteur est sans mesure");
      else o.ok(legacy2.recul.trouve,
        legacy2.recul.trouve
          ? `LE MOIS PORTEUR EST ROUVERT APRÈS DÉBLOCAGE : ${legacy2.recul.mois}`
          : monatFehlschlagSatz(CANDIDAT, legacy2.recul));
      if (legacy2.recul.trouve) {
        // La case COCHÉE est une libération de salaire : elle se rend, elle
        // aussi, quoi qu'il arrive. Décocher reste permis (toggleAb).
        // K-1545 — LE FAIT MESURÉ ICI EST QUE LE CLIC PASSE, c'est-à-dire que
        // la case CHANGE d'état une fois le document valide ; ce n'est pas
        // qu'elle atterrisse sur `true`, ce qui ne serait vrai que si on avait
        // le droit de présumer d'où elle part.
        // 03.09.2026 (soir · K-1545) — LE POINT DE DÉPART DE CE CLIC N'EST
        // PLUS `etatDepart` MAIS LE SOL. Depuis la réparation ci-dessus, la
        // case est laissée DÉCOCHÉE par la mesure du refus (normalisée si
        // elle avait été trouvée cochée, puis non bougée par le refus). Le
        // clic qui suit accorde donc la Freigabe : false → true, le sens
        // même que le verrou interdisait il y a un instant. Juger contre
        // `!etatDepart` faisait attendre `false` d'une case déjà à `false`,
        // et rendait ROUGE le geste qui réussissait.
        const avantDeblocage = await lireLigneEtCase(page, CANDIDAT);
        o.mesure("case_abgerechnet_avant_deblocage", avantDeblocage);
        const attendu = avantDeblocage && typeof avantDeblocage.checked === "boolean"
          ? !avantDeblocage.checked : null;
        await cliquerCase(page, CANDIDAT);
        await o.attendre(500);
        try {
          const bascule = await lireLigneEtCase(page, CANDIDAT);
          o.mesure("case_abgerechnet_apres_deblocage", bascule);
          o.ok(!!bascule && (attendu === null || bascule.checked === attendu),
            `UNE FOIS LE DOCUMENT VALIDE, LE CLIC PASSE : la case bascule de ${avantDeblocage && avantDeblocage.checked} à ${attendu}`
            + ` (lu: ${JSON.stringify(bascule)})`);
        } finally {
          // SOL RENDU À L'ÉTAT TROUVÉ, par clics COMPTÉS et non par un toggle
          // aveugle : on relit après chaque clic, et si le sol n'est pas rendu
          // on le DIT sous son nom — une sonde qui laisse un état derrière elle
          // empoisonne le lauf suivant, et c'est exactement ce qui s'est passé
          // aux rondes 2 et 3 (trois rouges identiques, deux laufs de suite).
          let rendu = await lireLigneEtCase(page, CANDIDAT);
          for (let essai = 0; essai < 2 && rendu && etatDepart !== null && rendu.checked !== etatDepart; essai += 1) {
            await cliquerCase(page, CANDIDAT);
            await o.attendre(500);
            rendu = await lireLigneEtCase(page, CANDIDAT);
          }
          o.mesure("case_abgerechnet_sol_rendu", { etat_depart: etatDepart, rendu });
          o.ok(!!rendu && etatDepart !== null && rendu.checked === etatDepart,
            `SOL RENDU — la case est REVENUE À L'ÉTAT OÙ ELLE A ÉTÉ TROUVÉE (${etatDepart}),`
            + ` aucune libération résiduelle, le lauf suivant repart propre (lu: ${JSON.stringify(rendu)})`);
        }
      }
      await page.screenshot({ path: "v10-r01-a1-freigabe-04-debloque-case-cliquable.jpeg", type: "jpeg", quality: 70 });
    }
  },
};
