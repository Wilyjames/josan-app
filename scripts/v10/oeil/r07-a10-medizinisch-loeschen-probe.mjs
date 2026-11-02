// ============================================================
//  V10 · R07 — A10/A13 : LE MEDICAL LOESCHBAR (ENTREE 74), ENFIN CLIQUE.
//
//  K-0079 laissait ce point nomme : « le medical loeschbar (entree 74)
//  reste VU au code/ecran (tick anterieur) mais jamais CLIQUE (aucune
//  suppression jouee) — a faire sous A10/A13 ». Ce tick le joue
//  entierement, avec le pilote officiel (fahrer.mjs) :
//    1) depose un document medical SUPPLEMENTAIRE (2e exemplaire du meme
//       type) sur P-R01-WERKSTUDENT (fixture permanente R01, jamais
//       touchee par ce dossier) — les documents Pflicht d'origine
//       restent intacts, la planbarkeit du fixture n'est jamais en jeu.
//       CETTE PROMESSE A ETE TENUE POUR FAUSSE (n427, plus bas) : elle
//       n'est vraie que depuis que la cible se designe par identite ;
//    2) clique "Oeffnen (protokolliert)" — verifie le protocole DSGVO ;
//    3) clique "loeschen" — verifie la boite de confirmation AVEC mot a
//       saisir (LOESCHEN), le contrat de lib/frage.js ;
//    4) confirme, verifie la disparition ET la trace (state:eventlog,
//       aktion=dokument_geloescht) ;
//    5) contre-epreuve : l'etat revient identique a l'avant — les MEMES
//       documents, par leurs identifiants, jamais « le meme nombre ».
//
//  Usage : node scripts/v10/oeil/r07-a10-medizinisch-loeschen-probe.mjs
//
//  29.08, TICK DE JUGEMENT (K-0090) — L'INSTRUMENT CORRIGE DE SES DEUX
//  FAUSSES ALARMES. Le premier passage (28.08) a rendu « A_EXAMINER »
//  sur deux mesures qui ne mesuraient pas ce qu'elles croyaient :
//    ① `eventlog_a_augmente_dau_moins_2` comptait la LONGUEUR de la
//       fenetre vive. Or `EVENTLOG_MAX = 500` (src/lib/verlauf.js) est
//       une fenetre VOULUE : journal sature, chaque ligne neuve pousse
//       une ancienne vers `state:eventlog_archiv`, et la longueur ne
//       bouge plus. La sonde criait une perte de trace la ou la trace
//       etait entiere. Ce qui se mesure desormais est le FAIT : les
//       deux actions attendues sont-elles en QUEUE de la fenetre vive,
//       et l'archive a-t-elle recu le debordement.
//    ② `toast_geloescht_vu` lisait la page APRES `stabil({minMs:500})`,
//       qui attend que l'ecran se TAISE — donc, par construction,
//       souvent APRES que le toast ephemere se soit efface. Un toast se
//       guette, il ne s'attend pas : `warteAufText` sonde toutes les
//       100 ms et s'arrete des qu'il l'a vu.
//
//  03.09.2026, TICK D'ADAPTATION — DEUX DEFAUTS D'INSTRUMENT DE PLUS :
//    ③ `warteAufText` avalait l'erreur de lecture (`.catch(() => false)`) :
//       une page morte se lisait « toast pas vu », donc un DEFAUT de
//       l'application. L'erreur remonte desormais avec le verdict.
//    ④ le 2e exemplaire depose ne repartait que dans le chemin HEUREUX.
//       Toute sortie par le `catch` (cible ambigue, boite sans mot a
//       saisir) laissait un document medical de plus sur un fixture reel.
//       La reprise se fait maintenant dans le `finally`, PAR L'ECRAN —
//       jamais par une ecriture KV, qui n'ecrirait aucune ligne de
//       Verlauf (n°158, garde elargie a tous les repositories).
//  Ce que la sonde mesure, lui, n'a pas bouge : le medical reste
//  loeschbar (entree 74), la boite exige toujours le mot LÖSCHEN
//  (VerwaltungBereich.jsx, `frage({ …, wort: tt("LÖSCHEN") })`).
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CIBLE_MA = "P-R01-WERKSTUDENT";
const MARQUEUR_AUSGESTELLT = "2020-01-01";
const MARQUEUR_ABLAUF = "2099-01-01";

// Un rejeu ne recouvre pas non plus les CAPTURES du passage precedent.
const BILD = process.env.JOSAN_V10_BILD_PREFIX || "r07-a10";

const rapport = { am: new Date().toISOString(), etapes: [] };

// 03.09.2026 — LA SONDE DEPOSE UN DOCUMENT AVANT DE LE SUPPRIMER : entre les
// deux, toute erreur (cible ambigue, protocole muet, boite qui n'exige pas le
// mot) sortait par le `catch` en LAISSANT le 2e exemplaire sur le dossier
// medical d'un fixture reel. Le sol se rend donc dans le `finally` : `page` et
// l'identite du depot vivent hors du `try`. Meme lecon que n427, un cran plus
// haut : une sonde qui ecrit rend ce qu'elle a ecrit, meme quand elle echoue.
let page = null;
let deposeId = null;
let supprime = false;

function setzeInput(page, selector, wert) {
  return page.evaluate((sel, w) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, w);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, wert);
}

/** Guette un texte ephemere (un toast) : sonde rapide, s'arrete des
 *  qu'il apparait. `stabil()` attend le SILENCE de l'ecran et manque
 *  par construction ce qui ne fait que passer. */
async function warteAufText(page, muster, msMax = 6000) {
  const t0 = Date.now();
  let dernierEchec = null;
  while (Date.now() - t0 < msMax) {
    // 03.09.2026 — `.catch(() => false)` AVALAIT l'erreur : une page morte,
    // une navigation en cours ou un contexte detruit se lisaient « toast
    // pas vu », c'est-a-dire un DEFAUT de l'application. La derniere
    // erreur remonte desormais avec le verdict.
    const vu = await page.evaluate((m) => new RegExp(m).test(document.body.innerText || ""), muster.source)
      .catch((e) => { dernierEchec = String((e && e.message) || e); return false; });
    if (vu) return { vu: true, nach_ms: Date.now() - t0 };
    await new Promise((r) => setTimeout(r, 100));
  }
  return { vu: false, nach_ms: Date.now() - t0, lecture_echec: dernierEchec };
}

try {
  page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // -------- Etat AVANT, lu au pont window.storage --------
  const avant = await page.evaluate(async (nomCible) => {
    const rep = await window.storage.get("state:verwaltung", true);
    const v = rep && rep.value ? JSON.parse(rep.value) : {};
    const rl = await window.storage.get("app:stammdaten", true);
    const s = rl && rl.value ? JSON.parse(rl.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const meds = (v.maDokumente || []).filter((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id
      && (typById.get(d.typId) || {}).kategorie === "medizinisch");
    const log = await window.storage.get("state:eventlog", true);
    const lg = log && log.value ? JSON.parse(log.value) : [];
    const arch = await window.storage.get("state:eventlog_archiv", true);
    const ar = arch && arch.value ? JSON.parse(arch.value) : [];
    return {
      maId: ma ? ma.id : null,
      medDocsAnzahl: meds.length,
      medizinischZugriffeAnzahl: (v.medizinischZugriffe || []).length,
      eventlogAnzahl: lg.length,
      // La fenetre vive est plafonnee a 500 : saturee, elle ne grandit
      // plus et le debordement part a l'archive. Les deux se lisent.
      eventlogArchivAnzahl: ar.length,
      fensterGesaettigt: lg.length >= 500,
      // n427 : ce qui se compare a la fin, ce sont des IDENTITES, jamais
      // un nombre — un depot et une suppression se compensent toujours.
      medDocIds: meds.map((d) => d.id).sort(),
    };
  }, CIBLE_MA);
  rapport.avant = avant;
  if (!avant.maId) throw new Error(CIBLE_MA + " introuvable dans app:stammdaten");

  // -------- Navigation : PERSONAL & KOSTEN > Medizin. Unterlagen --------
  const okNav = await klick("Medizin. Unterlagen");
  if (!okNav) throw new Error("clic 'Medizin. Unterlagen' a echoue");
  const t1 = await text(page);
  if (!t1.includes("MEDIZINISCHE UNTERLAGEN") || !t1.includes("ZUGRIFFSPROTOKOLL"))
    throw new Error("l'ecran Medizinisch ne s'est pas rendu");
  await bild(`${BILD}-01-ecran-medizinisch.jpeg`, page);
  rapport.etapes.push({ pas: "navigation", ok: true });

  // -------- Ajouter un 2e exemplaire (marqueur de test) --------
  const okOuvrir = await klick("Hochladen");
  if (!okOuvrir) throw new Error("clic '+ Hochladen' a echoue");
  await stabil(page, { minMs: 300 });

  const okMa = await page.evaluate((nom) => {
    const sel = [...document.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent.trim() === nom));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim() === nom);
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, CIBLE_MA);
  if (!okMa) throw new Error("selection du Mitarbeiter dans le formulaire a echoue");

  const dateInputsOk = await page.evaluate((ausgestellt, ablauf) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausgestellt); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], ablauf); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, MARQUEUR_AUSGESTELLT, MARQUEUR_ABLAUF);
  if (!dateInputsOk) throw new Error("saisie des dates a echoue");

  // 29.08 — `[...selects][1]` n'etait PAS le select des types : il rendait
  // « Deutsch » (la langue). Le type reellement depose se lit apres coup,
  // au KV, sur le document qui vient de naitre.

  // Meme lecon que pour le toast de suppression : on GUETTE, on n'attend
  // pas le silence de l'ecran — sinon on lit apres l'effacement.
  const okSpeichern = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")]
      .filter((e) => (e.innerText || "").includes("Speichern"))
      .sort((a, c) => a.innerText.length - c.innerText.length)[0];
    if (!b) return false;
    b.click();
    return true;
  });
  if (!okSpeichern) throw new Error("clic 'Speichern' a echoue");
  rapport.toast_speichern = await warteAufText(page, /gespeichert/);
  if (!rapport.toast_speichern.vu) rapport.toast_speichern_absent = true;
  await stabil(page, { minMs: 400 });
  await bild(`${BILD}-02-apres-depot.jpeg`, page);

  // Le document qui vient de naitre, lu au KV : son id et son VRAI type.
  const neuDok = await page.evaluate(async (maId, dejaVus) => {
    const rep = await window.storage.get("state:verwaltung", true);
    const v = rep && rep.value ? JSON.parse(rep.value) : {};
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const neufs = (v.maDokumente || []).filter((d) => !d.deletedAt && d.mitarbeiterId === maId
      && (typById.get(d.typId) || {}).kategorie === "medizinisch" && !dejaVus.includes(d.id));
    return neufs.map((d) => ({ id: d.id, typ: (typById.get(d.typId) || {}).name, ablaufAm: d.ablaufAm }));
  }, avant.maId, avant.medDocIds);
  if (neuDok.length !== 1)
    throw new Error(`le depot n'a pas produit UN document neuf mais ${neuDok.length} — rien ne sera supprime`);
  rapport.depot = neuDok[0];
  deposeId = neuDok[0].id;   // ce que le `finally` devra reprendre s'il le faut
  rapport.type_choisi = neuDok[0].typ;
  rapport.etapes.push({ pas: "depot_2e_exemplaire", ok: true, type: neuDok[0].typ, id: neuDok[0].id });

  // ------------------------------------------------------------
  //  n427 (29.08) — LA SONDE DESIGNAIT SA VICTIME PAR UNE DATE QUE
  //  L'ECRAN N'ECRIT PAS.
  //
  //  L'ancien filtre etait « porte le nom ET ne contient PAS 2031 » : or
  //  la puce d'echeance rend `tag(d.ablaufAm)` en ANNEE A DEUX CHIFFRES
  //  — « ⏳ 31.12.31 », jamais « 2031 ». Le filtre n'a donc JAMAIS rien
  //  exclu : il rendait « 3 candidats », et `items[0]` prenait le PREMIER
  //  document de la liste, c'est-a-dire un document REEL du fixture. Deux
  //  documents Pflicht de P-R01-WERKSTUDENT ont ete detruits ainsi, en
  //  production, sans que rien ne le dise — la contre-epreuve comparait
  //  des NOMBRES, et un depot plus une suppression se compensent toujours.
  //
  //  Desormais : la cible se designe par ce que l'ecran ECRIT VRAIMENT
  //  (meme format que l'app), et l'ambiguite ARRETE la sonde. Une sonde
  //  qui supprime nomme sa victime ou ne supprime pas.
  // ------------------------------------------------------------
  const wieAmSchirm = (iso) => {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${p(d.getFullYear() % 100)}`;
  };
  const MARKE = wieAmSchirm(MARQUEUR_ABLAUF);
  rapport.marqueur_a_lecran = MARKE;

  const cible = await page.evaluate((nom, marke, typ) => {
    const items = [...document.querySelectorAll(".kf-item")].filter((it) => {
      const t = it.innerText || "";
      return t.includes(nom) && t.includes(marke) && t.includes(typ);
    });
    return { anzahl: items.length, text: items.length ? items[0].innerText.slice(0, 200) : null };
  }, CIBLE_MA, MARKE, neuDok[0].typ);
  rapport.item_cible_identifie = cible;
  if (cible.anzahl !== 1)
    throw new Error(`la cible n'est pas UNIQUE a l'ecran (${cible.anzahl} candidats pour ${MARKE}) `
      + "— la sonde s'arrete plutot que de supprimer au hasard");

  // -------- Oeffnen (protokolliert) --------
  const okOeffnen = await page.evaluate((nom, marke, typ) => {
    const items = [...document.querySelectorAll(".kf-item")].filter((it) => {
      const t = it.innerText || "";
      return t.includes(nom) && t.includes(marke) && t.includes(typ);
    });
    if (items.length !== 1) return false;
    const btn = [...items[0].querySelectorAll("button")].find((b) => (b.innerText || "").includes("Öffnen"));
    if (!btn) return false;
    btn.click();
    return true;
  }, CIBLE_MA, MARKE, rapport.depot.typ);
  if (!okOeffnen) throw new Error("clic 'Oeffnen (protokolliert)' introuvable sur le nouvel item");
  await stabil(page, { minMs: 500 });
  const tApresOeffnen = await text(page);
  rapport.toast_protokolliert_vu = /protokolliert|Zugriff protokolliert/.test(tApresOeffnen);
  await bild(`${BILD}-03-apres-oeffnen.jpeg`, page);

  // Lire QUI est nomme dans le Zugriffsprotokoll pour cette ligne fraiche.
  const zugriffLigne = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".tbl tbody tr")];
    if (!rows.length) return null;
    return rows[0].innerText.replace(/\n/g, " · ");
  });
  rapport.zugriffsprotokoll_premiere_ligne = zugriffLigne;
  rapport.etapes.push({ pas: "oeffnen_protokolliert", ok: true });

  // -------- Loeschen : la boite de confirmation avec mot a saisir --------
  const okClicLoesch = await page.evaluate((nom, marke, typ) => {
    const items = [...document.querySelectorAll(".kf-item")].filter((it) => {
      const t = it.innerText || "";
      return t.includes(nom) && t.includes(marke) && t.includes(typ);
    });
    if (items.length !== 1) return false;
    const btn = items[0].querySelector("button.del");
    if (!btn) return false;
    btn.click();
    return true;
  }, CIBLE_MA, MARKE, rapport.depot.typ);
  if (!okClicLoesch) throw new Error("clic sur le bouton loeschen (🗑) introuvable");
  await stabil(page, { minMs: 400 });

  const boite = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return null;
    const btnOk = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    return {
      titre: (modal.querySelector(".modal-h b") || {}).innerText || null,
      texte: (modal.querySelector("p") || {}).innerText || null,
      exige_un_mot: !!modal.querySelector('input[placeholder]'),
      bouton_ok_desactive_avant_saisie: btnOk ? btnOk.disabled : null,
    };
  });
  rapport.boite_confirmation = boite;
  if (!boite || !boite.exige_un_mot) throw new Error("la boite de confirmation n'exige aucun mot a saisir — ecart avec le contrat de lib/frage.js");
  if (boite.bouton_ok_desactive_avant_saisie !== true)
    rapport.DEFAUT_bouton_actif_avant_saisie = true;
  await bild(`${BILD}-04-boite-confirmation.jpeg`, page);

  const okSaisieMot = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const inp = modal && modal.querySelector('input[placeholder]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  if (!okSaisieMot) throw new Error("saisie du mot LÖSCHEN a echoue");
  await stabil(page, { minMs: 300 });

  const boutonApresMot = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    return btn ? { disabled: btn.disabled, texte: btn.innerText } : null;
  });
  rapport.bouton_apres_saisie_mot = boutonApresMot;

  const okConfirme = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!okConfirme) throw new Error("clic sur 'OK, löschen' impossible (bouton absent ou desactive)");
  // Le toast se GUETTE tout de suite (il ne dure que quelques secondes),
  // le reste de l'ecran s'attend ensuite.
  rapport.toast_geloescht = await warteAufText(page, /gelöscht/);
  rapport.toast_geloescht_vu = rapport.toast_geloescht.vu;
  await stabil(page, { minMs: 500 });
  await bild(`${BILD}-05-apres-loeschen.jpeg`, page);
  supprime = true;
  rapport.etapes.push({ pas: "loeschen_confirme", ok: true });

  // -------- Contre-epreuve : etat revenu identique --------
  const apres = await page.evaluate(async (nomCible, maId) => {
    const rep = await window.storage.get("state:verwaltung", true);
    const v = rep && rep.value ? JSON.parse(rep.value) : {};
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const meds = (v.maDokumente || []).filter((d) => !d.deletedAt && d.mitarbeiterId === maId
      && (typById.get(d.typId) || {}).kategorie === "medizinisch");
    const log = await window.storage.get("state:eventlog", true);
    const lg = log && log.value ? JSON.parse(log.value) : [];
    const arch = await window.storage.get("state:eventlog_archiv", true);
    const ar = arch && arch.value ? JSON.parse(arch.value) : [];
    const dernieres = lg.slice(-5).map((e) => ({ aktion: e.aktion, akteur: e.akteur, rolle: e.rolle, ref: e.ref }));
    return {
      medDocIds: meds.map((d) => d.id).sort(),
      medDocsAnzahl: meds.length,
      medizinischZugriffeAnzahl: (v.medizinischZugriffe || []).length,
      eventlogAnzahl: lg.length,
      eventlogArchivAnzahl: ar.length,
      dernieres_lignes_eventlog: dernieres,
      queue_aktionen: lg.slice(-5).map((e) => e.aktion),
    };
  }, CIBLE_MA, avant.maId);
  rapport.apres = apres;

  // LA TRACE, mesuree sur le FAIT et non sur une longueur : les deux
  // actions attendues sont-elles au journal, et le debordement d'une
  // fenetre saturee est-il bien parti a l'archive (jamais jete).
  const queue = apres.queue_aktionen || [];
  const nouvellesLignes = (apres.eventlogAnzahl - avant.eventlogAnzahl)
    + (apres.eventlogArchivAnzahl - avant.eventlogArchivAnzahl);

  // n427 : LA contre-epreuve. Un nombre revenu a sa valeur ne prouve
  // rien — c'est la LISTE des documents survivants qui doit etre la
  // meme, un par un. C'est cette ligne, et elle seule, qui aurait vu la
  // sonde detruire un document reel du fixture au lieu de son marqueur.
  const memeSol = JSON.stringify(apres.medDocIds) === JSON.stringify(avant.medDocIds);

  rapport.contre_epreuve = {
    sol_rendu_a_lidentique: memeSol,
    survivants_avant: avant.medDocIds,
    survivants_apres: apres.medDocIds,
    medDocsAnzahl_identique: apres.medDocsAnzahl === avant.medDocsAnzahl,
    zugriffe_a_augmente_de_1: apres.medizinischZugriffeAnzahl === avant.medizinischZugriffeAnzahl + 1,
    depot_au_journal: queue.includes("dokument_erfasst"),
    suppression_au_journal: queue.includes("dokument_geloescht"),
    lignes_neuves_fenetre_plus_archive: nouvellesLignes,
    rien_jete_en_douce: nouvellesLignes >= 2,
  };

  rapport.verdict = memeSol
    && rapport.contre_epreuve.medDocsAnzahl_identique
    && rapport.contre_epreuve.zugriffe_a_augmente_de_1
    && rapport.contre_epreuve.depot_au_journal
    && rapport.contre_epreuve.suppression_au_journal
    && rapport.contre_epreuve.rien_jete_en_douce
    && rapport.toast_geloescht_vu
    && boite.exige_un_mot
    ? "VERT" : "A_EXAMINER";

  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE 2e EXEMPLAIRE NE SURVIT PAS AU TICK. Si la sonde s'est
  // arretee entre le depot et la suppression, le document depose est ici
  // repris par l'ECRAN (meme geste que la sonde mesure : bouton .del, mot
  // LÖSCHEN), et le resultat est ECRIT. Ce qui resiste est NOMME par son
  // identifiant — un residu qu'on ne sait pas nommer ne sera pas nettoye.
  //
  // LA REPRISE PASSE PAR L'ECRAN, JAMAIS PAR LE PONT KV : une ecriture
  // directe dans `state:verwaltung` n'ecrirait AUCUNE ligne de Verlauf —
  // c'est exactement le defaut n°158 que la maison garde depuis (garde
  // elargie a TOUS les repositories, avec sa liste BEKANNT). Une sonde ne
  // se donne pas le droit qu'elle refuse a l'application.
  if (page && deposeId && !supprime) {
    rapport.reprise_du_depot = { id: deposeId };
    try {
      // La cible se redesigne EXACTEMENT comme dans le chemin nominal :
      // nom + marqueur d'echeance + type, les trois traits que l'ecran
      // ECRIT (n427). Une reprise ambigue n'est pas une reprise : elle
      // s'arrete et nomme le residu.
      const marke = rapport.marqueur_a_lecran;
      const typ = (rapport.depot || {}).typ;
      const clic = (!marke || !typ) ? "cible jamais identifiee" : await page.evaluate((nom, m, t) => {
        const items = [...document.querySelectorAll(".kf-item")].filter((it) => {
          const x = it.innerText || "";
          return x.includes(nom) && x.includes(m) && x.includes(t);
        });
        if (items.length !== 1) return `cible non unique (${items.length})`;
        const btn = items[0].querySelector("button.del");
        if (!btn) return "bouton loeschen introuvable";
        btn.click();
        return null;
      }, CIBLE_MA, marke, typ);
      if (!clic) {
        await stabil(page, { minMs: 400 });
        await page.evaluate(() => {
          const modal = document.querySelector(".modal-bg .modal");
          const inp = modal && modal.querySelector("input[placeholder]");
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "LÖSCHEN");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          }
        });
        await stabil(page, { minMs: 300 });
        await page.evaluate(() => {
          const modal = document.querySelector(".modal-bg .modal");
          const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
          if (btn && !btn.disabled) btn.click();
        });
        await stabil(page, { minMs: 500 });
      } else {
        rapport.reprise_du_depot.obstacle = clic;
      }
      // On RELIT : une reprise qui se croit faite ne vaut rien.
      const vivant = await page.evaluate(async (id) => {
        const rep = await window.storage.get("state:verwaltung", true);
        const v = rep && rep.value ? JSON.parse(rep.value) : {};
        const d = (v.maDokumente || []).find((x) => x.id === id);
        return !!(d && !d.deletedAt);
      }, deposeId);
      rapport.reprise_du_depot.encore_vivant = vivant;
      if (vivant) rapport.RESIDU_EN_PRODUCTION = deposeId;
    } catch (e) {
      rapport.reprise_du_depot.echec = String((e && e.message) || e);
      rapport.RESIDU_EN_PRODUCTION = deposeId;
    }
  }
  // Un rejeu n'ECRASE PAS la preuve du passage precedent : le nom du
  // rapport se donne par l'environnement quand on rejoue (29.08).
  const cible = join(repo, "docs", "AUTOPILOT", "V10",
    process.env.JOSAN_V10_BERICHT || "R07-A10-MEDIZINISCH-LOESCHEN.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
