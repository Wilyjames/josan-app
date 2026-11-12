// ============================================================
//  SCHIRM · TEST 51 (KLÄRUNG) — ouvre une Klärung entre Lohnmanager et
//  Einsatzleiter.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.807-813 — « Ouvre une Klärung
//  entre Lohnmanager et Einsatzleiter. Vérifie : la question, la
//  réponse, le délai, la résolution, la trace — et que la paie du point
//  contesté attend la réponse. »
//
//  LE CIRCUIT (src/modules/lohn/klaerung.js) : Klärung erforderlich →
//  Frage gesendet → Antwort erhalten → geklärt → für Lohn freigegeben.
//  Le n°236 (clos, campagne v6) a câblé `offeneFaelleImMonat` comme
//  SEULE autorité de « qui attend encore » — lue par le bandeau rouge du
//  Lohn-Monat ET par la clôture (abschluss/logic.js). Cette sonde ne
//  rejoue pas le n°236 (déjà un banc, déjà clos) : elle PROUVE à l'écran,
//  en production, que le circuit entier — y compris la traversée vers
//  l'écran DURCHFÜHRUNG où l'Einsatzleitung répond — fait ce que le
//  n°236 garantit par le code (Wortlaut 176 : une frontière se traverse,
//  jamais seulement se nomme).
//
//  LE POINT CONTESTÉ : l'Ausfallschicht bezahlt du 26.08.2026 posée sur
//  P-R01-VOLLZEIT par le semis du TEST 49 (déjà dans le dépôt, REJOUÉE,
//  jamais recréée ici) sert de prétexte réaliste — « cette Ausfallschicht
//  était-elle bien un cas d'engagement empêché ? ».
//
//  SEMIS DE CETTE SONDE : un seul Fall de Klärung, posé PAR LA SONDE elle-
//  même via le formulaire « Fall anlegen » (pas de script hors-cadre —
//  la création EST le geste à l'écran que le test exige). Marqueur unique
//  dans le champ Schicht : « P-R01-TEST51-KLAERUNG » — sert à retrouver
//  la carte exacte parmi d'éventuels autres cas ouverts, sans jamais
//  cliquer par position. Le cas est mené JUSQU'À « für Lohn freigegeben »
//  avant la fin du lauf : rien n'est laissé en suspens sur les 69 réels
//  (aucun n'est touché — seul un Mitarbeiter P-R01-* porte le cas).
//
//  ------------------------------------------------------------
//  03.09.2026 — TICK D'ADAPTATION (campagne des 32 mesureurs + 45 répareurs,
//  245 défauts relevés, 73 graves, registre K-1452..K-1524 ; dossier des
//  règles K-1525 clos par K-1542). QUATRE DÉFAUTS DE L'INSTRUMENT, corrigés
//  ici — aucun ne disait quoi que ce soit de l'application :
//
//  1) CÉCITÉ DU MOIS (K-1414 / K-1417). Le bandeau « Lohn-Freigabe wartet
//     auf Klärung » n'est PAS global : LohnBereich.jsx l.263 le construit par
//     `offeneFaelleImMonat(klaerQ.data, mk)` — il ne montre que les cas du
//     mois AFFICHÉ. Or le cas que cette sonde pose naît dans le mois du
//     KlaerungTab (`useState(monthKey(new Date()))` — le mois COURANT, lu à
//     l'horloge), tandis que le Lohn-Monat atterrit sur le mois courant
//     SEULEMENT s'il porte des Einsätze, sinon sur le dernier mois qui en
//     porte (l.169-170) — février 2027 le 02.09, comme K-1414 l'a payé.
//     La sonde lisait donc un bandeau d'un AUTRE mois et rougissait à faux.
//     Elle CHOISIT désormais son mois avant de lire, et ce mois se lit à
//     l'horloge — jamais une date en dur (banc v10.keine-sonde-friert-ein-
//     datum-ein). Le parcours de la barre est celui de l'outil PARTAGÉ
//     scripts/v10/schirm/lohn-monat-suchen.mjs (monatSuchenNachLabel), qui
//     depuis le tick schirm-monat du 03.09 va en arrière PUIS en avant : le
//     mois courant est toujours dans la barre (K-1417), mais l'atterrissage
//     peut tomber au milieu, donc devant lui. Aucun pas n'est réécrit ici.
//
//  2) SOL NON RENDU APRÈS UNE ÉCRITURE. Cette sonde ÉCRIT (elle ouvre un
//     Fall). Un retour anticipé ou une exception au milieu du circuit
//     laissait le cas à mi-chemin — et un cas non libéré du mois courant
//     salit le bandeau de TOUTES les sondes du Lohn au lauf suivant, ainsi
//     que la clôture (abschluss/logic.js). Le circuit se termine désormais
//     dans un `finally` : le cas est POUSSÉ jusqu'à « für Lohn freigegeben »
//     quoi qu'il arrive, et la case « auch freigegebene zeigen » retrouve
//     son état d'origine.
//
//  3) TÉMOIN CHOISI PAR POSITION. `zeigeErledigteAktivieren` prenait la
//     PREMIÈRE `.chk.fns input` de la PAGE ENTIÈRE — LohnBereich en porte
//     d'autres. La case se trouve maintenant par son libellé, dans la
//     section LOHN-KLÄRUNG seule.
//
//  4) LA CARTE DU FORMULAIRE pouvait passer pour la carte d'un cas :
//     `liesKarte` cherchait `.uk-karte` contenant le marqueur sans exclure
//     « ⚖ Fall anlegen ». L'exclusion est explicite.
//
//  CE QUE CETTE SONDE NE PEUT PAS JUGER SEULE : tous les libellés qu'elle
//  compare passent par `tt()` (six langues). En allemand ils sont identiques
//  au texte source ; dans une autre langue, chaque `===` rougirait à faux.
//  La langue de l'écran est donc MESURÉE (`schirm_sprache`) pour qu'un rouge
//  nomme sa cause au lieu d'accuser l'application.
//
//  ------------------------------------------------------------
//  03.09.2026, MATIN — LA CAMPAGNE EST FINIE, ET CET ONGLET A GAGNÉ UN MÉTIER
//  (245 défauts mesurés le 02.09 · 112 graves, dont 73 confirmés et 39
//  réfutés · 194 réparés · 42 agents un par banc · registre : 69 des 73 clefs
//  fermées, 4 ouvertes — K-1462, K-1463, K-1468, K-1469 · suite : 790
//  fichiers, ~10 975 tests verts, 7 « expected fail »). On met à jour, on
//  n'efface pas.
//
//  · Q1 EST TRANCHÉE, ET ELLE VIT ICI. le propriétaire a répondu en bloc (« toutes
//    les questions ont comme réponse ta recommandation ») : un Einsatz dont
//    la DATE ne se lit pas n'est plus invisible — il remonte dans CET onglet,
//    en tête de « Kandidaten aus dem Plan », avec la mention « Datum
//    unlesbar » (src/modules/lohn/klaerung.js, `GRUND_DATUM_UNLESBAR` +
//    `klaerungsKandidaten` l.123-156 ; écran KlaerungTab.jsx l.94-105).
//    Trois traits que la sonde MESURE au lieu de les supposer :
//      · sa colonne date est « — » (aucun mois connu, donc rien d'affichable) ;
//      · il ignore le filtre de mois — il paraît quel que soit le mois choisi,
//        sinon il resterait invisible douze fois sur douze ;
//      · il se range EN TÊTE des candidats (l'écran n'en montre que 20).
//    La sonde ne peut pas FABRIQUER un tel Einsatz depuis l'écran (la garde
//    de `dayDate` refuse une date illisible à la naissance) : elle compte ce
//    que la production porte, et n'accuse personne quand il n'y en a aucun.
//
//  · Q26/Q29 (le verrou du mois exige un profil) NE CONCERNE PAS LE CIRCUIT
//    DE KLÄRUNG, mais elle dicte une règle à cette sonde : tout ce qu'elle
//    fait passe par des BOUTONS de l'écran, jamais par un appel de service.
//    L'écran, lui, porte toujours son profil. Une sonde qui appellerait
//    `abschlussRepository.schliessen(...)` ou `oeffnen(...)` nue serait
//    désormais refusée (« Rolle fehlt … ») et ce refus JUSTE se lirait comme
//    un défaut de l'application.
//  ------------------------------------------------------------
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const MARKER = "P-R01-TEST51-KLAERUNG";
const MA = "P-R01-VOLLZEIT";
const FRAGE = "War die Ausfallschicht am 26.08. ein echter Einsatzausfall? Bitte bestätigen.";
const ANTWORT = "Ja, bestätigt — Mann war einsatzbereit vor Ort, Einsatz konnte nicht stattfinden. Ausfall korrekt.";
const ENTSCHEIDUNG = "Durch Einsatzleitung bestätigt — bleibt bezahlt wie gebucht (26.08., Ausfallschicht bezahlt).";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH|LOHN-KLÄRUNG/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// Cliquer un onglet DANS LE TOOLBAR de LohnBereich (.plan-toolbar .seg2),
// jamais par klickText global : les mêmes libellés existent AILLEURS
// dans l'app (le menu latéral porte lui aussi « Lohn-Monat », vue légale
// distincte de l'onglet-segment — cliquer le mauvais élément a quitté
// LohnBereich et rendu la sonde muette sur le mauvais écran).
async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

const warteAufTitel = async (page, o, muster) => {
  for (let i = 0; i < 12; i++) {
    const ok = await page.evaluate((m) => [...document.querySelectorAll("section.sec")]
      .some((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || "")), muster);
    if (ok) return true;
    await o.attendre(500);
  }
  return false;
};

// ============================================================
//  03.09.2026 · LE MOIS SE CHOISIT AVANT DE LIRE (K-1414, K-1417).
//
//  Le libellé du mois courant se calcule à L'HORLOGE (jamais une date en
//  dur : banc v10.keine-sonde-friert-ein-datum-ein) et DANS LA LANGUE DE
//  L'ÉCRAN : `monthLabel` (src/lib/dates.js l.129) rend
//  `toLocaleDateString(activeLocale(), {month:"long", year:"numeric"})`, et
//  i18n.js l.2741 recopie cette locale dans `document.documentElement.lang`.
//  On la lit donc À LA PAGE — « September 2026 » en allemand, « septembre
//  2026 » en français : la sonde n'a aucun nom de mois écrit en dur.
// ============================================================
const aktuellerMonatLabel = (page) => {
  const jetzt = new Date();
  return page.evaluate((jahr, monatIndex) => {
    const loc = document.documentElement.lang || undefined;
    return new Date(jahr, monatIndex, 1).toLocaleDateString(loc, { month: "long", year: "numeric" });
  }, jetzt.getFullYear(), jetzt.getMonth());
};

/** Le geste complet : onglet Lohn-Monat, PUIS le mois courant, PUIS la
 *  lecture. Le parcours de la barre est celui de l'outil PARTAGÉ
 *  (`monatSuchenNachLabel`, tick schirm-monat du 03.09) : il va en arrière
 *  D'ABORD puis en avant — nécessaire ici, car le mois courant peut être
 *  DEVANT le mois d'atterrissage (K-1417 : le mois courant est toujours dans
 *  la barre, l'atterrissage peut donc tomber au milieu). Rien de ce parcours
 *  n'est réécrit ici. Rend ce que la barre a visité, pour qu'un échec nomme
 *  les mois regardés au lieu d'accuser l'application. */
async function zumLohnMonatAktuell(page, o, label) {
  await segment(page, o, "Lohn-Monat");
  await warteAufTitel(page, o, "LOHN-MONAT — AUTOMATISCH");
  const re = new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  return monatSuchenNachLabel(page, o, re);
}

// ---------- Onglet Klärung : formulaire « Fall anlegen » ----------
async function fallAnlegen(page, ma, schicht, grund) {
  return page.evaluate((ma, schicht, grund) => {
    const kartes = [...document.querySelectorAll(".uk-karte")];
    const formKarte = kartes.find((k) => ((k.querySelector(".uk-name") || {}).innerText || "").trim() === "⚖ Fall anlegen");
    if (!formKarte) return false;
    const sel = formKarte.querySelector("select.inp");
    const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setterSel.call(sel, ma);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    // 10.09.2026 : le formulaire porte UN champ Schicht (input) et le Grund
    // est un <textarea> (04.09, regle 3 : « un motif est un texte, pas une
    // ligne ») — l'ancien `inputs[1]` etait undefined : « Illegal invocation ».
    const inputs = [...formKarte.querySelectorAll("input.inp")].filter((i) => i.type !== "date");
    const ta = formKarte.querySelector("textarea.inp");
    if (!inputs[0] || !ta) return false;
    const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterInp.call(inputs[0], schicht);
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    const setterTa = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setterTa.call(ta, grund);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ma, schicht, grund);
}
async function fallAnlegenAbsenden(page) {
  return page.evaluate(() => {
    const kartes = [...document.querySelectorAll(".uk-karte")];
    const formKarte = kartes.find((k) => ((k.querySelector(".uk-name") || {}).innerText || "").trim() === "⚖ Fall anlegen");
    if (!formKarte) return false;
    const btn = formKarte.querySelector(".fakt button.btn-mini");
    if (!btn) return false;
    btn.click();
    return true;
  });
}

// ---------- Lire la carte d'un cas (onglet Klärung), par marqueur ----------
// 03.09.2026 : la carte du FORMULAIRE (« ⚖ Fall anlegen ») est une
// `.uk-karte` comme les autres et se tient AVANT la liste ; elle ne doit
// jamais être prise pour la carte d'un cas.
const liesKarte = (page, marker) => page.evaluate((marker) => {
  const k = [...document.querySelectorAll(".uk-karte")]
    .filter((x) => !/Fall anlegen/.test(((x.querySelector(".uk-name") || {}).innerText || "")))
    .find((k) => (k.innerText || "").includes(marker));
  if (!k) return null;
  const chip = k.querySelector(".wchip");
  const frage = k.querySelector(".klr-dialog.frage");
  const antwort = k.querySelector(".klr-dialog.antwort");
  const entscheidung = k.querySelector(".klr-dialog.fertig");
  const zeit = k.querySelector(".klr-zeit");
  return {
    // .wchip est en `text-transform:uppercase` (styles.js l.209) — cosmétique
    // seulement. innerText rend le texte VISUEL (majuscules) ; textContent
    // rend la valeur RÉELLE que le code compare (Klärung erforderlich, etc.).
    status: chip ? chip.textContent.trim() : null,
    frage: frage ? frage.innerText.trim() : null,
    antwort: antwort ? antwort.innerText.trim() : null,
    entscheidung: entscheidung ? entscheidung.innerText.trim() : null,
    createdSpur: zeit ? zeit.innerText.trim() : null,
  };
}, marker);

// ============================================================
//  03.09.2026 (Q1) — LES CANDIDATS QUE LA PAIE NE PEUT PAS TRANCHER SEULE.
//
//  Le panneau « Kandidaten aus dem Plan » (KlaerungTab.jsx l.94-105) est un
//  `.ln-panel` de la section LOHN-KLÄRUNG ; chaque candidat est une `.rowbtns`
//  dont le `span.fns` porte « <nom> · <datum> · <baustelle> — <grund> ». On
//  lit le TEXTE de la ligne, jamais un rang : l'ordre est celui du module
//  (les illisibles en tête), il n'est pas une adresse.
// ============================================================
const liesKandidaten = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-KLÄRUNG/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { section: false, panneau: false, titre: null, zeilen: [] };
  const panel = [...s.querySelectorAll(".ln-panel")]
    .find((p) => /Kandidaten/.test(((p.querySelector(".ln-panel-t") || {}).innerText || "").trim()));
  if (!panel) return { section: true, panneau: false, titre: null, zeilen: [] };
  return {
    section: true, panneau: true,
    titre: ((panel.querySelector(".ln-panel-t") || {}).innerText || "").trim(),
    zeilen: [...panel.querySelectorAll(".rowbtns")]
      .map((r) => ((r.querySelector("span.fns") || {}).innerText || "").trim())
      .filter(Boolean),
  };
});

// ---------- Cliquer un bouton EXACT dans la carte du marqueur ----------
async function klickExactInKarte(page, marker, texteExact) {
  return page.evaluate((marker, texteExact) => {
    const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const btn = [...k.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteExact);
    if (!btn) return false;
    btn.click();
    return true;
  }, marker, texteExact);
}
async function fuelleTextareaInKarte(page, marker, texte) {
  return page.evaluate((marker, texte) => {
    const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const ta = k.querySelector("textarea.inp");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, marker, texte);
}

// ---------- Lohn-Monat : le bandeau d'attente ----------
const liesBandeau = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const h = [...s.querySelectorAll(".hint")].find((h) => /Lohn-Freigabe wartet auf Klärung/.test(h.innerText || ""));
  return h ? h.innerText.trim() : null;
});

// ---------- Case « auch freigegebene zeigen » ----------
// 03.09.2026 : elle se prenait par POSITION (première `.chk.fns input` de la
// page entière) — LohnBereich en porte d'autres, et l'onglet Klärung n'est
// pas seul à l'écran. On la trouve par son libellé, DANS la section
// LOHN-KLÄRUNG, et l'on rend l'état PRÉCÉDENT pour pouvoir le restaurer.
const zeigeErledigteSetzen = (page, soll) => page.evaluate((soll) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-KLÄRUNG/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const lab = [...s.querySelectorAll("label.chk.fns")]
    .find((l) => /freigegebene/i.test(l.innerText || ""));
  const cb = lab && lab.querySelector("input[type=checkbox]");
  if (!cb) return null;
  const vorher = cb.checked;
  if (soll !== null && cb.checked !== soll) cb.click();
  return vorher;
}, soll === undefined ? null : soll);

// ---------- Durchführung : la section « KLÄRUNGEN DES LOHNBÜROS » ----------
const liesDurchfuehrungKarte = (page, marker) => page.evaluate((marker) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
  if (!k) return null;
  return { texte: k.innerText.trim() };
}, marker);
async function klickExactDansDurchfuehrungKarte(page, marker, texteExact) {
  return page.evaluate((marker, texteExact) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const btn = [...k.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteExact);
    if (!btn) return false;
    btn.click();
    return true;
  }, marker, texteExact);
}
async function fuelleTextareaDansDurchfuehrungKarte(page, marker, texte) {
  return page.evaluate((marker, texte) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const ta = k.querySelector("textarea.inp");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, marker, texte);
}


// 10.09.2026 — « ON DEMANDE AVANT DE LIBERER » (04.09, regle 1) : le bouton
// ouvre une question ; la liberation part au bouton du dialogue qui porte
// le meme libelle. Sans ce second clic, le cas restait « geklaert ».
async function freigebenMitBestaetigung(page, marker) {
  const klick = await klickExactInKarte(page, marker, "💶 für Lohn freigeben");
  if (!klick) return false;
  await new Promise((r) => setTimeout(r, 600));
  const ja = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg[role=dialog] .frage-box");
    if (!box) return { ok: false, grund: "aucun dialogue" };
    const b = [...box.querySelectorAll(".m-actions button")].find((x) => /für Lohn freigeben/i.test(x.innerText || ""));
    if (!b) return { ok: false, boutons: [...box.querySelectorAll(".m-actions button")].map((x) => x.innerText.trim()) };
    b.click(); return { ok: true };
  });
  return !!(ja && ja.ok);
}
export const probe = {
  nom: "lohn-klaerung",
  braucht: "sitzung",
  origine: "R01 · TEST 51 (KLÄRUNG)",
  joue: async (page, o) => {
    // 03.09.2026 — LE MOIS DE TRAVAIL SE LIT À L'HORLOGE, PAS DANS LE CODE.
    // Le KlaerungTab ouvre le cas dans `monthKey(new Date())` ; c'est donc
    // CE mois-là que le bandeau du Lohn-Monat doit afficher.
    let monatLabel = null;
    let checkboxVorher = null;

    const lauf = async () => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // Tous les libellés comparés plus bas passent par tt() : la langue de
    // l'écran est MESURÉE pour qu'un rouge nomme sa cause (voir l'en-tête).
    monatLabel = await aktuellerMonatLabel(page);
    o.mesure("schirm_sprache", await page.evaluate(() => document.documentElement.lang || null));
    o.mesure("monat_jetzt_label", monatLabel);

    // ---------- 1. Lohn-Monat AVANT : baseline du bandeau ----------
    let pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « Lohn (automatisch) » se rend");
    if (!pret) return;
    const m0 = await zumLohnMonatAktuell(page, o, monatLabel);
    o.mesure("lohnmonat_monatswahl_avant", m0);
    o.ok(m0.trouve, m0.trouve
      ? `la barre des mois s'ouvre sur le mois courant « ${m0.mois} » — le bandeau lu est celui du mois du cas`
      : monatFehlschlagSatz(`le mois courant « ${monatLabel} »`, m0));
    if (!m0.trouve) return;
    const bandeauAvant = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_avant", bandeauAvant);
    o.ok(!(bandeauAvant || "").includes(MARKER),
      `avant la création du cas, le bandeau du Lohn-Monat ne cite pas encore ${MA} pour ce cas (marqueur absent) — lu ${JSON.stringify(bandeauAvant)}`);

    // ---------- 2. Créer le Fall — « Klärung erforderlich » ----------
    await segment(page, o, "Klärung");
    const surKlaerung = await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    if (!surKlaerung) {
      const diag = await page.evaluate(() => ({
        seg2: [...document.querySelectorAll(".plan-toolbar .seg2 button")].map((b) => b.innerText.trim()),
        titres: [...document.querySelectorAll("section.sec .sec-t")].map((s) => s.innerText),
      }));
      o.mesure("diag_klaerung_manquant", diag);
      await page.screenshot({ path: "v10-r01-test51-diag-klaerung.jpeg", type: "jpeg", quality: 70 });
    }
    o.ok(surKlaerung, "l'onglet Klärung (« LOHN-KLÄRUNG — FÄLLE, DIE DIE PAIE NICHT ALLEIN ENTSCHEIDET ») se rend");
    if (!surKlaerung) return;

    // ---------- 2bis. Q1 : LE FILET DES DATES ILLISIBLES ----------
    // 03.09.2026 — décision de le propriétaire. Cette liste ramasse désormais ce que
    // les portes de la paie refusaient en SILENCE. La sonde ne peut pas semer
    // un tel Einsatz (la garde de `dayDate` refuse une date illisible à la
    // naissance) : elle COMPTE ce que la production porte. Zéro candidat
    // illisible n'est PAS un défaut — c'est une production saine.
    const kandidaten = await liesKandidaten(page);
    o.mesure("klaerung_kandidaten", kandidaten);
    const unlesbar = (kandidaten.zeilen || []).filter((z) => /Datum unlesbar|unlesbar|illisible/i.test(z));
    o.mesure("klaerung_datum_unlesbar", {
      nombre: unlesbar.length, zeilen: unlesbar,
      statut: unlesbar.length
        ? "Q1 tenue : un Einsatz a date illisible remonte ici au lieu de disparaitre"
        : "aucun Einsatz a date illisible dans la production ce lauf — Q1 non eprouvee a l ecran, pas un defaut",
    });
    o.ok(kandidaten.section, "la section LOHN-KLÄRUNG se lit (le panneau des candidats y vit ou n'y vit pas — encore faut-il l'avoir vue)");
    if (unlesbar.length) {
      // Le module pose « — » comme date (klaerung.js l.133) : aucun mois n'est
      // connu, donc rien n'est affichable — et surtout pas une date inventée.
      o.ok(unlesbar.every((z) => /·\s*—/.test(z)),
        `Q1 : chaque candidat « Datum unlesbar » porte « — » à la place d'une date (lu: ${JSON.stringify(unlesbar)})`);
      // Les illisibles se rangent EN TÊTE : c'est le défaut le plus urgent, et
      // l'écran ne montre que 20 candidats (KlaerungTab l.60).
      o.ok(/Datum unlesbar|unlesbar|illisible/i.test(kandidaten.zeilen[0] || ""),
        `Q1 : les candidats à date illisible sont EN TÊTE de la liste (1re ligne lue: ${JSON.stringify(kandidaten.zeilen[0])})`);
    }

    // ---------- Rejeu : la sonde LIT avant de POSER (leçon TEST 43) ----------
    // Un rejeu ultérieur retrouve un cas déjà mené jusqu'à « für Lohn
    // freigegeben » par le premier lauf — le circuit n'a rien à réécrire
    // deux fois (aucune API de suppression n'existe, et n'en aurait pas
    // à créer : la trace d'un Fall est permanente, comme celle d'un mois
    // clos). Le rejeu vérifie alors l'état TERMINAL et s'arrête là,
    // plutôt que d'empiler un second cas sous le même marqueur.
    // Mémoriser l'état de la case AVANT de la cocher : le sol se rend dans
    // le  (03.09.2026).
    const v = await zeigeErledigteSetzen(page, true);
    if (checkboxVorher === null) checkboxVorher = v;
    await o.attendre(1000);
    const dejaJoue = await liesKarte(page, MARKER);
    if (dejaJoue && dejaJoue.status === "für Lohn freigegeben") {
      o.mesure("fall_dejavu_terminal", dejaJoue);
      o.ok(true, `rejeu : le cas du marqueur ${MARKER} existe déjà, terminal « für Lohn freigegeben » (posé par un lauf antérieur) — circuit non rejoué, seul l'état final est re-vérifié`);
      o.ok((dejaJoue.frage || "").includes(FRAGE) && (dejaJoue.antwort || "").includes(ANTWORT) && (dejaJoue.entscheidung || "").includes(ENTSCHEIDUNG),
        "la trace complète (question, réponse, décision) reste lisible sur le cas terminal");
      // Chaque retour au Lohn-Monat RECHOISIT le mois courant : l'onglet se
    // remonte à son atterrissage à chaque changement de segment.
    await zumLohnMonatAktuell(page, o, monatLabel);
      const bandeauDejaJoue = await liesBandeau(page);
      o.mesure("lohnmonat_bandeau_dejavu", bandeauDejaJoue);
      o.ok(!(bandeauDejaJoue || "").includes(MARKER) && !(bandeauDejaJoue && bandeauDejaJoue.includes(MA) && !bandeauDejaJoue.includes("freigegeben")),
        `le bandeau ne cite plus ce cas terminal — lu ${JSON.stringify(bandeauDejaJoue)}`);
      await page.screenshot({ path: "v10-r01-test51-klaerung.jpeg", type: "jpeg", quality: 70 });
      return;
    }

    const formOk = await fallAnlegen(page, MA, MARKER, "TEST51 SCHIRM — " + FRAGE);
    o.ok(formOk, "le formulaire « Fall anlegen » (Mitarbeiter/Schicht/Grund) se trouve et se remplit");
    await o.attendre(400);
    const absOk = await fallAnlegenAbsenden(page);
    o.ok(absOk, "le bouton « Fall anlegen » se clique");
    await o.attendre(1800);

    let k1 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_anlegen", k1);
    o.ok(!!k1 && k1.status === "Klärung erforderlich",
      `le nouveau cas porte le statut « Klärung erforderlich » — lu ${JSON.stringify(k1 && k1.status)}`);

    // ---------- 3. Le bandeau du Lohn-Monat cite désormais ce cas ----------
    // Chaque retour au Lohn-Monat RECHOISIT le mois courant : l'onglet se
    // remonte à son atterrissage à chaque changement de segment.
    await zumLohnMonatAktuell(page, o, monatLabel);
    const bandeau2 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_anlegen", bandeau2);
    o.ok(!!bandeau2 && bandeau2.includes(MA) && bandeau2.includes("Klärung erforderlich"),
      `le bandeau « Lohn-Freigabe wartet auf Klärung » cite ${MA} (Klärung erforderlich) — lu ${JSON.stringify(bandeau2)}`);

    // ---------- 4. La question part à l'Einsatzleitung ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const revealOk = await klickExactInKarte(page, MARKER, "📨 Frage an Einsatzleitung");
    o.ok(revealOk, "le bouton « Frage an Einsatzleitung » de ce cas se clique");
    await o.attendre(500);
    const remplOk = await fuelleTextareaInKarte(page, MARKER, FRAGE);
    o.ok(remplOk, "la zone de texte de la question se remplit");
    await o.attendre(300);
    const sendOk = await klickExactInKarte(page, MARKER, "📨 Senden");
    o.ok(sendOk, "le bouton « Senden » se clique");
    await o.attendre(1800);

    const k2 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_frage", k2);
    o.ok(!!k2 && k2.status === "Frage gesendet", `statut « Frage gesendet » après l'envoi — lu ${JSON.stringify(k2 && k2.status)}`);
    o.ok(!!k2 && (k2.frage || "").includes(FRAGE), "la question posée reste visible sur le cas (trace)");

    // ---------- 5. Traversée vers Durchführung : l'Einsatzleitung répond ----------
    await klickText(page, "Durchführung");
    const surDf = await warteAufTitel(page, o, "KLÄRUNGEN DES LOHNBÜROS|DURCHFÜHRUNG DER SCHICHTEN");
    o.ok(surDf, "l'écran Durchführung se rend (frontière traversée, pas seulement nommée — Wortlaut 176)");

    const carteDf = await liesDurchfuehrungKarte(page, MARKER);
    o.mesure("durchfuehrung_karte_avant_antwort", carteDf);
    o.ok(!!carteDf && (carteDf.texte || "").includes(FRAGE),
      "le cas apparaît dans « KLÄRUNGEN DES LOHNBÜROS » avec sa question, côté Einsatzleitung");

    const revealAntwort = await klickExactDansDurchfuehrungKarte(page, MARKER, "💬 Antworten");
    o.ok(revealAntwort, "le bouton « Antworten » (Durchführung) se clique");
    await o.attendre(500);
    const remplAntwort = await fuelleTextareaDansDurchfuehrungKarte(page, MARKER, ANTWORT);
    o.ok(remplAntwort, "la zone de texte de la réponse se remplit");
    await o.attendre(300);
    const envoiAntwort = await klickExactDansDurchfuehrungKarte(page, MARKER, "Antworten");
    o.ok(envoiAntwort, "la réponse se soumet (bouton « Antworten » sans emoji, distinct du révélateur)");
    await o.attendre(1800);

    // ---------- 6. Retour au Lohn : « Antwort erhalten », le bandeau tient encore ----------
    await naviLohnAutomatisch(page, o);
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const k3 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_antwort", k3);
    o.ok(!!k3 && k3.status === "Antwort erhalten", `statut « Antwort erhalten » après la réponse de l'Einsatzleitung — lu ${JSON.stringify(k3 && k3.status)}`);
    o.ok(!!k3 && (k3.antwort || "").includes(ANTWORT), "la réponse reste visible sur le cas, avec son auteur et son horodatage (trace)");

    // Chaque retour au Lohn-Monat RECHOISIT le mois courant : l'onglet se
    // remonte à son atterrissage à chaque changement de segment.
    await zumLohnMonatAktuell(page, o, monatLabel);
    const bandeau3 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_antwort", bandeau3);
    o.ok(!!bandeau3 && bandeau3.includes(MA) && bandeau3.includes("Antwort erhalten"),
      `le bandeau tient encore APRÈS la réponse — « Antwort erhalten » n'est pas « für Lohn freigegeben » — lu ${JSON.stringify(bandeau3)}`);

    // ---------- 7. Le Lohnmanager tranche — « geklärt » ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const revealGekl = (await klickExactInKarte(page, MARKER, "✔ Entscheidung festhalten") || await klickExactInKarte(page, MARKER, "✔ geklärt …"));
    o.ok(revealGekl, "le bouton « geklärt … » se clique");
    await o.attendre(500);
    const remplGekl = await fuelleTextareaInKarte(page, MARKER, ENTSCHEIDUNG);
    o.ok(remplGekl, "la zone de texte de la décision se remplit");
    await o.attendre(300);
    const envoiGekl = (await klickExactInKarte(page, MARKER, "✔ Speichern") || await klickExactInKarte(page, MARKER, "✔ geklärt"));
    o.ok(envoiGekl, "la décision se soumet (bouton « geklärt » sans les points de suspension)");
    await o.attendre(1800);

    const k4 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_geklaert", k4);
    o.ok(!!k4 && k4.status === "geklärt", `statut « geklärt » après la décision — lu ${JSON.stringify(k4 && k4.status)}`);
    o.ok(!!k4 && (k4.entscheidung || "").includes(ENTSCHEIDUNG), "la décision reste visible sur le cas (trace)");

    // ---------- 8. « geklärt » ne libère toujours pas la paie (n°236 tenu) ----------
    // Chaque retour au Lohn-Monat RECHOISIT le mois courant : l'onglet se
    // remonte à son atterrissage à chaque changement de segment.
    await zumLohnMonatAktuell(page, o, monatLabel);
    const bandeau4 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_geklaert", bandeau4);
    o.ok(!!bandeau4 && bandeau4.includes(MA) && bandeau4.includes("geklärt"),
      `le bandeau tient ENCORE — « geklärt » n'est pas « für Lohn freigegeben » (n°236) — lu ${JSON.stringify(bandeau4)}`);

    // ---------- 9. Libération — « für Lohn freigegeben » ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const freiOk = await freigebenMitBestaetigung(page, MARKER);
    o.ok(freiOk, "le bouton « für Lohn freigeben » se clique");
    await o.attendre(1800);

    // Le cas quitte la liste par défaut (offeneFaelle) — révéler « auch
    // freigegebene zeigen » pour lire son statut final, comme la trace
    // permanente qu'il reste (n°236 : la fonction ne retire aucun euro,
    // elle retire le cas de « ce qui attend »).
    const disparu = await liesKarte(page, MARKER);
    o.mesure("fall_disparu_de_la_liste_ouverte", disparu);
    o.ok(!disparu, "le cas quitte la liste par défaut (offeneFaelle) une fois libéré");
    const v5 = await zeigeErledigteSetzen(page, true);
    if (checkboxVorher === null) checkboxVorher = v5;
    await o.attendre(1000);
    const k5 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_freigabe", k5);
    o.ok(!!k5 && k5.status === "für Lohn freigegeben", `statut final « für Lohn freigegeben » (« auch freigegebene zeigen » activé) — lu ${JSON.stringify(k5 && k5.status)}`);

    // ---------- 10. Le bandeau du Lohn-Monat cite désormais un cas de moins ----------
    // Chaque retour au Lohn-Monat RECHOISIT le mois courant : l'onglet se
    // remonte à son atterrissage à chaque changement de segment.
    await zumLohnMonatAktuell(page, o, monatLabel);
    const bandeau5 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_freigabe", bandeau5);
    o.ok(!(bandeau5 || "").includes(MARKER) && !(bandeau5 && bandeau5.includes(MA) && bandeau5.includes("geklärt")),
      `le point contesté n'attend plus — ce cas précis a quitté le bandeau — lu ${JSON.stringify(bandeau5)}`);

    await page.screenshot({ path: "v10-r01-test51-klaerung.jpeg", type: "jpeg", quality: 70 });
    };

    // ============================================================
    //  03.09.2026 · LE SOL SE REND, MEME QUAND LE CIRCUIT TOMBE.
    //
    //  Cette sonde est la seule du Lohn qui ECRIT un objet nouveau. Un
    //  retour anticipe (« l'onglet ne se rend pas »), une exception, un
    //  timeout : le Fall restait a mi-chemin, et un cas non libere du mois
    //  courant fait rougir a faux le bandeau de TOUTES les sondes du Lohn au
    //  lauf suivant — et bloque la cloture (abschluss/logic.js), qui lit la
    //  meme autorite `offeneFaelleImMonat` (n°236).
    //
    //  Le nettoyage POUSSE donc le cas jusqu'a « für Lohn freigegeben » par
    //  les memes boutons que le circuit, en BOUCLE BORNEE (au plus un pas par
    //  statut, jamais « tant que ») — puis rend la case a son etat d'origine.
    //  Il ne rougit RIEN : ce qu'il n'a pas pu ranger, il le MESURE
    //  (`aufraeumen`) ; un rangement mue laisserait la trace sans le fait.
    // ============================================================
    const aufraeumen = async () => {
      const spur = { versuche: [], status_ende: null, fehler: null };
      try {
        await zumLohnMonatAktuell(page, o, monatLabel);
        await segment(page, o, "Klärung");
        if (!(await warteAufTitel(page, o, "LOHN-KLÄRUNG"))) {
          spur.fehler = "l'onglet Klärung ne se rend pas — rangement impossible";
          return spur;
        }
        await zeigeErledigteSetzen(page, true);
        await o.attendre(800);
        // Au plus quatre pas : le circuit ne compte que quatre transitions.
        for (let i = 0; i < 4; i++) {
          const k = await liesKarte(page, MARKER);
          if (!k) { spur.status_ende = "aucun cas au marqueur"; return spur; }
          spur.status_ende = k.status;
          if (k.status === "für Lohn freigegeben") return spur;
          if (k.status === "Frage gesendet") {
            // La reponse ne se donne que cote Durchführung ; le rangement ne
            // traverse pas la frontiere — il le DIT.
            spur.fehler = "cas reste « Frage gesendet » : la reponse appartient a l'Einsatzleitung (Durchführung), le rangement ne la donne pas";
            return spur;
          }
          if (k.status === "geklärt") {
            spur.versuche.push(["freigeben", await freigebenMitBestaetigung(page, MARKER)]);
          } else {
            // « Klärung erforderlich » ou « Antwort erhalten » : trancher.
            const r = (await klickExactInKarte(page, MARKER, "✔ Entscheidung festhalten") || await klickExactInKarte(page, MARKER, "✔ geklärt …"));
            await o.attendre(400);
            const f = await fuelleTextareaInKarte(page, MARKER, ENTSCHEIDUNG + " [Rangement automatique de la sonde]");
            await o.attendre(300);
            spur.versuche.push(["geklaert", r, f, (await klickExactInKarte(page, MARKER, "✔ Speichern") || await klickExactInKarte(page, MARKER, "✔ geklärt"))]);
          }
          await o.attendre(1800);
        }
      } catch (e) {
        // JAMAIS DE CATCH MUET : l'echec du rangement est un fait du rapport.
        spur.fehler = `exception pendant le rangement : ${String(e).slice(0, 160)}`;
      }
      return spur;
    };

    try {
      await lauf();
    } finally {
      const spur = await aufraeumen();
      o.mesure("aufraeumen", spur);
      if (checkboxVorher === false) {
        try { await zeigeErledigteSetzen(page, false); } catch (e) { o.mesure("aufraeumen_checkbox_fehler", String(e).slice(0, 160)); }
      }
    }
  },
};
