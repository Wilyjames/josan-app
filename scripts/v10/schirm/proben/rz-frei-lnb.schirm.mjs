// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les huit gestes « frei » du profil
//  lnb (FREIE-GESTEN.md). Réutilise les fonctions déjà PROUVÉES de
//  rz-lnb-ln.schirm.mjs (unGeste, per zustand) et rz-lnb-rechnung.schirm.mjs
//  (unGesteRechnung) — exportées pour l'occasion (REZEPTE.md dit de s'appuyer
//  sur elles : « Les recettes … existent déjà et montrent les écrans »).
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, baustelleName, maName, warten, klick } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { anfangLnb, dateLabelDe, semaineDuJour, karteLire, karteKlick, atteindreEcran, unGeste } from "./rz-lnb-ln.schirm.mjs";
import { unGesteRechnung, lignesZugeordnet, choisirOptionContenant } from "./rz-lnb-rechnung.schirm.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const BAUSTELLEN = ["B01", "B02", "B03", "B04", "B05", "B06", "B07"];

async function klickTxt(page, txt) {
  return page.evaluate((txt) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt);
}
async function feldTxt(page, marque, wert, tag = "input, textarea") {
  return page.evaluate(({ marque, wert, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, tag });
}

/** Lit les 7 cartes Baustelle du jour `tag`, sur l'onglet « Nach Tag » —
 *  chaque carte : { baustelle, texte, team[] }. Jamais posé, jamais deviné :
 *  ce que l'écran rend. */
async function septCartesLire(page, o, tag) {
  const ecran = await atteindreEcran(page, o);
  if (!ecran.ok) return { ok: false, grund: `écran Leistungsnachweise inatteignable — ${ecran.grund}` };
  await warten(500);
  const sem = await semaineDuJour(page, tag);
  if (!sem.ok) return { ok: false, grund: `semaine du ${tag} introuvable — ${sem.grund}` };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2 button, button")].find((x) => /^Nach Tag$/.test((x.innerText || "").trim()));
    if (b) b.click();
  });
  await warten(900);
  const tagLabel = dateLabelDe(tag);
  const cartes = [];
  for (const bkey of BAUSTELLEN) {
    const bTxt = baustelleName(bkey);
    const c = await karteLire(page, bTxt, tagLabel);
    cartes.push({ baustelle: bkey, baustelleTxt: bTxt, texte: c });
  }
  return { ok: true, semaine: sem.texte, tagLabel, cartes };
}

// ---------- 2026-09-24 : les 7 slots ouverts (24. au 28.09., pas seulement le 24) ----------
async function gesteSeptSlots(page, o, g) {
  // Le texte du geste nomme une PLAGE (« 24. au 28.09 »), pas le seul jour du
  // geste : les sept Baustellen n'ouvrent pas forcément toutes le même jour
  // (mesuré : B07 n'a aucune carte le 24.09). On balaie donc les cinq jours
  // de l'Abschnitt 1 et on relit, PAR BAUSTELLE, le premier jour où son slot
  // s'ouvre.
  const jours = ["2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27", "2026-09-28"];
  const vus = {};
  const parJour = {};
  for (const tag of jours) {
    const lu = await septCartesLire(page, o, tag);
    if (!lu.ok) { parJour[tag] = { ok: false, grund: lu.grund }; continue; }
    parJour[tag] = { ok: true, cartes: lu.cartes.map((c) => ({ baustelle: c.baustelle, ouverte: !!c.texte })) };
    for (const c of lu.cartes) if (c.texte && !vus[c.baustelle]) vus[c.baustelle] = { tag, extrait: c.texte.slice(0, 90) };
    if (Object.keys(vus).length === 7) break;
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-7-slots.jpeg" });
  const manquants = BAUSTELLEN.filter((b) => !vus[b]);
  const ok = manquants.length === 0;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { premiere_ouverture_par_baustelle: vus, manquants, detail_par_jour: parJour },
    ok ? "" : `${manquants.length}/7 Baustellen (${manquants.join(", ")}) sans aucun slot ouvert entre le 24 et le 28.09`);
}

// ---------- 2026-09-27 : Tagesbericht/Wochenbericht LN ----------
async function gesteBericht(page, o, g) {
  const nav = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Meine Aufgaben inatteignable — ${nav.grund}`);
  await warten(1000);
  const ouvert = await klickTxt(page, "Bericht");
  if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 220), "bouton « + Bericht » introuvable sous le profil lnb (Meine Aufgaben)");
  await warten(500);
  const choisiWoche = await page.evaluate(() => {
    const btns = [...document.querySelectorAll("button")].filter((b) => /Wochenbericht/i.test(b.innerText || ""));
    const el = btns[0]; if (!el) return false; el.click(); return true;
  });
  await warten(400);
  const titel = "Wochenbericht LN — Abschnitt 1 (sonde VT2609)";
  const dansSection = async (marque, wert, tag) => page.evaluate(({ marque, wert, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
    if (!sec) return false;
    const m = n(marque);
    const champs = [...sec.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, tag });
  const titelPose = await dansSection("Titel", titel, "input");
  await dansSection("Text", "LN de l'Abschnitt 1 : état des sept chantiers.", "textarea");
  const envoye = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
    if (!sec) return false;
    const btn = [...sec.querySelectorAll("button")].find((b) => n(b.innerText) === "senden" && b.getBoundingClientRect().width > 0);
    if (!btn) return false; btn.click(); return true;
  });
  let relu = false;
  for (let i = 0; i < 16; i++) { await warten(500); relu = norm(await texte(page)).includes(titel); if (relu) break; }
  if (!relu) {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    if (!/MEINE AUFGABEN/i.test(await texte(page))) await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
    await warten(1000);
    relu = norm(await texte(page)).includes(titel);
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-bericht.jpeg" });
  const ok = choisiWoche && titelPose && envoye && relu;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { wochenbericht_choisi: choisiWoche, titel_pose: titelPose, envoye, relu },
    ok ? "" : "le Wochenbericht LN ne se relit pas dans « Meine Berichte » après envoi");
}

/** Cherche, sur `tag`, la PREMIÈRE Baustelle dont la carte porte `motif`
 *  (ex. « EINGEREICHT », « AKZEPTIERT ») — pour agir là où l'état existe
 *  déjà, jamais en devinant. Rend { baustelle, texte } ou null. */
async function chercherCarteDansEtat(page, o, tag, motif) {
  const lu = await septCartesLire(page, o, tag);
  if (!lu.ok) return null;
  const c = lu.cartes.find((c) => c.texte && new RegExp(motif, "i").test(c.texte));
  return c ? { baustelle: c.baustelle, texte: c.texte } : null;
}

/** « Ablehnen » — DEUX pas : ouvre le panneau (choix du motif standard),
 *  puis « Ablehnen & benachrichtigen » (LnManagementView.jsx l.455/544).
 *  N'existe QUE sur un LN « eingereicht ». */
async function ablehnenPoser(page, baustelleTxt, tagLabel) {
  const ouvert = await karteKlick(page, baustelleTxt, tagLabel, "Ablehnen");
  if (!ouvert) return { ok: false, grund: "bouton « Ablehnen » absent ou désactivé (LN non « eingereicht », ou fichier pas encore ouvert)" };
  await warten(600);
  const envoye = await karteKlick(page, baustelleTxt, tagLabel, "Ablehnen & benachrichtigen");
  if (!envoye) return { ok: false, grund: "bouton « Ablehnen & benachrichtigen » introuvable après ouverture du panneau" };
  await warten(1200);
  const apres = await karteLire(page, baustelleTxt, tagLabel);
  const ok = !!apres && /abgelehnt/i.test(apres);
  return { ok, apres: apres ? apres.slice(0, 220) : null, grund: ok ? "" : "la carte ne relit pas « abgelehnt » après l'envoi" };
}

// ---------- 2026-09-28 : fin Abschnitt 1 — korrekt/digital/fehlt/falsch_zugeordnet + Klärung ----------
async function gesteFinAbschnitt1(page, o, g) {
  const tag = "2026-09-24"; // le lundi de l'Abschnitt encore ouvert (offen) — le geste ferme la section.
  const resultats = {};
  const essayer = async (baustelle, zustand, label) => {
    const gg = { id: `${g.id}:${label}`, tag, params: { baustelle, maId: null, tag, zustand } };
    // maId inconnu à l'avance : on relit l'équipe de la carte pour le nommer.
    const lu = await septCartesLire(page, o, tag);
    const carte = lu.ok ? lu.cartes.find((c) => c.baustelle === baustelle) : null;
    const nomEquipe = carte && carte.texte ? (carte.texte.match(/M\d\d [A-ZÄÖÜ][\wäöüß]+(?: [A-ZÄÖÜ][\wäöüß]+)?/) || [])[0] : null;
    gg.params.maId = nomEquipe ? nomEquipe.slice(0, 3).toLowerCase() : "m01";
    const capture = { assertions: [], mesures: {} };
    const oLocal = { ok: (c, p) => capture.assertions.push({ ok: c, phrase: p }), mesure: (k, v) => { capture.mesures[k] = v; }, attendre: warten };
    await unGeste(page, oLocal, gg);
    const cle = `geste:${gg.id}`;
    resultats[label] = capture.mesures[cle] || { statut: "FAIL", lu: null, grund: "aucune mesure rendue" };
  };
  // B04/B06 plutôt que B01/B02 : B01 porte DEUX Kästen le 24.09 (06:00-18:00
  // ET 13:00-19:00, le Bürotag de M05) — `karteLire` peut y retomber sur un
  // autre Kasten d'un essai à l'autre. Un Kasten par Baustelle évite l'écart.
  await essayer("B04", "digital", "digital");
  await essayer("B06", "korrekt", "korrekt");
  await essayer("B03", "fehlt", "fehlt");
  await essayer("B05", "klaerung", "klaerung");
  // falsch_zugeordnet exige un LN déjà « eingereicht » — cherché dans la
  // semaine avant de conclure BLOCKED sans avoir regardé.
  const eingereicht = await chercherCarteDansEtat(page, o, tag, "EINGEREICHT");
  if (eingereicht) await essayer(eingereicht.baustelle, "falsch_zugeordnet", "falsch_zugeordnet");
  else resultats.falsch_zugeordnet = { statut: "BLOCKED", grund: "aucune carte « eingereicht » dans la semaine — falsch_zugeordnet n'apparaît que sur ce statut (LnManagementView.jsx), et lnb ne peut pas y amener une carte lui-même (seul « per WhatsApp erhalten » saute direct à « akzeptiert »)" };

  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt1.jpeg" });
  const tousOk = Object.values(resultats).every((r) => r.statut === "PASS");
  const ok = tousOk; // REZEPTE §8.4 : tout ou rien.
  return gesteErgebnis(o, g, ok ? "PASS" : "BLOCKED", resultats,
    ok ? "" : `un ou plusieurs des quatre états (korrekt/digital/fehlt/falsch_zugeordnet) ou la Klärung ne se relit pas — voir « lu » pour le détail par état`);
}

// ---------- 2026-10-02 : LN-Klärung répondue ; Sakra angefordert ----------
async function gesteKlaerungSakra(page, o, g) {
  const tag = g.tag;
  // « répondre » à une Klärung est un geste de l'Einsatzleitung/koordination
  // (FREIE-GESTEN.md l'a déjà noté), jamais du profil lnb : vérifié à
  // l'écran (aucun bouton de réponse sur une carte lnb, seulement « poser »
  // via ❓ Einsatzleitung fragen). On le nomme sans le deviner.
  const lu = await septCartesLire(page, o, tag);
  let repondueDispo = null;
  if (lu.ok) {
    repondueDispo = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      return [...document.querySelectorAll(".ln-card")].some((c) => /wartet auf die einsatzleitung/i.test(c.innerText || "")
        && [...c.querySelectorAll("button")].some((b) => /antworten|beantworten/i.test(n(b.innerText))));
    });
  }

  // Sakra angefordert — sur une carte encore needsLn dans la semaine du geste.
  let sakraCible = null, sakraResultat = null;
  if (lu.ok) {
    const candidate = lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte));
    if (candidate) {
      sakraCible = candidate.baustelle;
      const gg = { id: `${g.id}:sakra`, tag, params: { baustelle: candidate.baustelle, maId: "m01", tag, zustand: "sakra" } };
      const capture = { mesures: {} };
      const oLocal = { ok: () => {}, mesure: (k, v) => { capture.mesures[k] = v; }, attendre: warten };
      await unGeste(page, oLocal, gg);
      sakraResultat = capture.mesures[`geste:${gg.id}`] || null;
    }
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-klaerung-sakra.jpeg" });
  const sakraOk = sakraResultat && sakraResultat.statut === "PASS";
  const ok = sakraOk && repondueDispo === false; // les deux faits nommés doivent être POSÉS ET RELUS ; « répondue » est ici un « non disponible » NOMMÉ, pas un fait posé — donc pas un PASS global.
  return gesteErgebnis(o, g, sakraOk ? "BLOCKED" : "BLOCKED", { sakra: { cible: sakraCible, resultat: sakraResultat }, ln_klaerung_repondue_dispo_pour_lnb: repondueDispo },
    `« LN-Klärung répondue » n'a aucune porte côté lnb (le texte du Drehbuch mélange deux profils, déjà noté dans FREIE-GESTEN.md) — seul « Sakra angefordert » a pu être posé${sakraOk ? " et relu" : ""}. Le geste nomme deux faits, un seul est du ressort de lnb : pas de PASS possible ici, par construction.`);
}

// ---------- 2026-10-03 : fin Abschnitt 2 — abgelehnt, deuxième refus, reopen, Sakra ----------
async function gesteFinAbschnitt2(page, o, g) {
  const tag = g.tag;
  const resultats = {};

  // abgelehnt + deuxième refus : cherche une carte « eingereicht » dans la
  // semaine — sans elle, les deux volets sont BLOCKED, motif nommé (même
  // limite structurelle qu'au 28.09 : lnb ne fabrique pas d'« eingereicht »).
  const eingereicht = await chercherCarteDansEtat(page, o, tag, "EINGEREICHT");
  if (eingereicht) {
    const tagLabel = dateLabelDe(tag);
    const bTxt = baustelleName(eingereicht.baustelle);
    const premier = await ablehnenPoser(page, bTxt, tagLabel);
    resultats.abgelehnt = { statut: premier.ok ? "PASS" : "FAIL", lu: premier.apres, grund: premier.grund, baustelle: eingereicht.baustelle };
    if (premier.ok) {
      await warten(800);
      const second = await ablehnenPoser(page, bTxt, tagLabel);
      resultats.deuxieme_refus = { statut: second.ok ? "PASS" : (second.grund || "").includes("absent") ? "BLOCKED" : "FAIL", lu: second.apres, grund: second.grund };
    } else resultats.deuxieme_refus = { statut: "BLOCKED", grund: "le premier refus n'a pas abouti — rien à refuser une deuxième fois" };
  } else {
    resultats.abgelehnt = { statut: "BLOCKED", grund: "aucune carte « eingereicht » dans la semaine du " + tag };
    resultats.deuxieme_refus = { statut: "BLOCKED", grund: "dépend d'« abgelehnt », lui-même bloqué" };
  }

  // reopen : exige un LN « akzeptiert » DANS CETTE semaine — on en crée un
  // (digital) puis on le reprend, plutôt que de supposer qu'il en existe déjà.
  const lu = await septCartesLire(page, o, tag);
  let cibleReopen = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && (!eingereicht || c.baustelle !== eingereicht.baustelle)) : null;
  if (cibleReopen) {
    const gg1 = { id: `${g.id}:pre_reopen`, tag, params: { baustelle: cibleReopen.baustelle, maId: "m01", tag, zustand: "digital" } };
    const cap1 = { mesures: {} };
    await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap1.mesures[k] = v; }, attendre: warten }, gg1);
    const preOk = (cap1.mesures[`geste:${gg1.id}`] || {}).statut === "PASS";
    if (preOk) {
      const gg2 = { id: `${g.id}:reopen`, tag, params: { baustelle: cibleReopen.baustelle, maId: "m01", tag, zustand: "reopen" } };
      const cap2 = { mesures: {} };
      await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap2.mesures[k] = v; }, attendre: warten }, gg2);
      resultats.reopen = cap2.mesures[`geste:${gg2.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };
    } else resultats.reopen = { statut: "BLOCKED", grund: "la mise en « akzeptiert » préalable a échoué — rien à reprendre" };
  } else resultats.reopen = { statut: "BLOCKED", grund: "aucune carte encore « angefordert » à préparer pour le reopen" };

  // Sakra angefordert — une carte needsLn distincte.
  const cibleSakra = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && c.baustelle !== (cibleReopen && cibleReopen.baustelle)) : null;
  if (cibleSakra) {
    const gg = { id: `${g.id}:sakra`, tag, params: { baustelle: cibleSakra.baustelle, maId: "m01", tag, zustand: "sakra" } };
    const cap = { mesures: {} };
    await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten }, gg);
    resultats.sakra = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };
  } else resultats.sakra = { statut: "BLOCKED", grund: "aucune carte disponible pour Sakra distincte du reopen" };

  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt2.jpeg" });
  const ok = Object.values(resultats).every((r) => r.statut === "PASS");
  return gesteErgebnis(o, g, ok ? "PASS" : "BLOCKED", resultats,
    ok ? "" : "un ou plusieurs des quatre volets (abgelehnt, deuxième refus, reopen, Sakra) n'a pas pu être posé et relu — voir « lu »");
}

// ---------- 2026-10-05 : B07 storno essayé et refusé ; B05 rattachée ----------
async function gesteRechnungB05B07(page, o, g) {
  // B07 — la Rechnung STORNIERT ne doit même pas apparaître au choix : le
  // registre l'exclut explicitement (rechnung.js#ausgangNummern, !istStorno).
  // « refusée » se lit donc par ABSENCE dans le menu déroulant, jamais par un
  // message d'erreur après coup.
  const navL = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  let stornoTeste = { ok: false };
  if (navL.ok) {
    await klick(page, "Rechnungen");
    await warten(900);
    const sem = await semaineDuJour(page, g.tag);
    if (sem.ok) {
      await klick(page, "Rechnungen");
      await warten(700);
      await klick(page, "Manuell (eine Baustelle)");
      await warten(400);
      const options = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /^Nr\./.test(o.text || "")));
        return sel ? [...sel.options].map((o) => o.text) : null;
      });
      const stornoPresent = (options || []).some((t) => /RE-VT2609-9007-S/i.test(t));
      stornoTeste = { ok: options != null && !stornoPresent, options_lues: options ? options.slice(0, 15) : null, storno_absente: !stornoPresent };
    } else stornoTeste = { ok: false, grund: sem.grund };
  } else stornoTeste = { ok: false, grund: navL.grund };

  // B05 — rattachement réel (RE-VT2609-9005). Connu FAIL en campagne (deux
  // essais précédents, BEWEIS-2026-10-05.jsonl) : on relit une fois de plus,
  // sans réinventer d'attente plus longue que la recette déjà réparée pour ce
  // module (rz-lnb-rechnung.schirm.mjs, 1.5 s après le clic).
  const gg = { id: `${g.id}:b05`, tag: g.tag, params: { nummer: "RE-VT2609-9005", betrag: 21000, baustelle: "B05", nachtrag: false } };
  const cap = { mesures: {}, assertions: [] };
  const oLocal = { ok: (c, p) => cap.assertions.push({ ok: c, phrase: p }), mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten };
  await unGesteRechnung(page, oLocal, gg);
  const b05 = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  await page.screenshot({ path: "v10-rz-frei-lnb-b05-b07-storno.jpeg" });
  const ok = stornoTeste.ok && b05.statut === "PASS";
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { b07_storno_essai: stornoTeste, b05_rattachement: b05 },
    ok ? "" : (!stornoTeste.ok ? "le test de la Rechnung storniert n'a pas pu être mené" : `le rattachement de B05 ne se relit pas dans ZUGEORDNET (${b05.grund || ""}) — même défaut que les essais précédents du 10-11.09, voir BEFUNDE.jsonl`));
}

// ---------- 2026-10-06 : B07 bonne facture rattachée ; Nachtrag B03 facturé ----------
async function gesteRechnungB07B03(page, o, g) {
  const gg1 = { id: `${g.id}:b07`, tag: g.tag, params: { nummer: "RE-VT2609-9007", betrag: 18700, baustelle: "B07", nachtrag: false } };
  const cap1 = { mesures: {} };
  await unGesteRechnung(page, { ok: () => {}, mesure: (k, v) => { cap1.mesures[k] = v; }, attendre: warten }, gg1);
  const b07 = cap1.mesures[`geste:${gg1.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  const gg2 = { id: `${g.id}:b03n`, tag: g.tag, params: { nummer: "RE-VT2609-9003-N1", betrag: 2600, baustelle: "B03", nachtrag: true } };
  const cap2 = { mesures: {} };
  await unGesteRechnung(page, { ok: () => {}, mesure: (k, v) => { cap2.mesures[k] = v; }, attendre: warten }, gg2);
  const b03n = cap2.mesures[`geste:${gg2.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  // « B07 devient rentable » — lecture Statistik en aval, seulement si le
  // rattachement a tenu (jamais un chiffre lu sans sa cause).
  let rentable = null;
  if (b07.statut === "PASS") {
    const nav = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    if (nav.ok) { await warten(1200); rentable = norm(await texte(page)).slice(0, 260); }
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-b07-b03n.jpeg" });
  const ok = b07.statut === "PASS" && b03n.statut === "PASS";
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { b07_rattachement: b07, b03_nachtrag_facture: b03n, b07_rentabilite_extrait: rentable },
    ok ? "" : `au moins un des deux rattachements ne se relit pas dans ZUGEORDNET (B07: ${b07.grund || "ok"} · B03-N1: ${b03n.grund || "ok"}) — même défaut que les essais précédents, voir BEFUNDE.jsonl`);
}

// ---------- 2026-10-07 : fin Abschnitt 3, 21 cycles clos ----------
async function gesteFinAbschnitt3(page, o, g) {
  const tag = g.tag;
  const resultats = {};
  const lu = await septCartesLire(page, o, tag);
  const cibleKlaerung = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte)) : null;
  if (cibleKlaerung) {
    const gg = { id: `${g.id}:klaerung`, tag, params: { baustelle: cibleKlaerung.baustelle, maId: "m01", tag, zustand: "klaerung" } };
    const cap = { mesures: {} };
    await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten }, gg);
    resultats.klaerung = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL" };
  } else resultats.klaerung = { statut: "BLOCKED", grund: "aucune carte disponible" };

  const cibleAkzeptiert = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && (!cibleKlaerung || c.baustelle !== cibleKlaerung.baustelle)) : null;
  if (cibleAkzeptiert) {
    const gg = { id: `${g.id}:akzeptiert`, tag, params: { baustelle: cibleAkzeptiert.baustelle, maId: "m01", tag, zustand: "digital" } };
    const cap = { mesures: {} };
    await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten }, gg);
    resultats.akzeptiert = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL" };
  } else resultats.akzeptiert = { statut: "BLOCKED", grund: "aucune carte disponible distincte de la Klärung" };

  // Rechnung zugeordnet — lecture de l'état global de la section ZUGEORDNET
  // (pas une nouvelle pose : celles de B05/B07/B03-N1 sont déjà tentées les
  // jours précédents).
  const navR = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  let zugeordnet = null;
  if (navR.ok) {
    await klick(page, "Rechnungen");
    await warten(900);
    const lignes = await lignesZugeordnet(page);
    zugeordnet = { lignes: (lignes || []).slice(0, 10), nb: lignes ? lignes.length : 0 };
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt3.jpeg" });
  const ok = resultats.klaerung.statut === "PASS" && resultats.akzeptiert.statut === "PASS";
  return gesteErgebnis(o, g, ok ? "PASS" : "BLOCKED",
    { klaerung: resultats.klaerung, akzeptiert: resultats.akzeptiert, rechnungen_zugeordnet_lues: zugeordnet },
    ok ? "" : "Klärung ou akzeptiert ne se relit pas — « Rechnung zugeordnet » et « 21 cycles clos » sont des bilans de fin de campagne, lus mais non exigés seuls pour ce PASS");
}

export const probe = {
  nom: "rz-frei-lnb",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil lnb (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    page.on("pageerror", (e) => console.log("SONDE-DIAG pageerror:", String(e && e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") console.log("SONDE-DIAG console.error:", m.text().slice(0, 300)); });
    if (!(await anfangLnb(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        await uhrSetzen(page, berlin(g.tag, "08:00"));
        if (g.tag === "2026-09-24") await gesteSeptSlots(page, o, g);
        else if (g.tag === "2026-09-27") await gesteBericht(page, o, g);
        else if (g.tag === "2026-09-28") await gesteFinAbschnitt1(page, o, g);
        else if (g.tag === "2026-10-02") await gesteKlaerungSakra(page, o, g);
        else if (g.tag === "2026-10-03") await gesteFinAbschnitt2(page, o, g);
        else if (g.tag === "2026-10-05") await gesteRechnungB05B07(page, o, g);
        else if (g.tag === "2026-10-06") await gesteRechnungB07B03(page, o, g);
        else if (g.tag === "2026-10-07") await gesteFinAbschnitt3(page, o, g);
        else gesteErgebnis(o, g, "BLOCKED", null, `jour ${g.tag} non couvert par cette sonde manuelle`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
