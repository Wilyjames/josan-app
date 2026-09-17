// ============================================================
//  BLOC BE · einsatzleiter · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S25  einsatzleiter-cockpit-accueil  Cockpit — la vue du jour (Cockpit › Heute im Einsatz / Warnungen)
//   S25  einsatzleiter-cockpit-ist-zeiten  Cockpit — bestätigen/ablehnen des Ist-Zeiten hors tolérance
//   S25  einsatzleiter-plan-semaine-naviguer  Wochenplan › WeekPicker — choisir la semaine
//   S26  einsatzleiter-plan-kasten-poser  Wochenplan › Kasten — poser une nouvelle case de chantier
//   S26  einsatzleiter-plan-kasten-nommer  Wochenplan › Kasten — nommer le chantier et son adresse
//   S27  einsatzleiter-plan-equipe-affecter  Wochenplan › Kasten — affecter un homme à une cellule (l'équipe)
//   S27  einsatzleiter-plan-jour-desactiver  Wochenplan › Kasten — désactiver un jour
//   S27  einsatzleiter-plan-schicht-supprimer  Wochenplan › Kasten — supprimer un jour de Schicht (miniature ×)
//   S28  einsatzleiter-plan-kasten-dupliquer  Wochenplan › Kasten — dupliquer un Kasten
//   S28  einsatzleiter-plan-baustelle-supprimer  Wochenplan › Kasten — supprimer une Baustelle entière (delB, cascade)
// ============================================================
//
//  CE LOT EST UNE CHAINE, PAS DIX GESTES INDEPENDANTS.
//
//  Huit des dix fonctions vivent sur le MEME objet : un Kasten du Wochenplan.
//  On ne peut pas nommer un chantier qui n existe pas, ni supprimer un jour
//  d une Schicht qui n a qu un jour, ni dupliquer un Kasten vide de sens. La
//  table est donc ordonnee comme le document lui meme (pages 25 a 28), et cet
//  ordre est exactement l ordre utile : lecture du Cockpit, navigation de
//  semaine, pose, bapteme, equipe, desactivation d un jour, suppression d un
//  jour, duplication, suppression de la Baustelle entiere (qui fait aussi le
//  menage de tout ce que ce lot a fabrique).
//
//  LA PRECONDITION SE FABRIQUE A L ECRAN. Le Kasten de ce lot est POSE par la
//  recette, sous un nom qui n appartient qu a elle (`TITEL`). La cascade `delB`
//  de la derniere ancre cherche les Kasten par NOM de Baustelle
//  (baustellenLoeschplan), et ce nom la n existe nulle part ailleurs : la
//  consigne du 13.09 (« ne pas effacer les donnees de test ») veut qu on
//  efface ce qu on vient de fabriquer, jamais ce que la campagne a joue.
//
//  ET CE N EST PLUS UNE PROMESSE D EN TETE. Le lot ne se contentait pas d y
//  croire : il CALCULAIT le temoin (les titres des autres Baustellen, avant et
//  apres) et le rangeait dans `lu` sans qu aucun `if` ne le juge. Deux ancres
//  le jugent desormais, et rendent FAIL quand il bouge : la duplication et la
//  suppression de Baustelle. Ce que ce verdict NE couvre pas, il faut le dire
//  aussi : la mosaique ne rend qu une semaine, alors que la cascade travaille
//  sur toutes. Un rouge est une certitude ; un vert n est une preuve que pour
//  la semaine affichee.
//
//  CHAQUE ANCRE SE REJOUE SEULE. `--anker einsatzleiter-plan-kasten-dupliquer`
//  doit marcher sans les precedentes : chaque fonction retrouve son Kasten par
//  son nom dans la mosaique, et le REFABRIQUE s il manque. C est plus long a
//  ecrire, et c est ce qui permet au pupitre de ne rejouer que les rouges.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (src/legacy/App.jsx du jour) :
//   · Cockpit : `.cock-head` (l.3615), les tuiles `.kpi` (l.488), la section
//     « HEUTE IM EINSATZ » et ses lignes `.drow` (l.3637), les avertissements
//     `.warnrow.klickbar` qui portent `oeffneWarnung` (l.3654), et le bloc
//     « IST-ZEITEN BESTÄTIGEN » rendu seulement si `istOffen.length > 0` et si
//     le profil est dans ["master","chefin","einsatzleiter"] (l.3696).
//   · WeekPicker : `.wp` avec ses deux boutons ‹ / › et son `select` (l.2000),
//     bornes `disabled` aux extremites.
//   · Mosaique : `.wm-grid > .wm-col` (lundi = 0), `.wm-card` et son
//     `button.wm-del` qui porte la classe `kaskade` quand le « × » ne
//     supprime plus une Schicht mais LA BAUSTELLE (l.3840, doctrine n°326),
//     la tuile de creation `button.wm-slot` (l.3876).
//   · Kasten ouvert : `#k2-detail` (l.7496), `input.k2-name` (l.5810), les
//     deux bandes `.k2-strip` dont celle de l adresse porte le pictogramme
//     📍 (l.5879), les puces de jour `.k2-days .daychip` (l.5907), les trois
//     boutons d en tete `.k2-hbtns button.k2-mini` : Postfach (🗂),
//     Duplizieren (icone seule) et le « × » `.danger` (l.5869 a 5874).
//   · Boite de la maison : `.modal-bg` > `.modal.frage-box`, son titre
//     `.modal-h b`, son texte `.frage-t`, ses details `.frage-det`, le champ
//     de mot `input.frage-voll[autocapitalize=characters]` dont le
//     PLACEHOLDER porte le mot exige (Bestaetigen.jsx l.120), et les deux
//     boutons `.m-actions button.btn-ghost` / `button.btn-prim`.
//
//  LE MOT DE SECURITE NE S ECRIT PAS EN DUR. `delB` exige `tt("LÖSCHEN")`, et
//  `tt` traduit : un compte laisse en francais attendrait « SUPPRIMER ». Le
//  champ porte le mot dans son `placeholder` ; on le relit a l ecran et on le
//  retape. Meme prudence pour tous les libelles : on vise des CLASSES.
// ============================================================
import {
  DATENSATZ, norm, warten, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import {
  zumWochenplan, wocheSichern, wochenKopf, tagIndex, montagVon,
  kartenLesen, karteOeffnen, kastenAnlegen, tagAbschnitt,
  feldSetzen, feldVerlassen, klickSelektor, toastsHorchen, toastsHolen,
} from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Le nom du chantier porte le jour du lauf : deux
//  laufs de jours differents ne se marchent pas dessus, et un rejeu du meme
//  jour retrouve exactement son objet.
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const titelVon = (g) => `BE-EL1 Probebaustelle ${(g && g.tag) || STANDARD_TAG}`;
const ADRESSE = "Bahnhofstr. 1, 67655 Kaiserslautern";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** L index de colonne du jour du geste (lundi = 0). Repli sur mercredi. */
const spalteVon = (g) => { const d = tagIndex(tagVon(g)); return d == null ? 2 : d; };
/** Un second jour du meme Kasten, toujours dans la meme semaine. */
const zweiteSpalte = (d) => (d <= 3 ? d + 2 : d - 2);
/** Un troisieme jour, distinct des deux autres. */
const dritteSpalte = (d) => { const b = zweiteSpalte(d); for (let i = 0; i < 7; i++) if (i !== d && i !== b) return i; return 0; };

// ------------------------------------------------------------
//  L APPROCHE : le Wochenplan, sur la semaine du geste.
// ------------------------------------------------------------
async function zumPlan(page, o, g) {
  const nav = await zumWochenplan(page, o);
  if (!nav || nav.ok === false) {
    return { ok: false, grund: `ecran Wochenplan non atteint : ${(nav && nav.grund) || "naviZu a refuse"}` };
  }
  const woche = await wocheSichern(page, o, tagVon(g));
  if (!woche.ok) return { ok: false, grund: `semaine du ${tagVon(g)} non affichee : ${woche.wie}`, kopf: woche.kopf };
  await toastsHorchen(page);
  return { ok: true, wie: woche.wie, kopf: woche.kopf };
}

/** Recharge la page, attend que les ecritures soient parties, et revient au
 *  Wochenplan sur la bonne semaine. C est LUI qui fait la difference entre
 *  « React affiche » et « le serveur a garde » (REZEPTE §7.16). */
async function neuLaden(page, o, g) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  let nav = false;
  for (let i = 0; i < 80; i++) {
    nav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (nav) break;
    await warten(500);
  }
  if (!nav) return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
  const plan = await zumPlan(page, o, g);
  return { ok: plan.ok, grund: plan.grund, schreibungen, wie: plan.wie };
}

// ------------------------------------------------------------
//  CE QUE LA MOSAIQUE DIT DE MON CHANTIER. On ne cherche JAMAIS par index de
//  bloc : la duplication insere au milieu (`splice(bi+1,0,cp)`) et la
//  suppression retire, donc un index memorise ment des le geste suivant. Le
//  nom, lui, ne bouge pas.
// ------------------------------------------------------------
const meineKarten = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ziel = n(titel);
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  const out = [];
  cols.forEach((col, d) => {
    [...col.querySelectorAll(".wm-card")].forEach((c, i) => {
      const t = n((c.querySelector(".wm-name") || {}).innerText);
      if (t !== ziel) return;
      const del = c.querySelector("button.wm-del");
      out.push({
        d, i, titel: t,
        uhrzeit: n((c.querySelector(".wm-meta b") || {}).innerText),
        zustand: n((c.querySelector(".wm-state") || {}).innerText),
        team: [...c.querySelectorAll(".wm-crow")].map((r) => n((r.querySelector(".wm-ci b") || {}).innerText)).filter(Boolean),
        // n°326 : le « × » d une DERNIERE Schicht n efface pas un jour, il
        // lance la cascade de la Baustelle. La carte le dit par sa classe.
        kaskade: !!(del && del.classList.contains("kaskade")),
        loeschbar: !!(del && !del.disabled),
      });
    });
  });
  return out;
}, titel);

/** Toutes les cartes de la semaine, tous chantiers confondus : sert de temoin
 *  (ce que le lot ne doit PAS deplacer). */
const alleKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  return cols.map((col, d) => ({ d, titel: [...col.querySelectorAll(".wm-card .wm-name")].map((x) => n(x.innerText)) }));
});

/** L en tete du Kasten ouvert : nom, adresse, jours allumes, boutons. */
const kastenKopf = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail .bcard.k2") || document.querySelector("#k2-detail");
  if (!k) return { offen: false };
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  // La bande de l adresse se reconnait a son pictogramme : la bande des
  // « Besondere Anforderungen » porte exactement la meme classe `.k2-in.flat`.
  const strips = [...k.querySelectorAll(".k2-strip")];
  const adrStrip = strips.find((s) => ((s.querySelector(".k2-ic") || {}).innerText || "").includes("📍"));
  const adr = adrStrip ? adrStrip.querySelector("input.k2-in.flat") : null;
  const nameEl = k.querySelector("input.k2-name");
  return {
    offen: true,
    id: k.id || "",
    titel: nameEl ? nameEl.value : null,
    adresse: adr ? adr.value : null,
    tageAn: chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0),
    puncte: chips.length,
    abschnitte: k.querySelectorAll(".k2-day").length,
    knoepfe: [...k.querySelectorAll(".k2-hbtns button")].map((b) => ({
      klasse: b.className, text: n(b), titel: b.getAttribute("title") || "", gesperrt: !!b.disabled,
    })),
  };
});

/** Ouvre MON Kasten, de preference sur le jour demande. */
async function oeffneMeinen(page, titel, bevorzugt = null) {
  const karten = await meineKarten(page, titel);
  if (!karten.length) return { ok: false, grund: `aucune carte « ${titel} » dans la semaine affichee` };
  const k = (bevorzugt != null && karten.find((x) => x.d === bevorzugt)) || karten[karten.length - 1];
  await karteOeffnen(page, k.d, k.i);
  for (let i = 0; i < 25; i++) {
    const kopf = await kastenKopf(page);
    if (kopf.offen && norm(kopf.titel) === norm(titel)) return { ok: true, karte: k, kopf };
    await warten(400);
  }
  return { ok: false, grund: `le Kasten « ${titel} » ne s ouvre pas (#k2-detail ne porte pas ce nom)`, karten };
}

/** Pose le nom du chantier dans l en tete du Kasten OUVERT (setTitle, puis le
 *  blur qui laisse la ligne de Verlauf `baustelle_benannt`). */
async function titelSetzen(page, titel) {
  const ok = await feldSetzen(page, "#k2-detail input.k2-name", titel);
  if (ok !== true) return { ok: false, grund: "le champ « Baustellen-Name » n est pas rendu dans le Kasten ouvert" };
  await warten(250);
  await feldVerlassen(page, "#k2-detail input.k2-name");
  await warten(600);
  return { ok: true };
}

/** Pose l adresse dans la bande 📍 du Kasten ouvert (setAddr). */
const adresseSetzen = (page, wert) => page.evaluate((wert) => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const strips = [...k.querySelectorAll(".k2-strip")];
  const s = strips.find((x) => ((x.querySelector(".k2-ic") || {}).innerText || "").includes("📍"));
  const el = s ? s.querySelector("input.k2-in.flat") : null;
  if (!el) return { ok: false, grund: "la bande « Baustellen-Adresse » (pictogramme 📍) n est pas rendue" };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  return { ok: true };
}, wert);

// ------------------------------------------------------------
//  LES PUCES DE JOUR. Elles portent la meme information que les sections
//  `.k2-day`, dans le meme ordre, par une CLASSE (`on`) : rien a traduire.
// ------------------------------------------------------------
const tageLesen = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  return { ok: true, an: chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0), anzahl: chips.length };
});

const tagChipKlicken = (page, d) => page.evaluate((d) => {
  const k = document.querySelector("#k2-detail");
  if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
  const chips = [...k.querySelectorAll(".k2-days .daychip")];
  if (chips.length !== 7) return { ok: false, grund: `le Kasten rend ${chips.length} puce(s) de jour au lieu de sept` };
  const c = chips[d];
  const vorher = c.classList.contains("on");
  c.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return { ok: true, vorher };
}, d);

/** Allume un jour du Kasten ouvert et RELIT la puce. Rend `deja` quand il
 *  etait deja allume (rien n a ete clique). */
async function tagAnschalten(page, d) {
  const vor = await tageLesen(page);
  if (!vor.ok) return { ok: false, grund: vor.grund };
  if (vor.an.includes(d)) return { ok: true, deja: true, an: vor.an };
  const k = await tagChipKlicken(page, d);
  if (!k.ok) return { ok: false, grund: k.grund };
  for (let i = 0; i < 20; i++) {
    const nach = await tageLesen(page);
    if (nach.ok && nach.an.includes(d)) return { ok: true, deja: false, an: nach.an };
    await warten(400);
  }
  return { ok: false, grund: `le jour n° ${d} ne s allume pas apres le clic sur sa puce` };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`Bestaetigen`). Un clic qui ouvre une question ne
//  rend ni erreur ni compte : tant qu on n a pas repondu, RIEN n est ecrit.
//  C est la dixieme forme du faux vert, et quatre ancres de ce lot passent par
//  la (desactiver un jour, supprimer un jour, dupliquer, supprimer).
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal-bg");
  if (!m) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const prim = m.querySelector(".m-actions button.btn-prim");
  const wort = m.querySelector("input.frage-voll[autocapitalize=characters]");
  const frei = [...m.querySelectorAll("input.frage-voll, textarea.frage-voll")].filter((e) => e !== wort)[0];
  return {
    titel: n(m.querySelector(".modal-h b")),
    text: n(m.querySelector(".frage-t")),
    details: n(m.querySelector(".frage-det")),
    wortVerlangt: wort ? String(wort.placeholder || "") : null,
    freitext: !!frei,
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
    abbrechenLabel: n(m.querySelector(".m-actions button.btn-ghost")),
  };
});

async function modalAbwarten(page, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Repond OUI a la boite : remplit le mot exige (relu dans le placeholder) et
 *  le motif libre s il y en a un, puis clique le bouton primaire et attend que
 *  la boite DISPARAISSE. Rend ce que la boite disait, et l etat du bouton
 *  AVANT et APRES la saisie du mot (c est la preuve que le mot debloque). */
async function modalBestaetigen(page, { freitext = null, sekunden = 10 } = {}) {
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  const zustand = { vorWort: gelesen.okGesperrt };
  if (gelesen.wortVerlangt) {
    const gesetzt = await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return false;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, gelesen.wortVerlangt);
    if (!gesetzt) return { ok: false, grund: "le champ du mot de securite n est pas atteignable", gelesen };
    await warten(400);
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg input.frage-voll, .modal-bg textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, freitext);
    await warten(300);
  }
  const nachSaisie = await modalLesen(page);
  zustand.nachWort = nachSaisie ? nachSaisie.okGesperrt : null;
  if (nachSaisie && nachSaisie.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nachSaisie.okLabel} » reste ferme apres la saisie exigee`, gelesen, zustand };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen, zustand };
  for (let i = 0; i < 60; i++) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    if (!nochDa) return { ok: true, gelesen, zustand };
    await warten(500);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (30 s)", gelesen, zustand };
}

/** Ferme la boite sans rien commettre (utilise quand une lecture en ouvre une). */
const modalAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
  if (!b) return false;
  b.click();
  return true;
});

// ------------------------------------------------------------
//  LES LIGNES D EQUIPE D UN JOUR. `table.k2-team:not(.k2-mat)` partout : la
//  table du MATERIEL porte la meme classe, et viser `table.k2-team` tout court
//  prendrait une position de materiel pour une ligne d homme.
// ------------------------------------------------------------
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) {
    return { ok: false, grund: "le bouton « + Mitarbeiter » n est pas offert (droit d ecriture du plan ?)" };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, abschnitt);

const zeilenLesen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return null;
  return [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")].map((tr) => {
    const sel = tr.querySelector("select.k2-in.cell");
    const inp = [...tr.querySelectorAll("input.k2-in.cell")];
    return {
      funktion: sel ? sel.value : "",
      gemeldet: inp[0] ? inp[0].value : "",
      abgerechnet: inp[1] ? inp[1].value : "",
      marken: [...tr.querySelectorAll(".wchip")].map((c) => (c.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 6),
    };
  });
}, abschnitt);

const funktionenLesen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const sel = tr ? tr.querySelector("select.k2-in.cell") : null;
  return sel ? [...sel.options].map((o) => o.value).filter(Boolean) : [];
}, abschnitt);

const zeileSetzen = (page, abschnitt, feld, wert) => page.evaluate(({ abschnitt, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans la section du jour" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell") : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque a la ligne` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n est pas offerte par le selecteur` };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, feld, wert });

/** Le blur de la case du nom : `StabilesFeld` rend alors la cellule a la
 *  verite du magasin. Un nom REFUSE par la porte disparait ici, et c est ce
 *  silence la qui se lit ensuite. */
const zeileVerlassen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? [...tr.querySelectorAll("input.k2-in.cell")][0] : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, abschnitt);

/** Pose UN homme sur la derniere ligne du jour, en essayant plusieurs
 *  candidats et plusieurs fonctions : la porte `tuerFuerName` refuse un homme
 *  dont le document Pflicht manque, qui est en conge ou malade, ou qui n est
 *  pas planbar pour CETTE fonction. Un refus n est pas un defaut : c est la
 *  regle. On garde le motif exact de chaque refus. */
async function personSetzen(page, abschnitt, dTag, { ausser = [] } = {}) {
  const spalte = await kartenLesen(page, dTag);
  const belegt = new Set((spalte && spalte.karten ? spalte.karten : []).flatMap((k) => k.team.map((t) => norm(t.nm))).filter(Boolean));
  const kandidaten = (DATENSATZ.mitarbeiter || [])
    .map((m) => m.name)
    .filter((nm) => nm && !belegt.has(norm(nm)) && !ausser.includes(nm))
    .slice(0, 6);
  if (!kandidaten.length) return { ok: false, grund: "aucun Mitarbeiter du monde n est libre ce jour la dans la mosaique" };
  const angelegt = await zeileAnlegen(page, abschnitt);
  if (!angelegt.ok) return { ok: false, grund: angelegt.grund };
  await warten(600);
  const fns = await funktionenLesen(page, abschnitt);
  if (!fns.length) return { ok: false, grund: "le selecteur de fonction de la ligne neuve n offre aucune valeur" };
  await toastsHolen(page);
  const abgewiesen = [];
  for (const name of kandidaten) {
    for (const fn of fns.slice(0, 3)) {
      await zeileSetzen(page, abschnitt, "funktion", fn);
      await warten(300);
      const gesetzt = await zeileSetzen(page, abschnitt, "gemeldet", name);
      if (!gesetzt.ok) return { ok: false, grund: gesetzt.grund };
      await warten(300);
      await zeileVerlassen(page, abschnitt);
      await warten(1100);
      const zeilen = await zeilenLesen(page, abschnitt);
      const letzte = (zeilen || [])[(zeilen || []).length - 1] || {};
      const toasts = await toastsHolen(page);
      if (norm(letzte.gemeldet) === norm(name)) {
        return { ok: true, name, funktion: fn, zeile: letzte, abgewiesen, versuche: abgewiesen.length + 1 };
      }
      abgewiesen.push({ name, funktion: fn, toasts: toasts.map((t) => t.text).slice(0, 3) });
    }
  }
  return { ok: false, grund: "la porte du plan a refuse tous les couples (homme, fonction) essayes", abgewiesen };
}

// ------------------------------------------------------------
//  AU MOINS UN NOM SUR CE JOUR LA. On ne repose RIEN si une ligne porte deja
//  un nom, et on ne retire jamais rien : la fonction ne fait qu AJOUTER ce qui
//  manque, puisque la precondition demandee est « un nom, au moins ».
// ------------------------------------------------------------
async function personSicherstellen(page, bevorzugt) {
  // Le jour du geste a pu etre eteint ou supprime par une ancre precedente :
  // on prend alors le premier jour ALLUME du Kasten. Ce qui compte est qu un
  // nom existe dans la copie, pas le quantieme sur lequel il se trouve.
  const tage = await tageLesen(page);
  if (!tage.ok) return { ok: false, wie: "kein-kasten", grund: tage.grund };
  if (!tage.an.length) return { ok: false, wie: "kein-tag", grund: "le Kasten n a aucun jour allume : aucune ligne d equipe n existe" };
  const d = tage.an.includes(bevorzugt) ? bevorzugt : tage.an[0];
  const ab = await tagAbschnitt(page, d);
  if (!ab.ok) return { ok: false, wie: "kein-abschnitt", tag: d, grund: `la section du jour n est pas atteignable : ${ab.grund}` };
  const zeilen = await zeilenLesen(page, ab.index);
  const schon = (zeilen || []).find((z) => norm(z.gemeldet));
  if (schon) return { ok: true, wie: "deja", tag: d, name: schon.gemeldet, funktion: schon.funktion };
  const pose = await personSetzen(page, ab.index, d);
  if (pose.ok) return { ok: true, wie: "pose", tag: d, name: pose.name, funktion: pose.funktion, abgewiesen: pose.abgewiesen };
  return { ok: false, wie: "verweigert", tag: d, grund: pose.grund, abgewiesen: pose.abgewiesen || null };
}

// ------------------------------------------------------------
//  MON KASTEN, POSE S IL MANQUE. Sert de precondition a six ancres.
//
//  `mitPerson` GARANTIT UN NOM, dans les deux chemins. C etait un piege : le
//  raccourci « le Kasten existe deja » rendait avant meme de regarder
//  `mitPerson`, et ce chemin la est le cas NORMAL (la chaine a pose le Kasten
//  six ancres plus tot, ou c est un rejeu du meme jour). La copie de l ancre
//  de duplication pouvait donc etre vide d hommes, et la clause centrale de sa
//  fiche — « CHAQUE nom copie repasse par tuerFuerName » — n etait jamais
//  exercee, sans que rien ne le dise.
//
//  Un refus de la porte n est PAS une erreur ici : il remonte dans `person`,
//  et c est l ancre qui decide ce qu elle en fait.
// ------------------------------------------------------------
async function kastenSichern(page, o, g, { mitPerson = false } = {}) {
  const titel = titelVon(g);
  const d = spalteVon(g);
  const plan = await zumPlan(page, o, g);
  if (!plan.ok) return { ok: false, grund: plan.grund };
  let auf = await oeffneMeinen(page, titel, d);
  if (auf.ok) {
    const person = mitPerson ? await personSicherstellen(page, d) : null;
    // La pose a pu rendre la main sur un Kasten referme ou ailleurs : on le
    // relit tel qu il est maintenant.
    if (person && person.wie === "pose") {
      const wieder = await oeffneMeinen(page, titel, d);
      if (wieder.ok) auf = wieder;
    }
    return { ok: true, titel, d, neu: false, kopf: auf.kopf, karte: auf.karte, person };
  }
  const gelegt = await kastenAnlegen(page, d);
  if (!gelegt.ok) return { ok: false, grund: `le Kasten manque et ne peut pas etre pose : ${gelegt.grund}` };
  await warten(1500);
  const benannt = await titelSetzen(page, titel);
  if (!benannt.ok) return { ok: false, grund: benannt.grund };
  await warten(1200);
  const person = mitPerson ? await personSicherstellen(page, d).catch((e) => ({ ok: false, wie: "fehler", grund: String(e && e.message || e) })) : null;
  auf = await oeffneMeinen(page, titel, d);
  if (!auf.ok) return { ok: false, grund: `le Kasten vient d etre pose mais ne se relit pas : ${auf.grund}` };
  return { ok: true, titel, d, neu: true, kopf: auf.kopf, karte: auf.karte, person };
}

// ------------------------------------------------------------
//  LE COCKPIT.
// ------------------------------------------------------------
async function zumCockpit(page, o) {
  const nav = await naviZu(page, o, "STEUERUNG", "Cockpit");
  if (!nav || nav.ok === false) {
    return { ok: false, grund: `ecran Cockpit non atteint : ${(nav && nav.grund) || "naviZu a refuse"}` };
  }
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => !!document.querySelector(".cock-head"))) return { ok: true };
    await warten(500);
  }
  return { ok: false, grund: "l entree « Cockpit » est active mais `.cock-head` ne se rend pas en 20 s" };
}

const cockpitLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const kopf = document.querySelector(".cock-head");
  const secs = [...document.querySelectorAll("section.sec")];
  const sec = (re) => secs.find((s) => re.test(n(s.querySelector(".sec-t"))));
  const heute = sec(/EINSATZ/i) || (document.querySelector(".cock-cols") ? [...document.querySelectorAll(".cock-cols section.sec")][0] : null);
  const warn = sec(/WARNUNG|KONFLIKT/i) || (document.querySelector(".cock-cols") ? [...document.querySelectorAll(".cock-cols section.sec")][1] : null);
  return {
    kopfDa: !!kopf,
    datum: n(kopf && kopf.querySelector(".cock-date")),
    woche: n(kopf && kopf.querySelector(".cock-sub")),
    // L etiquette de l anneau est un `<span className="ring-label">` (composant
    // `Ring`). Ni `.ring-l` ni `.ringlbl` n existent nulle part dans le code :
    // le champ valait TOUJOURS null, et le rapport affichait « pas d anneau »
    // sur un Cockpit qui en porte un. Le verdict n en dependait pas ; la piece
    // rendue, elle, etait fausse.
    ring: n(kopf && kopf.querySelector(".ring-label")) || null,
    kacheln: [...document.querySelectorAll(".kpis.big .kpi")].map((k) => ({
      label: n(k.querySelector(".kl")), wert: n(k.querySelector(".kv")), klickbar: k.classList.contains("klickbar"),
    })),
    abschnitte: secs.map((s) => n(s.querySelector(".sec-t"))),
    heute: {
      titel: n(heute && heute.querySelector(".sec-t")),
      zeilen: heute ? [...heute.querySelectorAll(".sec-b .drow")].map((r) => n(r)).slice(0, 12) : [],
      leer: !!(heute && heute.querySelector(".empty")),
      leerText: n(heute && heute.querySelector(".empty")),
    },
    warnungen: {
      titel: n(warn && warn.querySelector(".sec-t")),
      zeilen: warn ? [...warn.querySelectorAll(".warnrow")].map((r) => n(r)).slice(0, 12) : [],
      klickbar: warn ? warn.querySelectorAll(".warnrow.klickbar").length : 0,
      sauber: !!(warn && warn.querySelector(".okrow")),
    },
  };
});

const aktiveEintragung = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  return b ? { text: (b.innerText || "").replace(/\s+/g, " ").trim(), view: b.getAttribute("data-view") || null } : null;
});

/** Le bloc « IST-ZEITEN BESTÄTIGEN » du Cockpit. On le reconnait d abord a son
 *  titre, et a defaut a sa FORME : c est le seul bloc du Cockpit dont les
 *  lignes portent une plage horaire `.mono` ET un bouton de refus
 *  `.linkbtn.gefahr`. Le bloc WOCHEN-ABSCHLUSS, son voisin, n a ni l un ni
 *  l autre. Rien a traduire. */
const istBlockLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const secs = [...document.querySelectorAll("section.sec")];
  const parTitre = secs.find((s) => /IST[-\s]?ZEIT/i.test(n(s.querySelector(".sec-t"))));
  const parForme = secs.find((s) => s.querySelector(".sec-b .drow span.mono") && s.querySelector(".sec-b .linkbtn.gefahr"));
  const s = parTitre || parForme;
  if (!s) return { da: false, abschnitte: secs.map((x) => n(x.querySelector(".sec-t"))) };
  return {
    da: true,
    wie: parTitre ? "titre" : "forme",
    titel: n(s.querySelector(".sec-t")),
    sub: n(s.querySelector(".sec-sub")),
    zeilen: [...s.querySelectorAll(".sec-b .drow")].map((r) => ({
      text: n(r),
      name: n(r.querySelector(".b")),
      plan: n(r.querySelector(".mono")),
      knoepfe: [...r.querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b), gefahr: b.classList.contains("gefahr") })),
    })),
  };
});

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document, et c est
//  aussi l ordre dans lequel be-lauf les joue (tri par `pdf`).
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S25 · Cockpit, la vue du jour.
  //  Fiche : ouverture du Cockpit, neuf familles de WARNUNGEN, chaque ligne
  //  porte un `ziel` et s ouvre (oeffneWarnung). Aucune porte d ecriture, et
  //  le bouton « als abgerechnet markieren » ne doit PAS etre offert a ce
  //  profil (["master","chefin"] seulement).
  // ----------------------------------------------------------
  "einsatzleiter-cockpit-accueil": async (page, o, g) => {
    const auf = await zumCockpit(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const lu = await cockpitLesen(page);
    if (!lu.kopfDa) return { statut: "FAIL", lu, grund: "le Cockpit est atteint mais son en tete `.cock-head` ne se rend pas" };
    if (!lu.kacheln.length) return { statut: "FAIL", lu, grund: "aucune tuile `.kpi` dans le Cockpit" };

    // La fiche dit : « cliquer une warning ouvre directement l ecran
    // concerne ». On MESURE l effet, pas le clic : l entree active du menu
    // change, ou bien une boite de lecture s ouvre (l avertissement sans
    // `ziel`, l anniversaire). Les deux sont des issues prevues.
    // ========================================================
    //  TROIS ISSUES PREVUES, PAS DEUX.
    //
    //  La recette cliquait la PREMIERE `.warnrow.klickbar` du document, quelle
    //  qu elle soit, et exigeait une navigation ou une boite. Or la famille
    //  « Nachweis laeuft ab / ABGELAUFEN » porte `ziel:{view:"stamm"}`, et
    //  `go(v)` refuse quand `allow` ne contient pas la vue : `DISPO_ALLOW`
    //  n accorde PAS « stamm » a l Einsatzleitung (roles.js). Le clic ne
    //  navigue pas, n ouvre aucune boite, et pose un TOAST de refus
    //  (`data-typ="warn"`) plus une ligne `zugriff_verweigert` au Verlauf.
    //  Des que la semaine du jour n avait aucun conflit, cette ligne etait la
    //  premiere et l ancre rendait FAIL sur une application qui applique
    //  correctement sa propre matrice de roles.
    //
    //  Le refus est donc une TROISIEME issue prevue, au meme titre que la
    //  navigation et que la boite de lecture de l anniversaire. On ne rend
    //  FAIL que si le clic ne produit AUCUNE des trois : la, et la seulement,
    //  la ligne est annoncee cliquable et ne mene nulle part.
    //
    //  Le refus se reconnait a `data-typ`, pas a sa phrase : le libelle passe
    //  par tt() et change avec la langue du compte.
    // ========================================================
    let warnungKlick = { versucht: false };
    if (lu.warnungen.klickbar > 0) {
      const vorher = await aktiveEintragung(page);
      await toastsHorchen(page);
      await toastsHolen(page);
      const geklickt = await klickSelektor(page, ".warnrow.klickbar");
      await warten(2000);
      const modal = await modalLesen(page);
      const nachher = await aktiveEintragung(page);
      const toasts = await toastsHolen(page);
      const warnToasts = toasts.filter((t) => String(t.typ || "") === "warn");
      warnungKlick = {
        versucht: true, geklickt, zeile: lu.warnungen.zeilen[0] || null,
        vorher: vorher && vorher.text, nachher: nachher && nachher.text,
        navigiert: !!(vorher && nachher && vorher.text !== nachher.text),
        leseBox: modal ? modal.titel : null,
        abgewiesen: warnToasts.length > 0,
        toasts: toasts.map((t) => ({ typ: t.typ, text: t.text })).slice(0, 4),
      };
      if (modal) await modalAbbrechen(page);
      // On revient au Cockpit pour ne pas laisser l ecran ailleurs.
      await zumCockpit(page, o);
      if (!warnungKlick.navigiert && !warnungKlick.leseBox && !warnungKlick.abgewiesen) {
        return { statut: "FAIL", lu: { ...lu, warnungKlick },
          grund: "une ligne de WARNUNGEN & KONFLIKTE est annoncee cliquable et ne produit RIEN : ni navigation, ni boite "
            + "de lecture, ni toast de refus de `go()`" };
      }
    }

    // ========================================================
    //  LE DROIT QUI NE DOIT PAS FUIR — ET QUI SE JUGE, MAINTENANT.
    //
    //  La fiche est explicite : la cloture comptable de la semaine est
    //  reservee a ["master","chefin"], et « le bouton als abgerechnet
    //  markieren n apparait meme pas » pour l Einsatzleitung (App.jsx,
    //  `["master","chefin"].includes(drole||"")`). La recette collectait les
    //  libelles des `button.linkbtn` de la section et n en faisait RIEN : une
    //  fuite de droit passait en PASS.
    //
    //  DEUX PIEGES EVITES ICI. (1) `.sec-t` passe par tt() : chercher le mot
    //  « ABSCHLUSS » rend `sektion:false` sous un compte non allemand, et la
    //  lecture se perd en silence — on reconnait donc la section a sa FORME,
    //  la seule du Cockpit dont la ligne `.drow` ne porte que des pastilles
    //  `.wchip` et aucune plage horaire `.time-pill`. (2) on ne lit pas le
    //  TEXTE du bouton (traduit lui aussi) mais sa POSITION : dans cette
    //  `.drow`, le seul `button.linkbtn` possible EST celui de la cloture.
    // ========================================================
    const abrechnung = await page.evaluate(() => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const secs = [...document.querySelectorAll("section.sec")];
      const parForm = secs.find((s) => {
        const r = s.querySelector(".sec-b .drow");
        return !!r && r.querySelectorAll(".wchip").length >= 3 && !r.querySelector(".time-pill");
      });
      const parTitel = secs.find((s) => /ABSCHLUSS/i.test(n(s.querySelector(".sec-t"))));
      const sec = parForm || parTitel;
      if (!sec) return { sektion: false, abschnitte: secs.map((s) => n(s.querySelector(".sec-t"))) };
      const zeile = sec.querySelector(".sec-b .drow");
      return {
        sektion: true, wie: parForm ? "forme" : "titre", titel: n(sec.querySelector(".sec-t")),
        marken: [...(zeile ? zeile.querySelectorAll(".wchip") : [])].map((c) => n(c)),
        knoepfe: [...(zeile || sec).querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b), klasse: b.className })),
      };
    });
    if (abrechnung.sektion && abrechnung.knoepfe.length) {
      return { statut: "FAIL", lu: { ...lu, warnungKlick, wochenAbschluss: abrechnung },
        grund: `la ligne de la section WOCHEN-ABSCHLUSS offre ${abrechnung.knoepfe.length} commande(s) a `
          + "l Einsatzleitung : la cloture comptable de la semaine est reservee a [\"master\",\"chefin\"], et la fiche dit "
          + "que le bouton « als abgerechnet markieren » ne doit meme pas apparaitre pour ce profil. Libelle(s) lu(s) : "
          + abrechnung.knoepfe.map((b) => b.text).join(" · ") };
    }

    return { statut: "PASS", lu: { ...lu, warnungKlick, wochenAbschluss: abrechnung,
      hinweis: "le Cockpit ne trace rien EN LECTURE : c est un tableau de bord, la preuve est ce qu il rend. Deux faits "
        + "sont juges ici, pas seulement collectes : le clic d une WARNUNG produit l une des trois issues prevues "
        + "(navigation, boite de lecture, refus de `go()` avec son toast), et la section WOCHEN-ABSCHLUSS ne porte "
        + "AUCUNE commande pour ce profil." } };
  },

  // ----------------------------------------------------------
  //  S25 · Cockpit, bestätigen / ablehnen des Ist-Zeiten hors tolerance.
  //  Le bloc n existe que si `state:ist` porte au moins une entree au statut
  //  « offen ». Ce statut ne se pose QUE du cote du Mitarbeiter (MaPlan#
  //  saveIst) : la Praesenz-Kontrolle de l Einsatzleiter ecrit toujours
  //  st:"ok" (PraesenzKontrolle.jsx, istSetzen), et ce profil n a pas la
  //  Mitarbeiter-Ansicht (elle est reservee a `istAdmin`). La precondition est
  //  donc HORS DE PORTEE de ce compte, et on le dit au lieu de l inventer.
  // ----------------------------------------------------------
  "einsatzleiter-cockpit-ist-zeiten": async (page, o, g) => {
    const auf = await zumCockpit(page, o);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const bloc = await istBlockLesen(page);
    if (!bloc.da) {
      return { statut: "BLOCKED", lu: bloc,
        grund: "le bloc « IST-ZEITEN BESTÄTIGEN » n est pas rendu : `istOffen` est vide, aucune entree de state:ist "
          + "n est au statut « offen ». Seule la saisie d un Mitarbeiter (MaPlan#saveIst) cree ce statut, et seulement "
          + "au dela de ±istToleranz (15 min) ; la Praesenz-Kontrolle de l Einsatzleiter ecrit toujours st:\"ok\", et le "
          + "profil einsatzleiter n a pas la Mitarbeiter-Ansicht. Precondition a fabriquer par le pupitre : sous un "
          + "compte mNN, saisir une Ist-Zeit ecartee de plus de 15 min du plan sur une Schicht d octobre." };
    }
    if (!bloc.zeilen.length) {
      return { statut: "FAIL", lu: bloc, grund: "le bloc « IST-ZEITEN BESTÄTIGEN » est rendu sans aucune ligne" };
    }
    const zeile = bloc.zeilen[0];
    const bestaetigen = (zeile.knoepfe || []).find((b) => !b.gefahr);
    if (!bestaetigen) {
      return { statut: "BLOCKED", lu: bloc, grund: "la ligne ne porte pas le bouton de confirmation (`button.linkbtn` sans la classe `gefahr`)" };
    }
    const vorher = bloc.zeilen.length;
    const geklickt = await page.evaluate(() => {
      const secs = [...document.querySelectorAll("section.sec")];
      const s = secs.find((x) => /IST[-\s]?ZEIT/i.test(((x.querySelector(".sec-t") || {}).innerText || "")))
        || secs.find((x) => x.querySelector(".sec-b .drow span.mono") && x.querySelector(".sec-b .linkbtn.gefahr"));
      const r = s && s.querySelector(".sec-b .drow");
      const b = r && r.querySelector("button.linkbtn:not(.gefahr)");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    });
    if (!geklickt) return { statut: "BLOCKED", lu: bloc, grund: "le bouton de confirmation n est pas cliquable" };
    // Le clic n ecrit rien : il OUVRE une question qui nomme l homme, le plan
    // et l ecart. Rien n est pose tant qu on n a pas repondu.
    const frage = await modalBestaetigen(page, { sekunden: 12 });
    if (!frage.ok) return { statut: "FAIL", lu: { bloc, frage }, grund: frage.grund };
    await warten(1500);
    let nachher = await istBlockLesen(page);
    for (let i = 0; i < 12 && nachher.da && nachher.zeilen.length >= vorher; i++) {
      await warten(800);
      nachher = await istBlockLesen(page);
    }
    const weniger = !nachher.da || nachher.zeilen.length < vorher;
    if (!weniger) {
      return { statut: "FAIL", lu: { vorher, frage: frage.gelesen, nachher },
        grund: `la ligne confirmee reste dans le bloc : ${vorher} ligne(s) avant, ${nachher.zeilen.length} apres` };
    }
    return { statut: "PASS", lu: { zeile, frage: frage.gelesen, vorher, nachher: nachher.da ? nachher.zeilen.length : 0,
      hinweis: "la ligne quitte le bloc des la premiere ecriture : pas de double confirmation possible depuis cet ecran" } };
  },

  // ----------------------------------------------------------
  //  S25 · WeekPicker, choisir la semaine. Navigation pure, aucune ecriture.
  //  On mesure l EFFET : les quantiemes des sept colonnes changent, et
  //  l index du selecteur avec eux. Les libelles ne sont jamais lus (ils sont
  //  localises) ; les chiffres, eux, sont les memes dans les six langues.
  // ----------------------------------------------------------
  "einsatzleiter-plan-semaine-naviguer": async (page, o, g) => {
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    const wp = (p) => p.evaluate(() => {
      const w = document.querySelector(".wp");
      if (!w) return { da: false };
      const bs = [...w.querySelectorAll("button")];
      const s = w.querySelector("select");
      return {
        da: true,
        zurueck: { da: !!bs[0], gesperrt: !!(bs[0] && bs[0].disabled) },
        vor: { da: !!bs[1], gesperrt: !!(bs[1] && bs[1].disabled) },
        index: s ? s.selectedIndex : null,
        anzahl: s ? s.options.length : 0,
      };
    });
    const start = await wp(page);
    if (!start.da) {
      return { statut: "BLOCKED", grund: "le selecteur de semaine `.wp` n est pas rendu : `data.weeks.length` vaut zero" };
    }
    const kopfStart = await wochenKopf(page);
    const tageStart = kopfStart.tage;

    // ========================================================
    //  1) UN CHEVRON, ET IL EN FAUT UN VRAI.
    //
    //  Le piege qu on vient de fermer : quand la semaine du geste etait la
    //  PREMIERE du selecteur, la branche du chevron etait sautee, et
    //  `wocheSichern` sortait aussitot sur « deja affichee » sans toucher au
    //  `select`. Il ne restait qu une comparaison de `tageStart` avec lui
    //  meme, vraie par construction : l ancre rendait PASS sans avoir clique
    //  un seul chevron ni change une seule option. Les deux clauses de la
    //  fiche (« ‹ / › deplacent l index de semaine ; un select liste toutes
    //  les data.weeks ») etaient declarees jouees et ne l etaient pas.
    //
    //  On joue donc le chevron qui n est PAS en butee — « ‹ » de preference,
    //  « › » sinon —, et si les deux sont en butee (une seule semaine au
    //  tableau) l ancre rend BLOCKED en nommant ce qui manque. Le detour par
    //  l autre semaine a un second effet utile : le retour par le selecteur
    //  devient un VRAI changement d option, plus un appel qui ne fait rien.
    // ========================================================
    const pfeil = { versucht: false };
    const richtung = !start.zurueck.gesperrt ? "zurueck" : (!start.vor.gesperrt ? "vor" : null);
    if (!richtung) {
      return { statut: "BLOCKED", lu: { start, tageStart },
        grund: "les DEUX chevrons du `.wp` sont en butee (`disabled`) : le tableau ne porte qu une seule semaine, et "
          + "aucun deplacement d index n est jouable — ni par le chevron, ni par le selecteur. Precondition a fabriquer "
          + `par le pupitre : une seconde semaine au Wochenplan, voisine du ${tagVon(g)}.` };
    }
    {
      const knopf = richtung === "zurueck" ? 0 : 1;
      const erwartet = richtung === "zurueck" ? start.index - 1 : start.index + 1;
      await page.evaluate((k) => { const b = [...document.querySelectorAll(".wp button")][k]; if (b && !b.disabled) b.click(); }, knopf);
      await warten(1500);
      const kopfNach = await wochenKopf(page);
      const wpNach = await wp(page);
      pfeil.versucht = true;
      pfeil.richtung = richtung === "zurueck" ? "‹ semaine precedente" : "› semaine suivante";
      pfeil.tageVorher = tageStart;
      pfeil.tageNachher = kopfNach.tage;
      pfeil.indexVorher = start.index;
      pfeil.indexErwartet = erwartet;
      pfeil.indexNachher = wpNach.index;
      pfeil.bewegt = JSON.stringify(tageStart) !== JSON.stringify(kopfNach.tage) && wpNach.index === erwartet;
      if (!pfeil.bewegt) {
        return { statut: "FAIL", lu: { start, pfeil },
          grund: `le chevron « ${pfeil.richtung} » ne change ni les quantiemes des sept colonnes ni l index du `
            + `selecteur (attendu ${erwartet}, lu ${wpNach.index})` };
      }
    }

    // 2) le selecteur, pour revenir a la semaine du geste.
    const zurueck = await wocheSichern(page, o, tagVon(g));
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { start, pfeil, zurueck },
        grund: `le selecteur ne ramene pas sur la semaine du ${tagVon(g)} : ${zurueck.wie}` };
    }
    const ende = await wp(page);
    const kopfEnde = await wochenKopf(page);
    if (JSON.stringify(kopfEnde.tage) !== JSON.stringify(tageStart)) {
      return { statut: "FAIL", lu: { tageStart, tageEnde: kopfEnde.tage, pfeil, zurueck },
        grund: "le retour par le selecteur n affiche pas les memes sept quantiemes qu au depart" };
    }
    // Le chevron nous a EMMENES ailleurs : le retour ne peut pas etre un
    // « deja affichee ». Si l index final n est pas celui du depart, le
    // selecteur n a pas fait son travail — et la comparaison ci-dessus serait
    // redevenue une tautologie.
    if (ende.index !== start.index) {
      return { statut: "FAIL", lu: { indexStart: start.index, indexEnde: ende.index, pfeil, zurueck },
        grund: `le retour par le selecteur laisse l index a ${ende.index} au lieu de ${start.index} : `
          + "les sept quantiemes concordent mais le `select` ne pointe pas la semaine du geste" };
    }
    return { statut: "PASS", lu: {
      montag: montagVon(tagVon(g)), tage: tageStart, wochenImSelektor: start.anzahl,
      indexStart: start.index, indexEnde: ende.index, pfeil, wie: zurueck.wie,
      bornen: { erste: ende.index === 0 ? ende.zurueck.gesperrt : null, letzte: ende.index === ende.anzahl - 1 ? ende.vor.gesperrt : null },
      hinweis: "navigation pure : aucune ecriture, aucune trace, c est ce que la fiche annonce" } };
  },

  // ----------------------------------------------------------
  //  S26 · poser une nouvelle case de chantier.
  //  `addForDay(d)` pousse un bloc NEUF en fin de `week.blocks`, lui met
  //  07:00-15:00 sur le jour vise, et OUVRE le detail. Un Kasten vide n a pas
  //  de nom : la mosaique l affiche « — ». C est cette carte de plus, et ce
  //  detail ouvert, qui prouvent le geste.
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-poser": async (page, o, g) => {
    const titel = titelVon(g);
    const d = spalteVon(g);
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    const vorher = await kartenLesen(page, d);
    if (!vorher || vorher.fehlt) {
      return { statut: "BLOCKED", lu: vorher, grund: `la colonne du jour n° ${d} n est pas rendue dans la mosaique` };
    }
    await toastsHolen(page);
    const gelegt = await kastenAnlegen(page, d);
    if (!gelegt.ok) {
      const toasts = await toastsHolen(page);
      return { statut: "BLOCKED", lu: { vorher: vorher.karten.length, toasts },
        grund: `le geste de pose n est pas offert : ${gelegt.grund}` };
    }
    // On mesure l EFFET : le detail s ouvre, le jour est allume a 07:00-15:00,
    // et la colonne porte une carte de plus.
    let kopf = null;
    for (let i = 0; i < 25; i++) {
      kopf = await kastenKopf(page);
      if (kopf.offen && kopf.tageAn.includes(d)) break;
      await warten(400);
    }
    const toasts = await toastsHolen(page);
    if (!kopf || !kopf.offen) {
      return { statut: "FAIL", lu: { gelegt, toasts },
        grund: "le clic sur la tuile de creation n ouvre aucun Kasten (`#k2-detail` absent) ; mois clos (monatSperrt) ou droit du domaine plan refuse ?" };
    }
    if (!kopf.tageAn.includes(d)) {
      return { statut: "FAIL", lu: { kopf, toasts }, grund: `le Kasten pose n a pas le jour n° ${d} allume (jours allumes : ${kopf.tageAn.join(", ")})` };
    }
    const ab = await tagAbschnitt(page, d);
    const zeit = ab.ok ? await page.evaluate((i) => {
      const s = [...document.querySelectorAll("#k2-detail .k2-day")][i];
      const e = s && s.querySelector("input.k2-in.t");
      return e ? e.value : null;
    }, ab.index) : null;
    const nachher = await kartenLesen(page, d);
    const dazu = nachher.karten.length - vorher.karten.length;
    if (dazu < 1) {
      return { statut: "FAIL", lu: { vorher: vorher.karten.length, nachher: nachher.karten.length, kopf },
        grund: "la colonne du jour ne porte pas une carte de plus apres la pose" };
    }
    // Un Kasten vide n a pas de nom : la carte neuve porte « — ».
    const neueKarte = nachher.karten[nachher.karten.length - 1];
    return { statut: "PASS", lu: {
      wie: gelegt.wie, kartenVorher: vorher.karten.length, kartenNachher: nachher.karten.length,
      neueKarte: { titel: neueKarte && neueKarte.titel, uhrzeit: neueKarte && neueKarte.uhrzeit },
      kastenId: kopf.id, tageAn: kopf.tageAn, uhrzeit: zeit, titelImFeld: kopf.titel,
      toasts: toasts.map((t) => t.text).slice(0, 3),
      hinweis: "le Kasten nait VIDE : aucun nom, aucune cloche, rien ne pese nulle part. Le futur nom de ce lot est « "
        + titel + " », pose par l ancre suivante. Le Verlauf (kasten_angelegt) n est pas relisible sous ce profil : "
        + "l ecran Verlauf n est pas dans DISPO_ALLOW.einsatzleiter." } };
  },

  // ----------------------------------------------------------
  //  S26 · nommer le chantier et son adresse.
  //  setTitle ecrit le nom sur chaque jour DEJA actif ; setAddr ecrit
  //  `block.addr` et invalide tous les trajets calcules vers l ancienne
  //  adresse (distanzRepository.adresseGeaendert).
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-nommer": async (page, o, g) => {
    const titel = titelVon(g);
    const d = spalteVon(g);
    const plan = await zumPlan(page, o, g);
    if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
    // Le Kasten a nommer : celui que l ancre precedente vient de poser (encore
    // ouvert, sans nom), sinon le mien s il existe deja, sinon on le pose.
    let kopf = await kastenKopf(page);
    let woher = "le Kasten laisse ouvert par la pose";
    if (!kopf.offen || norm(kopf.titel)) {
      const auf = await oeffneMeinen(page, titel, d);
      if (auf.ok) { kopf = auf.kopf; woher = "mon Kasten retrouve par son nom"; } else {
        const gelegt = await kastenAnlegen(page, d);
        if (!gelegt.ok) return { statut: "BLOCKED", grund: `aucun Kasten a nommer et la pose est refusee : ${gelegt.grund}` };
        await warten(1500);
        kopf = await kastenKopf(page);
        woher = "un Kasten pose par cette ancre";
      }
    }
    if (!kopf.offen) return { statut: "BLOCKED", grund: "aucun Kasten ouvert (`#k2-detail` absent) : le nom ne peut pas se poser" };
    const titelVorher = kopf.titel;
    await toastsHolen(page);

    const benannt = await titelSetzen(page, titel);
    if (!benannt.ok) return { statut: "BLOCKED", lu: { kopf }, grund: benannt.grund };
    const adr = await adresseSetzen(page, ADRESSE);
    if (!adr.ok) return { statut: "BLOCKED", lu: { kopf }, grund: adr.grund };
    await warten(1200);
    const toasts = await toastsHolen(page);
    const sofort = await kastenKopf(page);

    // LA PREUVE SE PREND APRES UN RECHARGEMENT : relire un champ qu on vient
    // de remplir ne prouve que React.
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { sofort, neu }, grund: `rechargement impossible : ${neu.grund}` };
    const auf = await oeffneMeinen(page, titel, d);
    if (!auf.ok) {
      return { statut: "FAIL", lu: { sofort, karten: await alleKarten(page) },
        grund: `apres rechargement, aucune carte ne porte le nom « ${titel} » : ${auf.grund}` };
    }
    const nach = auf.kopf;
    if (norm(nach.titel) !== norm(titel)) {
      return { statut: "FAIL", lu: { erwartet: titel, gelesen: nach.titel }, grund: "le nom relu apres rechargement n est pas celui qui a ete pose" };
    }
    if (norm(nach.adresse) !== norm(ADRESSE)) {
      return { statut: "FAIL", lu: { erwartet: ADRESSE, gelesen: nach.adresse }, grund: "l adresse relue apres rechargement n est pas celle qui a ete posee" };
    }
    return { statut: "PASS", lu: {
      woher, titelVorher, titel: nach.titel, adresse: nach.adresse,
      karteInDerMosaik: (auf.karte && auf.karte.titel) || null,
      schreibungen: neu.schreibungen, toasts: toasts.map((t) => t.text).slice(0, 4),
      hinweis: "deux clauses de la fiche ne sont pas observables ici, et ce n est pas un defaut : (1) le deplacement "
        + "d adresse au renommage (baustellen_adresse_verschoben) ne joue que si `stammdaten.baustellenAdr` porte une "
        + "entree sous l ANCIEN nom, or ce carnet se remplit dans Stammdaten, un ecran absent de DISPO_ALLOW.einsatzleiter ; "
        + "(2) la cloche « Zeit/Ort/Datum wurde geändert » n est armee que pour les hommes deja poses sur un jour actif, "
        + "et ce Kasten est encore vide a cet instant (c est le bord que la fiche decrit)." } };
  },

  // ----------------------------------------------------------
  //  S27 · affecter un homme a une cellule.
  //  Le geste central : « + Mitarbeiter » sur le jour, la FONCTION d abord (la
  //  porte juge le nom AVEC la fonction deja posee), le NOM ensuite, puis le
  //  blur qui rend la cellule a la verite du magasin.
  // ----------------------------------------------------------
  "einsatzleiter-plan-equipe-affecter": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const ab = await tagAbschnitt(page, d);
    if (!ab.ok) return { statut: "BLOCKED", lu: sicher.kopf, grund: `la section du jour n est pas atteignable : ${ab.grund}` };
    const pose = await personSetzen(page, ab.index, d);
    if (!pose.ok) {
      return { statut: "BLOCKED", lu: { abgewiesen: pose.abgewiesen || null },
        grund: `aucun homme n a pu etre pose : ${pose.grund}. Les refus de `
          + "`zellenEntscheidung` / `tuerFuerName` sont la regle (document Pflicht manquant ou expire, conge, maladie, "
          + "fonction non planbar), pas un defaut ; le motif exact de chaque refus est dans `lu.abgewiesen`." };
    }
    // La cellule affiche le nom. Reste a prouver qu il est parti au serveur.
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { pose }, grund: `rechargement impossible : ${neu.grund}` };
    const auf = await oeffneMeinen(page, titel, d);
    if (!auf.ok) return { statut: "FAIL", lu: { pose }, grund: `apres rechargement, le Kasten « ${titel} » ne se retrouve pas : ${auf.grund}` };
    const ab2 = await tagAbschnitt(page, d);
    if (!ab2.ok) return { statut: "FAIL", lu: { pose }, grund: `apres rechargement : ${ab2.grund}` };
    const zeilen = await zeilenLesen(page, ab2.index);
    const gefunden = (zeilen || []).find((z) => norm(z.gemeldet) === norm(pose.name));
    if (!gefunden) {
      return { statut: "FAIL", lu: { pose, zeilen },
        grund: `« ${pose.name} » est affiche apres le geste mais ne revient pas du serveur apres rechargement` };
    }
    // La mosaique redit l equipe, elle aussi (`.wm-crow`).
    const karte = (auf.karte && auf.karte.team) || [];
    return { statut: "PASS", lu: {
      name: pose.name, funktion: gefunden.funktion, versuche: pose.versuche, abgewiesen: pose.abgewiesen,
      zeileNachNeuladen: gefunden, teamInDerMosaik: karte, titel, tag: d,
      hinweis: "la pose neuve declenche `schichtZuweisungNotif` vers ma:<id> (« Neue Schicht zugewiesen — bitte "
        + "bestätigen ») ; cette cloche se relit sous le compte du Mitarbeiter, pas ici." } };
  },

  // ----------------------------------------------------------
  //  S27 · desactiver un jour.
  //  toggleDay sur un jour ACTIF : si des hommes ou du materiel y sont poses,
  //  une boite les NOMME et compte les lignes de materiel ; confirme, le jour
  //  se vide et chaque homme retire recoit « Aus Schicht entfernt ».
  //  Le bord de la fiche : sans personne ni materiel, aucune boite.
  //  On fabrique donc le cas RICHE : on allume un second jour, on y pose un
  //  homme, puis on eteint ce jour la. Le jour du geste reste intact.
  // ----------------------------------------------------------
  "einsatzleiter-plan-jour-desactiver": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const dAus = zweiteSpalte(d);
    const an = await tagAnschalten(page, dAus);
    if (!an.ok) return { statut: "BLOCKED", lu: sicher.kopf, grund: `le second jour ne s allume pas : ${an.grund}` };
    await warten(1200);
    const ab = await tagAbschnitt(page, dAus);
    if (!ab.ok) return { statut: "BLOCKED", grund: `la section du second jour n est pas atteignable : ${ab.grund}` };
    const pose = await personSetzen(page, ab.index, dAus);
    await warten(1000);

    const vorTage = await tageLesen(page);
    const vorKarten = await meineKarten(page, titel);
    await toastsHolen(page);
    const klick = await tagChipKlicken(page, dAus);
    if (!klick.ok) return { statut: "BLOCKED", grund: klick.grund };
    // Le clic n a encore rien ecrit si une question s ouvre : on repond.
    let frage = null;
    const m = await modalAbwarten(page, 6);
    // ========================================================
    //  LA CLAUSE CENTRALE DE LA FICHE SE JUGE ICI, PAS PLUS BAS.
    //
    //  `toggleDay` (App.jsx) rassemble `betroffen` — les noms poses sur ce jour
    //  la — et n ouvre la boite que `if(betroffen.length||matDesTages.length)`.
    //  C est la MEME condition qui declenche les `meldeEntfernt` (« Aus Schicht
    //  entfernt ») vers chaque homme retire.
    //
    //  Nous venons de poser un homme sur ce jour et de le RELIRE dans sa
    //  cellule apres le blur : s il est la et qu aucune boite ne s ouvre, le
    //  garde-fou a disparu et un planifie est retire sans etre nomme ni
    //  prevenu. Sans ce verdict, la recette rendait PASS en ecrivant noir sur
    //  blanc « aucune personne ni materiel sur ce jour » — ce qui etait faux.
    // ========================================================
    if (pose.ok && !m) {
      return { statut: "FAIL", lu: { pose, tageVorher: vorTage.an, jour: dAus },
        grund: `« ${pose.name} » etait pose sur le jour n° ${dAus} (nom relu dans sa cellule apres le blur) et la `
          + "desactivation n a ouvert AUCUNE boite : le garde-fou de `toggleDay` ne nomme plus ce qui part, et les "
          + "`meldeEntfernt` (« Aus Schicht entfernt ») qui dependent de la meme condition ne partent plus." };
    }
    if (m) {
      const antwort = await modalBestaetigen(page, { sekunden: 6 });
      if (!antwort.ok) return { statut: "FAIL", lu: { frage: m }, grund: antwort.grund };
      frage = antwort.gelesen;
    }
    // On mesure l EFFET : la puce s eteint, la section disparait, la carte du
    // jour quitte la mosaique.
    let nachTage = null;
    for (let i = 0; i < 20; i++) {
      nachTage = await tageLesen(page);
      if (nachTage.ok && !nachTage.an.includes(dAus)) break;
      await warten(500);
    }
    if (!nachTage || !nachTage.ok || nachTage.an.includes(dAus)) {
      return { statut: "FAIL", lu: { vorher: vorTage.an, nachher: nachTage && nachTage.an, frage },
        grund: `le jour n° ${dAus} reste allume apres la confirmation` };
    }
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    if (nachKarten.some((k) => k.d === dAus)) {
      return { statut: "FAIL", lu: { vorKarten, nachKarten, frage },
        grund: `apres rechargement, la mosaique porte encore une carte « ${titel} » sur le jour n° ${dAus}` };
    }
    if (!nachKarten.some((k) => k.d === d)) {
      return { statut: "FAIL", lu: { nachKarten },
        grund: `la desactivation du jour n° ${dAus} a emporte aussi le jour n° ${d} : la fiche promet que la Baustelle reste` };
    }
    return { statut: "PASS", lu: {
      titel, jourDesactive: dAus, jourIntact: d,
      personPosee: pose.ok ? pose.name : null,
      personRefus: pose.ok ? null : (pose.grund || null),
      frage: frage || null,
      frageAngezeigt: !!frage,
      // Le motif se lit sur CE QUI ETAIT POSE (`pose.ok`), jamais sur la
      // presence de la boite : dire « aucune personne sur ce jour » parce qu il
      // n y a pas eu de boite, c est deduire la cause de l effet manquant.
      klausel_gespielt: pose.ok,
      bordLaut_fiche: pose.ok
        ? "un homme etait pose sur ce jour et la boite l a nomme : c est la clause centrale de la fiche, jouee"
        : (frage
          ? "aucun homme n a pu etre pose (la porte les a tous refuses), mais une boite s est ouverte quand meme : "
            + "du materiel etait date de ce jour"
          : "ni personne ni materiel sur ce jour : desactivation silencieuse, exactement le bord de la fiche — "
            + "la clause centrale (« une boite NOMME qui sera retire ») n a donc PAS ete exercee par ce lauf"),
      tageVorher: vorTage.an, tageNachher: nachTage.an,
      kartenVorher: vorKarten.map((k) => k.d), kartenNachher: nachKarten.map((k) => k.d) } };
  },

  // ----------------------------------------------------------
  //  S27 · supprimer un jour de Schicht (miniature ×).
  //  Deux issues, et la carte les distingue elle meme : si c est le DERNIER
  //  jour actif du Kasten, le « × » porte la classe `kaskade` et lance delB
  //  (la Baustelle entiere). Ici on veut l autre issue : on s assure d un
  //  second jour actif AVANT de cliquer, et on refuse de jouer si la carte
  //  annonce la cascade.
  // ----------------------------------------------------------
  "einsatzleiter-plan-schicht-supprimer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel, d } = sicher;
    const dBleibt = dritteSpalte(d);
    const an = await tagAnschalten(page, dBleibt);
    if (!an.ok) return { statut: "BLOCKED", grund: `impossible d allumer un second jour, la suppression deviendrait la cascade delB : ${an.grund}` };
    await warten(1500);
    // Le jour a supprimer doit exister : si l ancre precedente l a eteint, on
    // le rallume.
    const anZiel = await tagAnschalten(page, d);
    if (!anZiel.ok) return { statut: "BLOCKED", grund: `le jour a supprimer ne s allume pas : ${anZiel.grund}` };
    await warten(1500);
    const vorKarten = await meineKarten(page, titel);
    const ziel = vorKarten.find((k) => k.d === d);
    if (!ziel) {
      return { statut: "BLOCKED", lu: { vorKarten }, grund: `aucune carte « ${titel} » sur le jour n° ${d} dans la mosaique` };
    }
    if (ziel.kaskade) {
      return { statut: "BLOCKED", lu: { vorKarten },
        grund: `le « × » de cette carte porte la classe « kaskade » : ce n est plus la suppression d un jour mais celle de la `
          + "Baustelle entiere (istLetzteSchicht, doctrine n°326). La recette refuse de jouer l ancre sur ce geste la." };
    }
    if (!ziel.loeschbar) {
      return { statut: "BLOCKED", lu: { vorKarten }, grund: "la carte ne porte pas de bouton « × » (profil en lecture seule sur le domaine plan ?)" };
    }
    await toastsHolen(page);
    const geklickt = await page.evaluate(({ d, i }) => {
      const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
      const c = col ? [...col.querySelectorAll(".wm-card")][i] : null;
      const b = c ? c.querySelector("button.wm-del") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, { d, i: ziel.i });
    if (!geklickt) return { statut: "BLOCKED", grund: "le « × » de la miniature n est pas cliquable" };
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) {
      return { statut: "FAIL", lu: { karte: ziel, antwort },
        grund: `${antwort.grund}. Si aucune boite ne s ouvre, la garde du mois clos (monatSperrt) a refuse AVANT la question.` };
    }
    await warten(1500);
    const toasts = await toastsHolen(page);
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { antwort: antwort.gelesen }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    if (nachKarten.some((k) => k.d === d)) {
      return { statut: "FAIL", lu: { vorKarten: vorKarten.map((k) => k.d), nachKarten: nachKarten.map((k) => k.d), frage: antwort.gelesen },
        grund: `apres rechargement, la carte « ${titel} » est encore la sur le jour n° ${d}` };
    }
    if (!nachKarten.length) {
      return { statut: "FAIL", lu: { nachKarten, frage: antwort.gelesen },
        grund: "la suppression d un jour a emporte toute la Baustelle : la fiche promet que « die Baustelle selbst bleibt bestehen »" };
    }
    return { statut: "PASS", lu: {
      titel, jourSupprime: d, joursRestants: nachKarten.map((k) => k.d),
      frage: antwort.gelesen, unwiderruflich: /unwiderruflich|irr[ée]versible|irreversible/i.test(String(antwort.gelesen.details || "")),
      toasts: toasts.map((t) => t.text).slice(0, 3),
      hinweis: "la boite nomme le jour, le titre, les personnes retirees et les lignes de materiel datees de ce jour ; "
        + "la garde du mois clos est posee deux fois (au clic et dans delSchichtAusfuehren rappele par la boite)." } };
  },

  // ----------------------------------------------------------
  //  S28 · dupliquer un Kasten.
  //  La question est posee AVANT toute ecriture. La copie repasse chaque nom
  //  par la porte sur le MEME jour ; un homme refuse est retire de la copie et
  //  son poste reste ouvert, avec un toast qui le nomme. Les fils de chat et
  //  les Bestätigungen des Kasten suivants sont decales d un cran.
  // ----------------------------------------------------------
  "einsatzleiter-plan-kasten-dupliquer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g, { mitPerson: true });
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel } = sicher;
    const vorKarten = await meineKarten(page, titel);
    const vorAlle = await alleKarten(page);
    const auf = await oeffneMeinen(page, titel, vorKarten.length ? vorKarten[0].d : null);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    // Le bouton « Duplizieren » n a pas de texte : il porte l icone I.copy.
    // On vise la CLASSE et la position, jamais le `title` (traduit) : les trois
    // boutons de l en tete sont le Postfach (🗂), la duplication, et le « × »
    // `.danger`.
    const geklickt = await page.evaluate(() => {
      const k = document.querySelector("#k2-detail");
      if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
      const alle = [...k.querySelectorAll(".k2-hbtns button.k2-mini")];
      const kandidaten = alle.filter((b) => !b.classList.contains("danger") && !((b.innerText || "").includes("🗂")));
      const b = kandidaten[0];
      if (!b || b.disabled) {
        return { ok: false, grund: "aucun bouton de duplication dans l en tete du Kasten (profil en lecture seule sur le domaine plan ?)",
          knoepfe: alle.map((x) => ({ klasse: x.className, text: (x.innerText || "").trim(), titel: x.getAttribute("title") || "" })) };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, titel: b.getAttribute("title") || "" };
    });
    if (!geklickt.ok) return { statut: "BLOCKED", lu: geklickt, grund: geklickt.grund };
    await toastsHolen(page);
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) {
      return { statut: "FAIL", lu: { antwort }, grund: `${antwort.grund}. La fiche promet une question AVANT toute ecriture.` };
    }
    await warten(2000);
    const toasts = await toastsHolen(page);
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage: antwort.gelesen }, grund: `rechargement impossible : ${neu.grund}` };
    const nachKarten = await meineKarten(page, titel);
    const nachAlle = await alleKarten(page);
    if (nachKarten.length <= vorKarten.length) {
      return { statut: "FAIL", lu: { vorher: vorKarten.length, nachher: nachKarten.length, frage: antwort.gelesen },
        grund: `la copie ne se relit pas : ${vorKarten.length} carte(s) « ${titel} » avant, ${nachKarten.length} apres rechargement` };
    }
    // ========================================================
    //  LE TEMOIN DES VOISINS, JUGE.
    //
    //  `dupB` fait `w.blocks.splice(bi+1,0,cp)` puis appelle
    //  `chatRepository.bloeckeVerschieben` et
    //  `bestaetigungRepository.bloeckeVerschieben` : c est exactement le geste
    //  qui, mal fait, deplace les fils de chat et fait retomber a « offen » un
    //  homme confirme sur le Kasten voisin. Le `hinweis` AFFIRMAIT que les
    //  autres Baustellen sont verifiees ; aucun `if` ne comparait jamais
    //  `vorAlle` a `nachAlle`, et le rapport se contredisait lui meme.
    //
    //  Ce qui se relit a cet ecran, c est la PLACE des cartes. Le decalage des
    //  fils de chat et des Bestätigungen, lui, ne s y lit pas : on ne le
    //  promet donc pas.
    // ========================================================
    const vorF = vorAlle.map((c) => c.titel.filter((t) => t !== titel).join("|")).join("//");
    const nachF = nachAlle.map((c) => c.titel.filter((t) => t !== titel).join("|")).join("//");
    if (vorF !== nachF) {
      return { statut: "FAIL", lu: { vorF, nachF, vorAlle, nachAlle, frage: antwort.gelesen },
        grund: "la duplication a deplace des Baustellen etrangeres au lot dans la semaine affichee : « " + vorF
          + " » -> « " + nachF + " »" };
    }
    return { statut: "PASS", lu: {
      titel, kartenVorher: vorKarten.map((k) => ({ tag: k.d, team: k.team })),
      kartenNachher: nachKarten.map((k) => ({ tag: k.d, team: k.team })),
      frage: antwort.gelesen,
      nennt_verschub: /Bestätigung|Chat|Nummerierung|numerot/i.test(String(antwort.gelesen.details || "")),
      // Le toast d ecart est « ⛔ <nom> kann nicht eingeplant werden — … », et
      // seule la phrase passe par tt() : le pictogramme, lui, ne se traduit
      // pas. Filtrer sur l allemand rendait une liste toujours vide sous un
      // compte turc, roumain ou polonais.
      toastsAbgewiesene: toasts.map((t) => t.text).filter((t) => /⛔/.test(String(t))).slice(0, 5),
      // La clause « CHAQUE nom copie repasse par tuerFuerName » n est exercee
      // que si le Kasten source portait un nom. On le DIT, au lieu de laisser
      // croire qu elle a joue.
      person: sicher.person || null,
      tuerKlausel_gespielt: !!(sicher.person && sicher.person.ok),
      andereBaustellenVorher: vorAlle, andereBaustellenNachher: nachAlle,
      andereBaustellenUnveraendert: vorF === nachF,
      hinweis: "ce Kasten est le DERNIER bloc de la semaine (addForDay pousse en fin de `week.blocks`), donc le "
        + "`splice(bi+1,0,cp)` n a aucun bloc suivant a renumeroter : `chatRepository.bloeckeVerschieben` et "
        + "`bestaetigungRepository.bloeckeVerschieben` sont appeles mais ne deplacent rien. Le decalage lui meme ne se "
        + "relit pas a cet ecran. Ce qui se relit, et qui est JUGE ci-dessus, c est que les autres Baustellen de la "
        + "semaine affichee restent a leur place. "
        + (sicher.person && sicher.person.ok
          ? "Le Kasten source portait le nom « " + sicher.person.name + " » (" + sicher.person.wie + ") : la copie l a "
            + "donc repasse par la porte."
          : "ATTENTION : aucun nom n a pu etre garanti sur le Kasten source ("
            + String((sicher.person && (sicher.person.grund || sicher.person.wie)) || "mitPerson non demande")
            + ") — la clause de la porte n a PAS ete exercee par ce lauf.") } };
  },

  // ----------------------------------------------------------
  //  S28 · supprimer une Baustelle entiere (delB, cascade).
  //  Le mot « LÖSCHEN » est exige, et il est TRADUIT : on le relit dans le
  //  placeholder du champ. Le bouton primaire reste ferme tant qu il n est pas
  //  tape : c est ce couple (ferme, puis ouvert) qui prouve la garde.
  //  Cette ancre fait aussi le menage de tout ce que le lot a fabrique.
  // ----------------------------------------------------------
  "einsatzleiter-plan-baustelle-supprimer": async (page, o, g) => {
    const sicher = await kastenSichern(page, o, g);
    if (!sicher.ok) return { statut: "BLOCKED", grund: sicher.grund };
    const { titel } = sicher;
    const vorKarten = await meineKarten(page, titel);
    const vorAlle = await alleKarten(page);
    const auf = await oeffneMeinen(page, titel, vorKarten.length ? vorKarten[0].d : null);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    await toastsHolen(page);
    const geklickt = await page.evaluate(() => {
      const k = document.querySelector("#k2-detail");
      if (!k) return { ok: false, grund: "aucun Kasten ouvert" };
      const b = k.querySelector(".k2-hbtns button.k2-mini.danger");
      if (!b) return { ok: false, grund: "l en tete du Kasten ne porte pas le bouton « × » (`.k2-mini.danger`) : profil en lecture seule sur le domaine plan ?" };
      if (b.disabled) return { ok: false, grund: "le bouton « × » est desactive : une cascade est deja en cours sur ce Kasten (verrou S77)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    });
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { vorKarten }, grund: geklickt.grund };

    const frageVorher = await modalAbwarten(page, 10);
    if (!frageVorher) {
      return { statut: "FAIL", lu: { vorKarten }, grund: "le clic sur « × » n ouvre aucune boite : la fiche promet une question avec le mot a taper" };
    }
    if (!frageVorher.wortVerlangt) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage: frageVorher },
        grund: "la boite de suppression de Baustelle ne demande AUCUN mot de securite : la fiche exige `wort: LÖSCHEN`" };
    }
    const antwort = await modalBestaetigen(page, { sekunden: 10 });
    if (!antwort.ok) return { statut: "FAIL", lu: { frage: frageVorher, antwort }, grund: antwort.grund };

    // La cascade purge une cinquantaine de magasins : l ecran le dit (« wird
    // gelöscht … ») et le Kasten n est retire qu APRES. On attend le FAIT.
    let nachKarten = vorKarten;
    for (let i = 0; i < 90; i++) {
      nachKarten = await meineKarten(page, titel);
      if (!nachKarten.length) break;
      await warten(1000);
    }
    const toasts = await toastsHolen(page);
    if (nachKarten.length) {
      return { statut: "FAIL", lu: { vorher: vorKarten.length, nachher: nachKarten.length, frage: frageVorher, toasts: toasts.map((t) => t.text).slice(0, 5) },
        grund: `apres 90 s, la mosaique porte encore ${nachKarten.length} carte(s) « ${titel} »` };
    }
    const neu = await neuLaden(page, o, g);
    if (!neu.ok) return { statut: "FAIL", lu: { frage: frageVorher }, grund: `rechargement impossible : ${neu.grund}` };
    const endKarten = await meineKarten(page, titel);
    const endAlle = await alleKarten(page);
    if (endKarten.length) {
      return { statut: "FAIL", lu: { endKarten, frage: frageVorher }, grund: `apres rechargement, ${endKarten.length} carte(s) « ${titel} » reviennent du serveur` };
    }
    // ========================================================
    //  LE TEMOIN DU MONDE, ET SON VERDICT.
    //
    //  Ce temoin etait CALCULE puis range dans `lu` sans qu aucun `if` ne le
    //  juge : un lot qui aurait emporte des Kasten du monde VT2609 rendait
    //  quand meme PASS. C etait le seul garde-fou de la consigne du 13.09
    //  (« ne pas effacer les donnees de test »), et il etait desarme.
    //
    //  `delB` appelle `baustelleSidecarsLoeschen` sur une cinquantaine de
    //  magasins, et `baustellenLoeschplan` retire les blocs de TOUTES les
    //  semaines dont le titre NORMALISE egale le mien. Un nom qui mordrait sur
    //  un voisin, ou un `enthaeltBaustelle` trop large, se lit ICI : les
    //  colonnes de la semaine affichee ne portent plus les memes titres.
    //
    //  PORTEE DU TEMOIN, dite sans la surestimer : il ne couvre que la SEMAINE
    //  AFFICHEE, la seule que la mosaique rende. La cascade, elle, travaille
    //  sur toutes les semaines. Un rouge ici est une certitude ; un vert ici
    //  n est pas une preuve pour les autres semaines.
    // ========================================================
    const vorFremd = vorAlle.map((c) => c.titel.filter((t) => t !== titel).join("|")).join("//");
    const nachFremd = endAlle.map((c) => c.titel.filter((t) => t !== titel).join("|")).join("//");
    if (vorFremd !== nachFremd) {
      return { statut: "FAIL", lu: { vorFremd, nachFremd, vorAlle, nachAlle: endAlle, frage: frageVorher,
        toasts: toasts.map((t) => t.text).slice(0, 5) },
        grund: "la cascade a deplace ou efface des Baustellen qui ne sont PAS celle du lot dans la semaine affichee : « "
          + vorFremd + " » -> « " + nachFremd + " ». Consigne du 13.09 : les donnees de la campagne VT2609 ne s effacent pas." };
    }
    return { statut: "PASS", lu: {
      titel, kartenVorher: vorKarten.map((k) => k.d), kartenNachher: endKarten.length,
      frage: { titel: frageVorher.titel, text: frageVorher.text, details: frageVorher.details, okLabel: frageVorher.okLabel },
      wortVerlangt: frageVorher.wortVerlangt,
      knopfGesperrtOhneWort: antwort.zustand ? antwort.zustand.vorWort : null,
      knopfOffenMitWort: antwort.zustand ? antwort.zustand.nachWort === false : null,
      nennt_backup: /[Bb]ackup/.test(String(frageVorher.details || "")),
      nennt_unwiderruflich: /unwiderruflich/i.test(String(frageVorher.details || "")),
      nennt_archiv: /archiv/i.test(String(frageVorher.details || "")),
      toasts: toasts.map((t) => t.text).slice(0, 5),
      fremdeBaustellenUnveraendert: vorFremd === nachFremd,
      fremdeVorher: vorFremd, fremdeNachher: nachFremd,
      hinweis: "cette ancre fait aussi le menage du lot : la Baustelle « " + titel + " » n existe que pour lui, et la "
        + "cascade la cherche par NOM dans toutes les semaines (baustellenLoeschplan). Que le monde VT2609 n ait pas ete "
        + "touche n est plus une promesse d en tete : `fremdeBaustellenUnveraendert` est JUGE ci-dessus, et un ecart rend "
        + "FAIL. Ce verdict ne porte cependant que sur la semaine affichee, la seule que la mosaique rende. "
        + "La cloche `baustelleGeloeschtNotif` (priorite kritisch) part vers chaque homme qui portait un "
        + "nom sur ce Kasten ; elle se relit sous le compte du Mitarbeiter, pas ici." } };
  },
};
