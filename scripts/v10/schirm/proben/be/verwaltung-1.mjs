// ============================================================
//  BLOC BE · verwaltung · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S80  verwaltung-stamm-nouveau-mitarbeiter  Stammdaten › « + Mitarbeiter » — entrée d'un nouvel homme
//   S80  verwaltung-stamm-mitarbeiter-entfernen  Stammdaten › « × » — un départ (Austritt)
//   S81  verwaltung-sperrregel  Stammdaten › « Sperrregel für die Planung ändern? » — le régime documentaire
//   S81  verwaltung-eigener-verlauf  Stammdaten › journal filtré — relire ses propres écritures
//   S81  verwaltung-dokumenttyp-anlegen  Dokumente & Scheine › « + Typ » — créer un Dokumenttyp
//   S82  verwaltung-dokumenttyp-pflicht  Dokumenttypen-Register › « ⚠ Pflicht » — armer/désarmer le blocage
//   S82  verwaltung-dokumenttyp-warnung  Dokumenttypen-Register › « Warnung (Tage vor Ablauf) » — l'escalier d'alerte
//   S82  verwaltung-dokumenttyp-loeschen-retour  Dokumenttypen-Register › 🗑 supprimer et ↩ rendre un Dokumenttyp
//   S83  verwaltung-funktionen  Unterlagenkasten › « Funktionen bearbeiten »
//   S83  verwaltung-dokument-hinzufuegen  Unterlagenkasten › « ＋ Dokument hinzufügen » — déposer une pièce
// ============================================================
//  CE QUE CE LOT TOUCHE DU MONDE, ET POURQUOI IL NE TOUCHE RIEN D AUTRE.
//
//  HUIT de ces dix fonctions ECRIVENT (la neuvieme, le journal filtre, LIT ;
//  la dixieme, la Sperrregel, ne se joue plus — voir juste dessous). Elles
//  ecrivent sur des objets qu elles fabriquent elles-memes, a l ecran : un
//  Mitarbeiter d essai (« BE-Probe Verwaltung … »), deux Dokumenttypen
//  d essai, une piece deposee au dossier de cet homme d essai. Aucun des
//  quinze Mitarbeiter du monde VT2609, aucun type du catalogue seme (Bahnarzt,
//  les onze Prufungsscheine) n est bascule, renomme ni supprime : une bascule
//  « Pflicht » sur un type reel fermerait la planification de toute la maison,
//  et le « × » d un homme est explicitement irreversible a l ecran
//  (« Dieser Schritt ist unwiderruflich »).
//
//  ET CE N EST PLUS UNE PROMESSE, C EST UN VERROU. Les trois gestes qui
//  ecrivent sur une fiche Mitarbeiter (le « × », les Funktionen, le depot
//  d une piece) REFUSENT de partir — BLOCKED, motif en clair — des que le nom
//  retenu ne commence pas par `PROBE_MA`. La fabrique, elle, n a plus de
//  repli : si elle ne peut pas prouver que la ligne neuve est la sienne, elle
//  ne nomme rien du tout. Le pool tourne plusieurs profils en parallele sur le
//  meme staging ; « la table a gagne une ligne » ne prouve jamais que c est la
//  notre.
//
//  LA SPERRREGEL NE SE JOUE PLUS — ELLE REND BLOCKED, ET VOICI POURQUOI.
//  Ce fichier a longtemps promis ici que la Sperrregel etait « basculee, relue,
//  puis RAMENEE a son regime de depart » et que « le monde finit exactement
//  comme il a commence ». C etait faux sur trois points, tous mesurables dans
//  le code de la maison :
//    ① l aller et le retour n etaient PAS proteges : tout `return` d echec de
//      l aller (boite qui ne se referme pas, 25 s ecoulees) sortait du geste
//      APRES avoir ecrit `dokumentRegel`, en laissant la maison entiere en
//      regime strict — sans meme le dire ;
//    ② le retour ne defait PAS ce que l aller a envoye. `dokumentRegelSetzen`
//      (verwaltung/repository.js) sonne une cloche « nicht_planbar » a CHAQUE
//      Mitarbeiter qui devient bloque ; le retour ne calcule la difference que
//      dans l autre sens, ne retire aucune cloche, et rien dans la porte ne
//      les reprend. Quinze boites de reception du monde VT2609 gardaient donc
//      un avis que la recette y avait depose ;
//    ③ les deux sens laissent chacun leur ligne `dokumentregel_geaendert` au
//      Verlauf de la maison. Une trace ne se retire pas.
//  Le regime, les cloches et ces deux lignes sont des objets TROUVES : une
//  recette n a pas le droit de les ecraser, meme « quelques secondes ». Comme
//  la precondition ne peut pas se fabriquer sur un objet d essai — le reglage
//  est unique pour toute la maison — le geste LIT l ecran (les deux regimes,
//  celui en vigueur, le droit qui rend la section) et rend BLOCKED en nommant
//  ce qui manque. Un BLOCKED honnete vaut mieux qu un vert paye par quinze
//  cloches qu aucune main ne reprendra.
//
//  LES SELECTEURS SONT DES CLASSES, PAS DES MOTS. La langue de l ecran est
//  propre a chaque poste depuis le 12.09 (Wortlaut n°208) : « Speichern »,
//  « Pflicht » ou « Stammdaten » peuvent sortir en turc. Tout ce qui tranche
//  ici se lit donc sur une classe (`.btn-addp`, `.edp-del`, `.frage-box`), un
//  attribut (`data-ma`, `data-view`, `data-testid`, `aria-pressed`) ou une
//  VALEUR d option (« schein », qui est la cle du magasin) — jamais sur un
//  libelle traduit. Les seuls textes compares sont ceux que NOUS venons
//  d ecrire (« BE-Probe … », « 100 SI », « J-90 »).
//
//  ET CE QUE NOUS ECRIVONS PORTE LA MARQUE DU LAUF. Trois gestes sont rejoues
//  sur une fiche d essai que le tour precedent a laissee derriere lui : les
//  Funktionen y portaient deja « 100 SI · 325 BÜP », le registre deja
//  « J-90 · J-45 · J-10 », le dossier deja une piece du bon type. Un critere
//  qui etait VRAI AVANT LE GESTE ne prouve rien — une ecriture refusee, une
//  file retenue, un toast « ⛔ Nicht gesendet » passaient en PASS. Chacun de
//  ces trois gestes pose donc une valeur qui n existait dans aucun monde une
//  seconde plus tot, refuse d avancer si elle est deja la, et exige que ce
//  qu il relit AIT CHANGE.
//
//  ET LES DATES NE SE COMPARENT PAS COMME DES CHAINES. Ce fichier affirmait
//  ici que « l app rend en JJ.MM.AAAA » : `dateLabel` (src/lib/dates.js:9)
//  appelle `toLocaleDateString(activeLocale(), {year:"2-digit"})`. L annee
//  sort donc sur DEUX chiffres — « 01.10.26 », pas « 01.10.2026 » — et
//  l ORDRE comme le SEPARATEUR suivent la langue du poste. Toute date relue
//  a l ecran est donc EXTRAITE par un motif tolerant puis NORMALISEE avant
//  d etre comparee a l ISO que nous avons posee.
//
//  AUCUN `eval` DANS LA PAGE. Un helper partage passe par une chaine, et la
//  chaine demande `eval` cote page : une CSP qui l interdit ferait rougir dix
//  gestes pour une raison qui n a rien a voir avec l app. Le poseur de valeur
//  est donc RECOPIE dans chaque `page.evaluate` — six lignes, sans dette.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ---------- les noms de nos objets d essai ----------
const PROBE_MA = "BE-Probe Verwaltung";
const PROBE_TYP = "BE-Probe Nachweis";
const PROBE_TYP_KORB = "BE-Probe Papierkorb";
/** Les noms reellement retenus au lauf : un rejeu ne peut pas reprendre les
 *  memes (`dokumentTypFehler` refuse un doublon de nom, et deux lignes du meme
 *  nom dans Stammdaten ne se designeraient plus l une de l autre). */
const retenu = { ma: null, typ: null };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Un nom libre : `basis`, puis « basis 2 », « basis 3 » … */
function freierName(vorhandene, basis) {
  const pris = new Set((vorhandene || []).map((x) => nn(x).toLowerCase()));
  if (!pris.has(basis.toLowerCase())) return basis;
  for (let i = 2; i < 60; i++) if (!pris.has(`${basis} ${i}`.toLowerCase())) return `${basis} ${i}`;
  return `${basis} ${Date.now()}`;
}

/** Relit la page jusqu a ce que `pruefen` accepte ce que `script` rend.
 *  Une navigation en cours ne vaut pas « faux » : elle vaut « pas encore »
 *  (12.09 — « Execution context was destroyed » a tue dix-neuf mesures). */
async function bis(page, script, arg, pruefen, sekunden = 15, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    try { lu = await page.evaluate(script, arg); }
    catch (e) { lu = { __fehler: String((e && e.message) || e).slice(0, 140) }; }
    if (lu && !lu.__fehler) { try { if (pruefen(lu)) return { ok: true, lu }; } catch { /* lecture partielle */ } }
    if (Date.now() > fin) return { ok: false, lu };
    await warten(pas);
  }
}

/** Les toasts de la maison : ils portent le refus d une porte, le message de
 *  collision (§6 du contrat) et le compte des nouveaux bloques. */
const letzteToasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

// ============================================================
//  ATTEINDRE UN ECRAN — par l id de la vue, jamais par son libelle.
//
//  `naviZu` conclut en comparant le texte de l entree active au libelle
//  allemand : sous un poste laisse en francais ou en turc, ce verdict est
//  faux vingt secondes durant alors que l ecran EST atteint. L id de la vue
//  (`data-view`, pose le 06.09) est unique et qu aucune langue ne traduit ;
//  la classe `on` dit l entree courante. On clique donc l id et on lit la
//  classe. `naviZu` reste le repli si le build servi n a pas l attribut.
// ============================================================
async function zurAnsicht(page, o, vue, gruppe, eintrag) {
  const etat = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { da: !!b, on: !!(b && b.classList.contains("on")) };
  }, vue);
  if (etat.da && etat.on) return { ok: true, wie: "deja active" };
  if (!etat.da) {
    const r = await naviZu(page, o, gruppe, eintrag);
    return { ok: !!r.ok, wie: "naviZu (repli : aucun data-view dans ce build)", grund: r.grund };
  }
  // LE GROUPE D ABORD, ET UN SEUL. `setOpenGrp(gopen?null:grp)` (App.jsx:3078)
  // n ouvre qu un groupe a la fois : deplier « tous les groupes replies » dans
  // le meme tour de pile ne laissait ouvert que le DERNIER clique, jamais
  // forcement celui de la vue visee. On ouvre donc le SEUL groupe qui porte
  // l entree, et seulement s il n a pas deja la classe `gopen`.
  await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    const grp = b && b.closest(".side-grp");
    if (!grp || grp.classList.contains("gopen")) return;
    const h = grp.querySelector(".side-grp-h");
    if (h) h.click();
  }, vue);
  // Et on attend que l entree ait une SURFACE : un groupe replie garde son
  // bouton dans le DOM, et un `click()` programmatique traverserait un
  // `display:none` — on jouerait un geste qu aucune main ne peut jouer.
  const sichtbar = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return { da: false, flaeche: false };
    const r = b.getBoundingClientRect();
    return { da: true, flaeche: r.width > 0 && r.height > 0 };
  }, vue, (x) => x.da && x.flaeche, 10);
  if (!sichtbar.ok) {
    return { ok: false,
      grund: `l entree data-view="${vue}" n a aucune surface a l ecran en 10 s (son groupe reste replie : lu ${JSON.stringify(sichtbar.lu)})` };
  }
  const clic = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    // Un element hors ecran reste « clique » sans rien produire : on mesure sa
    // surface APRES le defilement, comme partout ailleurs dans ce fichier.
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  }, vue);
  if (!clic) return { ok: false, grund: `l entree data-view="${vue}" est introuvable ou sans surface au moment du clic` };
  const r = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { on: !!(b && b.classList.contains("on")) };
  }, vue, (x) => x.on, 25);
  return { ok: r.ok, wie: "data-view",
    grund: r.ok ? undefined : `l entree « ${eintrag} » (data-view="${vue}") ne devient pas active en 25 s` };
}

/** L ecran Stammdaten, prêt : sa table des Mitarbeiter est rendue. */
async function zumStamm(page, o) {
  const nav = await zurAnsicht(page, o, "stamm", "VERWALTUNG", "Stammdaten");
  if (!nav.ok) return nav;
  const pret = await bis(page, () => ({ tabelle: !!document.querySelector("table.stamm-mitarbeiter") }), null, (x) => x.tabelle, 25);
  return pret.ok ? { ok: true, wie: nav.wie }
    : { ok: false, grund: "l ecran Stammdaten est actif mais aucune « table.stamm-mitarbeiter » n est rendue en 25 s" };
}

/** L ecran « Dokumente & Scheine », prêt : le registre des Dokumenttypen OU
 *  l Unterlagenkasten est rendu (le registre peut etre vide). */
async function zuDokumente(page, o) {
  const nav = await zurAnsicht(page, o, "dokumente", "PERSONAL & KOSTEN", "Dokumente & Scheine");
  if (!nav.ok) return nav;
  const pret = await bis(page, () => ({
    register: !!document.querySelector('[data-testid^="dokumenttyp-stufen-"]'),
    kasten: !!document.querySelector("section.sec .sec-h .sec-act select.inp.w-text"),
    skelett: !!document.querySelector(".vw-skel"),
  }), null, (x) => !x.skelett && (x.register || x.kasten), 30);
  return pret.ok ? { ok: true, wie: nav.wie }
    : { ok: false, grund: `l ecran « Dokumente & Scheine » est actif mais ni le registre ni l Unterlagenkasten ne sont rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

// ============================================================
//  LA BOITE DE LA MAISON (Bestaetigen.jsx) — un geste arrete sur une
//  question ne rend ni erreur ni compte (10e forme du faux vert). On la
//  REMPLIT, on la CONFIRME, et on verifie qu elle s est REFERMEE.
//
//  Le mot a retaper (« LÖSCHEN ») passe par tt() : on ne l ecrit donc pas en
//  dur, on le LIT dans le champ, dont le placeholder EST le mot demande
//  (Bestaetigen.jsx:124). Le motif obligatoire, lui, va dans la textarea.
// ============================================================
async function frageBeantworten(page, { grund = "" } = {}) {
  const da = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => x.offen, 8);
  if (!da.ok) return { ok: false, grund: "aucune boite « .modal.frage-box » ne s est ouverte en 8 s" };
  const gelesen = await page.evaluate((g) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setze = (el, wert) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { da: false };
    const ta = m.querySelector("textarea.frage-voll");
    if (ta) setze(ta, g);
    const eingaben = [...m.querySelectorAll("input.frage-voll")];
    // Le champ du MOT est le seul a porter un placeholder non vide.
    const wortFeld = eingaben.find((e) => n(e.placeholder));
    if (wortFeld) setze(wortFeld, n(wortFeld.placeholder));
    const freitext = eingaben.find((e) => e !== wortFeld);
    if (freitext && !ta) setze(freitext, g);
    return {
      da: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      wort: wortFeld ? n(wortFeld.placeholder) : null,
      grundFeld: !!(ta || freitext),
    };
  }, grund);
  if (!gelesen.da) return { ok: false, grund: "la boite s est refermee avant d etre remplie" };
  await warten(350);   // React rouvre le bouton apres la saisie du mot / du motif
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b) return { ok: false, grund: "la boite n a pas de bouton principal (.m-actions .btn-prim)" };
    if (b.disabled || b.getAttribute("aria-disabled") === "true")
      return { ok: false, grund: `le bouton de la boite reste ferme : « ${(b.title || "").replace(/\s+/g, " ").trim()} »` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton de la boite n a aucune surface a l ecran" };
    b.click();
    return { ok: true, label: (b.innerText || "").replace(/\s+/g, " ").trim() };
  });
  if (!clic.ok) return { ok: false, gelesen, grund: clic.grund };
  const weg = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => !x.offen, 12);
  return { ok: weg.ok, gelesen, bouton: clic.label,
    grund: weg.ok ? undefined : "la boite ne s est pas refermee apres le clic sur son bouton principal" };
}

/** LIRE la boite SANS y toucher — la passe qui vient avant toute reponse.
 *
 *  Pourquoi elle existe : `frageBeantworten` clique le bouton principal quoi
 *  qu il arrive. Sur une boite d INFORMATION (« Dokumenttyp noch in Gebrauch »
 *  — VerwaltungBereich.jsx:432-439 : aucun `eingabe`, okLabel « Verstanden »),
 *  il ne trouve ni textarea ni input, clique « Verstanden » qui est toujours
 *  actif, voit la boite se refermer et rend **ok:true**. La branche qui devait
 *  reconnaitre l information etait donc INATTEIGNABLE, et le geste accusait
 *  l app de ne demander aucun motif alors qu elle refusait, en clair et avant
 *  la question, exactement comme la fiche le decrit. On regarde d abord. */
async function frageLesen(page, sekunden = 8) {
  const da = await bis(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { offen: false };
    const ta = m.querySelector("textarea.frage-voll");
    const eingaben = [...m.querySelectorAll("input.frage-voll")];
    const wortFeld = eingaben.find((e) => n(e.placeholder));
    return {
      offen: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      wort: wortFeld ? n(wortFeld.placeholder) : null,
      grundFeld: !!(ta || eingaben.find((e) => e !== wortFeld)),
      knopf: n((m.querySelector(".m-actions .btn-prim") || {}).innerText),
    };
  }, null, (x) => x.offen, sekunden);
  return da.ok ? { ok: true, gelesen: da.lu }
    : { ok: false, grund: `aucune boite « .modal.frage-box » ne s est ouverte en ${sekunden} s` };
}

/** Refermer une boite d INFORMATION (un seul sens : « Verstanden »). */
const frageSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
  if (b && !b.disabled) { b.click(); return true; }
  const x = document.querySelector(".modal.frage-box .m-x");
  if (x) { x.click(); return true; }
  return false;
});

// ---------- lectures d ecran ----------

/** La table des Mitarbeiter de Stammdaten : une ligne = { name, urlaub, × }. */
const stammLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.stamm-mitarbeiter");
  if (!t) return null;
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const erstes = tr.querySelector("input.inp");
    return {
      name: n(tr.getAttribute("data-ma")),
      feldName: erstes ? n(erstes.value) : null,
      urlaub: n((tr.querySelector('input[type="number"]') || {}).value),
      hatX: !!tr.querySelector("button.edp-del"),
    };
  });
  const sec = t.closest("section.sec");
  const titel = sec && sec.querySelector(".sec-t");
  return { anzahl: zeilen.length, zeilen, titel: titel ? n(titel.innerText) : null,
    hatAdd: !!(sec && sec.querySelector("button.btn-addp")) };
});

/** Le registre des Dokumenttypen : ses lignes, sa corbeille, son « ＋ Typ ».
 *
 *  LE NOM D UNE LIGNE se lit sur la PREMIERE LIGNE de sa premiere cellule,
 *  pictogramme retire : la cellule porte aussi, en dessous, un
 *  « ⚙ Voraussetzung für 375 HIB » qu un `innerText` entier ramasserait. */
const registerLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nom = (tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const erste = tds[0] ? String(tds[0].innerText || "").split("\n")[0] : "";
    return n(erste).replace(/^[^\p{L}\p{N}]+/u, "");
  };
  const zelle = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
  const sec = zelle ? zelle.closest("section.sec")
    : [...document.querySelectorAll("section.sec")].find((s) => /DOKUMENTTYP/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
  if (!sec) return null;
  const ligne = (tr) => {
    const stufenTd = tr.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const zurueck = tr.querySelector('[data-testid^="dokumenttyp-zurueck-"]');
    const pf = tr.querySelector("button[aria-pressed]");
    const tds = [...tr.querySelectorAll("td")];
    return {
      id: stufenTd ? String(stufenTd.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") : null,
      name: nom(tr),
      kategorie: n((tr.querySelector(".kf-chip.grau") || {}).innerText),
      stufen: stufenTd ? [...stufenTd.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)) : [],
      pflicht: pf ? pf.getAttribute("aria-pressed") === "true" : null,
      grund: tds[3] ? n(tds[3].innerText) : null,
      zurueckId: zurueck ? String(zurueck.getAttribute("data-testid")).replace("dokumenttyp-zurueck-", "") : null,
    };
  };
  const korbEl = sec.querySelector("details.vw-korb");
  const register = [...sec.querySelectorAll("table.tbl.vw-tbl")]
    .find((t) => !t.closest("details.vw-korb"));
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText),
    hatPlusTyp: !!sec.querySelector(".sec-h button.btn-ghost"),
    formOffen: !!sec.querySelector(".kf-item.blau"),
    zeilen: register ? [...register.querySelectorAll("tbody tr")].map(ligne).filter((z) => z.name) : [],
    korbDa: !!korbEl,
    korb: korbEl ? [...korbEl.querySelectorAll("tbody tr")].map(ligne).filter((z) => z.name) : [],
  };
});

/** L Unterlagenkasten : le choix du Mitarbeiter, ses Funktionen, ses pieces.
 *
 *  LE PIEGE DES TROIS `.kf-liste`. Le dossier en porte trois : l ETAT PAR
 *  FONCTION (`[data-testid=funktions-lage]`, dont les cartes portent le meme
 *  `.kf-item-t`), les PIECES vivantes, et les pieces ARCHIVEES (dans un
 *  `<details class="vw-archiv">`). Compter « les .kf-item d une .kf-liste »
 *  melangerait les trois, et deux fonctions de terrain se liraient comme deux
 *  documents deposes. On ne garde que la liste du milieu. */
const kastenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
  if (!sel) return null;
  const sec = sel.closest("section.sec");
  const zeile = sec.querySelector(".sec-b .kf-item-z");
  const plusAkt = [...sec.querySelectorAll(".sec-b .kf-lt-akt")]
    .find((a) => !a.closest(".kf-lt-form") && !a.closest(".kf-item"));
  const dokKarten = [...sec.querySelectorAll(".kf-liste")]
    .filter((l) => l.getAttribute("data-testid") !== "funktions-lage" && !l.closest("details"))
    .flatMap((l) => [...l.querySelectorAll(":scope > .kf-item")]);
  return {
    gewaehlt: sel.value || "",
    gewaehltName: n(((sel.selectedOptions && sel.selectedOptions[0]) || {}).text),
    optionen: [...sel.options].map((oo) => ({ wert: oo.value, text: n(oo.text) })).slice(0, 40),
    funktionenZeile: zeile ? n(zeile.innerText) : null,
    lage: [...sec.querySelectorAll('[data-testid="funktions-lage"] .kf-item')].map((k) => n(k.innerText).slice(0, 160)),
    formOffen: !!sec.querySelector(".kf-item.blau"),
    hatPlusDokument: !!(plusAkt && plusAkt.querySelector("button.btn-ghost.sm")),
    dokumente: dokKarten.map((k) => ({
      titel: n(((k.querySelector(".kf-item-t")) || {}).innerText),
      // 900 et non 320 : la Notiz (`📝 …`, ou vit la marque du lauf) est le
      // DERNIER bloc de la carte, apres les dates, la pastille de controle et
      // ses trois boutons. A 320 caracteres elle tombait hors de la lecture, et
      // la seule preuve que le tour precedent ne peut pas avoir laissee etait
      // invisible.
      texte: n(k.innerText).slice(0, 900),
      notiz: n(([...k.querySelectorAll(".kf-item-g")].find((g) => /^📝/.test(n(g.innerText))) || {}).innerText),
    })),
  };
});

// ---------- fabriques de preconditions, A L ECRAN ----------

/** Cree une fiche Mitarbeiter d essai par le geste meme de la fonction S80 :
 *  « + Mitarbeiter », puis la cellule Name. Rend { ok, name }. */
async function probeMitarbeiterAnlegen(page) {
  const avant = await stammLesen(page);
  if (!avant) return { ok: false, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
  if (!avant.hatAdd) return { ok: false, grund: "le bouton « + Mitarbeiter » (button.btn-addp) est absent de la section du tableau" };
  // ============================================================
  //  LA LIGNE QU ON VA NOMMER DOIT ETRE LA NOTRE, ET PROUVEE TELLE.
  //
  //  Le pool tourne plusieurs profils EN PARALLELE sur le meme staging. « la
  //  table a gagne une ligne » ne prouve donc pas que NOTRE clic l a faite :
  //  si « + Mitarbeiter » n aboutit pas pendant qu une autre voie ajoute et
  //  nomme une fiche, le compte monte quand meme. On compte donc les lignes
  //  ENCORE ANONYMES (`data-ma === "Neuer Mitarbeiter"`, App.jsx:12754, hors
  //  tt()) avant et apres, et on exige EXACTEMENT une de plus.
  //
  //  IL N Y A PLUS DE REPLI. L ancien `|| trs[trs.length - 1]` designait la
  //  DERNIERE LIGNE DE LA TABLE quand aucune ligne anonyme n etait trouvee :
  //  `upd(m.id,"name","BE-Probe Verwaltung")` renommait alors un homme du
  //  monde — et `namensSchluessel` raccroche a ce nom son plan, ses heures et
  //  ses Nachweise. Le geste suivant du lot reprend « BE-Probe… » et le
  //  supprime par un geste que l ecran declare irreversible. On ne nomme pas
  //  une ligne qu on n a pas reconnue : on refuse.
  // ============================================================
  const anonymVorher = avant.zeilen.filter((z) => z.name === "Neuer Mitarbeiter").length;
  const clic = await page.evaluate(() => {
    const t = document.querySelector("table.stamm-mitarbeiter");
    const sec = t && t.closest("section.sec");
    const b = sec && sec.querySelector("button.btn-addp");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click(); return true;
  });
  if (!clic) return { ok: false, grund: "le bouton « + Mitarbeiter » n a pas pu etre clique (absent, desactive ou hors ecran)" };

  const geboren = await bis(page, () => {
    const alle = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].map((tr) => tr.getAttribute("data-ma") || "");
    return { zeilen: alle, anonym: alle.filter((x) => x === "Neuer Mitarbeiter").length };
  }, null, (x) => x.anonym === anonymVorher + 1, 20);
  if (!geboren.ok) {
    const lu = geboren.lu || {};
    return { ok: false, avant,
      grund: `la table ne porte pas EXACTEMENT une ligne « Neuer Mitarbeiter » de plus en 20 s apres « + Mitarbeiter » (${anonymVorher} anonymes avant, ${lu.anonym} apres ; ${avant.anzahl} lignes avant, ${(lu.zeilen || []).length} apres) — on ne nomme pas une ligne dont on ne peut pas prouver qu elle est la notre · toasts : ${JSON.stringify(await letzteToasts(page))}` };
  }
  const name = freierName(avant.zeilen.map((z) => z.name), PROBE_MA);
  const nommer = await page.evaluate(({ nom, vorher }) => {
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const trs = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")];
    const anonym = trs.filter((x) => (x.getAttribute("data-ma") || "") === "Neuer Mitarbeiter");
    // Le compte est relu ICI, dans le meme tour de pile que la saisie : entre
    // la garde et le clavier, une autre voie du pool a pu ajouter la sienne.
    if (anonym.length !== vorher + 1) return { ok: false, anonym: anonym.length, attendu: vorher + 1 };
    const tr = anonym[anonym.length - 1];
    const feld = tr && tr.querySelector("input.inp");
    if (!feld) return { ok: false, grund: "kein_namensfeld" };
    feld.scrollIntoView({ block: "center", behavior: "instant" });
    // Pas de focus : un StammTextFeld focalise n enregistre qu au blur, une
    // valeur posee sans focus part d elle-meme apres 120 ms (App.jsx:469-472).
    setze(feld, nom);
    return { ok: true };
  }, { nom: name, vorher: anonymVorher });
  if (!nommer.ok) {
    return { ok: false,
      grund: nommer.grund === "kein_namensfeld"
        ? "la ligne neuve n offre aucun champ « Name » (input.inp)"
        : `au moment de la saisie la table porte ${nommer.anonym} lignes « Neuer Mitarbeiter » au lieu de ${nommer.attendu} : la ligne neuve n est plus identifiable comme la notre, rien n a ete nomme` };
  }

  const benannt = await bis(page, (nom) => ({
    da: [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].some((tr) => (tr.getAttribute("data-ma") || "") === nom),
    n: document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length,
  }), name, (x) => x.da, 20);
  if (!benannt.ok) {
    return { ok: false, grund: `la fiche neuve ne reprend pas le nom « ${name} » en 20 s · toasts : ${JSON.stringify(await letzteToasts(page))}` };
  }
  retenu.ma = name;
  return { ok: true, name, neu: true, anzahl_vorher: avant.anzahl, anzahl_nachher: benannt.lu.n };
}

/** Une fiche Mitarbeiter d essai EXISTE (celle du lauf, sinon une neuve). */
async function probeMitarbeiterSicherstellen(page, o) {
  const nav = await zumStamm(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const avant = await stammLesen(page);
  if (!avant) return { ok: false, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
  // Le prefixe complet, pas « BE-Probe » : seules les fiches que CE fichier
  // fabrique portent PROBE_MA, et c est ce prefixe-la que le geste du retrait
  // exige avant de cliquer un « × » sans retour.
  const da = avant.zeilen.find((z) => z.name === retenu.ma)
    || avant.zeilen.find((z) => z.name.startsWith(PROBE_MA));
  if (da) { retenu.ma = da.name; return { ok: true, name: da.name, neu: false, anzahl_nachher: avant.anzahl }; }
  return probeMitarbeiterAnlegen(page);
}

/** Cree un Dokumenttyp d essai par le geste de la fonction S81 : « ＋ Typ »,
 *  Name, Kategorie, paliers d alerte, jamais Pflicht. Rend { ok, name, id }. */
async function probeTypAnlegen(page, basis, warnung) {
  const avant = await registerLesen(page);
  if (!avant) return { ok: false, grund: "la section « DOKUMENTTYPEN — REGISTER » est introuvable" };
  if (!avant.hatPlusTyp) return { ok: false, grund: "le bouton « ＋ Typ » (.sec-h button.btn-ghost du registre) est absent" };
  const name = freierName([...avant.zeilen, ...avant.korb].map((z) => z.name), basis);

  const ouvert = await page.evaluate(() => {
    const z = document.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const sec = z ? z.closest("section.sec") : null;
    const b = sec && sec.querySelector(".sec-h button.btn-ghost");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!ouvert) return { ok: false, grund: "le bouton « ＋ Typ » n a pas pu etre clique" };
  const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]") }), null, (x) => x.offen, 12);
  if (!form.ok) return { ok: false, grund: "le formulaire du Dokumenttyp ne s ouvre pas ([data-testid=dokumenttyp-warnstufen] absent en 12 s)" };

  const rempli = await page.evaluate(({ nom, warn }) => {
    const setze = (el, wert) => {
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const f = document.querySelector(".kf-item.blau");
    if (!f) return { ok: false, grund: "le formulaire a disparu" };
    const nameFeld = f.querySelector("label.lbl input.inp");
    const kat = f.querySelector("label.lbl select.inp");
    const warnFeld = f.querySelector("[data-testid=dokumenttyp-warnstufen]");
    if (!nameFeld || !warnFeld) return { ok: false, grund: "le formulaire n a ni champ Name ni champ Warnung" };
    setze(nameFeld, nom);
    // La VALEUR de l option est la cle du magasin (« schein ») : aucune langue
    // ne la traduit, contrairement a son libelle.
    if (kat) setze(kat, "schein");
    setze(warnFeld, warn);
    const pflicht = f.querySelector("label.chk input[type=checkbox]");
    if (pflicht && pflicht.checked) pflicht.click();   // un type d essai ne ferme personne
    return { ok: true, kategorie: kat ? kat.value : null, pflicht: pflicht ? pflicht.checked : null };
  }, { nom: name, warn: warnung });
  if (!rempli.ok) return { ok: false, grund: rempli.grund };
  await warten(300);

  const speichern = await page.evaluate(() => {
    const b = document.querySelector(".kf-item.blau .kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!speichern) return { ok: false, grund: "le bouton « Speichern » du formulaire (.kf-item.blau .kf-lt-akt .btn-prim) est absent ou desactive" };

  const gespeichert = await bis(page, (nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
      const tds = [...z.closest("tr").querySelectorAll("td")];
      const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
      if (erste === nom) return { da: true, id: String(z.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") };
    }
    return { da: false };
  }, name, (x) => x.da, 25);
  if (!gespeichert.ok) {
    return { ok: false, grund: `le registre ne relit pas la ligne « ${name} » en 25 s · toasts : ${JSON.stringify(await letzteToasts(page))}` };
  }
  if (basis === PROBE_TYP) retenu.typ = name;
  return { ok: true, name, id: gespeichert.lu.id, neu: true, kategorie: rempli.kategorie, zeilen_vorher: avant.zeilen.length };
}

/** Un Dokumenttyp d essai EXISTE (celui du lauf, sinon un neuf). */
async function probeTypSicherstellen(page, o, basis, warnung = "60, 30, 7") {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const avant = await registerLesen(page);
  if (!avant) return { ok: false, grund: "la section « DOKUMENTTYPEN — REGISTER » est introuvable sur l ecran" };
  const gesucht = basis === PROBE_TYP ? retenu.typ : null;
  const da = (gesucht && avant.zeilen.find((z) => z.name === gesucht))
    || avant.zeilen.find((z) => z.name === basis)
    || avant.zeilen.find((z) => z.name.startsWith(basis));
  if (da) { if (basis === PROBE_TYP) retenu.typ = da.name; return { ok: true, name: da.name, id: da.id, neu: false }; }
  return probeTypAnlegen(page, basis, warnung);
}

// ============================================================
//  LE MITARBEITER D ESSAI CHOISI DANS L UNTERLAGENKASTEN.
//
//  ON NE JUGE PAS SUR `sel.value` : c est EXACTEMENT ce que la sonde vient
//  d y poser, et un <select> controle par React garde la valeur posee tant
//  que rien ne le contredit. Le seul garde-fou d hier (« il y a une
//  `.kf-item-z` dans la section ») ne tenait que parce que `maId` part de ""
//  a chaque montage (VerwaltungBereich.jsx:138) et que le chemin passait
//  toujours par un ecran intermediaire qui demontait DokumenteTab. Si
//  l ordre des gestes change, ou si `zurAnsicht` rend « deja active » sans
//  demontage, un Mitarbeiter deja choisi laisse sa `.kf-item-z` a l ecran :
//  la sonde conclurait au bon dossier alors que React tient encore le
//  precedent — et `funktionenSetzen(maId, …)` REMPLACE la liste des
//  Funktionen de CET homme-la (ce qui le sort de ses Schichten), tandis que
//  `dokumentSpeichern({...form, mitarbeiterId: maId})` depose la piece
//  d essai dans SA Personalakte. C est l incident S21 du 05.09.
//
//  ON FAIT DONC DIRE A REACT QU IL A CHANGE D AVIS, en deux temps :
//   ① on choisit d abord l option VIDE (« — Mitarbeiter wählen — ») et on
//      attend que le dossier DISPARAISSE (`.kf-item-z` absente, hint rendu) :
//      c est React qui rend, pas la sonde qui ecrit ;
//   ② puis on choisit l homme vise et on attend que le dossier REVIENNE.
//  Un dossier qui traverse ces deux etats vient du `maId` que React tient,
//  pas d une valeur restee dans le DOM.
// ============================================================
async function kastenOeffnen(page, o, name) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  // ① Le tiroir se referme, sous le regard de React.
  const leeren = await page.evaluate(() => {
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
    if (!sel) return false;
    const leer = [...sel.options].find((oo) => oo.value === "");
    if (!leer) return false;
    sel.scrollIntoView({ block: "center", behavior: "instant" });
    setze(sel, "");
    return true;
  });
  if (!leeren) return { ok: false, grund: "l Unterlagenkasten n a pas de selecteur de Mitarbeiter, ou pas d option vide (« — Mitarbeiter wählen — »)" };
  const zu = await bis(page, () => {
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
    const sec = sel && sel.closest("section.sec");
    return { kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")) };
  }, null, (x) => !x.kasten, 15);
  if (!zu.ok) {
    return { ok: false,
      grund: "l Unterlagenkasten garde un dossier ouvert alors que le choix a ete remis a vide : React ne suit pas le selecteur, et rien ne prouverait ensuite QUEL dossier est rendu" };
  }
  // ② Puis l homme vise, et le dossier revient.
  const gewaehlt = await page.evaluate((nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setze = (el, wert) => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
    if (!sel) return { ok: false, grund: "l Unterlagenkasten n a pas de selecteur de Mitarbeiter" };
    const opt = [...sel.options].find((oo) => n(oo.text) === nom);
    if (!opt) return { ok: false, grund: `« ${nom} » n est pas dans la liste du selecteur`, optionen: [...sel.options].map((oo) => n(oo.text)).slice(0, 25) };
    sel.scrollIntoView({ block: "center", behavior: "instant" });
    setze(sel, opt.value);
    return { ok: true, wert: opt.value };
  }, name);
  if (!gewaehlt.ok) return gewaehlt;
  const offen = await bis(page, (w) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
    const sec = sel && sel.closest("section.sec");
    return {
      gewaehlt: sel ? sel.value : "",
      text: n(((sel && sel.selectedOptions && sel.selectedOptions[0]) || {}).text),
      // Ce fait-la est rendu par React a partir de SON `maId` : la sonde ne
      // l ecrit pas. Le dossier etait absent a l etape ①, il revient ici.
      kasten: !!(sec && sec.querySelector(".sec-b .kf-item-z")), w };
  }, gewaehlt.wert, (x) => x.gewaehlt === x.w && x.kasten, 20);
  return offen.ok ? { ok: true, maId: gewaehlt.wert, name, gewaehltName: offen.lu.text, erneut_gerendert: true }
    : { ok: false, grund: `l Unterlagenkasten de « ${name} » ne se rouvre pas en 20 s apres avoir ete remis a vide (lu : ${JSON.stringify(offen.lu)})` };
}

/** Rechargement, puis retour a l ecran : la preuve qu une ecriture est PARTIE
 *  et pas seulement peinte par l etat local (doctrine B). On attend d abord
 *  que la page ait fini d ecrire — un rechargement pendant une ecriture la
 *  coupe (§7.16 du contrat). */
async function neuLaden(page, o, wohin) {
  const vol = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1500);
  const nav = wohin === "stamm" ? await zumStamm(page, o) : await zuDokumente(page, o);
  return { ...nav, schreibungen: vol };
}

// ---------- le registre, ligne par ligne, depuis la page ----------
//  Trois gestes visent LA MEME ligne du registre (la bascule Pflicht, l ✎ des
//  paliers, le 🗑). Chacun la retrouve par son NOM — celui que nous venons
//  d ecrire, donc jamais traduit — et par la cellule qui porte son
//  `data-testid`, jamais par un rang dans le tableau.
const zeileLesen = (page, nom) => page.evaluate((n0) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
    const tr = z.closest("tr");
    const tds = [...tr.querySelectorAll("td")];
    const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
    if (erste !== n0) continue;
    const pf = tr.querySelector("button[aria-pressed]");
    const letzte = tds[tds.length - 1];
    return { da: true,
      id: String(z.getAttribute("data-testid")).replace("dokumenttyp-stufen-", ""),
      stufen: [...z.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)),
      pressed: pf ? pf.getAttribute("aria-pressed") === "true" : null,
      pflichtLabel: pf ? n(pf.innerText) : null,
      hatPflichtKnopf: !!pf,
      hatStift: !!(letzte && letzte.querySelector("button.linkbtn:not(.del)")),
      hatPapierkorb: !!(letzte && letzte.querySelector("button.linkbtn.del")) };
  }
  return { da: false };
}, nom);

const zeileKnopfKlicken = (page, nom, was) => page.evaluate(({ n0, w }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
    const tr = z.closest("tr");
    const tds = [...tr.querySelectorAll("td")];
    const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
    if (erste !== n0) continue;
    const letzte = tds[tds.length - 1];
    const b = w === "pflicht" ? tr.querySelector("button[aria-pressed]")
      : w === "stift" ? (letzte && letzte.querySelector("button.linkbtn:not(.del)"))
        : (letzte && letzte.querySelector("button.linkbtn.del"));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    // Un element hors ecran reste « clique » sans rien produire : on mesure
    // sa surface AVANT de cliquer, jamais apres avoir cherche l effet ailleurs.
    if (!(r.width > 0 && r.height > 0)) return false;
    b.click();
    return true;
  }
  return false;
}, { n0: nom, w: was });

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui du document (le lanceur trie par
//  page) : creer avant de modifier, modifier avant de supprimer. Chaque geste
//  reste neanmoins AUTONOME — un lauf `--anker` n en joue parfois qu un seul,
//  et sa precondition se fabrique alors a l ecran, comme le contrat l exige.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S80 · Stammdaten › « + Mitarbeiter » — l entree d un nouvel homme.
  //  Fiche : add() (App.jsx:12722) fait naitre « Neuer Mitarbeiter » sans
  //  question ni confirmation, avec sa ligne mitarbeiter_angelegt ; puis
  //  chaque cellule remplie ecrit sa propre ligne mitarbeiter_geaendert.
  //  On joue les deux temps — la naissance, puis deux cellules (Name et
  //  Urlaub/J.) — et on relit la ligne APRES RECHARGEMENT.
  // ------------------------------------------------------------
  "verwaltung-stamm-nouveau-mitarbeiter": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const avant = await stammLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "aucune « table.stamm-mitarbeiter » sur l ecran Stammdaten" };
    if (!avant.hatAdd) return { statut: "BLOCKED", lu: avant, grund: "le bouton « + Mitarbeiter » (button.btn-addp) n est pas rendu dans la section du tableau" };

    // On CREE toujours : trouver une fiche d essai d un lauf precedent ne
    // prouverait rien de ce geste-ci.
    const fait = await probeMitarbeiterAnlegen(page);
    if (!fait.ok) return { statut: "FAIL", lu: { zeilen_vorher: avant.anzahl }, grund: fait.grund };

    // La deuxieme cellule : Urlaub/J. — un nombre, sans normalisation ni effet
    // de bord (Startpunkt, lui, invaliderait des distances deja calculees).
    // LE POSEUR REND UN VERDICT : sans lui, une ligne introuvable ou un champ
    // absent passaient en silence, et le geste rendait PASS sur le seul
    // premier temps alors que la fiche en compte deux.
    const URLAUB = "28";
    const poseUrlaub = await page.evaluate(({ nom, wert }) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const tr = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].find((x) => (x.getAttribute("data-ma") || "") === nom);
      if (!tr) return { ok: false, grund: "zeile_weg" };
      const feld = tr.querySelector('input[type="number"]');
      if (!feld) return { ok: false, grund: "kein_urlaubsfeld" };
      feld.scrollIntoView({ block: "center", behavior: "instant" });
      const r = feld.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "ohne_flaeche" };
      setze(feld, wert);
      return { ok: true };
    }, { nom: fait.name, wert: URLAUB });
    if (!poseUrlaub.ok) {
      return { statut: "FAIL", lu: { name: fait.name, pose_urlaub: poseUrlaub },
        grund: poseUrlaub.grund === "zeile_weg"
          ? `la ligne « ${fait.name} » a disparu de la table avant la seconde cellule : le second temps du geste (mitarbeiter_geaendert) n a pas pu etre joue`
          : poseUrlaub.grund === "kein_urlaubsfeld"
            ? "la ligne ne porte aucune cellule « Urlaub/J. » (input[type=number]) : le second temps du geste n a pas pu etre joue"
            : "la cellule « Urlaub/J. » n a aucune surface a l ecran : on ne joue pas un geste qu une main ne pourrait pas jouer" };
    }
    await warten(900);

    const retour = await neuLaden(page, o, "stamm");
    if (!retour.ok) return { statut: "FAIL", lu: { name: fait.name }, grund: `apres rechargement, l ecran Stammdaten n est pas revenu : ${retour.grund}` };
    const nach = await stammLesen(page);
    const zeile = nach && nach.zeilen.find((z) => z.name === fait.name);
    if (!zeile) {
      return { statut: "FAIL", lu: { zeilen_vorher: avant.anzahl, zeilen_nachher: nach && nach.anzahl, gesucht: fait.name },
        grund: `la fiche « ${fait.name} » n est plus a l ecran apres rechargement : l ecriture Stammdaten n est pas partie` };
    }
    // LES DEUX TEMPS SE TRANCHENT, ils ne se rapportent pas. `feld_name` et
    // `urlaub_tage` etaient ranges dans `lu` et jamais compares : le geste ne
    // prouvait qu une chose, qu une ligne au bon data-ma survit au
    // rechargement. On exige maintenant les deux valeurs POSEES, relues du
    // magasin apres F5.
    if (zeile.feldName !== fait.name) {
      return { statut: "FAIL", lu: { name: fait.name, feld_name: zeile.feldName },
        grund: `apres rechargement la cellule « Name » porte « ${zeile.feldName} » au lieu de « ${fait.name} » : le premier temps du geste n a pas ete ecrit` };
    }
    if (String(zeile.urlaub) !== URLAUB) {
      return { statut: "FAIL", lu: { name: fait.name, urlaub_tage: zeile.urlaub, gesetzt: URLAUB },
        grund: `apres rechargement la cellule « Urlaub/J. » porte « ${zeile.urlaub} » au lieu de « ${URLAUB} » : le second temps du geste (mitarbeiter_geaendert sur la cellule) n est pas parti` };
    }
    return { statut: "PASS", lu: {
      name: fait.name, zeilen_vorher: avant.anzahl, zeilen_nachher: nach.anzahl,
      feld_name: zeile.feldName, urlaub_gesetzt: URLAUB, urlaub_tage: zeile.urlaub,
      beide_zellen_nach_neuladen: true, hat_x: zeile.hatX,
      abschnitt: nach.titel, nach_neuladen: true, schreibungen: retour.schreibungen,
      // HONNETETE SUR CE QUI N EST PAS MESURE : la fiche met les traces
      // `mitarbeiter_angelegt` / `mitarbeiter_geaendert` au centre du geste.
      // Elles sont du domaine « stammdaten », et le journal filtre de la
      // Verwaltung ne rend QUE verwaltung, antraege, dateien : depuis ce
      // poste, elles ne sont pas lisibles. Ce geste ne les a donc pas vues.
      verlauf_spur_geprueft: false,
      verlauf_spur_bemerkung: "mitarbeiter_angelegt / mitarbeiter_geaendert sont du domaine stammdaten, invisible au journal filtre de la Verwaltung (EIGENE_VERLAUF_DOMAENEN.verwaltung) : non verifiable depuis ce poste",
    } };
  },

  // ------------------------------------------------------------
  //  S80 · Stammdaten › « × » — un depart (Austritt).
  //  Fiche : del(i) ouvre frage() « Mitarbeiter entfernen? » avec le mot
  //  « LÖSCHEN » a retaper, dit ce que le depart emporte (les Schichten
  //  futures) et ce qu il laisse, puis la cascade des six modules voisins.
  //
  //  ON NE RETIRE QUE LA FICHE D ESSAI. Le geste se declare irreversible a
  //  l ecran : le jouer sur un des quinze hommes du monde detruirait la
  //  campagne, et rien ne le deferait.
  // ------------------------------------------------------------
  "verwaltung-stamm-mitarbeiter-entfernen": async (page, o) => {
    const bereit = await probeMitarbeiterSicherstellen(page, o);
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `impossible de fabriquer la fiche d essai a retirer (le « × » ne se joue jamais sur un homme du monde) : ${bereit.grund}` };
    }
    const name = bereit.name;
    // LE DERNIER VERROU, JUSTE AVANT UN GESTE SANS RETOUR. Le nom retenu vient
    // d une fabrique qui a pu se tromper de ligne ; le « × » n a, lui, aucune
    // porte de retour (« Dieser Schritt ist unwiderruflich », cascade sur six
    // modules). On refuse donc de cliquer sur tout nom qui ne porte pas notre
    // marque — et ce refus se dit, il ne se devine pas.
    if (!String(name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name },
        grund: `la fiche retenue s appelle « ${name} » et ne commence pas par « ${PROBE_MA} » : le « × » est irreversible et ne se joue JAMAIS sur une fiche dont la recette ne peut pas prouver qu elle l a fabriquee` };
    }
    const avant = await stammLesen(page);
    const zeile = avant && avant.zeilen.find((z) => z.name === name);
    if (!zeile) return { statut: "FAIL", lu: avant, grund: `la fiche d essai « ${name} » n est pas dans la table` };
    if (!zeile.hatX) return { statut: "BLOCKED", lu: zeile, grund: "la ligne ne porte aucun bouton « × » (button.edp-del)" };

    const clic = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].find((x) => (x.getAttribute("data-ma") || "") === nom);
      const b = tr && tr.querySelector("button.edp-del");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    }, name);
    if (!clic) return { statut: "FAIL", lu: zeile, grund: "le « × » de la ligne n a pas pu etre clique (desactive ou hors ecran)" };

    const boite = await frageBeantworten(page);
    if (!boite.ok) {
      return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: boite.gelesen || null,
        grund: `la confirmation « Mitarbeiter entfernen? » n a pas abouti : ${boite.grund}` };
    }
    if (!boite.gelesen.wort) {
      return { statut: "FAIL", lu: boite.gelesen,
        grund: "la boite du retrait ne demande AUCUN mot a retaper : le seul geste irreversible de la Verwaltung se commettrait d un simple clic" };
    }

    const weg = await bis(page, (nom) => ({
      da: [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].some((tr) => (tr.getAttribute("data-ma") || "") === nom),
      n: document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length,
    }), name, (x) => !x.da, 25);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { boite: boite.gelesen, apres: weg.lu },
        grund: `la fiche « ${name} » est toujours dans la table 25 s apres la confirmation · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "stamm");
    if (!retour.ok) return { statut: "FAIL", lu: { name }, grund: `apres rechargement, l ecran Stammdaten n est pas revenu : ${retour.grund}` };
    const nach = await stammLesen(page);
    if (nach && nach.zeilen.some((z) => z.name === name)) {
      return { statut: "FAIL", lu: { zeilen_nachher: nach.anzahl },
        grund: `la fiche « ${name} » revient apres rechargement : le retrait n a pas ete ecrit` };
    }
    if (retenu.ma === name) retenu.ma = null;
    return { statut: "PASS", lu: {
      name, zeilen_vorher: avant.anzahl, zeilen_nachher: nach && nach.anzahl,
      wort_verlangt: boite.gelesen.wort, titel: boite.gelesen.titel,
      text: boite.gelesen.text, details: boite.gelesen.details,
      nach_neuladen_abwesend: true, schreibungen: retour.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S81 · Stammdaten › « Sperrregel für die Planung ändern? ».
  //  Fiche : deux radios (nur_abgelaufen / auch_fehlend), une frage() qui
  //  previent (gefahr quand le regime devient strict), la porte
  //  dokumentRegelSetzen — qui refuse de reecrire le meme regime, sonne les
  //  nouveaux bloques et trace dokumentregel_geaendert.
  //
  //  CE GESTE NE BASCULE PLUS RIEN — IL LIT, ET IL REND BLOCKED.
  //
  //  Ce n est pas une prudence de style, c est ce que le code de la maison
  //  impose. La Sperrregel est le reglage de la maison ENTIERE : elle ne peut
  //  pas se jouer sur un objet d essai, et la basculer touche trois familles
  //  d objets TROUVES que rien ne remet en place :
  //
  //   ① LE REGIME LUI-MEME. L aller-retour d hier n etait protege par aucun
  //      try/finally : `frageBeantworten` a deja clique le bouton principal de
  //      la boite quand il echoue sur « la boite ne s est pas refermee », et
  //      l attente de 25 s rend faux meme quand l ecriture aboutit plus tard.
  //      Ces deux sorties quittaient le geste APRES que
  //      `sd.dokumentRegel = "auch_fehlend"` fut ecrit : tout Mitarbeiter a
  //      dossier incomplet devenait nicht planbar, le Wochenplan refusait ses
  //      Zuweisungen et la liberation de paie se fermait — pour toute
  //      l entreprise, jusqu a ce qu une main le remette.
  //
  //   ② LES CLOCHES. `dokumentRegelSetzen` (verwaltung/repository.js) envoie
  //      une notification « nicht_planbar », prioritaite « wichtig », a CHAQUE
  //      Mitarbeiter qui devient bloque. Le retour vers le regime standard ne
  //      calcule `neuGesperrt` que dans l autre sens : la liste est vide,
  //      aucune cloche n est retiree, et la porte n a aucun chemin qui les
  //      reprenne. Un aller-retour laissait donc un avis permanent dans les
  //      boites de reception des quinze hommes du monde VT2609 — des objets
  //      que la recette n a pas fabriques.
  //
  //   ③ LE JOURNAL. Chaque sens ecrit sa ligne `dokumentregel_geaendert` au
  //      Verlauf de la maison. Une trace ne se retire pas.
  //
  //  On ne peut donc pas prouver que la remise en place aboutit — elle
  //  n aboutit meme pas pour ② et ③. Le geste reste dans la table, LIT ce que
  //  l ecran offre (les deux regimes, celui en vigueur, le droit qui rend la
  //  section) et rend BLOCKED en nommant ce qui manque : une maison d essai,
  //  ou une decision du pupitre.
  // ------------------------------------------------------------
  "verwaltung-sperrregel": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const avant = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const radios = [...document.querySelectorAll('input[type=radio][name="dokregel"]')];
      if (!radios.length) return null;
      return {
        anzahl: radios.length,
        gewaehlt: radios.findIndex((r) => r.checked),
        gesperrt: radios.map((r) => !!r.disabled),
        labels: radios.map((r) => {
          const lab = r.closest("label");
          const b = lab && lab.querySelector("b");
          return n(b ? b.innerText : (lab ? lab.innerText : ""));
        }),
      };
    });
    if (!avant) {
      return { statut: "BLOCKED", lu: null,
        grund: 'la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » n est pas rendue : aucun input[type=radio][name="dokregel"] a l ecran (darfDokumentRegel refuse le role de la session ; DOKUMENTREGEL_ROLLEN = master, chefin, teamleiter, verwaltung)' };
    }
    if (avant.anzahl < 2) return { statut: "FAIL", lu: avant, grund: "la section ne porte qu un seul regime : il n y a rien a basculer" };
    if (avant.gewaehlt < 0) return { statut: "FAIL", lu: avant, grund: "aucun des deux regimes n est coche : l ecran ne dit pas le regime en vigueur" };

    // L ecran offre le geste, la session en a le droit, et la recette n a pas
    // celui de le jouer. On le dit — avec ce qu il faudrait pour le jouer.
    return { statut: "BLOCKED", lu: {
      regimes: avant.labels,
      regime_in_kraft: avant.labels[avant.gewaehlt],
      regime_index: avant.gewaehlt,
      radios_gesperrt: avant.gesperrt,
      recht_da: true,
      gespielt: false,
      was_fehlt: "une maison d essai (ou une decision du pupitre) : la bascule ecrit sur le monde trouve",
    },
    grund: "geste NON joue, volontairement. La Sperrregel est le reglage de la maison entiere : elle ne peut pas se jouer sur un objet d essai, et une bascule "
      + "(a) laisse la maison en regime strict des que l aller sort en echec — aucun chemin de retour n est garanti ; "
      + "(b) envoie par dokumentRegelSetzen une cloche « nicht_planbar » a CHAQUE Mitarbeiter reel qui devient bloque, qu aucun retour ne reprend ; "
      + "(c) laisse deux lignes « dokumentregel_geaendert » au Verlauf de la maison. "
      + `L ecran EST la et le droit EST accorde (deux regimes lus : ${JSON.stringify(avant.labels)}, en vigueur : « ${avant.labels[avant.gewaehlt]} ») — `
      + "il manque une maison ou la bascule ne touche personne. Au pupitre de decider si ce geste se joue a la main, hors campagne." };
  },

  // ------------------------------------------------------------
  //  S81 · Stammdaten › le journal filtre — relire ses propres ecritures.
  //  Fiche : une LECTURE. `VerlaufView nurDomaenen={["verwaltung",
  //  "antraege","dateien"]}` — trois domaines, ceux ou la Verwaltung ecrit
  //  reellement, et aucun geste de correction.
  //
  //  LE BORD QUE LA FICHE NOMME EST LA PREUVE : le domaine « stammdaten »
  //  (le retrait d un Mitarbeiter, la Sperrregel) N APPARAIT PAS ici. Les
  //  gestes S80/S81 de ce lot viennent justement d ecrire dans « stammdaten »
  //  quelques minutes plus tot : leur ABSENCE dit que le filtre tient.
  //  On lit le domaine par son ICONE — 🗂️ verwaltung, 📨 antraege, 📎
  //  dateien (VerlaufView.jsx:67-71) — parce que le libelle, lui, est traduit.
  //
  //  UN JOURNAL VIDE N EST PAS UNE PREUVE. La condition d entree se contentait
  //  de `.vlf-zahl`, qui est rendu MEME A ZERO ENTREE (VerlaufView.jsx:488) —
  //  `.vlf-liste`, lui, ne nait qu avec un groupe de jour. Un filtre casse, un
  //  magasin verlauf illisible ou une liste de domaines vide donnaient donc
  //  anzahl:0, ikonen:[], fremde:[] — c est-a-dire PASS. Le geste exige
  //  desormais du CONTENU, et rend BLOCKED quand il n y en a pas : on ne
  //  conclut pas « le filtre tient » d un ecran qui ne montre rien.
  //  Et `stammdaten_sichtbar` n est plus AFFIRME, il est MESURE : le domaine
  //  « stammdaten » n a pas d icone au catalogue, `dIc` retombe donc sur « • »
  //  (VerlaufView.jsx:74) — une icone que le controle des etrangeres attrape
  //  deja — et son libelle sort en clair, ce que la seconde mesure relit.
  // ------------------------------------------------------------
  "verwaltung-eigener-verlauf": async (page, o) => {
    const nav = await zumStamm(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    // VerlaufView est chargee paresseusement (faul) : elle passe par son
    // squelette avant de rendre sa liste.
    const da = await bis(page, () => ({
      liste: !!document.querySelector(".vlf-liste"),
      zaehler: !!document.querySelector(".vlf-zahl"),
      skelett: !!document.querySelector(".vlf-skel"),
    }), null, (x) => !x.skelett && x.liste, 30);
    if (!da.ok) {
      const nur = da.lu && da.lu.zaehler && !da.lu.liste;
      return { statut: "BLOCKED", lu: da.lu,
        grund: nur
          ? "le journal filtre est bien rendu (.vlf-zahl) mais ne porte AUCUNE liste d entrees (.vlf-liste absent) : rien a mesurer, et un ecran vide ne prouve pas que le filtre a trois domaines tient"
          : 'aucun journal filtre sous l ecran Stammdaten en 30 s (ni .vlf-liste, ni .vlf-zahl) : la condition d affichage est view==="stamm" && !allow.includes("verlauf") && EIGENE_VERLAUF_DOMAENEN[drole]' };
    }
    const lu = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const eintraege = [...document.querySelectorAll(".vlf-liste .vlf-e")];
      const doms = eintraege.map((e) => n((e.querySelector(".vlf-dom") || {}).innerText));
      return {
        anzahl: eintraege.length,
        zaehler: n((document.querySelector(".vlf-zahl") || {}).innerText),
        domaenen: [...new Set(doms)],
        ikonen: [...new Set(doms.map((d) => (d.match(/^\S+/) || [""])[0]))],
        beispiele: eintraege.slice(0, 5).map((e) => n(e.innerText).slice(0, 140)),
        korrekturknopf: !!document.querySelector(".vlf-korr-akt"),
        filter: !!document.querySelector(".vlf-filter"),
      };
    });
    if (!lu.anzahl) {
      return { statut: "BLOCKED", lu,
        grund: "le journal filtre ne rend AUCUNE entree (.vlf-liste present, zero .vlf-e) : il n y a rien a juger. Un ecran vide satisferait n importe quel controle d absence — on ne conclut pas de la que le filtre a trois domaines tient" };
    }
    const ERLAUBT = ["🗂️", "🗂", "📨", "📎"];
    const fremde = lu.ikonen.filter((i) => i && !ERLAUBT.includes(i));
    if (fremde.length) {
      return { statut: "FAIL", lu: { ...lu, fremde },
        grund: `le journal filtre rend un domaine hors des trois permis (icones etrangeres : ${JSON.stringify(fremde)}) — EIGENE_VERLAUF_DOMAENEN.verwaltung = verwaltung, antraege, dateien` };
    }
    // MESURE, pas affirmation : le domaine stammdaten n a pas d icone au
    // catalogue (dIc retombe sur « • », deja pris par le controle ci-dessus),
    // et son libelle sort alors en clair — on relit les deux.
    const stammdatenSichtbar = lu.domaenen.some((d) => /stammdaten/i.test(d)) || lu.ikonen.includes("•");
    if (stammdatenSichtbar) {
      return { statut: "FAIL", lu: { ...lu, stammdaten_sichtbar: true },
        grund: `le journal filtre laisse passer une entree du domaine « stammdaten » (domaines lus : ${JSON.stringify(lu.domaenen)}) — EIGENE_VERLAUF_DOMAENEN.verwaltung ne porte que verwaltung, antraege, dateien` };
    }
    return { statut: "PASS", lu: { ...lu, stammdaten_sichtbar: false,
      bemerkung: `${lu.anzahl} entree(s) relue(s), toutes dans les trois domaines permis (icones : ${JSON.stringify(lu.ikonen)}) et aucune du domaine stammdaten : le filtre a trois domaines tient sur un journal qui n est PAS vide` } };
  },

  // ------------------------------------------------------------
  //  S81 · Dokumente & Scheine › « ＋ Typ » — creer un Dokumenttyp.
  //  Fiche : Name*, Kategorie, « Warnung (Tage vor Ablauf) » en texte libre
  //  avec son apercu « J-60 · J-30 · J-7 », case Pflicht ; puis
  //  dokumentTypSpeichern (nom obligatoire, categorie connue, pas de
  //  doublon), et une colonne de plus dans la matrice ÜBERSICHT.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-anlegen": async (page, o) => {
    const nav = await zuDokumente(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: nav.grund };
    const avant = await registerLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "la section du registre des Dokumenttypen est introuvable (ni [data-testid^=dokumenttyp-stufen-], ni un .sec-t contenant « DOKUMENTTYP »)" };
    if (!avant.hatPlusTyp) return { statut: "BLOCKED", lu: avant, grund: "le bouton « ＋ Typ » (.sec-h button.btn-ghost du registre) n est pas rendu" };

    const fait = await probeTypAnlegen(page, PROBE_TYP, "60, 30, 7");
    if (!fait.ok) return { statut: "FAIL", lu: { zeilen_vorher: avant.zeilen.length }, grund: fait.grund };

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: { name: fait.name }, grund: `apres rechargement, l ecran « Dokumente & Scheine » n est pas revenu : ${retour.grund}` };
    const nach = await registerLesen(page);
    const zeile = nach && nach.zeilen.find((z) => z.name === fait.name);
    if (!zeile) {
      return { statut: "FAIL", lu: { zeilen_vorher: avant.zeilen.length, zeilen_nachher: nach && nach.zeilen.length },
        grund: `le registre ne relit pas « ${fait.name} » apres rechargement : l ecriture n est pas partie` };
    }
    const ATTENDU = ["J-60", "J-30", "J-7"];
    if (JSON.stringify(zeile.stufen) !== JSON.stringify(ATTENDU)) {
      return { statut: "FAIL", lu: zeile,
        grund: `les paliers relus sont ${JSON.stringify(zeile.stufen)} au lieu de ${JSON.stringify(ATTENDU)} (warnungTageParsen : entiers, sans doublon, du plus large au plus serre)` };
    }
    // La colonne neuve dans la matrice ÜBERSICHT, que la fiche annonce.
    const spalte = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll("tr.vw-ma-zeile")];
      const t = zeilen.length ? zeilen[0].closest("table") : null;
      const kopf = t ? [...t.querySelectorAll("thead th")].map((th) => n(th.innerText).replace(/^[^\p{L}\p{N}]+/u, "")) : [];
      return { kopf_anzahl: kopf.length, spalte_da: kopf.includes(nom), ma_zeilen: zeilen.length };
    }, fait.name);
    return { statut: "PASS", lu: {
      name: fait.name, id: zeile.id, kategorie: zeile.kategorie, stufen: zeile.stufen, pflicht: zeile.pflicht,
      zeilen_vorher: avant.zeilen.length, zeilen_nachher: nach.zeilen.length,
      uebersicht: spalte, nach_neuladen: true, schreibungen: retour.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › « ⚠ Pflicht » — armer/desarmer.
  //  Fiche : un clic par bascule ; la porte relit l etat ECRIT au moment de
  //  l appel (n°402 : deux clics rapides font deux bascules nettes), et
  //  l ecran porte l etat enfonce par aria-pressed.
  //
  //  LE STATUT SE LIT DANS aria-pressed, JAMAIS DANS LE LIBELLE : le bouton
  //  qui PROPOSE la bascule porte le mot « Pflicht » dans son title dans les
  //  DEUX etats (« Pflicht — Klick hebt auf » / « Klick macht dieses Dokument
  //  zur Pflicht »). Chercher ce mot dans la ligne attraperait le bouton, pas
  //  l etat.
  //
  //  On joue les deux sens, puis on LAISSE LE TYPE DESARME : un Pflicht arme
  //  ferme toutes les fonctions de tous les hommes qui n ont pas la piece.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-pflicht": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Dokumenttyp d essai a basculer (on ne bascule jamais un type du catalogue : un Pflicht arme ferme la planification de toute la maison) : ${typ.grund}` };
    }
    const anfang = await zeileLesen(page, typ.name);
    if (!anfang.da) return { statut: "FAIL", lu: anfang, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!anfang.hatPflichtKnopf) return { statut: "BLOCKED", lu: anfang, grund: "la colonne « Pflicht (sperrt alles) » ne porte aucun bouton [aria-pressed] sur cette ligne" };

    if (!(await zeileKnopfKlicken(page, typ.name, "pflicht"))) {
      return { statut: "FAIL", lu: anfang, grund: "la bascule Pflicht n a pas pu etre cliquee (desactivee ou sans surface a l ecran)" };
    }
    const arme = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tr = z.closest("tr");
        const tds = [...tr.querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        const b = tr.querySelector("button[aria-pressed]");
        return { pressed: b ? b.getAttribute("aria-pressed") === "true" : null, label: b ? n(b.innerText) : null };
      }
      return { pressed: null, label: null };
    }, typ.name, (x) => x.pressed === !anfang.pressed, 25);
    if (!arme.ok) {
      return { statut: "FAIL", lu: { anfang, nach_erstem_klick: arme.lu },
        grund: `aria-pressed reste « ${arme.lu && arme.lu.pressed} » 25 s apres le premier clic · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    await warten(800);
    if (!(await zeileKnopfKlicken(page, typ.name, "pflicht"))) {
      return { statut: "FAIL", lu: { anfang, arme: arme.lu },
        grund: "la bascule Pflicht n a pas pu etre cliquee une seconde fois : LE TYPE D ESSAI RESTE ARME, le pupitre doit le desarmer" };
    }
    const zurueck = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tr = z.closest("tr");
        const tds = [...tr.querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        const b = tr.querySelector("button[aria-pressed]");
        return { pressed: b ? b.getAttribute("aria-pressed") === "true" : null, label: b ? n(b.innerText) : null };
      }
      return { pressed: null, label: null };
    }, typ.name, (x) => x.pressed === anfang.pressed, 25);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { anfang, arme: arme.lu, nach_zweitem_klick: zurueck.lu },
        grund: `le second clic ne ramene pas aria-pressed a « ${anfang.pressed} » en 25 s : LE TYPE D ESSAI RESTE ARME (n°402 : chaque clic relit pourtant l etat ecrit)` };
    }
    return { statut: "PASS", lu: {
      typ: typ.name, pressed_am_anfang: anfang.pressed,
      nach_erstem_klick: arme.lu, nach_zweitem_klick: zurueck.lu,
      zwei_klicks_zwei_wechsel: true,
      bemerkung: "le type d essai est laisse DESARME : un Pflicht arme fermerait toutes les fonctions de tous les hommes",
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › « Warnung (Tage vor Ablauf) ».
  //  Fiche : saisie libre « 60, 30, 7 », apercu live « J-60 · J-30 · J-7 »,
  //  normalisation par warnungTageParsen (entiers 1..3650, sans doublon, du
  //  plus large au plus serre), trace dediee quand seuls les paliers changent.
  //
  //  On pose un escalier DESORDONNE ET AVEC UN DOUBLON (« 10, 90, 45, 90 »)
  //  pour que la normalisation se VOIE au registre : trois marches, triees,
  //  et le doublon tombe.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-warnung": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a regler (on ne change pas l escalier d alerte d un type du catalogue) : ${typ.grund}` };
    const avant = await zeileLesen(page, typ.name);
    if (!avant.da) return { statut: "FAIL", lu: avant, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!avant.hatStift) return { statut: "BLOCKED", lu: avant, grund: "la ligne ne porte pas le bouton d edition « ✎ » (derniere cellule, button.linkbtn sans .del)" };

    if (!(await zeileKnopfKlicken(page, typ.name, "stift"))) {
      return { statut: "FAIL", lu: avant, grund: "le bouton « ✎ » n a pas pu etre clique (desactive ou sans surface a l ecran)" };
    }
    const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]") }), null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le formulaire d edition ne s ouvre pas ([data-testid=dokumenttyp-warnstufen] absent en 12 s)" };

    // ============================================================
    //  L ESCALIER VISE NE DOIT PAS ETRE CELUI QU ON TROUVE.
    //  Au rejeu, le type d essai porte deja « J-90 · J-45 · J-10 » — pose au
    //  tour precedent : l attente etait satisfaite des sa premiere lecture,
    //  avant que React ait traite « Speichern », et un enregistrement refuse
    //  rendait PASS. On choisit donc l escalier EN FONCTION de ce qui est la,
    //  et on exige que la ligne CHANGE.
    // ============================================================
    const A = { saisie: "10, 90, 45, 90", attendu: ["J-90", "J-45", "J-10"] };
    const B = { saisie: "8, 80, 40, 80", attendu: ["J-80", "J-40", "J-8"] };
    const schon = JSON.stringify(avant.stufen) === JSON.stringify(A.attendu);
    const SAISIE = schon ? B.saisie : A.saisie;
    const ATTENDU = schon ? B.attendu : A.attendu;
    if (JSON.stringify(avant.stufen) === JSON.stringify(ATTENDU)) {
      return { statut: "BLOCKED", lu: avant,
        grund: `la ligne porte deja ${JSON.stringify(ATTENDU)} avant toute saisie, et l autre escalier aussi : aucun des deux ne pourrait prouver que « Speichern » a ecrit` };
    }
    const pose = await page.evaluate((wert) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const f = document.querySelector(".kf-item.blau [data-testid=dokumenttyp-warnstufen]");
      if (!f) return false;
      f.scrollIntoView({ block: "center", behavior: "instant" });
      setze(f, wert);
      return true;
    }, SAISIE);
    if (!pose) return { statut: "FAIL", lu: avant, grund: "le champ « Warnung (Tage vor Ablauf) » n a pas accepte la saisie" };

    // L apercu LIVE, avant tout enregistrement : la fiche le nomme.
    const vorschau = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const hints = [...document.querySelectorAll(".kf-item.blau .hint")].map((h) => n(h.innerText));
      return { hints };
    }, null, (x) => x.hints.some((h) => ATTENDU.every((m) => h.includes(m))), 8);

    const speichern = await page.evaluate(() => {
      const b = document.querySelector(".kf-item.blau .kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!speichern) return { statut: "FAIL", lu: { vorschau: vorschau.lu }, grund: "le bouton « Speichern » du formulaire est absent ou desactive" };

    const nach = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')) {
        const tds = [...z.closest("tr").querySelectorAll("td")];
        const erste = tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
        if (erste !== n0) continue;
        return { stufen: [...z.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)), formOffen: !!document.querySelector(".kf-item.blau") };
      }
      return { stufen: null, formOffen: !!document.querySelector(".kf-item.blau") };
    }, typ.name,
    // Le CHANGEMENT, pas seulement l arrivee : l escalier vise a ete choisi
    // pour differer de celui qui etait la, et la lecture doit le voir bouger.
    (x) => JSON.stringify(x.stufen) === JSON.stringify(ATTENDU)
      && JSON.stringify(x.stufen) !== JSON.stringify(avant.stufen), 25);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { stufen_vorher: avant.stufen, gelesen: nach.lu, saisie: SAISIE, attendu: ATTENDU },
        grund: `le registre relit ${JSON.stringify(nach.lu && nach.lu.stufen)} au lieu de ${JSON.stringify(ATTENDU)} 25 s apres « Speichern » · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }
    return { statut: "PASS", lu: {
      typ: typ.name, stufen_vorher: avant.stufen, saisie: SAISIE,
      vorschau_live: vorschau.ok, vorschau_text: ((vorschau.lu && vorschau.lu.hints) || []).slice(0, 2),
      stufen_nachher: nach.lu.stufen, attendu: ATTENDU,
      normalisierung: `« ${SAISIE} » → ${ATTENDU.join(" · ")} : le doublon tombe, l escalier se trie du plus large au plus serre`,
      escalier_gewechselt: JSON.stringify(nach.lu.stufen) !== JSON.stringify(avant.stufen),
    } };
  },

  // ------------------------------------------------------------
  //  S82 · Dokumenttypen-Register › 🗑 supprimer et ↩ rendre un Dokumenttyp.
  //  Fiche : si des documents portent encore le type, une boite
  //  d INFORMATION et aucune saisie ; sinon frage() « Dokumenttyp löschen —
  //  warum? (Pflicht) » avec motif obligatoire, le type demenage dans
  //  dokumentTypenPapierkorb EN GARDANT SON ID, et « ↩ Wiederherstellen » le
  //  ramene avec un motif — pour VERWALTUNG_RUECKWEG_ROLLEN seulement.
  //
  //  On joue sur un type d essai DEDIE, jamais celui des autres gestes :
  //  ainsi ni l ordre du lauf ni un rejeu partiel ne se genent.
  //  LA PREUVE FINALE EST L ID : un type qui revient avec une autre Kennung
  //  ne serait plus retrouve par les documents deja saisis.
  // ------------------------------------------------------------
  "verwaltung-dokumenttyp-loeschen-retour": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP_KORB, "30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a supprimer (on ne supprime jamais un type du catalogue seme) : ${typ.grund}` };
    const avant = await zeileLesen(page, typ.name);
    if (!avant.da) return { statut: "FAIL", lu: avant, grund: `la ligne « ${typ.name} » n est pas au registre` };
    if (!avant.hatPapierkorb) return { statut: "BLOCKED", lu: avant, grund: "la ligne ne porte pas le bouton 🗑 (derniere cellule, button.linkbtn.del)" };

    if (!(await zeileKnopfKlicken(page, typ.name, "papierkorb"))) {
      return { statut: "FAIL", lu: avant, grund: "le bouton 🗑 n a pas pu etre clique (desactive ou sans surface a l ecran)" };
    }
    // ON REGARDE LA BOITE AVANT D Y REPONDRE. Si c est la boite d INFORMATION
    // (aucun champ de motif, aucun mot a retaper), l app a refuse le retrait
    // EN AMONT parce que des documents portent encore ce type — c est ce que
    // la fiche decrit, pas un defaut. On la referme et on rend BLOCKED.
    const vorLesung = await frageLesen(page);
    if (!vorLesung.ok) {
      return { statut: "FAIL", lu: null,
        grund: `la question « Dokumenttyp löschen — warum? (Pflicht) » ne s ouvre pas apres le clic sur 🗑 : ${vorLesung.grund}` };
    }
    if (!vorLesung.gelesen.grundFeld && !vorLesung.gelesen.wort) {
      await frageSchliessen(page);
      return { statut: "BLOCKED", lu: vorLesung.gelesen,
        grund: `la boite ouverte n est pas la question du retrait mais la boite d INFORMATION « ${vorLesung.gelesen.titel} » (aucune saisie, un seul bouton « ${vorLesung.gelesen.knopf} ») : des documents portent encore ce type et l app refuse le retrait AVANT de demander un motif — « ${vorLesung.gelesen.text} ». Le type d essai n a pas pu etre retire, donc ni rendu : le geste reste injouable tant que sa piece n est pas retiree du dossier` };
    }
    const boite = await frageBeantworten(page, { grund: "BE-Lauf : essai du retrait et du retour d un Dokumenttyp (bloc BE, verwaltung lot 1)" });
    if (!boite.ok) {
      return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: boite.gelesen || vorLesung.gelesen,
        grund: `la question « Dokumenttyp löschen — warum? (Pflicht) » n a pas abouti : ${boite.grund}` };
    }
    if (!boite.gelesen.grundFeld) {
      return { statut: "FAIL", lu: { vor_der_antwort: vorLesung.gelesen, beim_ausfuellen: boite.gelesen },
        grund: "la boite du retrait ne demande aucun motif alors que la fiche le declare obligatoire" };
    }

    const weg = await bis(page, (n0) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (tr) => {
        const tds = [...tr.querySelectorAll("td")];
        return tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
      };
      const imRegister = [...document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')]
        .some((z) => nom(z.closest("tr")) === n0);
      const korb = document.querySelector("details.vw-korb");
      // Un <details> ferme ne rend rien de cliquable : on l ouvre, comme une
      // main le ferait, avant de chercher le bouton du retour.
      if (korb && !korb.open) korb.open = true;
      const imKorb = korb ? [...korb.querySelectorAll("tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const zurueck = tr.querySelector('[data-testid^="dokumenttyp-zurueck-"]');
        return { name: nom(tr), grund: tds[3] ? n(tds[3].innerText) : null, entfernt: tds[2] ? n(tds[2].innerText) : null,
          id: zurueck ? String(zurueck.getAttribute("data-testid")).replace("dokumenttyp-zurueck-", "") : null };
      }) : [];
      return { imRegister, korbDa: !!korb, imKorb, n0 };
    }, typ.name, (x) => !x.imRegister && x.imKorb.some((k) => k.name === x.n0), 25);
    if (!weg.ok) {
      return { statut: "FAIL", lu: weg.lu,
        grund: `25 s apres la confirmation, « ${typ.name} » n est pas passe du registre a la corbeille (lu : ${JSON.stringify(weg.lu)}) · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }
    const imKorb = weg.lu.imKorb.find((k) => k.name === typ.name);
    if (!imKorb.id) {
      return { statut: "BLOCKED", lu: { korb: weg.lu.imKorb },
        grund: `le type EST a la corbeille, mais aucun bouton « ↩ Wiederherstellen » ([data-testid=dokumenttyp-zurueck-…]) n y est rendu : le retour est reserve a VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung) et la session ne porte pas ce role — le type d essai RESTE en corbeille` };
    }

    const clicRetour = await page.evaluate((id) => {
      const korb = document.querySelector("details.vw-korb");
      if (korb && !korb.open) korb.open = true;
      const b = document.querySelector(`[data-testid="dokumenttyp-zurueck-${id}"]`);
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    }, imKorb.id);
    if (!clicRetour) {
      return { statut: "FAIL", lu: { korb: weg.lu.imKorb },
        grund: "le bouton « ↩ Wiederherstellen » n a pas pu etre clique (desactive ou sans surface a l ecran) — le type d essai reste en corbeille" };
    }
    const boite2 = await frageBeantworten(page, { grund: "BE-Lauf : retour du Dokumenttyp d essai, le registre doit le retrouver avec la meme Kennung" });
    if (!boite2.ok) return { statut: "FAIL", lu: { korb: imKorb, boite: boite2.gelesen }, grund: `la question du retour n a pas abouti : ${boite2.grund}` };

    const retour = await bis(page, (arg) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (tr) => {
        const tds = [...tr.querySelectorAll("td")];
        return tds[0] ? n(String(tds[0].innerText || "").split("\n")[0]).replace(/^[^\p{L}\p{N}]+/u, "") : "";
      };
      const treffer = [...document.querySelectorAll('[data-testid^="dokumenttyp-stufen-"]')]
        .find((z) => nom(z.closest("tr")) === arg.nom);
      const korb = document.querySelector("details.vw-korb");
      const nochImKorb = korb ? [...korb.querySelectorAll('[data-testid^="dokumenttyp-zurueck-"]')]
        .some((b) => String(b.getAttribute("data-testid")).endsWith(arg.id)) : false;
      return { imRegister: !!treffer,
        id: treffer ? String(treffer.getAttribute("data-testid")).replace("dokumenttyp-stufen-", "") : null,
        nochImKorb };
    }, { nom: typ.name, id: imKorb.id }, (x) => x.imRegister && !x.nochImKorb, 25);
    if (!retour.ok) {
      return { statut: "FAIL", lu: { korb: imKorb, gelesen: retour.lu },
        grund: `25 s apres le retour, « ${typ.name} » n est pas revenu au registre, ou il reste aussi en corbeille (lu : ${JSON.stringify(retour.lu)}) · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }
    const selbeKennung = retour.lu.id === imKorb.id;
    return { statut: selbeKennung ? "PASS" : "FAIL", lu: {
      typ: typ.name, id_vor_dem_loeschen: avant.id, id_im_korb: imKorb.id, id_nach_dem_retour: retour.lu.id,
      korb_grund: imKorb.grund, korb_entfernt: imKorb.entfernt,
      frage_loeschen: boite.gelesen, frage_retour: boite2.gelesen, selbe_kennung: selbeKennung,
    }, grund: selbeKennung ? undefined
      : `le type revient avec une AUTRE Kennung (${imKorb.id} → ${retour.lu.id}) : les documents deja saisis ne le retrouveraient pas` };
  },

  // ------------------------------------------------------------
  //  S83 · Unterlagenkasten › « Funktionen bearbeiten ».
  //  Fiche : « 🧩 Funktionen: … · ✎ bearbeiten », un champ
  //  « Komma-getrennt », puis funktionenSetzen qui REMPLACE la liste et
  //  trace funktionen_gesetzt avec l avant et l apres. Champ libre : aucune
  //  validation de format.
  //
  //  ON JOUE SUR LE MITARBEITER D ESSAI : retirer « 150 SA » a un homme du
  //  monde le sortirait de ses Schichten (funktionenVon → maPlanbar).
  // ------------------------------------------------------------
  "verwaltung-funktionen": async (page, o) => {
    const ma = await probeMitarbeiterSicherstellen(page, o);
    if (!ma.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Mitarbeiter d essai a qui poser des Funktionen (on ne touche pas au registre de terrain d un homme du monde) : ${ma.grund}` };
    }
    // VERROU DUR AVANT UNE ECRITURE QUI SORT UN HOMME DE SES SCHICHTEN.
    // `funktionenSetzen` REMPLACE la liste : retirer « 150 SA » a un homme du
    // monde le rend non planbar (funktionenVon → maPlanbar). On n ecrit que
    // sur une fiche qui porte notre marque.
    if (!String(ma.name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name: ma.name },
        grund: `la fiche retenue s appelle « ${ma.name} » et ne commence pas par « ${PROBE_MA} » : funktionenSetzen REMPLACE le registre de terrain, et ne se joue jamais sur un homme du monde` };
    }
    const offen = await kastenOeffnen(page, o, ma.name);
    if (!offen.ok) return { statut: "BLOCKED", lu: offen, grund: offen.grund };
    const avant = await kastenLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "l Unterlagenkasten n est pas rendu (aucun select.inp.w-text dans un .sec-h .sec-act)" };

    const ouvrir = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const zeile = sec && sec.querySelector(".sec-b .kf-item-z");
      const b = zeile && zeile.querySelector("button.linkbtn");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    if (!ouvrir) return { statut: "BLOCKED", lu: avant, grund: "la ligne « 🧩 Funktionen » ne porte pas le bouton « ✎ bearbeiten » (.kf-item-z button.linkbtn)" };
    const form = await bis(page, () => ({ offen: !!document.querySelector(".kf-lt-form input.inp") }), null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le champ « Funktionen (Komma-getrennt) » ne s ouvre pas (.kf-lt-form input.inp absent en 12 s)" };

    // ============================================================
    //  UNE VALEUR QUI NE PEUT PAS PREEXISTER.
    //
    //  `probeMitarbeiterSicherstellen` REUTILISE la fiche d essai d un lauf
    //  precedent. Cette fiche porte deja « 100 SI · 325 BÜP », ecrit au tour
    //  d avant : au deuxieme lauf, l attente etait satisfaite des sa premiere
    //  lecture — avant meme que React ait traite le clic sur « Speichern » —
    //  et la relecture apres rechargement l etait aussi. Un funktionenSetzen
    //  refuse (porte, file retenue, toast « ⛔ Nicht gesendet ») rendait PASS.
    //  On ajoute donc une marque du LAUF, on refuse d avancer si elle est
    //  deja la, et on exige que la ligne CHANGE.
    // ============================================================
    const MARKE = "BE-" + Date.now().toString(36);
    const LISTE = `100 SI, 325 BÜP, ${MARKE}`;
    const vorherZeile = avant.funktionenZeile || "";
    if (vorherZeile.includes(MARKE)) {
      return { statut: "BLOCKED", lu: { vorher: vorherZeile, marke: MARKE },
        grund: `la ligne des Funktionen porte DEJA la marque « ${MARKE} » avant toute ecriture : impossible de distinguer ce que ce lauf ecrit de ce qu il a trouve` };
    }
    const pose = await page.evaluate((wert) => {
      const setze = (el, w) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const f = document.querySelector(".kf-lt-form input.inp");
      if (!f) return false;
      f.scrollIntoView({ block: "center", behavior: "instant" });
      setze(f, wert);
      return true;
    }, LISTE);
    if (!pose) return { statut: "FAIL", lu: avant, grund: "le champ des Funktionen n a pas accepte la saisie" };
    await warten(300);

    const speichern = await page.evaluate(() => {
      const b = document.querySelector(".kf-lt-form .kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!speichern) return { statut: "FAIL", lu: avant, grund: "le bouton « Speichern » des Funktionen est absent ou desactive" };

    const nach = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const zeile = sec && sec.querySelector(".sec-b .kf-item-z");
      return { text: zeile ? n(zeile.innerText) : null,
        lage: sec ? [...sec.querySelectorAll('[data-testid="funktions-lage"] .kf-item')].map((k) => n(k.innerText).slice(0, 160)) : [],
        formOffen: !!document.querySelector(".kf-lt-form input.inp") };
    }, null,
    // La marque n existait dans AUCUN monde avant cette seconde : elle ne peut
    // pas venir du tour precedent, et `x.text !== vorherZeile` interdit qu une
    // lecture d avant le clic satisfasse l attente.
    (x) => !!x.text && x.text !== vorherZeile && x.text.includes(MARKE)
      && x.text.includes("100 SI") && x.text.includes("325 B"), 25);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { vorher: vorherZeile, gelesen: nach.lu, saisie: LISTE, marke: MARKE },
        grund: `la ligne des Funktionen ne CHANGE pas pour porter « 100 SI », « 325 BÜP » et la marque « ${MARKE} » 25 s apres « Speichern » (lue avant : « ${vorherZeile} ») · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l ecran « Dokumente & Scheine » n est pas revenu : ${retour.grund}` };
    const wieder = await kastenOeffnen(page, o, ma.name);
    if (!wieder.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l Unterlagenkasten de « ${ma.name} » ne se rouvre pas : ${wieder.grund}` };
    const endgueltig = await kastenLesen(page);
    const zeileOk = endgueltig && endgueltig.funktionenZeile
      && endgueltig.funktionenZeile.includes(MARKE)
      && endgueltig.funktionenZeile.includes("100 SI") && endgueltig.funktionenZeile.includes("325 B");
    if (!zeileOk) {
      return { statut: "FAIL", lu: { vor_neuladen: nach.lu.text, nach_neuladen: endgueltig && endgueltig.funktionenZeile, marke: MARKE },
        grund: `apres rechargement, la ligne des Funktionen ne porte pas la liste posee avec sa marque « ${MARKE} » : l ecriture n est pas partie` };
    }
    return { statut: "PASS", lu: {
      mitarbeiter: ma.name, vorher: vorherZeile, saisie: LISTE, marke_des_laufs: MARKE,
      nachher: endgueltig.funktionenZeile, zeile_hat_sich_geaendert: endgueltig.funktionenZeile !== vorherZeile,
      lage: endgueltig.lage,
      nach_neuladen: true, schreibungen: retour.schreibungen,
    } };
  },

  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  S83 · Unterlagenkasten › « ＋ Dokument hinzufügen » — deposer une piece.
  //  Fiche : le Mitarbeiter doit avoir ete CHOISI (S21 : plus aucune
  //  preselection), le type aussi — sinon « Bitte das Pflichtfeld ausfüllen :
  //  Dokumenttyp » et RIEN n est ecrit. Puis Dokumenttyp*, Ausgestellt am,
  //  Ablaufdatum (vide = unbefristet), Notiz ; la piece nait « ungeprueft ».
  //
  //  ON JOUE LES DEUX BORDS : d abord le refus sans type (la piece ne doit
  //  PAS naitre), ensuite le depot complet, relu apres rechargement.
  //
  //  TROIS CHOSES ONT CHANGE ICI, ET AUCUNE N EST COSMETIQUE.
  //
  //  ① CHAQUE VISEE EST CADREE SUR SA SECTION. `document.querySelector` rend
  //     le PREMIER du document, et `<DokumentTypen>` (le registre, avec son
  //     propre `.kf-item.blau .fp-form`) est rendu AVANT l Unterlagenkasten
  //     dans DokumenteTab (VerwaltungBereich.jsx:235-262). Tant que le
  //     formulaire du registre reste ouvert — et une sauvegarde qui jette n
  //     atteint jamais son `setForm(null)` (l.396-400) — toutes les visees du
  //     geste tombaient sur LUI : le clic « sans type » du bord ① pressait le
  //     « Speichern » du DOKUMENTTYP, et le bord ② cherchait le nom du type
  //     dans la liste des CATEGORIES. On part donc du select du Mitarbeiter,
  //     on remonte a sa `section.sec`, et on ne cherche que dedans — avec un
  //     refus prealable si un `.kf-item.blau` traine HORS de cette section.
  //
  //  ② LE COMPTE SE TRANCHE. « une carte dont le titre contient le nom du
  //     type existe » etait vrai AVANT le clic au rejeu : le geste n est pas
  //     idempotent, rien ne retire la piece du tour precedent. Les deux
  //     comptes etaient calcules, rapportes, et jamais compares. On exige une
  //     piece DE PLUS, et surtout une NOTIZ qui porte la marque de ce lauf —
  //     le seul texte que la recette controle et que le tour d avant ne peut
  //     pas avoir laisse.
  //
  //  ③ LES DATES NE SE COMPARENT PLUS COMME DES CHAINES. La carte rend
  //     `tag(iso)` → `dateLabel` → `toLocaleDateString(activeLocale(),
  //     {year:"2-digit"})` : « 01.10.26 », jamais « 01.10.2026 ». Le controle
  //     litteral d hier etait donc faux A TOUS LES COUPS, et le geste rendait
  //     systematiquement FAIL apres avoir pourtant depose la piece et l avoir
  //     retrouvee. On extrait les deux dates par un motif tolerant — l ordre
  //     et le separateur suivent la langue du poste — on normalise l annee a
  //     quatre chiffres, et on compare aux ISO posees.
  // ------------------------------------------------------------
  "verwaltung-dokument-hinzufuegen": async (page, o) => {
    const typ = await probeTypSicherstellen(page, o, PROBE_TYP, "60, 30, 7");
    if (!typ.ok) return { statut: "BLOCKED", lu: null, grund: `aucun Dokumenttyp d essai a deposer : ${typ.grund}` };
    const ma = await probeMitarbeiterSicherstellen(page, o);
    if (!ma.ok) {
      return { statut: "BLOCKED", lu: null,
        grund: `aucun Mitarbeiter d essai sur le dossier duquel deposer (on ne depose pas une piece d essai dans la Personalakte d un homme du monde) : ${ma.grund}` };
    }
    // Verrou dur : `dokumentSpeichern({...form, mitarbeiterId: maId})` ecrit
    // dans une Personalakte. Jamais celle d un homme du monde.
    if (!String(ma.name || "").startsWith(PROBE_MA)) {
      return { statut: "BLOCKED", lu: { name: ma.name },
        grund: `la fiche retenue s appelle « ${ma.name} » et ne commence pas par « ${PROBE_MA} » : une piece d essai ne se depose pas dans la Personalakte d un homme du monde` };
    }
    const offen = await kastenOeffnen(page, o, ma.name);
    if (!offen.ok) return { statut: "BLOCKED", lu: offen, grund: offen.grund };
    const avant = await kastenLesen(page);
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "l Unterlagenkasten n est pas rendu" };
    if (!avant.hatPlusDokument) return { statut: "BLOCKED", lu: avant, grund: "le bouton « ＋ Dokument hinzufügen » (.sec-b .kf-lt-akt button.btn-ghost.sm) n est pas rendu" };

    // ① LE CADRE. Un formulaire bleu ouvert ailleurs sur l ecran — celui du
    // registre des Dokumenttypen, le plus souvent — capterait toutes les
    // visees globales. On refuse d avancer plutot que d ecrire chez lui.
    const fremdesFormular = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      if (!sec) return { ok: false, grund: "kein_kasten" };
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const fremde = [...document.querySelectorAll(".kf-item.blau")].filter((f) => !sec.contains(f));
      return { ok: true, anzahl: fremde.length,
        abschnitte: fremde.map((f) => {
          const s2 = f.closest("section.sec");
          return n(((s2 && s2.querySelector(".sec-t")) || {}).innerText);
        }) };
    });
    if (!fremdesFormular.ok) return { statut: "BLOCKED", lu: fremdesFormular, grund: "l Unterlagenkasten n est pas rendu (aucun select.inp.w-text dans un .sec-h .sec-act)" };
    if (fremdesFormular.anzahl) {
      return { statut: "BLOCKED", lu: fremdesFormular,
        grund: `${fremdesFormular.anzahl} formulaire(s) « .kf-item.blau » sont ouverts HORS de l Unterlagenkasten (section(s) : ${JSON.stringify(fremdesFormular.abschnitte)}) — le registre des Dokumenttypen precede l Unterlagenkasten dans le document, et un « Speichern » vise globalement ecrirait chez lui. Le pupitre doit refermer ce formulaire` };
    }

    const ouvrir = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const akt = [...sec.querySelectorAll(".sec-b .kf-lt-akt")].find((a) => !a.closest(".kf-lt-form") && !a.closest(".kf-item"));
      const b = akt && akt.querySelector("button.btn-ghost.sm");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    if (!ouvrir) return { statut: "BLOCKED", lu: avant, grund: "le bouton « ＋ Dokument hinzufügen » n a pas pu etre clique" };
    // Le formulaire est cherche DANS la section, jamais dans le document.
    const form = await bis(page, () => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      return { offen: !!(sec && sec.querySelector(".sec-b .kf-item.blau .fp-form select.inp")) };
    }, null, (x) => x.offen, 12);
    if (!form.ok) return { statut: "FAIL", lu: avant, grund: "le formulaire du depot ne s ouvre pas (.kf-item.blau .fp-form select.inp absent de l Unterlagenkasten en 12 s)" };

    // ① LE BORD : « Speichern » sans type choisi ne doit RIEN ecrire.
    const sansTyp = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const b = sec && sec.querySelector(".sec-b .kf-item.blau .kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      b.click(); return true;
    });
    let refus = null;
    if (sansTyp) {
      await warten(1200);
      const zwischen = await kastenLesen(page);
      refus = { toasts: await letzteToasts(page),
        form_noch_offen: !!(zwischen && zwischen.formOffen),
        dokumente: zwischen ? zwischen.dokumente.length : null };
      if (zwischen && zwischen.dokumente.length !== avant.dokumente.length) {
        return { statut: "FAIL", lu: { vorher: avant.dokumente.length, nachher: zwischen.dokumente.length, refus },
          grund: "un « Speichern » SANS Dokumenttyp a quand meme cree une piece : la garde de S21 (« Bitte das Pflichtfeld ausfüllen : Dokumenttyp ») ne tient pas" };
      }
    }

    // ② LE DEPOT COMPLET. La Notiz porte la marque de CE lauf : c est le seul
    // texte de la carte qu un tour precedent ne peut pas avoir laisse.
    const AUSGESTELLT = "2026-10-01", ABLAUF = "2027-06-30";
    const MARKE = "BE-Lauf " + Date.now().toString(36);
    const traegtMarke = (d, marke) => `${d && d.texte} ${d && d.notiz}`.includes(marke);
    if (avant.dokumente.some((d) => traegtMarke(d, MARKE))) {
      return { statut: "BLOCKED", lu: { marke: MARKE },
        grund: `une piece du dossier porte DEJA la marque « ${MARKE} » avant tout depot : impossible de distinguer ce que ce lauf ecrit de ce qu il a trouve` };
    }
    const rempli = await page.evaluate(({ nom, von, bisIso, marke }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const setze = (el, w) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
          : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const s0 = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = s0 && s0.closest("section.sec");
      const f = sec && sec.querySelector(".sec-b .kf-item.blau .fp-form");
      if (!f) return { ok: false, grund: "le formulaire du depot a disparu de l Unterlagenkasten" };
      const sel = f.querySelector("select.inp");
      if (!sel) return { ok: false, grund: "le formulaire n a pas de selecteur de Dokumenttyp" };
      const opt = [...sel.options].find((oo) => n(oo.text).replace(/\s*🔒$/, "") === nom);
      if (!opt) return { ok: false, grund: `le type « ${nom} » n est pas dans la liste du formulaire`, optionen: [...sel.options].map((oo) => n(oo.text)).slice(0, 30) };
      setze(sel, opt.value);
      const daten = [...f.querySelectorAll('input[type="date"]')];
      if (daten[0]) setze(daten[0], von);
      if (daten[1]) setze(daten[1], bisIso);
      const ta = f.querySelector("textarea.inp");
      if (!ta) return { ok: false, grund: "le formulaire n a pas de champ Notiz (textarea.inp) : la marque du lauf ne peut pas etre posee" };
      setze(ta, `${marke} · piece d essai du bloc BE (verwaltung lot 1)`);
      return { ok: true, typId: opt.value, datumsfelder: daten.length };
    }, { nom: typ.name, von: AUSGESTELLT, bisIso: ABLAUF, marke: MARKE });
    if (!rempli.ok) return { statut: "FAIL", lu: { refus, rempli }, grund: rempli.grund };
    await warten(500);

    const speichern = await page.evaluate(() => {
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const b = sec && sec.querySelector(".sec-b .kf-item.blau .kf-lt-akt .btn-prim");
      if (!b) return { ok: false, grund: "le bouton « Speichern » du formulaire de depot est absent" };
      if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est desactive (la garde dokBusy est encore levee)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton « Speichern » n a aucune surface a l ecran" };
      b.click(); return { ok: true };
    });
    if (!speichern.ok) return { statut: "FAIL", lu: { refus }, grund: speichern.grund };

    // L attente porte sur la MARQUE, pas sur le nom du type : une carte du
    // tour precedent porte deja ce nom-la.
    const nach = await bis(page, (arg) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector("section.sec .sec-h .sec-act select.inp.w-text");
      const sec = sel && sel.closest("section.sec");
      const karten = sec ? [...sec.querySelectorAll(".kf-liste")]
        .filter((l) => l.getAttribute("data-testid") !== "funktions-lage" && !l.closest("details"))
        .flatMap((l) => [...l.querySelectorAll(":scope > .kf-item")]) : [];
      const meine = karten.find((k) => n(k.innerText).includes(arg.marke));
      return { anzahl: karten.length, da: !!meine,
        titel: meine ? n(((meine.querySelector(".kf-item-t")) || {}).innerText) : null,
        zeilen: meine ? [...meine.querySelectorAll(".kf-item-z")].map((z) => n(z.innerText)).join(" | ") : null,
        chips: meine ? [...meine.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)) : [] };
    }, { marke: MARKE }, (x) => x.da, 25);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { refus, gelesen: nach.lu, marke: MARKE },
        grund: `le dossier ne relit aucune piece portant la marque « ${MARKE} » 25 s apres « Speichern » · toasts : ${JSON.stringify(await letzteToasts(page))}` };
    }

    const retour = await neuLaden(page, o, "dokumente");
    if (!retour.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l ecran n est pas revenu : ${retour.grund}` };
    const wieder = await kastenOeffnen(page, o, ma.name);
    if (!wieder.ok) return { statut: "FAIL", lu: nach.lu, grund: `apres rechargement, l Unterlagenkasten de « ${ma.name} » ne se rouvre pas : ${wieder.grund}` };
    const endgueltig = await kastenLesen(page);
    const karte = endgueltig && endgueltig.dokumente.find((d) => traegtMarke(d, MARKE));
    if (!karte) {
      return { statut: "FAIL", lu: { vor_neuladen: nach.lu, nach_neuladen: endgueltig && endgueltig.dokumente, marke: MARKE },
        grund: `aucune piece du dossier ne porte la marque « ${MARKE} » apres rechargement : l ecriture n est pas partie` };
    }
    if (!karte.titel.includes(typ.name)) {
      return { statut: "FAIL", lu: { karte, erwarteter_typ: typ.name },
        grund: `la piece deposee porte le titre « ${karte.titel} » : ce n est pas le Dokumenttyp « ${typ.name} » choisi au formulaire` };
    }
    // LE COMPTE SE TRANCHE : une piece de plus, pas « au moins une ».
    if (endgueltig.dokumente.length !== avant.dokumente.length + 1) {
      return { statut: "FAIL", lu: { dokumente_vorher: avant.dokumente.length, dokumente_nachher: endgueltig.dokumente.length, karte },
        grund: `le dossier passe de ${avant.dokumente.length} a ${endgueltig.dokumente.length} pieces : le depot en a ecrit ${endgueltig.dokumente.length - avant.dokumente.length} au lieu d une` };
    }

    // LES DATES, EXTRAITES PUIS NORMALISEES — jamais comparees comme chaines.
    const datenGelesen = [...String(karte.texte || "").matchAll(/(\d{1,4})[.\/-](\d{1,2})[.\/-](\d{1,4})/g)]
      .map((m) => {
        const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]);
        // Une locale peut rendre AAAA-MM-JJ aussi bien que JJ.MM.AA.
        const [tag, monat, jahrRoh] = a > 31 ? [c, b, a] : [a, b, c];
        const jahr = jahrRoh < 100 ? 2000 + jahrRoh : jahrRoh;
        return `${jahr}-${String(monat).padStart(2, "0")}-${String(tag).padStart(2, "0")}`;
      });
    const datenOk = datenGelesen.includes(AUSGESTELLT) && datenGelesen.includes(ABLAUF);
    if (!datenOk) {
      return { statut: "FAIL", lu: { karte: karte.texte, normalisiert: datenGelesen, attendu: [AUSGESTELLT, ABLAUF] },
        grund: `la carte de la piece ne porte pas les deux dates posees : dates lues puis normalisees ${JSON.stringify(datenGelesen)}, attendues ${JSON.stringify([AUSGESTELLT, ABLAUF])} (l ecran les rend par dateLabel, annee sur DEUX chiffres et ordre selon la langue du poste)` };
    }
    return { statut: "PASS", lu: {
      mitarbeiter: ma.name, typ: typ.name, marke_des_laufs: MARKE,
      ausgestellt: AUSGESTELLT, ablauf: ABLAUF, daten_normalisiert: datenGelesen,
      refus_ohne_typ: refus, karte_titel: karte.titel, karte: karte.texte,
      karte_notiz: karte.notiz, chips: nach.lu.chips,
      dokumente_vorher: avant.dokumente.length, dokumente_nachher: endgueltig.dokumente.length,
      genau_eine_mehr: true,
      nach_neuladen: true, schreibungen: retour.schreibungen,
    } };
  },
};
