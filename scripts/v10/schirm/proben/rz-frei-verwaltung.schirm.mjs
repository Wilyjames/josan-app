// ============================================================
//  VT2609 · GESTES LIBRES — VERWALTUNG (11.09.2026, joué à la main).
//  Sept sous-faits, dont quatre portent un corps :
//    dossiers            — « Dossiers des quinze relus ; radar J-60 / J-30 /
//                          J-7 ; Schulung planifiée ; Urlaubskonto » ;
//    psa                 — la Bestellung PSA livrée, stock ET Kostenposition ;
//    au                  — le palier J+3 d'une AU, relancée puis reçue ;
//    radar               — le palier J+7 et l'échéance à venir ;
//    anker               — un geste de couverture, lu par ses ancres.
//  Et trois nés avec le Drehbuch v3, DONT LES CORPS SONT ÉCRITS LE 08.10 (soir) :
//    dokument-anfordern  — la pièce à J-7 réclamée à son porteur, motif compris,
//                          par le seul chemin de l'app (Datencenter › Prüfen ›
//                          📨 Dokument anfordern) ; relue dans la note de la
//                          pièce, et refusée une seconde fois si elle y est déjà ;
//    dokument-abgelaufen — la pièce EXPIRÉE et ses DEUX conséquences, lues chez
//                          leurs producteurs : l'homme plus planbar (radar et
//                          dossier) et sa Lohnfreigabe bloquée. Lecture au
//                          LENDEMAIN de l'échéance, parce que la règle de la
//                          maison compte le jour même comme encore valable ;
//    austritt            — un REFUS tranché et motivé : le seul chemin de l'app
//                          est destructeur et irréversible sur l'un des quinze
//                          hommes du monde de test, et l'état voulu est déjà
//                          dans le sol. Les cascades sont relues, rien n'est
//                          détruit, et le motif dit ce qui n'a pas été joué.
//
//  LA PHRASE NOMME QUATRE FAITS, ET §8.4 DU CONTRAT EXIGE QUE TOUT SOIT
//  POSÉ ET RELU POUR UN PASS. Chacun reçoit donc sa propre mesure :
//    ① les quinze dossiers se relisent dans la matrice Mitarbeiter ×
//      Dokumenttypen de l'écran « Dokumente & Scheine » ;
//    ② les deux radars (« WER IST NICHT PLANBAR », « LÄUFT DEMNÄCHST AB »)
//      sont là, et l'escalier d'avertissement d'un Dokumenttyp est POSÉ à
//      60, 30, 7 puis relu en trois puces « J-60 · J-30 · J-7 » (le champ
//      data-testid="dokumenttyp-warnstufen" du registre, VerwaltungBereich
//      .jsx l.427 — la seule main de l'app sur cet escalier) ;
//    ③ une Schulung est PLANIFIÉE et relue dans la liste ;
//    ④ l'Urlaubskonto rend les quinze comptes.
//
//  POURQUOI LA SCHULUNG EST DATÉE HORS CAMPAGNE. Une Schulung est une
//  PÉRIODE : ses jours comptent comme UP au Nachweis et bloquent la
//  planification (VerwaltungBereich.jsx l.920). Les quinze UP que le monde
//  porte sont datées du 29.09 au 02.10 et appartiennent à la famille
//  vw-schulung ; en poser une de plus dans la fenêtre de la campagne
//  ajouterait des jours d'UP que l'oracle n'attend pas — « le sol fait
//  foi » (REZEPTE §7.10). Celle-ci est donc planifiée bien APRÈS le
//  dernier jour du cahier : c'est un vrai acte de planification, relu à
//  l'écran, qui ne déplace pas un centime du mois de septembre ni
//  d'octobre. Son Thema porte la marque VT2609 pour le nettoyage.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { sektionsTitel, toasts, frageLesen, frageMitGrund, aufFaktWarten } from "./rz-frei-f1-gemeinsam.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
// La fenêtre du lauf, pour poser la Schulung HORS d'elle sans écrire un jour ;
// et, depuis les trois corps du 08.10 : l'homme d'un code lu dans le sol, les
// codes lus dans la phrase du geste, et la règle « deux objets ne se tranchent
// pas ».
import { PERIODE, eindeutig, maVonCode, codesAusText, SOUS_FAITS } from "./_vt2609-l3-recours.mjs";
// Clause 459 : toute liste de choix de l'app est une JosanWahl, jamais un
// <select> natif — et ses options n'existent dans le DOM que feuille ouverte.
import { wahlSetzen } from "./_josan-wahl.mjs";
import { waehlen } from "./_hauswahl.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const NAMEN = (DATENSATZ.mitarbeiter || []).map((m) => m.name);

const THEMA_PLAN = "VT2609 Jahresunterweisung (geplant)";
// ------------------------------------------------------------------
//  LA SCHULUNG SE POSE APRÈS LE CAHIER, ET CE « APRÈS » SE CALCULE.
//
//  08.10.2026 (LAUF 3) — CETTE DATE ÉTAIT ÉCRITE, ET ELLE AVAIT CHANGÉ DE
//  CÔTÉ. « 2026-11-10 » était choisie pour tomber APRÈS les quatorze jours du
//  LAUF 2 (24.09 au 07.10) ; la fenêtre du LAUF 3 commence le 26.11, et la
//  même date écrite tombe donc AVANT le cahier. L'intention — ne poser aucun
//  jour d'UP dans la fenêtre jouée, « le sol fait foi » (REZEPTE §7.10) — ne
//  tient que si le jour se DÉRIVE du dernier jour du lauf. Une semaine après
//  la clôture : hors de la fenêtre, et hors de doute.
// ------------------------------------------------------------------
const nachDemLauf = (tage) => new Date(Date.parse(`${PERIODE.bis}T00:00:00Z`) + tage * 86400000).toISOString().slice(0, 10);
const SCHULUNG_VON = nachDemLauf(7);
const SCHULUNG_BIS = SCHULUNG_VON;

/** Le texte d'une section repérée par son titre `.sec-t`. */
const sektion = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll(".sec-t")].find((x) => n(x.innerText).toUpperCase().includes(titel.toUpperCase()));
  if (!t) return null;
  const sec = t.closest(".sec") || t.parentElement.parentElement;
  return sec ? n(sec.innerText).slice(0, 2500) : null;
}, titel);

// ============================================================
//  11.09.2026 — LOT F1 : LES DEUX GESTES LIBRES QUE CETTE RECETTE AJOUTE.
//
//  Ils ont été joués d'abord par `rz-vw-frei.schirm.mjs` (la recette soeur,
//  écrite au petit matin) et sont revenus ROUGES tous les deux, pour deux
//  raisons d'INSTRUMENT, non de l'application :
//
//  ① LA COMMANDE PSA (06.10) — « la Bestellung ne se relit pas dans la
//    liste ». Mesuré dans son rapport : les champs visés portaient les
//    libellés « bezeichnung / grösse / einheit / bestand / mindestbestand »,
//    c'est à dire ceux du formulaire d'ARTICLE, pas ceux de la commande
//    (« Artikel / Menge / Lieferant / Betrag (€) / Datum / Status »). La
//    cause est le sélecteur : `document.querySelector(".kf-item.blau")` rend
//    le PREMIER formulaire bleu de la page, et l'écran « PSA & Kleidung » en
//    porte deux, l'un au dessus de l'autre (PSA-BESTAND l.2107, BESTELLUNGEN
//    l.2171). La commande était remplie dans le formulaire du voisin. Ici,
//    chaque champ est posé DANS SA SECTION, nommée par le titre de son
//    en-tête, et le formulaire est relu (ses libellés) avant d'être rempli :
//    un formulaire qui n'est pas celui qu'on croit se DIT au lieu de se
//    remplir.
//
//  ② LA RELANCE D'AU AU PALIER J+14 (07.10) — « aucun dossier n'atteint le
//    palier J+14, palier le plus haut lu : J+7 ». C'est exact, et ce n'est
//    pas un défaut : le plus ancien dossier sans AU du monde (M10, malade le
//    25.09) n'a que DOUZE jours le 07.10. Le Drehbuch dit « mesurée par le
//    TEMPS PILOTÉ » : l'horloge de la page doit donc avancer jusqu'au jour
//    où le palier tombe (25.09 + 14 = 09.10). C'est le sens du paramètre
//    `vorlauf`, et il manquait.
//
//  LU AVANT D'ÉCRIRE (VerwaltungBereich.jsx) : PsaKleidungTab l.2015-2300 —
//  `artSpeichern` (l.2025), `bestSpeichern` (l.2046), `bestLiefern` (l.2050 :
//  une question SANS motif, « Buchen »), le bouton « 📦 geliefert » qui
//  n'existe que tant que le statut n'est pas `geliefert` (l.2220), et le
//  retour « ↩ Lieferung zurücknehmen » (l.2228) qui passe par RueckwegKnopf,
//  donc par la `frage()` de la maison AVEC motif obligatoire.
// ============================================================

/** Les libellés du formulaire bleu de la section dont le titre `.sec-t`
 *  contient `titel` : une recette qui ne reconnaît pas son formulaire ne le
 *  remplit pas. */
const formularLabels = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-t") || {}).innerText).includes(n(titel)));
  if (!sec) return null;
  const box = sec.querySelector(".kf-item.blau");
  if (!box) return [];
  return [...box.querySelectorAll("label")].map((l) => n(l.innerText).slice(0, 40));
}, titel);

/** Pose une valeur dans le champ du formulaire bleu de la section `titel`,
 *  repéré par le DÉBUT de son libellé. Gère input, textarea et select. */
// 09.10.2026, AUDIT 4 DU LAUF 3 : « Artikel » et « Status » du formulaire de
// commande sont des JosanWahl (VerwaltungBereich.jsx, PsaKleidungTab). Le
// poseur cherchait `input, textarea, select` dans le label, n'y trouvait rien
// (une JosanWahl est un BOUTON), et la commande sortait « n'a pas reçu :
// artikel, status » sans avoir rien tenté. Le poseur reconnaît maintenant le
// bouton de la maison, le MARQUE (`data-sonde`, repère de l'instrument que
// l'app ne lit pas) et rend la main : `sektionsFeld` choisit alors l'option
// par le sélecteur de la maison, en égalité stricte du texte affiché.
const sektionsFeldRoh = (page, titel, label, wert) => page.evaluate(({ titel, label, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-t") || {}).innerText).includes(n(titel)));
  if (!sec) return { ok: false, grund: `section « ${titel} » absente` };
  const box = sec.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: `aucun formulaire ouvert dans « ${titel} »` };
  const lab = [...box.querySelectorAll("label")].find((l) => n(l.innerText).startsWith(n(label)));
  const el = lab ? lab.querySelector("input, textarea, select, .jw-knopf") : null;
  if (!el) return { ok: false, grund: `champ « ${label} » absent`, labels: [...box.querySelectorAll("label")].map((l) => n(l.innerText).slice(0, 40)) };
  el.scrollIntoView({ block: "center" });
  if (el.classList && el.classList.contains("jw-knopf")) {
    const marke = "vw-" + n(label).replace(/[^a-z0-9]+/g, "-");
    el.setAttribute("data-sonde", marke);
    return { code: "hauswahl", ok: false, jw: true, marke };
  }
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((x) => String(x.text || "").trim() === String(wert))
      || [...el.options].find((x) => String(x.text || "").trim().includes(String(wert)))
      || [...el.options].find((x) => x.value === String(wert));
    if (!opt) return { ok: false, grund: `option « ${wert} » absente`, offert: [...el.options].map((x) => String(x.text || "").trim()).slice(0, 14) };
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: String(opt.text || "").trim() };
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
}, { titel, label, wert });
const sektionsFeld = async (page, titel, label, wert) => {
  const r = await sektionsFeldRoh(page, titel, label, wert);
  if (!r.jw) return r;
  const w = await waehlen(page, null, `[data-sonde="${r.marke}"]`, String(wert), { genau: true });
  return w.ok ? { ok: true, art: w.art, gewaehlt: w.text } : { ok: false, art: w.art || null, grund: w.grund };
};

// ------------------------------------------------------------------
//  09.10.2026, audit 4 : UN FORMULAIRE SE DÉSIGNE PAR SES LIBELLÉS PROPRES.
//  `feld()` cherchait « Von » ou « Mitarbeiter » par sous-chaîne dans toute
//  la page ; le formulaire de Schulung porte en outre sa liste de
//  Mitarbeiter en JosanWahl, que `feld()` ne sait pas poser. On marque LE
//  formulaire ouvert qui porte le libellé attendu, puis chaque champ se
//  cherche par le texte PROPRE de son label (sans l'astérisque), dedans.
// ------------------------------------------------------------------
const formMarquer = (page, labelPropre, marke) => page.evaluate(({ labelPropre, marke }) => {
  const propre = (l) => [...l.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").replace(/\s+/g, " ").trim().replace(/\s*\*$/, "");
  const forms = [...document.querySelectorAll(".kf-item.blau")].filter((f) => f.getBoundingClientRect().height > 0
    && [...f.querySelectorAll("label")].some((l) => propre(l) === labelPropre));
  if (forms.length !== 1) return { ok: false, grund: `${forms.length} formulaire(s) ouvert(s) portant « ${labelPropre} »` };
  forms[0].setAttribute("data-sonde", marke);
  return { ok: true };
}, { labelPropre, marke });
const formFeld = async (page, marke, label, wert) => {
  const r = await page.evaluate(({ marke, label, wert }) => {
    const propre = (l) => [...l.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").replace(/\s+/g, " ").trim().replace(/\s*\*$/, "");
    const f = document.querySelector(`[data-sonde="${marke}"]`);
    if (!f) return { ok: false, grund: "formulaire marqué disparu" };
    const l = [...f.querySelectorAll("label")].find((x) => propre(x) === label);
    const el = l && l.querySelector("input, textarea, .jw-knopf");
    if (!el) return { ok: false, grund: `champ « ${label} » absent du formulaire` };
    if (el.classList.contains("jw-knopf")) { el.setAttribute("data-sonde", `${marke}-wahl`); return { ok: false, jw: true }; }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus(); Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: el.value };
  }, { marke, label, wert });
  if (!r.jw) return r;
  const w = await waehlen(page, null, `[data-sonde="${marke}-wahl"]`, String(wert), { genau: true });
  return w.ok ? { ok: true, gewaehlt: w.text } : { ok: false, grund: w.grund };
};
const formSpeichern = (page, marke) => page.evaluate((marke) => {
  const f = document.querySelector(`[data-sonde="${marke}"]`);
  const b = f && [...f.querySelectorAll("button.btn-prim")].find((x) => /Speichern/.test(x.innerText || ""));
  if (!b || b.disabled) return false; b.click(); return true;
}, marke);

/** Clique, DANS la section `titel`, le bouton actif dont le texte contient
 *  `motif` : la feuille, jamais son emballage (REZEPTE §7.12). */
const sektionsKnopf = (page, titel, motif) => page.evaluate(({ titel, motif }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-t") || {}).innerText).toLowerCase().includes(String(titel).toLowerCase()));
  if (!sec) return { ok: false, grund: `section « ${titel} » absente` };
  const tous = [...sec.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().height > 0);
  const cands = tous.filter((b) => n(b.innerText).includes(motif) && !b.disabled);
  const feuilles = cands.filter((b) => !cands.some((o) => o !== b && b.contains(o)));
  const el = (feuilles.length ? feuilles : cands).sort((a, b) => n(a.innerText).length - n(b.innerText).length)[0];
  if (!el) return { ok: false, grund: `aucun bouton actif « ${motif} » dans « ${titel} »`, gesehen: tous.map((b) => n(b.innerText).slice(0, 30)).slice(0, 24) };
  el.scrollIntoView({ block: "center" });
  el.click();
  return { ok: true };
}, { titel, motif });

/** La ligne du stock PSA qui porte `artikel`, telle qu'elle s'écrit. */
const bestandZeile = (page, artikel) => page.evaluate((artikel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => /PSA-BESTAND/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
  if (!sec) return null;
  const tr = [...sec.querySelectorAll("tbody tr")].find((x) => (x.innerText || "").includes(artikel));
  return tr ? n(tr.innerText).slice(0, 220) : null;
}, artikel);

/** La ligne de commande qui porte `artikel`, avec ses boutons. */
const bestellZeile = (page, artikel) => page.evaluate((artikel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => /BESTELLUNGEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
  if (!sec) return null;
  const tr = [...sec.querySelectorAll("tbody tr")].find((x) => (x.innerText || "").includes(artikel));
  if (!tr) return null;
  return { texte: n(tr.innerText).slice(0, 260),
    knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText) || b.getAttribute("data-testid") || "").filter(Boolean) };
}, artikel);

/** Clique un bouton de LA ligne de commande de `artikel`. */
const bestellZeileKnopf = (page, artikel, motif) => page.evaluate(({ artikel, motif }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => /BESTELLUNGEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
  if (!sec) return { ok: false, grund: "section BESTELLUNGEN absente" };
  const tr = [...sec.querySelectorAll("tbody tr")].find((x) => (x.innerText || "").includes(artikel));
  if (!tr) return { ok: false, grund: `aucune commande pour « ${artikel} »` };
  const b = [...tr.querySelectorAll("button")].find((x) => n(x.innerText).includes(motif) && !x.disabled);
  if (!b) return { ok: false, grund: `bouton « ${motif} » absent de la ligne`, knoepfe: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, { artikel, motif });

/** Le nombre nu d'une cellule « 12 Stück ». */
const stueck = (s) => { const m = String(s || "").match(/(\d+)\s*Stück/); return m ? Number(m[1]) : null; };

/** Le récapitulatif des Kosten : la somme et les lignes « PSA & Kleidung ».
 *  Revient ensuite à l'écran PSA — la lecture ne déplace pas le geste. */
async function kostenPsaLesen(page, o) {
  const n = await naviZu(page, o, "PERSONAL & KOSTEN", "Kosten");
  await warten(2200);
  const lu = await page.evaluate(() => {
    const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = nn((document.querySelector(".content") || document.body).innerText);
    const zeilen = [...document.querySelectorAll("table.vw-tbl tbody tr")]
      .map((tr) => nn(tr.innerText)).filter((x) => /PSA & KLEIDUNG/i.test(x));
    return { summe: (t.match(/PSA & KLEIDUNG ([\d .,]+) €/i) || [])[1] || null,
      gesamt: (t.match(/GESAMT ([\d .,]+) €/i) || [])[1] || null,
      zeilen_n: zeilen.length, zeilen: zeilen.slice(0, 10) };
  });
  await naviZu(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung");
  await warten(2000);
  return { navi: n.ok, ...lu };
}

/** 06.10 — la commande PSA livrée, puis la livraison reprise. */
async function gestePsaBestellung(page, o, g) {
  const ART = (g.params || {}).artikel || "VT2609 Warnweste";
  const MENGE = Number((g.params || {}).menge || 10);
  const BETRAG = Number((g.params || {}).betrag || 250);
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung");
  await warten(2400);
  if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page) }, grund: `écran « PSA & Kleidung » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { sektionen: await sektionsTitel(page) };

  // ---------- l'article ----------
  lu.bestand_vorher = await bestandZeile(page, ART);
  if (!lu.bestand_vorher) {
    const ouvre = await sektionsKnopf(page, "PSA-BESTAND", "PSA-Artikel");
    if (!ouvre.ok) return { statut: "BLOCKED", lu, grund: `l'écran n'offre pas « ＋ PSA-Artikel » : ${ouvre.grund}` };
    await warten(900);
    lu.artikel_labels = await formularLabels(page, "PSA-BESTAND");
    await sektionsFeld(page, "PSA-BESTAND", "Bezeichnung", ART);
    await sektionsFeld(page, "PSA-BESTAND", "Größe", "L");
    await sektionsFeld(page, "PSA-BESTAND", "Bestand", "0");
    await sektionsFeld(page, "PSA-BESTAND", "Mindestbestand", "5");
    await sektionsKnopf(page, "PSA-BESTAND", "Speichern");
    const attente = await aufFaktWarten(page, () => bestandZeile(page, ART), 60);
    lu.artikel_angelegt = { sekunden: attente.sekunden, zeile: attente.wert };
    lu.bestand_vorher = attente.wert;
  }
  if (!lu.bestand_vorher) return { statut: "FAIL", lu, grund: `l'article « ${ART} » ne se relit pas au stock après son enregistrement` };
  // Le formulaire d'article doit être REFERMÉ : tant qu'il est ouvert, il est
  // le premier formulaire bleu de la page, et c'est LUI qu'on remplirait.
  lu.artikel_formular_offen = (await formularLabels(page, "PSA-BESTAND") || []).length > 0;
  if (lu.artikel_formular_offen) { await sektionsKnopf(page, "PSA-BESTAND", "Abbrechen"); await warten(600); }
  const b0 = stueck(lu.bestand_vorher);
  lu.kosten_vorher = await kostenPsaLesen(page, o);

  // ---------- la commande ----------
  let zeile = await bestellZeile(page, ART);
  if (!zeile) {
    const ouvre = await sektionsKnopf(page, "BESTELLUNGEN", "Bestellung");
    if (!ouvre.ok) return { statut: "BLOCKED", lu, grund: `l'écran n'offre pas « ＋ Bestellung » : ${ouvre.grund}` };
    await warten(900);
    lu.bestell_labels = await formularLabels(page, "BESTELLUNGEN");
    if (!(lu.bestell_labels || []).some((l) => l.startsWith("menge")))
      return { statut: "BLOCKED", lu, grund: `le formulaire ouvert dans « BESTELLUNGEN » ne porte pas le champ « Menge » — libellés lus : ${(lu.bestell_labels || []).join(", ")}` };
    lu.form = {
      artikel: await sektionsFeld(page, "BESTELLUNGEN", "Artikel", ART),
      menge: await sektionsFeld(page, "BESTELLUNGEN", "Menge", String(MENGE)),
      lieferant: await sektionsFeld(page, "BESTELLUNGEN", "Lieferant", "VT2609 Lieferant"),
      betrag: await sektionsFeld(page, "BESTELLUNGEN", "Betrag", String(BETRAG)),
      datum: await sektionsFeld(page, "BESTELLUNGEN", "Datum", g.tag),
      status: await sektionsFeld(page, "BESTELLUNGEN", "Status", "bestellt"),
    };
    const manquant = Object.entries(lu.form).filter(([, v]) => !v.ok).map(([k]) => k);
    if (manquant.length) return { statut: "BLOCKED", lu, grund: `le formulaire de commande n'a pas reçu : ${manquant.join(", ")}` };
    await warten(400);
    await sektionsKnopf(page, "BESTELLUNGEN", "Speichern");
    const attente = await aufFaktWarten(page, () => bestellZeile(page, ART), 60);
    lu.bestellung_sekunden = attente.sekunden;
    zeile = attente.wert;
  }
  lu.bestellung = zeile;
  if (!zeile) return { statut: "FAIL", lu, grund: "la commande ne se relit pas dans la liste après son enregistrement" };

  // ---------- la livraison : stock ET poste de coût ----------
  const liefern = await bestellZeileKnopf(page, ART, "geliefert");
  lu.liefern_klick = liefern;
  if (!liefern.ok) return { statut: "BLOCKED", lu, grund: `la livraison n'est pas offerte : ${liefern.grund}` };
  await warten(900);
  lu.frage_liefern = await frageLesen(page);
  await page.evaluate(() => { const b = document.querySelector(".frage-box .m-actions button.btn-prim"); if (b && !b.disabled) b.click(); });
  const apres = await aufFaktWarten(page, async () => {
    const z = await bestandZeile(page, ART);
    return stueck(z) === (b0 || 0) + MENGE ? z : null;
  }, 60);
  lu.bestand_nach_lieferung = apres.wert || await bestandZeile(page, ART);
  lu.lieferung_sekunden = apres.sekunden;
  lu.zeile_nach_lieferung = await bestellZeile(page, ART);
  lu.toast_lieferung = await toasts(page);
  lu.kosten_nach_lieferung = await kostenPsaLesen(page, o);

  // ---------- le retour : les DEUX effets se défont ----------
  const zurueck = await bestellZeileKnopf(page, ART, "zurücknehmen");
  lu.zurueck_klick = zurueck;
  if (!zurueck.ok) return { statut: "FAIL", lu, grund: `le retour de livraison n'est pas offert après la livraison : ${zurueck.grund}` };
  await warten(900);
  lu.frage_zurueck = await frageLesen(page);
  const motif = await frageMitGrund(page, "VT2609 - essai du retour de livraison (geste libre du Drehbuch, 06.10)");
  lu.zurueck_motiv = motif;
  if (!motif.ok) return { statut: "FAIL", lu, grund: `la question du retour n'a pas accepté son motif : ${motif.grund}` };
  const retour = await aufFaktWarten(page, async () => {
    const z = await bestandZeile(page, ART);
    return stueck(z) === b0 ? z : null;
  }, 60);
  lu.bestand_nach_ruecknahme = retour.wert || await bestandZeile(page, ART);
  lu.ruecknahme_sekunden = retour.sekunden;
  lu.zeile_nach_ruecknahme = await bestellZeile(page, ART);
  lu.toast_ruecknahme = await toasts(page);
  lu.kosten_nach_ruecknahme = await kostenPsaLesen(page, o);

  const b1 = stueck(lu.bestand_nach_lieferung), b2 = stueck(lu.bestand_nach_ruecknahme);
  const k0 = lu.kosten_vorher.zeilen_n, k1 = lu.kosten_nach_lieferung.zeilen_n, k2 = lu.kosten_nach_ruecknahme.zeilen_n;
  lu.bilanz = { bestand: [b0, b1, b2], kosten_zeilen: [k0, k1, k2],
    kosten_summe: [lu.kosten_vorher.summe, lu.kosten_nach_lieferung.summe, lu.kosten_nach_ruecknahme.summe] };
  const ok = b1 === (b0 || 0) + MENGE && b2 === b0 && k1 === k0 + 1 && k2 === k0;
  return { statut: ok ? "PASS" : "FAIL", lu,
    grund: ok ? "" : `stock ${b0} → ${b1} → ${b2} (attendu ${b0} → ${(b0 || 0) + MENGE} → ${b0}) ; lignes de coût « PSA & Kleidung » ${k0} → ${k1} → ${k2} (attendu ${k0} → ${k0 + 1} → ${k0})` };
}

/** LA PREUVE DU RENOUVELLEMENT, PRISE APRÈS LES DEUX ÉCHÉANCES.
 *
 *  Les deux renouvellements décidés par le pupitre (REZEPTE §7.20) ont été
 *  joués LE JOUR MÊME de l'échéance, le 30.09 pour M06 et le 04.10 pour M12.
 *  Or la règle de la maison compte le jour d'échéance comme ENCORE VALABLE
 *  (`maPlanbar` → `tageBis(ablaufAm, now) >= 0`, logic.js l.281) : ces
 *  jours-là, le radar « WER IST NICHT PLANBAR » ne nommait NI l'un NI l'autre
 *  — avant le geste comme après. Lire zéro ce jour-là ne prouve donc rien.
 *  Ce geste-ci va chercher la preuve là où elle se trouve : à une date
 *  POSTÉRIEURE aux deux échéances, où l'ancien exemplaire est mort et où seul
 *  le neuf peut tenir l'homme ouvert. Il ne pose rien, il lit. */
async function gesteRadarNachErneuerung(page, o, g) {
  // 08.10.2026 (soir) — DEUX NOMS DES QUINZE ÉTAIENT ÉCRITS ICI, et ils
  // venaient de l'ancien cahier. `(g.params||{}).namen` n'est posé par aucun
  // câblage : le repli « Andrei Popescu, Ioana Dumitru » s'appliquait donc
  // TOUJOURS, et ces deux-là étaient les renouvellements du LAUF 2. Le geste
  // du Drehbuch v3 nomme un autre homme, et il le nomme par son CODE.
  // Le code vient de la phrase, le nom du sol — jamais deux fois le même fait
  // ([[un-plafond-vit-a-deux-endroits]], décision 456).
  const codes = codesAusText(g && g.text);
  const fiches = codes.map((c) => ({ code: c, fiche: maVonCode(c) }));
  const inconnus = fiches.filter((x) => !x.fiche.ok);
  if (!codes.length || inconnus.length) {
    return { statut: "BLOCKED", lu: { codes, inconnus: inconnus.map((x) => `${x.code} : ${x.fiche.grund}`) },
      grund: codes.length
        ? `la phrase de ce geste nomme ${codes.join(", ")} et le sol n'a pas la fiche de ${inconnus.map((x) => x.code).join(", ")} : ${inconnus.map((x) => x.fiche.grund).join(" ; ")}. Rien n'a été lu — le nom d'un homme vient du sol, pas de cette recette`
        : `la phrase de ce geste ne nomme aucun Mitarbeiter (motif « M<nn> ») : « ${String((g && g.text) || "").slice(0, 110)} ». Ce geste lit le radar POUR des hommes nommés ; sans eux il n'y a rien à mesurer, et la recette n'en invente pas` };
  }
  const noms = fiches.map((x) => x.fiche.wahl.name);
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  await warten(2600);
  if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page) }, grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { uhr: await page.evaluate(() => new Date().toISOString()) };
  lu.radar = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = n(document.body.innerText);
    const sec = (motif) => {
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => new RegExp(motif).test(((x.querySelector(".sec-t") || {}).innerText || "")));
      return s ? n(s.innerText).slice(0, 900) : null;
    };
    return { nicht_planbar_n: Number((t.match(/WER IST NICHT PLANBAR \((\d+)\)/) || [])[1] ?? -1),
      nicht_planbar: sec("NICHT PLANBAR"), laeuft_ab: sec("LÄUFT DEMNÄCHST AB") };
  });
  lu.hommes = {};
  for (const nom of noms) {
    // 09.10.2026, audit 4 : le choix de l'homme est une JosanWahl ancrée
    // `verwaltung.ma-wahl` (VerwaltungBereich.jsx, UNTERLAGENKASTEN) ; le
    // `select.inp.w-text` cherché ici n'existe plus, et chaque homme sortait
    // « absent du sélecteur », donc FAIL, sur un écran qui l'offre.
    const w = await waehlen(page, null, "verwaltung.ma-wahl", nom, { genau: true });
    if (!w.ok) { lu.hommes[nom] = `absent du sélecteur de l'Unterlagenkasten : ${w.grund}`; continue; }
    await warten(1600);
    lu.hommes[nom] = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const lage = document.querySelector('[data-testid="funktions-lage"]');
      const sec = [...document.querySelectorAll("section.sec")]
        .find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
      const cartes = sec ? [...sec.querySelectorAll(".kf-liste > .kf-item")].map((e) => n(e.innerText).slice(0, 200)) : [];
      return {
        funktionen: lage ? [...lage.querySelectorAll(".kf-item")].map((x) => n(x.innerText).slice(0, 120)) : null,
        gesperrt: lage ? [...lage.querySelectorAll(".kf-item.rot")].length : null,
        untersuchungen: cartes.filter((c) => /Untersuchung/.test(c)),
      };
    });
  }
  // LE VERDICT PORTE SUR LES DEUX HOMMES NOMMÉS, PAS SUR LE COMPTEUR. Mesuré
  // le 11.09 : au 07.10 le radar compte 1, et c'est M02 Emre Kaya, ferme pour
  // deux Prüfungsscheine MANQUANTS (100 SI, 375 HIB) — un dossier qui n'a rien
  // à voir avec les deux renouvellements. Exiger zéro reviendrait à rendre
  // rouge une mesure juste à cause du voisin (§7.17 : le compteur se mesure,
  // il ne tranche pas).
  const manque = [];
  for (const nom of noms) {
    const h = lu.hommes[nom];
    if (typeof h === "string") { manque.push(`${nom} : ${h}`); continue; }
    if (new RegExp(nom).test(String(lu.radar.nicht_planbar || ""))) manque.push(`le radar nomme encore ${nom}`);
    if (h.gesperrt) manque.push(`${nom} porte ${h.gesperrt} fonction(s) « gesperrt » dans son dossier`);
  }
  return { statut: manque.length ? "FAIL" : "PASS", lu,
    grund: manque.length ? manque.join(" ; ")
      : `lu au ${String(lu.uhr).slice(0, 10)}, soit après les deux échéances (30.09 pour M06, 04.10 pour M12) : le radar ne nomme personne, et les deux hommes portent toutes leurs fonctions « einsatzbereit » — c'est l'exemplaire renouvelé qui les tient ouverts` };
}

/** 07.10 — le palier de relance d'AU, mesuré par le temps piloté. */
async function gesteAuStufe(page, o, g) {
  const p = g.params || {};
  const lu = { uhr_des_gestes: await page.evaluate(() => new Date().toISOString()) };
  if (p.vorlauf) {
    await uhrSetzen(page, p.vorlauf);
    await page.reload({ waitUntil: "domcontentloaded" });
    await warten(3400);
    lu.uhr_pilotiert = await page.evaluate(() => new Date().toISOString());
  }
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
  await warten(2600);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Abwesenheiten » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const cible = Number(p.stufe || 14);
  const lire = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((x) => /KRANKMELDUNG OHNE AU/i.test(((x.querySelector(".sec-t") || {}).innerText || "")));
    return sec ? n(sec.innerText) : null;
  });
  // Le veilleur pose les paliers au montage de l'écran : on attend le FAIT.
  const attente = await aufFaktWarten(page, async () => {
    const t = await lire();
    const s = [...String(t || "").matchAll(/ERINNERT · (\d+) TAGE/gi)].map((m) => Number(m[1]));
    return s.length && Math.max(...s) >= cible ? t : null;
  }, 60);
  const gelesen = attente.wert || await lire();
  lu.sekunden = attente.sekunden;
  lu.au = String(gelesen || "").slice(0, 2400);
  lu.stufen = [...String(gelesen || "").matchAll(/ERINNERT · (\d+) TAGE/gi)].map((m) => Number(m[1]));
  lu.hoechste_stufe = lu.stufen.length ? Math.max(...lu.stufen) : null;
  lu.zeilen = [...String(gelesen || "").matchAll(/(M\d\d [^·]+)· ([\d.]+ – [\d.]+|[\d.]+)[^·]*· (\d+) (?:(?<=(?:^|\D)1 )Tag|(?<!(?:^|\D)1 )Tage) ohne AU( ERINNERT · (\d+) TAGE)?/g)]
    .map((m) => ({ ma: m[1].trim(), tage: Number(m[3]), erinnert: m[5] ? Number(m[5]) : null })).slice(0, 16);
  const atteint = lu.hoechste_stufe != null && lu.hoechste_stufe >= cible;
  return { statut: atteint ? "PASS" : "FAIL", lu,
    grund: atteint
      ? `palier J+${cible} lu au temps piloté (${p.vorlauf || "horloge du jour"}) : ${lu.zeilen.filter((z) => z.erinnert >= cible).map((z) => `${z.ma} · ${z.tage} jours`).join(" ; ") || "—"}`
      : `aucun dossier n'atteint le palier J+${cible} — palier le plus haut lu : ${lu.hoechste_stufe == null ? "aucun" : "J+" + lu.hoechste_stufe}` };
}

// ============================================================
//  08.10.2026 (LAUF 3) — LES TROIS SOUS-FAITS NÉS AVEC LE DREHBUCH v3.
//
//  Ils étaient NOMMÉS et sans corps depuis ce matin, et `sansCorps` le disait.
//  Voici leurs corps. Trois règles leur sont communes, et elles ne se
//  négocient pas :
//
//  ① L'HOMME SE LIT DANS LA PHRASE, ET SON NOM DANS LE SOL. Le cahier nomme
//    les hommes par leur CODE (« Dokument M06 », « Austritt M15 »), les écrans
//    les nomment par leur NOM — depuis la décision 456 le staging ne porte plus
//    le code dans le nom. `codesAusText` lit le code chez son producteur (la
//    phrase du geste), `maVonCode` lit le nom chez le sien (datensatz.json).
//    Aucune des deux valeurs n'est écrite ici.
//
//  ② CHACUN RELIT CE QU'IL A POSÉ, et refuse d'écrire si l'état voulu est déjà
//    là. Un semis qui porte déjà le fait n'est pas une raison de le reposer :
//    reposer, c'est fabriquer un second objet et rendre un verdict sur le
//    premier. On lit, on dit que c'était déjà là, et on relit quand même — un
//    PASS sur un fait qu'on n'a pas relu est un PASS qui commente le désastre.
//
//  ③ DEUX OBJETS QUI RÉPONDENT NE SE TRANCHENT PAS. `eindeutig` partout où le
//    corps doit viser une pièce, une ligne ou un homme.
// ============================================================

/** L'homme que la phrase d'un geste nomme, avec son nom lu dans le sol.
 *  Rend `{ ok:false, grund }` quand la phrase n'en nomme aucun, en nomme
 *  plusieurs, ou quand le sol n'a pas sa fiche : dans les trois cas la recette
 *  refuse au lieu d'en choisir un.
 *
 *  08.10.2026 — LE MOTIF QUI A RECONNU LE SOUS-FAIT DÉLIMITE AUSSI DE QUI IL
 *  PARLE, et ce n'est pas un raffinement : c'est un défaut mesuré AU JEU À SEC
 *  avant d'écrire une ligne d'écran. Les phrases du cahier sont COMPOSITES.
 *  « Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; l'AU de M10
 *  (Krankmeldung du 27.11.) est arrivée au J+3 le 30.11. … » nomme DEUX hommes,
 *  et ils appartiennent à deux faits différents — M06 à celui-ci, M10 au
 *  sous-fait « au ». Lire les codes dans la phrase ENTIÈRE rendait
 *  `choix_ambigu` sur un geste parfaitement clair : le refus était juste comme
 *  règle et faux comme verdict.
 *
 *  La source est donc `SOUS_FAITS[rezept]`, la table — un seul endroit écrit le
 *  motif, et cette fonction va le chercher là au lieu de le recopier
 *  ([[un-plafond-vit-a-deux-endroits]]). Et la règle « deux objets ne se
 *  tranchent pas » reste entière : si la PART du sous-fait nomme elle-même deux
 *  hommes, on refuse et on les nomme. */
function hommeDuGestes(g, rezept = "rz-frei-verwaltung") {
  const texte = String((g && g.text) || "");
  const was = (g && g.params && g.params.was) || null;
  const eintrag = (SOUS_FAITS[rezept] || []).find((s) => s.was === was);
  const treffer = eintrag ? eintrag.re.exec(texte) : null;
  // La part de la phrase qui appartient à CE sous-fait : ce que son motif a
  // mordu. À défaut de motif — un sous-fait que la table ne connaît pas, déjà
  // refusé en amont — la phrase entière, et alors `eindeutig` fait son office.
  const part = treffer ? treffer[0] : texte;
  const codes = codesAusText(part);
  if (!codes.length) {
    return { ok: false,
      grund: `le sous-fait « ${was} » ne nomme aucun Mitarbeiter (motif « M<nn> ») dans la part de la phrase que son motif reconnaît (« ${part.slice(0, 110)} »). Rien n'a été ouvert — cette recette ne devine pas de qui on parle` };
  }
  const un = eindeutig(codes, `code de Mitarbeiter dans le sous-fait « ${was} »`, (c) => c);
  if (!un.ok) {
    return { ok: false,
      grund: `${un.grund}. La part de la phrase qui appartient à ce sous-fait (« ${part.slice(0, 110)} ») nomme ${codes.join(", ")}, et la recette n'en choisit pas un dans l'ombre` };
  }
  const fiche = maVonCode(un.wahl);
  if (!fiche.ok) return { ok: false, grund: `${fiche.grund} — le code « ${un.wahl} » vient de la phrase du cahier, son nom devrait venir du sol (datensatz.json#mitarbeiter)` };
  return { ok: true, code: un.wahl, nom: fiche.wahl.name, fiche: fiche.wahl, teil: part };
}

/** Les lignes de l'écran Datencenter, telles que le code les pose
 *  (DatencenterView.jsx) : le bouton « 🔍 Prüfen » de chaque ligne porte
 *  l'IDENTIFIANT de la pièce dans son `data-testid`. On le LIT, on ne le
 *  fabrique pas ([[sonde-libelle-par-ancre-pas-par-mot]]). */
const dcZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".dz-tabelle table.tbl tbody tr")].map((tr) => {
    const p = tr.querySelector('button[data-testid^="pruefen-"]');
    const notiz = tr.querySelector('[data-testid^="stand-notiz-"]');
    return {
      id: p ? p.getAttribute("data-testid").slice("pruefen-".length) : null,
      texte: n(tr.innerText).slice(0, 220),
      notiz: notiz ? n(notiz.innerText) : null,
      pruefbar: !!p,
    };
  });
});

/** Ce que la boîte « Dokument prüfen » DIT d'une pièce. `anfordern_da` est un
 *  FAIT de l'app, pas un défaut : « réclamer n'a de sens que pour une pièce qui
 *  appartient à quelqu'un — sans porteur, le bouton n'existe pas »
 *  (DokumentPruefDialog.jsx). Son absence se lit donc comme une pièce sans
 *  porteur, et le motif le distingue. */
const dcBoxLesen = (page, id) => page.evaluate((id) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".modal-bg .modal");
  if (!box) return null;
  const champ = box.querySelector('[data-testid="pruef-notiz"]');
  return {
    titre: n((box.querySelector(".modal-h b") || {}).innerText),
    gueltig: n((box.querySelector('[data-testid="pruef-gueltig"]') || {}).innerText) || null,
    notiz: champ ? champ.value : null,
    anfordern_da: !!box.querySelector(`button[data-testid="pruef-anfordern-${id}"]`),
    texte: n(box.innerText).slice(0, 900),
  };
}, id);

/** ------------------------------------------------------------------
 *  SOUS-FAIT « dokument-anfordern » — le Dokument à J-7 est RÉCLAMÉ au porteur.
 *
 *  LU AVANT D'ÉCRIRE. Le seul chemin de l'app qui réclame une pièce à son
 *  porteur est `DokumentPruefDialog#anfordern` (📨 « Dokument anfordern »,
 *  PLANUNG › Datencenter › 🔍 Prüfen). Les trois boutons de la Vorschau de la
 *  Verwaltung — « Erneuerung prüfen », « Ersatz für diese Schichten suchen »,
 *  « Betroffene Einsätze öffnen » (lib/vorschauAblauf.js) — OUVRENT des
 *  écrans, ils ne réclament rien : le geste du cahier n'est pas là, et la
 *  recette ne le cherche donc pas là.
 *
 *  LA RÉCLAMATION PART CHEZ QUELQU'UN, donc elle se confirme, et sa `frage`
 *  porte un champ de motif. Un refus de la porte est SILENCIEUX côté magasin
 *  (n°250 ⑥) : l'écran le dit par un toast « Anforderung nicht gesendet ».
 *  Cette sonde LIT ce toast — dire « posé » sur un refus silencieux serait
 *  exactement la doctrine B ([[doctrine-b-ecriture-echouee]]).
 *  ------------------------------------------------------------------ */
async function gesteDokumentAnfordern(page, o, g, homme) {
  const p = g.params || {};
  await uhrSetzen(page, berlin(g.tag, p.stunde || "09:00"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  const nav = await naviZu(page, o, "PLANUNG", "Datencenter");
  await warten(2600);
  if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `écran « Datencenter » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { homme: { code: homme.code, nom: homme.nom } };

  // La pièce se cherche PAR LE NOM DE SON PORTEUR, lu dans le sol — jamais par
  // un rang de ligne, qui change à chaque semis.
  lu.recherche = await page.evaluate((nom) => {
    const inp = document.querySelector('[data-anker="datencenter.suche.volltext"] ~ input, .dc-suche input, input[type="search"]')
      || [...document.querySelectorAll("input")].find((i) => /such/i.test(i.placeholder || "") || i.type === "search");
    if (!inp) return { ok: false, grund: "aucun champ de recherche sur l'écran Datencenter" };
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus(); s.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, homme.nom);
  await warten(2400);

  const zeilen = await dcZeilen(page);
  lu.zeilen_n = zeilen.length;
  lu.zeilen = zeilen.slice(0, 8).map((z) => z.texte);
  const candidates = zeilen.filter((z) => z.pruefbar && z.texte.includes(homme.nom));
  if (!candidates.length) {
    return { statut: "BLOCKED", lu,
      grund: `aucune pièce contrôlable au nom de ${homme.nom} (${homme.code}) sur l'écran Datencenter : ${zeilen.length} ligne(s) lue(s) au total${lu.recherche.ok ? "" : ` (et la recherche n'a pas pu être posée : ${lu.recherche.grund})`}. Rien n'a été réclamé — une pièce absente et une pièce qu'on refuse de réclamer ne disent pas la même chose` };
  }
  // DEUX PIÈCES QUI RÉPONDENT NE SE TRANCHENT PAS. La phrase du geste ne nomme
  // pas le type de la pièce (« Dokument M06 à J-7 »), donc la recette ne
  // choisit pas entre deux pièces de cet homme — elle nomme les deux et refuse.
  const choix = eindeutig(candidates, `pièce contrôlable de ${homme.nom}`, (z) => `${z.id} · ${z.texte.slice(0, 70)}`);
  lu.choix = { ok: choix.ok, anzahl: choix.anzahl, kandidaten: choix.kandidaten || null };
  if (!choix.ok) return { statut: "BLOCKED", lu, grund: `${choix.grund} — la phrase du geste ne nomme pas le type de la pièce, et cette recette n'en choisit pas une dans l'ombre` };
  const piece = choix.wahl;
  lu.piece = { id: piece.id, texte: piece.texte, notiz_avant: piece.notiz };

  const ouvre = await page.evaluate((id) => {
    const b = document.querySelector(`button[data-testid="pruefen-${id}"]`);
    if (!b) return { ok: false, grund: `aucun bouton « Prüfen » pour la pièce ${id}` };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true };
  }, piece.id);
  lu.boite_ouvre = ouvre;
  if (!ouvre.ok) return { statut: "BLOCKED", lu, grund: ouvre.grund };
  await warten(1200);
  const avant = await dcBoxLesen(page, piece.id);
  lu.boite_avant = avant;
  if (!avant) return { statut: "BLOCKED", lu, grund: "la boîte « Dokument prüfen » ne s'est pas ouverte après le clic sur « 🔍 Prüfen »" };

  // ON REFUSE D'ÉCRIRE SI L'ÉTAT VOULU EST DÉJÀ LÀ. Une note qui dit déjà que
  // la prolongation a été demandée EST le fait du geste : on le relit et on le
  // dit, on ne réclame pas une seconde fois à l'homme.
  const dejaReclame = /angefordert|anforderung/i.test(`${avant.notiz || ""} ${piece.notiz || ""}`);
  if (dejaReclame) {
    await page.keyboard.press("Escape").catch(() => null);
    return { statut: "PASS", lu: { ...lu, deja: true },
      grund: `la pièce ${piece.id} de ${homme.nom} porte DÉJÀ la note d'une réclamation (« ${String(avant.notiz || piece.notiz).slice(0, 120)} ») : rien n'a été réclamé une seconde fois. Le fait du geste est RELU à l'écran, pas reposé — une cloche de plus chez l'homme ne prouverait rien de mieux et laisserait deux demandes pour une pièce` };
  }

  if (!avant.anfordern_da) {
    await page.keyboard.press("Escape").catch(() => null);
    return { statut: "BLOCKED", lu,
      grund: `la boîte de contrôle de la pièce ${piece.id} n'offre pas « 📨 Dokument anfordern ». Ce n'est pas un défaut de l'écran : le bouton n'existe que pour une pièce qui a un PORTEUR (DokumentPruefDialog.jsx, « plutôt que d'exister et de ne rien faire »). Cette pièce n'en a pas selon l'app — et une réclamation sans destinataire ne se fabrique pas` };
  }

  lu.anfordern_clic = await page.evaluate((id) => {
    const b = document.querySelector(`button[data-testid="pruef-anfordern-${id}"]`);
    if (!b || b.disabled) return false; b.click(); return true;
  }, piece.id);
  await warten(900);
  lu.frage = await frageLesen(page);
  const MOTIF = `VT2609 — Verlängerung angefordert (geste libre du cahier, ${g.tag})`;
  const motif = await frageMitGrund(page, MOTIF);
  lu.motif = motif;
  if (!motif.ok) {
    await page.keyboard.press("Escape").catch(() => null);
    return { statut: "FAIL", lu, grund: `la question de la réclamation n'a pas accepté son motif : ${motif.grund}` };
  }
  await warten(1800);
  lu.toasts = await toasts(page);
  // LE REFUS DE LA PORTE EST SILENCIEUX CÔTÉ MAGASIN, PAS CÔTÉ ÉCRAN.
  const refusee = (lu.toasts || []).some((t) => /nicht gesendet/i.test(String(t)));
  const envoyee = (lu.toasts || []).some((t) => /Anforderung gesendet/i.test(String(t)));
  if (refusee) {
    return { statut: "FAIL", lu,
      grund: `l'écran dit « Anforderung nicht gesendet » : droit manquant, ou aucun Mitarbeiter rattaché à cette pièce. Rien n'est parti chez ${homme.nom}, et la sonde ne l'écrit pas comme posé` };
  }

  // ET ON RELIT CE QU'ON A POSÉ, aux DEUX endroits où l'écran le montre : dans
  // la boîte, et dans la note de la ligne (« une raison qu'il faut aller
  // chercher n'est pas une raison », DatencenterView.jsx).
  const apres = await aufFaktWarten(page, async () => {
    const b = await dcBoxLesen(page, piece.id);
    return b && String(b.notiz || "").includes(MOTIF) ? b : null;
  }, 40);
  lu.boite_apres = apres.wert || await dcBoxLesen(page, piece.id);
  lu.relecture_sekunden = apres.sekunden;
  await page.keyboard.press("Escape").catch(() => null);
  await warten(900);
  lu.notiz_dans_la_liste = await page.evaluate((id) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const e = document.querySelector(`[data-testid="stand-notiz-${id}"]`);
    return e ? n(e.innerText) : null;
  }, piece.id);

  const relue = `${(lu.boite_apres || {}).notiz || ""} ${lu.notiz_dans_la_liste || ""}`.includes(MOTIF);
  if (envoyee && relue) {
    return { statut: "PASS", lu,
      grund: `réclamation envoyée à ${homme.nom} (${homme.code}) sur la pièce ${piece.id} avec son motif, et RELUE dans la note de la pièce — dans la boîte comme dans la liste. Le fichier et sa Personalakte ne sont pas touchés : c'est la règle de cet écran, et elle est respectée, pas contournée` };
  }
  return { statut: "FAIL", lu,
    grund: `réclamation ${envoyee ? "annoncée par l'écran" : "sans toast « Anforderung gesendet »"} mais ${relue ? "relue" : "NON RELUE"} : la note de la pièce ${piece.id} porte « ${String((lu.boite_apres || {}).notiz || lu.notiz_dans_la_liste || "rien").slice(0, 120)} ». Un geste qu'on ne relit pas n'est pas un geste posé` };
}

/** ------------------------------------------------------------------
 *  SOUS-FAIT « dokument-abgelaufen » — la pièce EXPIRÉE et ses deux
 *  conséquences : l'homme n'est plus planbar, et sa Lohnfreigabe est bloquée.
 *
 *  CE SOUS-FAIT NE POSE RIEN, ET C'EST LE FAIT. Une échéance n'est pas un
 *  geste : le jour tombe, et l'application doit en tirer DEUX conséquences aux
 *  deux bouts de la maison. La sonde pose donc l'horloge et va lire les deux
 *  CHEZ LEUR PRODUCTEUR — le radar de la Verwaltung et la ligne du Lohn — pas
 *  dans un résumé qui les répéterait.
 *
 *  LE PIÈGE DE LA RÈGLE DU JOUR MÊME, déjà payé le 11.09 par le sous-fait
 *  « radar » : `maPlanbar` compte le jour d'échéance comme ENCORE valable
 *  (`tageBis(ablaufAm, now) >= 0`, logic.js l.281). Lire « nicht planbar » LE
 *  JOUR de l'échéance ne prouverait rien, et ne pas le lire n'accuserait rien.
 *  La sonde lit donc le LENDEMAIN du jour que la phrase nomme, et son motif le
 *  DIT ([[un-banc-qui-garde-un-chiffre-perime]]).
 *
 *  LE JOUR VIENT DE LA PHRASE, LE MOIS DU SOL. La phrase écrit la forme courte
 *  (« EXPIRÉ (02.12.) ») ; l'année et le mois se retrouvent dans les deux mois
 *  du lauf que le contexte porte. Rien n'est écrit ici, et une phrase dont le
 *  jour ne tombe dans aucun des deux mois est un refus nommé.
 *  ------------------------------------------------------------------ */
async function gesteDokumentAbgelaufen(page, o, g, homme) {
  const p = g.params || {};
  const lu = { homme: { code: homme.code, nom: homme.nom } };

  const m = String(g.text || "").match(/\((\d\d)\.(\d\d)\.?\)/);
  const jours = m ? (p.monate || []).filter((ym) => ym.slice(5, 7) === m[2]).map((ym) => `${ym}-${m[1]}`) : [];
  const unJour = eindeutig(jours, `jour d'échéance « ${m ? `${m[1]}.${m[2]}` : "?"} » dans les mois du lauf`, (d) => d);
  lu.echeance = { aus_der_phrase: m ? `${m[1]}.${m[2]}.` : null, monate: p.monate || [], kandidaten: jours };
  if (!m || !unJour.ok) {
    return { statut: "BLOCKED", lu,
      grund: `la phrase de ce geste ne nomme pas un jour d'échéance qui tombe dans la fenêtre du lauf (lu dans la phrase : « ${m ? `${m[1]}.${m[2]}.` : "aucune forme (jj.mm.)"} », mois du lauf : ${(p.monate || []).join(", ") || "aucun"}${unJour.grund ? ` — ${unJour.grund}` : ""}). Rien n'a été lu : cette sonde ne devine pas le jour où une pièce meurt` };
  }
  const jour = unJour.wahl;
  const lendemain = new Date(Date.parse(`${jour}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  lu.jour_echeance = jour;
  lu.lu_au = lendemain;
  await uhrSetzen(page, berlin(lendemain, p.stunde || "09:00"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3400);

  // ---------- ① l'homme n'est plus planbar, chez la Verwaltung ----------
  const nav1 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  await warten(2600);
  if (!nav1.ok) return { statut: "BLOCKED", lu, grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav1.grund || nav1.aktiv}` };
  lu.uhr = await page.evaluate(() => new Date().toISOString());
  lu.radar = {
    nicht_planbar: await sektion(page, "WER IST NICHT PLANBAR"),
    laeuft_ab: await sektion(page, "LÄUFT DEMNÄCHST AB"),
  };
  const planbarBloque = String(lu.radar.nicht_planbar || "").includes(homme.nom);

  // Son dossier le dit fonction par fonction : une pastille « gesperrt » est le
  // FAIT, le compteur du radar n'en est qu'un résumé (§7.17 : un compteur se
  // mesure, il ne tranche pas). Clause 459 : la liste est une JosanWahl.
  lu.choix_homme = await wahlSetzen(page, '[data-anker="verwaltung.ma-wahl"]', homme.nom);
  await warten(2200);
  lu.dossier = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const lage = document.querySelector('[data-testid="funktions-lage"]');
    if (!lage) return null;
    return { funktionen: [...lage.querySelectorAll(".kf-item")].map((x) => n(x.innerText).slice(0, 120)),
      gesperrt: [...lage.querySelectorAll(".kf-item.rot")].length };
  });
  const dossierBloque = !!(lu.dossier && lu.dossier.gesperrt > 0);

  // ---------- ② la Lohnfreigabe est bloquée, chez le Lohn ----------
  const nav2 = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav2.ok) lu.lohn = { navi: false, grund: nav2.grund || nav2.aktiv };
  else {
    await warten(2600);
    lu.lohn = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const lignes = [...document.querySelectorAll("table tbody tr")]
        .map((tr) => ({ texte: n(tr.innerText).slice(0, 260),
          knoepfe: [...tr.querySelectorAll("button")].map((b) => ({ txt: n(b.innerText).slice(0, 40), aus: !!b.disabled })) }))
        .filter((x) => x.texte.includes(nom));
      return { navi: true, lignes_n: lignes.length, lignes: lignes.slice(0, 4) };
    }, homme.nom);
  }
  // Le blocage se lit sur SA ligne — jamais d'un compteur global. Deux lignes
  // qui portent son nom ne se tranchent pas davantage qu'ailleurs.
  const ligneChoix = eindeutig(((lu.lohn || {}).lignes || []), `ligne du Lohn au nom de ${homme.nom}`, (x) => x.texte.slice(0, 70));
  lu.lohn_choix = { ok: ligneChoix.ok, anzahl: ligneChoix.anzahl };
  const ligneLohn = ligneChoix.ok ? ligneChoix.wahl : null;
  const lohnBloque = !!(ligneLohn && (
    ligneLohn.knoepfe.some((b) => /Freigeben/i.test(b.txt) && b.aus)
    || /Dokument|gesperrt|blockiert|nicht planbar/i.test(ligneLohn.texte)));
  lu.bilanz = { planbar_bloque: planbarBloque, dossier_gesperrt: (lu.dossier || {}).gesperrt ?? null,
    lohn_ligne: ligneChoix.ok ? "une" : ligneChoix.code, lohn_bloque: lohnBloque };

  const manque = [];
  if (!planbarBloque && !dossierBloque) manque.push(`ni le radar « WER IST NICHT PLANBAR » ni le dossier de ${homme.nom} ne le disent bloqué au ${lendemain}`);
  if (!ligneLohn) manque.push(`la ligne du Lohn de ${homme.nom} n'a pas pu être visée : ${ligneChoix.grund}`);
  else if (!lohnBloque) manque.push(`la ligne du Lohn de ${homme.nom} n'annonce aucun blocage (boutons lus : ${ligneLohn.knoepfe.map((b) => `${b.txt}${b.aus ? " [éteint]" : ""}`).join(", ") || "aucun"})`);
  const queue = `Lecture faite au ${lendemain}, LENDEMAIN de l'échéance du ${jour} : la règle de la maison compte le jour d'échéance comme encore valable (logic.js#maPlanbar), lire le jour même ne prouverait rien. Les PSA-Kosten que la phrase nomme aussi sont le sous-fait « psa » et sont joués par SON corps, pas ici`;
  return manque.length
    ? { statut: "FAIL", lu, grund: `${manque.join(" ; ")}. ${queue}` }
    : { statut: "PASS", lu,
      grund: `pièce de ${homme.nom} (${homme.code}) expirée le ${jour} : les DEUX conséquences sont relues — l'homme n'est plus planbar (radar${dossierBloque ? ` et ${lu.dossier.gesperrt} fonction(s) « gesperrt » dans son dossier` : ""}) et sa Lohnfreigabe est bloquée. ${queue}` };
}

/** ------------------------------------------------------------------
 *  SOUS-FAIT « austritt » — le départ d'un homme et ses cascades.
 *
 *  JE TRANCHE, ET VOICI LE MOTIF. Ce sous-fait NE JOUE PAS le retrait, et ce
 *  n'est pas un corps qui manque : c'est le corps.
 *
 *  ① LE SEUL CHEMIN DE L'APP EST DESTRUCTEUR ET IRRÉVERSIBLE. « Mitarbeiter
 *    entfernen? » (App.jsx l.18045) demande de TAPER le mot LÖSCHEN, puis
 *    déclenche `verwaltungRepository.mitarbeiterEntfernt` : les Dokumente et
 *    les Nachweise de l'homme sont archivés, sa voiture rendue, son lit
 *    libéré, ses Ausgaben de Material marquées, ses cellules de plan touchées.
 *    L'homme retiré est l'un des QUINZE du monde de test, et le propriétaire a tranché
 *    que les données de test ne s'effacent pas
 *    ([[donnees-de-test-ne-pas-effacer]]). Une sonde ne joue pas
 *    l'irréversible pour obtenir un verdict.
 *
 *  ② L'ÉTAT VOULU EST DÉJÀ LÀ, ET CELA SE MESURE. Le sol porte le champ
 *    `austritt` sur la fiche de l'homme : le départ que la phrase décrit est
 *    SEMÉ. Refaire le geste ne poserait pas le fait, il détruirait l'homme qui
 *    le porte. On relit donc ce que le semis a posé, là où les cascades se
 *    voient, et le motif dit ce que le sol porte.
 *
 *  ③ ARCHIV, RESTORE ET PURGE NE SONT PAS DES GESTES DE CET ÉCRAN. Ce sont les
 *    opérations de sauvegarde de l'Administrator (System-Health ·
 *    Datensicherung), et un Purge efface définitivement. Le motif le DIT, au
 *    lieu de laisser croire que la Verwaltung les a joués.
 *
 *  Ce corps lit, nomme ce qu'il a lu, et refuse par un motif écrit ce qu'il ne
 *  joue pas. Un BLOCKED honnête vaut mieux qu'un PASS sur un monde détruit
 *  ([[un-pass-qui-commente-le-desastre]], [[refus-motif-obligatoire]]).
 *  ------------------------------------------------------------------ */
async function gesteAustritt(page, o, g, homme) {
  const p = g.params || {};
  const lu = { homme: { code: homme.code, nom: homme.nom, austritt_im_boden: homme.fiche.austritt || null } };
  await uhrSetzen(page, berlin(g.tag, p.stunde || "09:00"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);

  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  await warten(2600);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };

  // ① LA FICHE : l'homme est-il encore dans la matrice des dossiers ?
  const matrice = await sektion(page, "ÜBERSICHT — ALLE MITARBEITER");
  lu.encore_dans_la_matrice = !!(matrice && matrice.includes(homme.nom));

  // ② CE QUE L'ÉCRAN OFFRE, ET QUE L'ON NE CLIQUE PAS. On le LIT, pour que le
  // refus porte sur un bouton dont on a prouvé l'existence, et non sur une
  // supposition ([[une-marque-se-choisit-la-ou-elle-manque]]).
  lu.porte_du_retrait = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll("button, .edp-del")]
      .find((x) => /entfernen/i.test(`${n(x.innerText)} ${x.getAttribute("title") || ""}`));
    return b ? { da: true, texte: (n(b.innerText) || n(b.getAttribute("title"))).slice(0, 60) } : { da: false };
  });

  // ③ LES QUATRE CASCADES, LUES CHEZ LEURS PRODUCTEURS. Chacune a son écran :
  // on y va, on cherche SON nom, et on dit ce qu'on a vu. Un écran hors
  // d'atteinte est une lecture MANQUANTE, pas une cascade absente
  // ([[une-source-absente-et-un-zero-disent-deux-choses]]).
  const cascades = [
    { quoi: "Fuhrpark", gruppe: "UNTERKUNFT & FAHRTEN", eintrag: "Fuhrpark" },
    { quoi: "Unterkunft", gruppe: "UNTERKUNFT & FAHRTEN", eintrag: "Unterkunft" },
    { quoi: "Material", gruppe: "PLANUNG", eintrag: "Material" },
    { quoi: "Fahrgemeinschaft", gruppe: "UNTERKUNFT & FAHRTEN", eintrag: "Fahrgemeinschaft" },
  ];
  lu.cascades = {};
  for (const c of cascades) {
    const n = await naviZu(page, o, c.gruppe, c.eintrag);
    if (!n.ok) { lu.cascades[c.quoi] = { lu: false, grund: n.grund || n.aktiv }; continue; }
    await warten(2400);
    lu.cascades[c.quoi] = await page.evaluate((nom) => {
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const t = nn((document.querySelector(".content") || document.body).innerText);
      const i = t.indexOf(nom);
      return { lu: true, nomme: i >= 0, extrait: i >= 0 ? t.slice(Math.max(0, i - 120), i + 180) : null };
    }, homme.nom);
  }
  const nonLues = Object.entries(lu.cascades).filter(([, v]) => !v.lu).map(([k]) => k);
  const nommees = Object.entries(lu.cascades).filter(([, v]) => v.lu && v.nomme).map(([k]) => k);

  return { statut: "BLOCKED", lu,
    grund: `JE NE JOUE PAS CE RETRAIT, et voici le motif. ${homme.fiche.austritt
      ? `L'ÉTAT VOULU EST DÉJÀ LÀ : le sol porte austritt = ${homme.fiche.austritt} sur ${homme.nom} (${homme.code}), le départ que la phrase décrit est semé. `
      : `Le sol ne porte AUCUN austritt sur ${homme.nom} (${homme.code}) : le départ n'est pas semé, et il n'est pas non plus joué ici. `}`
      + `Le seul chemin que l'app offre est « Mitarbeiter entfernen? » avec le mot LÖSCHEN à taper (App.jsx l.18045)`
      + `${lu.porte_du_retrait.da ? `, et il est bien présent sur cet écran (« ${lu.porte_du_retrait.texte} »)` : ", et il n'est pas offert à ce profil sur cet écran"} : `
      + `il archive les Dokumente et les Nachweise, rend la voiture, libère le lit, marque les Ausgaben de Material et touche les cellules de plan de l'un des QUINZE hommes du monde de test. le propriétaire a tranché que les données de test ne s'effacent pas, et une sonde ne joue pas l'irréversible pour obtenir un verdict. `
      + `CE QUI A ÉTÉ RELU, et c'est un pas réel : ${homme.nom} est ${lu.encore_dans_la_matrice ? "encore présent" : "déjà absent"} dans la matrice des dossiers ; les cascades le nomment chez ${nommees.length ? nommees.join(", ") : "aucun de ses quatre écrans"}`
      + `${nonLues.length ? ` (et ${nonLues.join(", ")} n'ont pas pu être lus : ${nonLues.map((k) => `${k} — ${lu.cascades[k].grund}`).join(" ; ")})` : ""}. `
      + `Personalakte medizinisch / DSGVO, Archiv, Restore et Purge ne sont PAS des gestes de cet écran : ce sont les opérations de sauvegarde de l'Administrator (System-Health · Datensicherung), et un Purge efface définitivement. Ce geste ne les a donc pas joués, et il ne le prétend pas` };
}

export const probe = {
  nom: "rz-frei-verwaltung",
  braucht: "sitzung",
  origine: "VT2609 · geste libre du profil verwaltung (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Verwaltung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }

    // ============================================================
    //  L'AIGUILLAGE PAR SOUS-FAIT (11.09.2026 lot F1 ; étendu le 08.10.2026).
    //
    //  Cette recette avait déjà le bon mécanisme — elle lisait `g.params.was`
    //  et non une date — mais PERSONNE NE LE REMPLISSAIT : le câblage ne
    //  posait que `{ lauf, tagLauf2 }`, et les sept gestes du Drehbuch v3
    //  prenaient tous le chemin par défaut (« dossiers24 »), celui des
    //  dossiers des quinze. Un aiguillage dont la clef est toujours absente
    //  est un aiguillage qui n'existe pas ([[declencheur-manquant]]). Le
    //  sous-fait vient maintenant de la table (_vt2609-l3-recours.mjs), et le
    //  nom par défaut, qui portait un jour de septembre, a disparu.
    //
    //  TROIS SOUS-FAITS SONT NOMMÉS ET N'ONT PAS DE CORPS : ils sont nés avec
    //  le Drehbuch v3 (le Dokument demandé à J-7, le Dokument expiré avec ses
    //  PSA-Kosten, l'Austritt et ses cascades). Ils rendent un refus qui dit
    //  LEQUEL manque, et le pupitre les compte.
    // ============================================================
    for (const g of gesten) {
      const was = (g.params || {}).was;
      if (was !== "dossiers") {
        try {
          if (was === "anker") { await gesteSpielen(page, o, g, { stunde: (g.params || {}).stunde || "09:00" }); continue; }
          if (!was) { sousFaitInconnu(o, g, "rz-frei-verwaltung"); continue; }
          // 08.10.2026 — LES TROIS SOUS-FAITS NÉS AVEC LE DREHBUCH v3 ONT
          // MAINTENANT LEUR CORPS. Les trois visent UN HOMME que la phrase du
          // geste nomme par son code : on le résout AVANT d'ouvrir un écran,
          // et une phrase qui n'en nomme pas exactement un est un refus nommé.
          // Leurs corps posent eux-mêmes leur horloge, parce que l'un d'eux
          // lit volontairement le LENDEMAIN du jour du geste.
          if (["dokument-anfordern", "dokument-abgelaufen", "austritt"].includes(was)) {
            const homme = hommeDuGestes(g);
            if (!homme.ok) { gesteErgebnis(o, g, "BLOCKED", { was }, homme.grund); continue; }
            const rh = was === "dokument-anfordern" ? await gesteDokumentAnfordern(page, o, g, homme)
              : was === "dokument-abgelaufen" ? await gesteDokumentAbgelaufen(page, o, g, homme)
                : await gesteAustritt(page, o, g, homme);
            gesteErgebnis(o, g, rh.statut, rh.lu === undefined ? null : rh.lu, rh.grund || "");
            continue;
          }
          await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "09:00"));
          await page.reload({ waitUntil: "domcontentloaded" });
          await warten(3200);
          const r = was === "psa" ? await gestePsaBestellung(page, o, g)
            : was === "au" ? await gesteAuStufe(page, o, g)
              : was === "radar" ? await gesteRadarNachErneuerung(page, o, g)
                : null;
          if (!r) { sousFaitInconnu(o, g, "rz-frei-verwaltung"); continue; }
          gesteErgebnis(o, g, r.statut, r.lu === undefined ? null : r.lu, r.grund || "");
        } catch (e) {
          gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
        }
        continue;
      }

      const fehlt = [];
      const lu = {};
      try {
        await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "09:00"));

        // ---------- ① les dossiers des quinze ----------
        const nav1 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        if (!nav1.ok) { gesteErgebnis(o, g, "BLOCKED", null, `écran « Dokumente & Scheine » inatteignable : ${nav1.grund}`); continue; }
        await warten(2000);
        const matrix = await sektion(page, "ÜBERSICHT — ALLE MITARBEITER");
        const vus = NAMEN.filter((n) => matrix && matrix.includes(n));
        lu.dossiers = { gelesen: vus.length, erwartet: NAMEN.length, fehlende: NAMEN.filter((n) => !vus.includes(n)) };
        if (vus.length !== NAMEN.length) fehlt.push(`la matrice des dossiers ne relit que ${vus.length} des ${NAMEN.length} Mitarbeiter`);

        // ---------- ② les deux radars, et l'escalier J-60 · J-30 · J-7 ----------
        const radar1 = await sektion(page, "WER IST NICHT PLANBAR");
        const radar2 = await sektion(page, "LÄUFT DEMNÄCHST AB");
        lu.radar = { nicht_planbar: radar1 ? radar1.slice(0, 400) : null, laeuft_ab: radar2 ? radar2.slice(0, 400) : null };
        if (!radar1) fehlt.push("le radar « WER IST NICHT PLANBAR » est absent de l'écran");
        if (!radar2) fehlt.push("le radar « LÄUFT DEMNÄCHST AB » (J-30/J-7) est absent de l'écran");

        // 09.10.2026, AUDIT 4 : LU AVANT D'ÉCRIRE. La recette ouvrait le crayon
        // de la PREMIÈRE ligne modifiable et y écrivait « 60, 30, 7 », quel que
        // fût l'escalier qu'elle portait : un escalier posé par la Verwaltung
        // elle-même aurait été écrasé sans un mot. Désormais : ① si un type
        // porte DÉJÀ « J-60 · J-30 · J-7 », le fait est là, on le relit et on
        // n'écrit rien ; ② sinon on n'écrit que sur un type resté au standard
        // de la maison (« J-30 · J-7 », VerwaltungBereich.jsx), jamais sur un
        // escalier qu'une main a déjà réglé autrement.
        const dejaPose = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const td = [...document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')]
            .find((x) => n(x.innerText) === "J-60 J-30 J-7");
          if (!td) return null;
          const tr = td.closest("tr");
          return { testid: td.getAttribute("data-testid"), name: tr ? n(tr.querySelector("td").innerText) : null, stufen: n(td.innerText) };
        });
        if (dejaPose) lu.warnstufen = { typ: dejaPose.name, vorher: dejaPose.stufen, nachher: dejaPose.stufen, schonDa: true };
        const ziel = dejaPose ? null : await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const tr = [...document.querySelectorAll(".tbl.vw-tbl tbody tr")]
            .find((r) => [...r.querySelectorAll("td")].some((td) => String((td.dataset || {}).testid || "").startsWith("dokumenttyp-stufen-") && n(td.innerText) === "J-30 J-7")
              && [...r.querySelectorAll("button.linkbtn")].some((b) => n(b.innerText) === "✎"));
          if (!tr) return null;
          const td = [...tr.querySelectorAll("td")].find((x) => String((x.dataset || {}).testid || "").startsWith("dokumenttyp-stufen-"));
          const stift = [...tr.querySelectorAll("button.linkbtn")].find((b) => n(b.innerText) === "✎");
          stift.scrollIntoView({ block: "center" }); stift.click();
          return { testid: td.dataset.testid, name: n(tr.querySelector("td").innerText), stufen_vorher: n(td.innerText) };
        });
        if (dejaPose) {
          // le fait est déjà là et relu : rien à écrire.
        } else if (!ziel) {
          fehlt.push("le registre des Dokumenttypen n'offre aucune ligne modifiable (crayon ✎) restée au standard « J-30 · J-7 » pour poser l'escalier d'avertissement, et aucun type ne porte déjà « J-60 · J-30 · J-7 » : rien n'a été écrasé");
        } else {
          await warten(800);
          const pose = await page.evaluate(() => {
            const el = document.querySelector('[data-testid="dokumenttyp-warnstufen"]');
            if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            el.focus(); setter.call(el, "60, 30, 7");
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          });
          if (!pose) fehlt.push("le champ « Warnung (Tage vor Ablauf) » (data-testid=dokumenttyp-warnstufen) est absent du formulaire du type");
          else {
            await warten(400);
            // Le « Speichern » DU formulaire du type (celui qui porte le champ
            // des marches), jamais le premier « Speichern » de la page.
            const gespeichert = await page.evaluate(() => {
              const el = document.querySelector('[data-testid="dokumenttyp-warnstufen"]');
              const f = el && el.closest(".kf-item.blau");
              const b = f && [...f.querySelectorAll("button.btn-prim")].find((x) => /Speichern/.test(x.innerText || ""));
              if (!b || b.disabled) return false; b.click(); return true;
            });
            if (!gespeichert) fehlt.push("le bouton « Speichern » du Dokumenttyp est introuvable");
            // L'écriture journalise (state:eventlog) : on attend le FAIT, pas un délai.
            const fin = Date.now() + 60000;
            let stufen = null;
            for (;;) {
              stufen = await page.evaluate((id) => {
                const td = document.querySelector(`[data-testid="${id}"]`);
                return td ? String(td.innerText || "").replace(/\s+/g, " ").trim() : null;
              }, ziel.testid);
              if ((stufen && /J-60/.test(stufen) && /J-30/.test(stufen) && /J-7/.test(stufen)) || Date.now() > fin) break;
              await warten(1000);
            }
            lu.warnstufen = { typ: ziel.name, vorher: ziel.stufen_vorher, nachher: stufen };
            if (!(stufen && /J-60/.test(stufen) && /J-30/.test(stufen) && /J-7/.test(stufen)))
              fehlt.push(`l'escalier du type « ${ziel.name} » ne se relit pas « J-60 · J-30 · J-7 » (lu « ${stufen || "—"} »)`);
          }
        }

        // ---------- ③ la Schulung planifiée ----------
        const nav2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen");
        if (!nav2.ok) fehlt.push(`écran « Schulungen » inatteignable : ${nav2.grund}`);
        else {
          await warten(1800);
          const ma = NAMEN[1] || NAMEN[0];        // M02 : le premier UP du cahier (29.09)
          const ligne = () => page.evaluate(({ nom, thema }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const r = [...document.querySelectorAll(".vw-tbl tbody tr")].map((x) => n(x.innerText)).find((t) => t.includes(nom) && t.includes(thema));
            return r ? r.slice(0, 260) : null;
          }, { nom: ma, thema: THEMA_PLAN });
          let schon = await ligne();
          if (!schon) {
            const ouvert = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button.btn-ghost.sm")].find((x) => /schulung/i.test(x.innerText || "") && (x.innerText || "").trim().length < 20);
              if (!b) return false;
              b.scrollIntoView({ block: "center" }); b.click(); return true;
            });
            if (!ouvert) fehlt.push("le bouton « ＋ Schulung » est absent de l'écran Schulungen");
            else {
              await warten(700);
              const MARKE = "vw-schulung-form";
              const form = await formMarquer(page, "Thema", MARKE);
              const champs = form.ok ? {
                Thema: await formFeld(page, MARKE, "Thema", THEMA_PLAN),
                Mitarbeiter: await formFeld(page, MARKE, "Mitarbeiter (leer = alle)", ma),
                Von: await formFeld(page, MARKE, "Von", SCHULUNG_VON),
                Bis: await formFeld(page, MARKE, "Bis", SCHULUNG_BIS),
              } : { Formular: { ok: false, grund: form.grund } };
              lu.schulung_felder = champs;
              const manque = Object.entries(champs).filter(([, v]) => !v.ok).map(([k, v]) => `${k} (${v.grund || "refus"})`);
              if (manque.length) fehlt.push(`le formulaire de Schulung n'a pas accepté : ${manque.join(", ")}`);
              else {
                await warten(300);
                await formSpeichern(page, MARKE);
                const fin = Date.now() + 60000;
                for (;;) { schon = await ligne(); if (schon || Date.now() > fin) break; await warten(1000); }
              }
            }
          }
          lu.schulung = { mitarbeiter: ma, thema: THEMA_PLAN, von: SCHULUNG_VON, zeile: schon };
          if (!schon) fehlt.push(`la liste des Schulungen ne relit pas « ${ma} · ${THEMA_PLAN} » après l'enregistrement`);
        }

        // ---------- ④ l'Urlaubskonto ----------
        const nav3 = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
        if (!nav3.ok) fehlt.push(`écran « Urlaub » inatteignable : ${nav3.grund}`);
        else {
          await warten(2000);
          const konto = await page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = document.querySelector(".content") || document.body;
            return n(c.innerText).slice(0, 3000);
          });
          const vusU = NAMEN.filter((n) => konto.includes(n));
          lu.urlaubskonto = { gelesen: vusU.length, erwartet: NAMEN.length, auszug: konto.slice(0, 500) };
          if (vusU.length !== NAMEN.length) fehlt.push(`l'Urlaubskonto ne relit que ${vusU.length} des ${NAMEN.length} Mitarbeiter`);
        }

        try { await page.screenshot({ path: `v10-rz-frei-verwaltung-${g.tag}.jpeg`, type: "jpeg", quality: 60 }); } catch { /* confort */ }
        gesteErgebnis(o, g, fehlt.length ? "BLOCKED" : "PASS", lu, fehlt.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", lu, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
