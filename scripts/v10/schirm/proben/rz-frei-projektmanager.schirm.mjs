// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les gestes « frei » du profil
//  projektmanager (FREIE-GESTEN.md). Trois sous-faits :
//    soll     — Soll des 7 Projekte relu ; premières Abweichungen surveillées.
//    nachtrag — Nachträge eingereicht (Stunden über Soll, zusätzliches
//               Fahrzeug, Material über geplant…) → GF.
//    anker    — un geste de couverture, lu par ses ancres.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE NE LIT PLUS UNE DATE. Il lisait
//  `g.tag === "2026-09-25"` ; il lit le SOUS-FAIT que le câblage a nommé
//  (`g.params.was`, _vt2609-l3-recours.mjs).
//  Rezept "manuell" (REZEPTE.md §8) : jouée à la main, pas une famille câblée.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

async function anfangPM(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session projektmanager connectée${maison.ok ? "" : " — " + maison.grund}`);
  return maison.ok;
}

async function projekteListeLire(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // Chaque carte de projet (ProjekteBereich.jsx) porte Budget/Soll/Ist/Abweichung.
    const cartes = [...document.querySelectorAll(".sec, .kf-item, .pj-karte, .kf-liste > *")]
      .filter((e) => /Soll/.test(e.innerText || "") && /Ist/.test(e.innerText || "") && (e.innerText || "").length < 900);
    return cartes.map((c) => n(c.innerText)).slice(0, 20);
  });
}

// Les sept Baustellen du monde VT2609 (src/__tests__/vt2609/welt/datensatz.json) —
// jamais recopiées à la main : le Projektmanager les relie par leur A-Nummer,
// exactement comme un vrai Projektmanager le ferait à l'ouverture du chantier.
const BAUSTELLEN_MONDE = [
  { key: "B01", name: "VT2609-B01 Frankfurt", kunde: "DB InfraGO · RB Mitte", anr: "A9001001" },
  { key: "B02", name: "VT2609-B02 Mannheim", kunde: "DB InfraGO · RB Südwest", anr: "A9001002" },
  { key: "B03", name: "VT2609-B03 Karlsruhe", kunde: "AVG Karlsruhe", anr: "A9001003" },
  { key: "B04", name: "VT2609-B04 Saarbrücken", kunde: "Saarbahn GmbH", anr: "A9001004" },
  { key: "B05", name: "VT2609-B05 Darmstadt", kunde: "HEAG mobilo", anr: "A9001005" },
  { key: "B06", name: "VT2609-B06 Nürnberg", kunde: "DB InfraGO · RB Süd", anr: "A9001006" },
  { key: "B07", name: "VT2609-B07 Kaiserslautern", kunde: "DB InfraGO · RB Südwest", anr: "A9001007" },
];

async function neuesProjektAnlegen(page, b) {
  const ouvert = await klickTxt(page, "Neues Projekt");
  if (!ouvert) return false;
  await warten(500);
  await feldTxt(page, "Titel (Maßnahme)", b.name);
  await feldTxt(page, "Kunde", b.kunde);
  await feldTxt(page, "A-Nummern (Komma)", b.anr);
  const pose = await klickTxt(page, "Anlegen");
  await warten(1200);
  return pose;
}

/** Pose un Soll (h) modeste (5 h) sur le premier code de la table « SOLL »
 *  du Projekt ouvert — assez bas pour qu'un Ist déjà posé par la campagne le
 *  dépasse, et révèle une vraie Abweichung (jamais un chiffre inventé : c'est
 *  le TRAVAIL DÉJÀ EXÉCUTÉ, lu ailleurs par les autres voies, qui la produit). */
//  09.10.2026, audit 4 du LAUF 3 : LU AVANT D'ÉCRIRE. La pose écrasait la
//  première case du Soll quelle que fût sa valeur ; un Soll déjà posé (par le
//  Projektmanager lui-même, ou par un autre geste) n'est jamais remplacé par
//  la sonde : seule une case VIDE reçoit le Soll modeste. Rend
//  { ok, avant, pose } pour que le verdict dise ce qui a été fait.
async function sollModestePoser(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll("table.tbl tr")];
    const row = rows.find((r) => String((r.querySelector("td.b") || {}).textContent || "").trim() === "Soll (h)");
    if (!row) return { ok: false, grund: "ligne « Soll (h) » absente du détail" };
    const inp = row.querySelector("input");
    if (!inp) return { ok: false, grund: "aucune case dans la ligne « Soll (h) »" };
    if (inp.disabled) return { ok: false, grund: "case « Soll (h) » verrouillée pour ce profil" };
    if (String(inp.value || "").trim() !== "") return { ok: true, avant: inp.value, pose: false };
    inp.scrollIntoView({ block: "center" });
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus(); setter.call(inp, "5");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    inp.blur();
    return { ok: true, avant: "", pose: true, gelesen: inp.value };
  });
}

// 09.10.2026, audit 4 : la carte par son ancre et son TITRE, et le détail
// ouvert vérifié (`projekte.titel`) avant toute écriture : jamais le Soll ni
// un Nachtrag sur un autre Projekt que celui que le geste nomme.
async function projektOuvrirParNom(page, nomPartiel) {
  const clic = await page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll('[data-anker="projekte.projekt"]')];
    const el = items.find((e) => n((e.querySelector(".kf-item-t") || {}).innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
  if (!clic) return false;
  for (let i = 0; i < 10; i++) {
    await warten(400);
    const titre = await page.evaluate(() => { const t = document.querySelector('[data-anker="projekte.titel"]'); return t ? t.innerText : null; });
    if (titre != null) return String(titre).includes(nomPartiel);
  }
  return false;
}
// « ← Alle Projekte » par son ancre (`projekte.zurueck`) : le mot seul
// pouvait viser un autre bouton.
async function retourListe(page) {
  await page.evaluate(() => { const z = document.querySelector('[data-anker="projekte.zurueck"]'); if (z) z.click(); });
  await warten(500);
}

async function gesteSoll(page, o, g) {
  const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund}`);
  await warten(1200);

  let page1 = await texte(page);
  const crees = [];
  // Idempotent : ne crée QUE les Baustellen qui n'ont pas encore leur Projekt
  // (le monde J0 n'en sème aucun — la Maßnahme se crée à l'écran, jamais par
  // semis). Deux passes : une pose, une reprise des manquants (une écriture
  // qui n'a pas eu le temps de retomber avant le clic suivant n'est pas un
  // défaut de l'application, seulement un geste rejoué, comme la doctrine des
  // collisions le veut).
  for (let passe = 1; passe <= 2; passe++) {
    const manquants = BAUSTELLEN_MONDE.filter((b) => !new RegExp(`VT2609-${b.key}\\b`).test(page1));
    if (!manquants.length) break;
    for (const b of manquants) {
      // « Anlegen » ouvre directement la FICHE du Projekt tout neuf
      // (setOffenId(neu.id), ProjekteBereich.jsx) : il faut revenir à la
      // liste avant de pouvoir cliquer « Neues Projekt » pour le suivant —
      // sinon le bouton n'existe plus sur l'écran (il n'est rendu que sur la
      // liste, jamais sur une fiche ouverte).
      await retourListe(page);
      await warten(700);
      const ok = await neuesProjektAnlegen(page, b);
      if (ok && !crees.includes(b.key)) crees.push(b.key);
      // 11.09.2026 (F4) — ON ATTEND QUE L'ÉCRITURE SOIT PARTIE AVANT LE PROJET
      // SUIVANT (§7.16). Sans cela, cinq Maßnahmen sur sept arrivaient au
      // serveur et la recette concluait « 5/7 » : c'était le rythme de la
      // sonde, pas un refus de l'application.
      await schreibungenAbwarten(page, 60);
      await warten(900);
    }
    await retourListe(page);
    await warten(900);
    // Lecture FRAÎCHE du serveur (jamais l'état local optimiste) avant de
    // conclure combien de Projekte ont vraiment été écrits.
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    if (!/PROJEKTE\s*&\s*NACHTRÄGE/.test(await texte(page))) await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    await warten(700);
    page1 = await texte(page);
  }

  // Pose un Soll modeste sur B01 et B04 (B04 est le chantier en déficit
  // connu du cahier) pour que l'Abweichung ait quelque chose à montrer.
  const solls = [];
  for (const cle of ["B01", "B04"]) {
    const trouve = BAUSTELLEN_MONDE.find((x) => x.key === cle);
    if (!trouve) continue;
    const ouv = await projektOuvrirParNom(page, trouve.name);
    if (!ouv) continue;
    await warten(900);
    const posee = await sollModestePoser(page);
    await warten(900);
    // Relecture de la case après la pose (onBlur), sur le détail encore ouvert.
    const relu = await page.evaluate(() => {
      const row = [...document.querySelectorAll("table.tbl tr")].find((r) => String((r.querySelector("td.b") || {}).textContent || "").trim() === "Soll (h)");
      const inp = row && row.querySelector("input");
      return inp ? inp.value : null;
    });
    const detail = norm(await texte(page));
    solls.push({ baustelle: cle, soll_pose: posee, soll_relu: relu, abweichung_lue: /Abweichung/.test(detail) });
    await retourListe(page);
    await warten(600);
  }

  page1 = await texte(page);
  await page.screenshot({ path: "v10-rz-frei-pm-projekte-liste.jpeg" });
  const cartes = await projekteListeLire(page);
  const vus = BAUSTELLEN_MONDE.map((b) => b.key).filter((k) => new RegExp(`VT2609-${k}\\b`).test(page1));
  const aUneAbweichung = /Abweichung/.test(page1) || solls.some((s) => s.abweichung_lue);
  const ok = vus.length >= 6 && aUneAbweichung;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { baustellen_vues: vus, nb: vus.length, crees_a_l_ecran: crees, soll_poses: solls, cartes_extrait: cartes.slice(0, 3) },
    ok ? "" : `seulement ${vus.length}/7 Baustellen lues comme Projekt, ou colonne Abweichung absente`);
}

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
async function feldTxt(page, marque, wert) {
  return page.evaluate(({ marque, wert }) => {
    // innerText rend le texte APRÈS text-transform:uppercase de la feuille de
    // style — « Maßnahme » s'y lit « MASSNAHME » (ß → SS) : sans ce
    // nivellement, la comparaison à un libellé en casse mixte ne matche jamais
    // (mesuré 11.09, sonde de mise au point rz-diag-pm : Titel introuvable).
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll("input, textarea")].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert });
}

/** Le texte autour de « NACHTRÄGE (n) » — jamais « NACHTRAG-KANDIDATEN »,
 *  la section plus haut qui liste les CANDIDATS, pas les Nachträge réellement
 *  posés. */
async function sectionNachtraege(page, longueur = 1200) {
  const t = await texte(page);
  const idx = t.search(/NACHTR[ÄA]GE\s*\(/);
  return t.slice(Math.max(0, idx - 10), idx + longueur);
}

/** Clique, DANS la carte `.kf-item` qui porte `texteCarte`, le bouton dont le
 *  texte contient `texteBouton` — jamais globalement (plusieurs Nachträge se
 *  ressemblent). */
async function carteNachtragKlick(page, texteCarte, texteBouton) {
  return page.evaluate(({ texteCarte, texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => n(c.innerText).includes(n(texteCarte)));
    for (const c of cartes) {
      const btn = [...c.querySelectorAll("button")].find((b) => n(b.innerText).includes(n(texteBouton)) && b.getBoundingClientRect().width > 0);
      if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return true; }
    }
    return false;
  }, { texteCarte, texteBouton });
}

/** Le circuit du Nachtrag (nachtrag.js#NACHTRAG_UEBERGANG) est EN DEUX PAS,
 *  jamais direct : erfasst → pruefung (« zur Prüfung geben ») → eingereicht
 *  (« einreichen »). Cible la carte qui porte `texteCarte`, relit en boucle
 *  jusqu'à 8 s entre chaque pas (doctrine REZEPTE.md §7.7). */
// ============================================================
//  09.10.2026, AUDIT 4 DU LAUF 3 : LE NACHTRAG SE SUIT PAR SON NUMÉRO.
//  La carte était cherchée par un fragment de texte (« Stunden über Soll »,
//  le Betreff) : un Nachtrag d'un autre jour, ou du LAUF 2, au même Betreff et
//  encore en « Prüfung », recevait le « einreichen » destiné au nouveau. On lit
//  les numéros (`N-…`, première puce de la carte, ProjekteBereich.jsx) avant
//  la saisie, et le seul numéro NÉ de la saisie est celui que l'on fait
//  avancer.
// ============================================================
async function nachtragNummern(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = document.querySelector('[data-anker="projekte.nachtraege"]');
    const sec = t && t.closest(".sec");
    if (!sec) return [];
    return [...sec.querySelectorAll(".kf-item")].map((c) => n((c.querySelector(".kf-item-h .kf-chip") || {}).innerText)).filter(Boolean);
  });
}
async function neueNummer(page, avant, sekunden = 10) {
  for (let i = 0; i < sekunden * 2; i++) {
    const jetzt = await nachtragNummern(page);
    const neu = jetzt.filter((x) => !avant.includes(x));
    if (neu.length === 1) return { ok: true, nr: neu[0] };
    if (neu.length > 1) return { ok: false, grund: `plusieurs numéros nés pendant la saisie (${neu.join(", ")}) : on ne choisit pas` };
    await warten(500);
  }
  return { ok: false, grund: "aucun numéro de Nachtrag né de la saisie en 10 s" };
}
async function nummerKlick(page, nr, texteBouton) {
  return page.evaluate(({ nr, texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const t = document.querySelector('[data-anker="projekte.nachtraege"]');
    const sec = t && t.closest(".sec");
    if (!sec) return false;
    const c = [...sec.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-h .kf-chip") || {}).innerText) === n(nr));
    if (!c) return false;
    const btn = [...c.querySelectorAll('[data-anker="projekte.nachtrag-status"]')].find((b) => n(b.innerText).includes(n(texteBouton)) && !b.disabled);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, { nr, texteBouton });
}
/** L'état relu de la carte numéro `nr` (sa seconde puce). */
async function nummerStatus(page, nr) {
  return page.evaluate((nr) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = document.querySelector('[data-anker="projekte.nachtraege"]');
    const sec = t && t.closest(".sec");
    const c = sec && [...sec.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-h .kf-chip") || {}).innerText) === nr);
    if (!c) return null;
    const chips = [...c.querySelectorAll(".kf-item-h .kf-chip")];
    return chips[1] ? n(chips[1].innerText) : null;
  }, nr);
}

async function nachtragSoumettre(page, texteCarte, nr = null) {
  const attendre = async (bouton, sekondes = 8) => {
    for (let i = 0; i < sekondes * 2; i++) {
      if (nr ? await nummerKlick(page, nr, bouton) : await carteNachtragKlick(page, texteCarte, bouton)) return true;
      await warten(500);
    }
    return false;
  };
  const versPruefung = await attendre("zur Prüfung geben");
  await warten(1200);
  const versEingereicht = versPruefung ? await attendre("einreichen") : false;
  await warten(1200);
  // Le clic n'est pas l'état : on relit la puce de la carte (`eingereicht`).
  const statusRelu = nr ? await nummerStatus(page, nr) : null;
  return { nr, versPruefung, versEingereicht, statusRelu,
    eingereichtRelu: nr ? /eingereicht/i.test(String(statusRelu || "")) : null };
}

async function gesteNachtrag(page, o, g) {
  const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund}`);
  await warten(1200);

  // Ouvrir VT2609-B04 (déjà connu du cahier comme chantier en déficit, et où
  // le geste du 25.09 a posé un Soll modeste face à un Ist déjà bien réel) —
  // à défaut B01.
  let ouvert = await projektOuvrirParNom(page, "VT2609-B04");
  if (!ouvert) ouvert = await projektOuvrirParNom(page, "VT2609-B01");
  if (!ouvert) return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 220), "aucun Projekt cliquable dans la liste");
  await warten(1000);
  await page.screenshot({ path: "v10-rz-frei-pm-projekt-detail.jpeg" });

  // 1) « Stunden über Soll » — un vrai candidat détecté par la machine, s'il
  //    n'y en a pas déjà un soumis (idempotence : ne pas empiler les essais).
  const dejaAvant = await sectionNachtraege(page);
  let stundenUeberSoll = /eingereicht/i.test(dejaAvant) && /(Stunden über Soll|außerhalb des Solls)/i.test(dejaAvant)
    ? { versPruefung: true, versEingereicht: true, deja: true }
    : null;
  if (!stundenUeberSoll) {
    const detailAvant = norm(await texte(page));
    if (/Als Nachtrag erfassen/.test(detailAvant)) {
      // 09.10.2026, audit 4 : le bouton « Als Nachtrag erfassen » de LA carte
      // de candidat qui nomme le dépassement, jamais le premier de la page
      // (chaque candidat porte le sien) ; puis le numéro né de la saisie.
      const m = detailAvant.match(/(Stunden über Soll|Funktion \d+ ist nicht im Soll vereinbart)/);
      const carteTxt = m ? m[1] : "ist nicht im Soll";
      const avantNr = await nachtragNummern(page);
      const erfasst = await carteNachtragKlick(page, carteTxt, "Als Nachtrag erfassen");
      await warten(1200);
      const neu = erfasst ? await neueNummer(page, avantNr) : { ok: false, grund: `aucune carte de candidat « ${carteTxt} » ne porte « Als Nachtrag erfassen »` };
      stundenUeberSoll = neu.ok
        ? { ...(await nachtragSoumettre(page, carteTxt, neu.nr)), deja: false }
        : { versPruefung: false, versEingereicht: false, deja: false, grund: neu.grund };
    }
  }

  // 2) « zusätzliches Fahrzeug, Material über geplant » — ce que la machine
  //    ne détecte pas : la saisie LIBRE (bouton « ⚖ Erfassen », pas « Nachtrag
  //    erfassen » — texte lu au code, ProjekteBereich.jsx l.965).
  // 09.10.2026, audit 4 : le Betreff porte le JOUR du geste. Sans lui, le
  // Nachtrag libre du LAUF 2 (même Betreff, déjà « eingereicht ») passait pour
  // celui du LAUF 3 et rien n'était posé.
  const betreffLibre = `Zusätzliches Fahrzeug (VT2609-Sonde ${g.tag})`;
  let libre = null;
  const dejaLibre = await page.evaluate((b) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = document.querySelector('[data-anker="projekte.nachtraege"]');
    const sec = t && t.closest(".sec");
    return !!sec && [...sec.querySelectorAll(".kf-item")].some((c) => n((c.querySelector(".kf-item-t") || {}).innerText) === b && /eingereicht/i.test(n(c.innerText)));
  }, betreffLibre);
  if (dejaLibre) {
    libre = { versPruefung: true, versEingereicht: true, eingereichtRelu: true, deja: true };
  } else {
    const ouvreLibre = await klickTxt(page, "Nachtrag frei erfassen");
    if (ouvreLibre) {
      await warten(500);
      // Les champs de la saisie LIBRE, dans son propre formulaire (la section
      // NACHTRÄGE) et par le texte PROPRE de leur label : « Begründung (kommt
      // ins Dokument) » existe aussi sur CHAQUE carte de candidat, plus haut,
      // et `feldTxt` y écrivait le motif du Nachtrag libre.
      const pose = await page.evaluate((werte) => {
        const t = document.querySelector('[data-anker="projekte.nachtraege"]');
        const sec = t && t.closest(".sec");
        const form = sec && sec.querySelector(".fgrid");
        if (!form) return { ok: false, grund: "formulaire de saisie libre absent de la section NACHTRÄGE" };
        const propre = (l) => [...l.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").replace(/\s+/g, " ").trim();
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const manque = [];
        for (const [lbl, wert] of werte) {
          const l = [...form.querySelectorAll("label")].find((x) => propre(x) === lbl);
          const el = l && l.querySelector("input");
          if (!el) { manque.push(lbl); continue; }
          el.focus(); setter.call(el, String(wert));
          el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        return manque.length ? { ok: false, grund: `champs absents : ${manque.join(", ")}` } : { ok: true };
      }, [["Betreff", betreffLibre], ["Menge", "1"], ["Einheit", "Stk"], ["Betrag €", "150"],
        ["Begründung (kommt ins Dokument)", "Material über geplant, zusätzliches Fahrzeug nötig (sonde VT2609)"]]);
      await warten(400);
      const avantNr = await nachtragNummern(page);
      const poseLibre = pose.ok && await page.evaluate(() => {
        const t = document.querySelector('[data-anker="projekte.nachtraege"]');
        const sec = t && t.closest(".sec");
        const b = sec && [...sec.querySelectorAll(".fgrid .fakt button.btn-dark")][0];
        if (!b || b.disabled) return false; b.click(); return true;
      });
      await warten(1200);
      const neu = poseLibre ? await neueNummer(page, avantNr) : { ok: false, grund: pose.ok ? "bouton « ⚖ Erfassen » absent ou éteint" : pose.grund };
      libre = neu.ok ? { ...(await nachtragSoumettre(page, betreffLibre, neu.nr)), deja: false }
        : { versPruefung: false, versEingereicht: false, deja: false, grund: neu.grund };
    }
  }

  if (!stundenUeberSoll && !libre) {
    return gesteErgebnis(o, g, "BLOCKED", norm(await texte(page)).slice(0, 260),
      "ni un candidat « Stunden über Soll » ni « Nachtrag frei erfassen » ne se sont posés sur ce Projekt");
  }

  await warten(800);
  const finTexte = await sectionNachtraege(page, 1600);
  await page.screenshot({ path: "v10-rz-frei-pm-nachtrag-eingereicht.jpeg" });

  // Un Nachtrag compte « eingereicht » quand sa puce le relit, pas quand le
  // bouton a été cliqué (09.10.2026, audit 4).
  const okAuto = !!stundenUeberSoll && (stundenUeberSoll.deja || stundenUeberSoll.eingereichtRelu === true);
  const okLibre = !!libre && (libre.deja || libre.eingereichtRelu === true);
  // Un seul des deux suffit à nommer le fait central (« Nachträge eingereicht »),
  // mais le motif dit toujours ce qui, des deux volets nommés par le geste, a
  // vraiment été posé et relu — doctrine REZEPTE.md §8.4.
  const ok = okAuto || okLibre;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { stunden_ueber_soll: stundenUeberSoll, zusaetzliches_fahrzeug_libre: libre, extrait_nachtraege: finTexte.slice(0, 900) },
    ok ? "" : "aucun des deux Nachträge (Stunden über Soll, ni la saisie libre) n'atteint « eingereicht »");
}

export const probe = {
  nom: "rz-frei-projektmanager",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil projektmanager (FREIE-GESTEN.md ; sous-faits soll, nachtrag, anker)",
  joue: async (page, o) => {
    if (!(await anfangPM(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        await uhrSetzen(page, berlin(g.tag, p.stunde || "09:00"));
        if (p.was === "soll") await gesteSoll(page, o, g);
        else if (p.was === "nachtrag") await gesteNachtrag(page, o, g);
        else if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-projektmanager");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
