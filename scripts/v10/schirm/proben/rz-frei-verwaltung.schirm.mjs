// ============================================================
//  VT2609 · GESTES LIBRES — VERWALTUNG (11.09.2026, joué à la main).
//  Sept sous-faits, dont quatre portent un corps :
//    dossiers            — « Dossiers des quinze relus ; radar J-60 / J-30 /
//                          J-7 ; Schulung planifiée ; Urlaubskonto » ;
//    psa                 — la Bestellung PSA livrée, stock ET Kostenposition ;
//    au                  — le palier J+3 d'une AU, relancée puis reçue ;
//    radar               — le palier J+7 et l'échéance à venir ;
//    anker               — un geste de couverture, lu par ses ancres.
//  Et trois NOMMÉS SANS CORPS, nés avec le Drehbuch v3 (voir l'aiguillage) :
//    dokument-anfordern, dokument-abgelaufen, austritt.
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
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, feld, klick, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { sektionsTitel, toasts, frageLesen, frageMitGrund, aufFaktWarten } from "./rz-frei-f1-gemeinsam.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sansCorps, sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
// La fenêtre du lauf, pour poser la Schulung HORS d'elle sans écrire un jour.
import { PERIODE } from "./_vt2609-l3-recours.mjs";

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
const sektionsFeld = (page, titel, label, wert) => page.evaluate(({ titel, label, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-t") || {}).innerText).includes(n(titel)));
  if (!sec) return { ok: false, grund: `section « ${titel} » absente` };
  const box = sec.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: `aucun formulaire ouvert dans « ${titel} »` };
  const lab = [...box.querySelectorAll("label")].find((l) => n(l.innerText).startsWith(n(label)));
  const el = lab ? lab.querySelector("input, textarea, select") : null;
  if (!el) return { ok: false, grund: `champ « ${label} » absent`, labels: [...box.querySelectorAll("label")].map((l) => n(l.innerText).slice(0, 40)) };
  el.scrollIntoView({ block: "center" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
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
  const noms = (g.params || {}).namen || ["Andrei Popescu", "Ioana Dumitru"];
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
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
    const choisi = await page.evaluate((nom) => {
      const sel = [...document.querySelectorAll("select.inp.w-text")]
        .find((s) => [...s.options].some((o) => /Mitarbeiter wählen/.test(o.textContent || "")));
      if (!sel) return false;
      const opt = [...sel.options].find((o) => (o.textContent || "").trim() === nom);
      if (!opt) return false;
      Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, nom);
    if (!choisi) { lu.hommes[nom] = "absent du sélecteur de l'Unterlagenkasten"; continue; }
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
  lu.zeilen = [...String(gelesen || "").matchAll(/(M\d\d [^·]+)· ([\d.]+ – [\d.]+|[\d.]+)[^·]*· (\d+) Tage ohne AU( ERINNERT · (\d+) TAGE)?/g)]
    .map((m) => ({ ma: m[1].trim(), tage: Number(m[3]), erinnert: m[5] ? Number(m[5]) : null })).slice(0, 16);
  const atteint = lu.hoechste_stufe != null && lu.hoechste_stufe >= cible;
  return { statut: atteint ? "PASS" : "FAIL", lu,
    grund: atteint
      ? `palier J+${cible} lu au temps piloté (${p.vorlauf || "horloge du jour"}) : ${lu.zeilen.filter((z) => z.erinnert >= cible).map((z) => `${z.ma} · ${z.tage} jours`).join(" ; ") || "—"}`
      : `aucun dossier n'atteint le palier J+${cible} — palier le plus haut lu : ${lu.hoechste_stufe == null ? "aucun" : "J+" + lu.hoechste_stufe}` };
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
          if (["dokument-anfordern", "dokument-abgelaufen", "austritt"].includes(was)) { sansCorps(o, g, "rz-frei-verwaltung"); continue; }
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
        const nav1 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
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

        // La ligne du registre sur laquelle poser l'escalier : la première qui
        // offre son crayon (les types médicaux n'en ont pas, l.758).
        const ziel = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const tr = [...document.querySelectorAll(".tbl.vw-tbl tbody tr")]
            .find((r) => [...r.querySelectorAll("td")].some((td) => (td.dataset || {}).testid && String(td.dataset.testid).startsWith("dokumenttyp-stufen-"))
              && [...r.querySelectorAll("button.linkbtn")].some((b) => n(b.innerText) === "✎"));
          if (!tr) return null;
          const td = [...tr.querySelectorAll("td")].find((x) => String((x.dataset || {}).testid || "").startsWith("dokumenttyp-stufen-"));
          const stift = [...tr.querySelectorAll("button.linkbtn")].find((b) => n(b.innerText) === "✎");
          stift.scrollIntoView({ block: "center" }); stift.click();
          return { testid: td.dataset.testid, name: n(tr.querySelector("td").innerText), stufen_vorher: n(td.innerText) };
        });
        if (!ziel) {
          fehlt.push("le registre des Dokumenttypen n'offre aucune ligne modifiable (crayon ✎) pour poser l'escalier d'avertissement");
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
            const gespeichert = await klick(page, "Speichern", { tag: "button" });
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
              const champs = {
                Thema: await feld(page, "Thema", THEMA_PLAN),
                Mitarbeiter: await feld(page, "Mitarbeiter", ma),
                Von: await feld(page, "Von", SCHULUNG_VON),
                Bis: await feld(page, "Bis", SCHULUNG_BIS),
              };
              lu.schulung_felder = champs;
              const manque = Object.entries(champs).filter(([, v]) => !v).map(([k]) => k);
              if (manque.length) fehlt.push(`le formulaire de Schulung n'a pas accepté : ${manque.join(", ")}`);
              else {
                await warten(300);
                await klick(page, "Speichern", { tag: "button" });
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
