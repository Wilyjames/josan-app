// ============================================================
//  BLOC BE · verwaltung · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste —
//  ou quand le jouer detruirait un objet du monde.
//
//   S83  verwaltung-dokument-pruefen  Unterlagenkasten › « ✓ geprüft / ? unklar / ✕ ungültig » — le contrôle
//   S84  verwaltung-dokument-entfernen-retour  Unterlagenkasten › 🗑 retirer et ↩ rendre un document
//   S84  verwaltung-dokument-endgueltig  Archivierte Dokumente › « 🗑 Endgültig löschen » — la purge Art. 17 DSGVO
//   S84  verwaltung-radare-dokumente  Dokumente & Scheine › les deux radars — « Wer ist nicht planbar » / « Läuft demnächst ab »
//   S85  verwaltung-schulung-anlegen  Schulungen › « ＋ Schulung »
//   S85  verwaltung-schulung-bezahlt  Schulungen › « ⏳ offen — bezahlt? » — marquer réglé
//   S85  verwaltung-schulung-loeschen-retour  Schulungen › 🗑 entfernen et ↩ wiederherstellen
//   S86  verwaltung-urlaub-vorlage  Urlaub-Verwaltung › « 📤 Vorlage hochladen » — le formulaire officiel
//   S86  verwaltung-urlaubskonto-bearbeiten  Urlaub-Verwaltung › « ✎ bearbeiten » — corriger le compte de congés
//   S86  verwaltung-verfall-aufheben  Urlaub-Verwaltung › « ↩ Verfall aufheben » — démentir une péremption
// ============================================================
//
//  CE QUE CE LOT S INTERDIT, ET CE QU IL REND A LA PLACE.
//
//  LA REGLE (ordre de Wilfrid du 13.09, « ne pas effacer les donnees de
//  test »). Le staging porte la campagne VT2609 : quinze Mitarbeiter, sept
//  Baustellen, des Schichten, des Nachweise, des decisions de paie. Une
//  recette a le droit de defaire CE QU ELLE A FABRIQUE ELLE-MEME, sous une
//  marque qui n appartient qu a elle. Elle n a PAS le droit de supprimer,
//  ecraser, defaire ou rouvrir un objet TROUVE — ni pour jouer la fonction,
//  ni pour se fabriquer une precondition. Quand la fonction elle-meme
//  detruirait un objet trouve, le geste rend BLOCKED en NOMMANT ce qui
//  manquerait pour le jouer sans degat. Un BLOCKED honnete vaut mieux qu un
//  vert paye par une donnee detruite.
//
//  DEUX GESTES SONT DONC BLOCKED PAR CONSTRUCTION, ET NON PAR ACCIDENT :
//   · `verwaltung-urlaub-vorlage`. La porte `urlaubVorlageSetzen`
//     (repository.js l.1988) garde UN SEUL modele : `{ ...S, urlaubVorlage:
//     neu }`. Televerser le PNG de la recette effacerait le formulaire
//     officiel de demande de conge de TOUTE la maison, et l ecran n expose
//     que le `fname` de l ancien — jamais son `fileId`, donc aucun retour
//     n est possible depuis le navigateur. Le geste lit l ecran et s arrete
//     la. (Avant le 17.09 il televersait pour de bon, et rendait PASS.)
//   · `verwaltung-urlaubskonto-bearbeiten` quand l Anspruch du compte vient
//     du CONTRAT. `start(m)` prerempli le champ avec le droit derive et
//     envoie `basis.anspruch = ""` ; `urlaubSpeichern` (l.1633) fait
//     « `const b = zahlOderNull(basis[name]); if (b == null) return saisie` » :
//     la valeur derivee est alors MATERIALISEE en saisie manuelle, et
//     `urlaubAnspruchAnzeige` (logic.js l.960) cesse pour toujours de dire
//     « (aus Vertrag) ». Le geste ne se joue donc que sur une ligne dont
//     l Anspruch est DEJA saisi a la main — la cellule le dit sans un mot
//     traduit : son attribut `title` est vide dans ce cas, rempli dans
//     l autre (VerwaltungBereich.jsx l.1515).
//
//  ET UN TROISIEME REPOSE CE QU IL A RETIRE, ET LE PROUVE :
//   · `verwaltung-verfall-aufheben` retire la marque `uebertragVerfallGebucht`
//     de l annee, qui est un objet du monde. Elle se repose par le montage de
//     `UrlaubTab` (useEffect, VerwaltungBereich.jsx l.1269-1287, garde
//     `isoDay(now) < <jahr>-03-30` — nous sommes apres). ATTENTION : cet effet
//     depend de `[vw.urlaubKonto]`, que le retour de la marque ne change PAS
//     (TanStack Query partage la structure : la reference du sous-objet
//     survit au refetch). Attendre sur place ne le declenche donc pas — il
//     faut REMONTER l onglet. Le geste quitte l ecran, revient, et n accorde
//     PASS que si le bandeau est de nouveau la. Sinon il rend FAIL en disant
//     que la marque est a rebooker a la main. Le rebooking ecrit une ligne
//     `urlaub_uebertrag_verfallen` neuve au Verlauf : c est le prix du geste,
//     il est nomme dans `lu`, il n est pas cache.
//
//  CE QUE LE LOT FABRIQUE, ET CE QU IL EN FAIT ENSUITE.
//
//  1) LES PRECONDITIONS SE FABRIQUENT A L ECRAN, ET LE LOT LES REPREND.
//     « Prüfen », « entfernen », « wiederherstellen » et « endgültig löschen »
//     exigent tous un DOCUMENT. Le lot n en emprunte AUCUN au monde joue : il
//     en depose un a lui, sur M15, avec une NOTIZ qui le nomme
//     (`VT2609-BE-DOK`). CHAQUE geste documentaire le purge ensuite dans un
//     `finally` — archiver, puis « Endgültig löschen » — de sorte qu un rejeu
//     partiel (`--anker`) ou un echec en cours de route ne laisse pas une
//     piece de la recette sur la Personalakte d un homme reel. Le nettoyage
//     ne part que sur la piece que CE geste a deposee, il exige UN SEUL
//     identifiant neuf dans la corbeille, et il verifie que la ligne neuve
//     porte bien le TYPE depose ; a la moindre ambiguite il s abstient et le
//     dit dans `lu.aufraeumen`.
//
//  2) LE TYPE DU DOCUMENT NE SE PREND PLUS « AU PREMIER VENU ». Le catalogue
//     porte des types `pflicht` et des types qui sont `Voraussetzung` pour des
//     fonctions : un document non geprüft d un tel type rend l homme NICHT
//     PLANBAR et bloque sa paie (fiche S83 : « un document non geprüft bloque
//     maPlanbar exactement comme un document expire »). Le lot lit donc le
//     registre « 🗂️ » et ne retient qu un type qui ne ferme PERSONNE : ni la
//     bascule Pflicht (`button[aria-pressed="true"]`, non traduit), ni la
//     ligne `[data-testid="dokumenttyp-funktionen-<id>"]`, ni le 🔒 medical.
//     Si le catalogue n en offre aucun, les gestes documentaires rendent
//     BLOCKED — ils ne ferment pas un homme pour se donner un vert.
//
//  3) LA SCHULUNG DE LA RECETTE : une seule, sur M15, du 15 au 16.12.2026 —
//     hors des quatorze jours de la campagne, donc elle ne rend personne
//     « nicht planbar » sur un jour deja joue — et a 0,00 € en cout GENERAL,
//     donc elle ne charge aucun chantier ni aucune rentabilite.
//     `verwaltung-schulung-anlegen` RETIRE la sienne quand elle est deja la et
//     la recree pour de bon : un PASS ne se donne pas a un geste qui n a pas
//     eu lieu. Prix a payer, et il est dit : aucun ecran ne purge une Schulung
//     retiree, donc le « Papierkorb — entfernte Schulungen » gagne une entree
//     de la recette a chaque rejeu (theme `VT2609 BE Probe Schulung`, 0,00 €).
//     Le pupitre peut les laisser ou les vider a la main ; elles ne bloquent
//     ni planning ni paie.
//
//  4) L IDENTITE D UNE PIECE ARCHIVEE SE PREND PAR SON ID, ET SE CORROBORE.
//     La corbeille des documents rend `data-archiv=<id>` et son bouton de
//     retour `data-testid="dok-zurueck-<id>"` ; celle des Schulungen rend
//     `data-papierkorb=<id>` et `schulung-zurueck-<id>`. On releve les ids
//     AVANT le retrait — et l on exige ensuite EXACTEMENT UN id neuf, dont la
//     ligne porte le type (ou le theme) que la recette a depose. « Celui qui
//     n etait pas la avant » ne suffit pas : deux ecritures concurrentes, et
//     le clic partirait sur une piece du monde joue. Une lecture « avant » qui
//     echoue n est pas un monde vide : elle rend BLOCKED, jamais `{ ids: [] }`.
//     Un `<details>` ferme ne rend pas son contenu : on l OUVRE
//     (`details.open = true`) avant de lire et avant de cliquer.
//
//  5) UN STATUT SE LIT DANS SA PASTILLE. Le controle d un document se juge
//     sur la CLASSE du `.kf-chip` de sa ligne de controle (`gruen` pour
//     geprüft, `orange` pour ungeprueft, `rot` pour unklar/ungueltig) et sur
//     la DISPARITION du bouton qui proposait l etat courant — jamais sur le
//     libelle d un bouton qui PROPOSE l action (c est le faux vert du 11.09).
//     Le paiement d une Schulung se juge de meme : la cellule « Bezahlt »
//     doit porter un `span.kf-chip.gruen` et n avoir PLUS de bouton.
//
//  6) UN REFUS DE LA PORTE SE LIT PENDANT L ATTENTE, PAS APRES. Un toast
//     `err` vit 9 000 ms (App.jsx, TOAST_MS) ; le relever apres une attente de
//     25 a 40 s ne rend jamais que `[]`, et le pupitre lisait « la piece est
//     toujours lisible » la ou la porte avait dit « Monat 2026-09 ist
//     abgeschlossen ». `abwartenMitToast` guette l effet ET les toasts dans la
//     MEME boucle, ignore ceux qui etaient deja a l ecran avant le geste, et
//     rend le premier `err` mot pour mot. Un refus nomme rend BLOCKED ; FAIL
//     reste pour le cas ou rien ne se passe et ou personne n a rien dit.
//
//  7) UN GESTE QUI PASSE PAR UNE QUESTION NE SE PROUVE PAS SANS ELLE. Sept
//     des dix fonctions ouvrent la boite de la maison (`components/Bestaetigen`),
//     la plupart avec un MOTIF obligatoire. `frageBestaetigen` lit le titre de
//     la boite, pose le motif, verifie que le bouton n est pas ferme (il dirait
//     pourquoi dans son `title`) et confirme. Un clic qui ouvre une boite et
//     s y arrete ne rend ni erreur ni compte : c est le dixieme faux vert.
//
//  8) AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les ecrans se visent par
//     `data-view` (naviZu), les sections par leur pictogramme `.sec-n`
//     (« 🗄️ », « 🗂️ », « 🎓 », « 🏖 », « 🚫 », « ⏳ »), les boutons de controle
//     par leur premier CARACTERE (« ✓ », « ? », « ✕ »), les boutons de ligne
//     par « ✎ » et « 🗑 », le bouton d ajout par « ＋ », les etats par
//     `aria-pressed`, `data-testid` et les classes de pastille. La Verwaltung
//     joue en allemand, l instrument non.
//
//  9) CHAQUE FORMULAIRE SE CHERCHE DANS SA SECTION. L ecran `dokumente` rend
//     DEUX `.kf-item.blau > .fp-form` avec le meme `.kf-lt-akt > button.btn-prim` :
//     le registre des Dokumenttypen (« 🗂️ ») et l Unterlagenkasten (« 🗄️ »).
//     Le registre vient AVANT dans le DOM. Un `document.querySelector` global
//     aurait donc rempli et ENREGISTRE un TYPE du catalogue au lieu du
//     document — et le catalogue commande `maPlanbar` pour les quinze hommes.
//     Tous les selecteurs de formulaire de ce fichier partent de leur section.
//
//  CE QUE CE LOT NE MESURE PAS, ET QU IL NE PRETEND PAS MESURER :
//   · le VERLAUF. Neuf fiches sur dix annoncent une trace nommee et sept une
//     cloche ; aucune recette d ici n ouvre le journal ni la cloche. Le champ
//     `hinweis` de chaque geste concerne le dit. En particulier la promesse
//     Art. 9 de la purge (« le journal dit QU une piece de ce type a disparu,
//     jamais son nom ») n est PAS verifiee ici : elle se verifie a l ecran
//     Verlauf, et c est un geste a ecrire.
//   · le second fait de la fiche des radars (« ne retient QUE l exemplaire le
//     plus favorable par type et par personne ») : il demanderait de semer
//     deux exemplaires d un meme type sur un homme du monde joue.
// ============================================================
import { warten, maName } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DE CE LOT — ce que la recette depose, et par quoi elle le
//  reconnait ensuite. Rien d ici n existe dans le monde joue.
// ------------------------------------------------------------
const MA = "m15";                                  // le porteur des pieces de la recette
const DOK_MARKE = "VT2609-BE-DOK";                 // la Notiz qui NOMME notre document
const DOK_ABLAUF = "2027-11-26";                   // hors de toute fenetre de la campagne
const SCHULUNG_THEMA = "VT2609 BE Probe Schulung";
const SCHULUNG_VON = "2026-12-15";                 // apres les quatorze jours : ne ferme aucun jour joue
const SCHULUNG_BIS = "2026-12-16";
const GRUND = "VT2609 · bloc BE · Probe der Bildschirm-Rezepte";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (App.jsx l.1917). Un
 *  refus de porte (mois clos, droit retire, motif manquant) passe par la, et
 *  par rien d autre. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** L ATTENTE QUI ENTEND LA PORTE. Meme boucle que `abwarten`, mais elle releve
 *  AUSSI les toasts a chaque tour et rend le premier `err` qu elle voit.
 *  POURQUOI : un toast d erreur vit 9 s, un toast de succes 2,6 s ; les relever
 *  APRES une attente de 25 a 40 s ne rend jamais rien, et un refus legitime de
 *  la porte (« Monat 2026-09 ist abgeschlossen ») se lisait alors comme une
 *  fonction morte. `alt` est la photo des toasts prise AVANT le geste : ceux-la
 *  ne comptent pas, ils appartiennent au geste d avant.
 *  Rend { r, fehler, toasts } — `r` est ce que `fn` a rendu, `fehler` le texte
 *  du premier toast `err` NEUF, `toasts` tout ce qui a ete dit pendant. */
async function abwartenMitToast(page, fn, arg = null, sekunden = 25, alt = []) {
  const fin = Date.now() + sekunden * 1000;
  const bekannt = new Set((alt || []).map((t) => `${t.typ}|${t.text}`));
  const gesehen = [];
  let fehler = null;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    let jetzt = [];
    try { jetzt = await toastsLesen(page); } catch { jetzt = []; }
    for (const t of jetzt) {
      const k = `${t.typ}|${t.text}`;
      if (bekannt.has(k)) continue;
      bekannt.add(k);
      gesehen.push(t);
      if (!fehler && t.typ === "err") fehler = t.text;
    }
    if (r) return { r, fehler, toasts: gesehen };
    if (fehler) return { r: null, fehler, toasts: gesehen };
    if (Date.now() > fin) return { r: null, fehler, toasts: gesehen };
    await warten(300);
  }
}

/** La boite de la maison (components/Bestaetigen.jsx) : son titre, son motif
 *  s il en faut un, et sa validation. On rend ce qu on a LU dans la boite :
 *  un geste qui passe par une question ne se prouve pas sans elle. */
async function frageBestaetigen(page, grund = null) {
  const offen = await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      details: n((b.querySelector(".frage-det") || {}).innerText).slice(0, 220),
      eingabe: !!b.querySelector(".frage-voll"),
    };
  }, null, 8);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte" };
  if (offen.eingabe) {
    await page.evaluate((g) => {
      const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
      const f = b && b.querySelector("textarea.frage-voll, input.frage-voll");
      if (!f) return;
      const proto = f.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      f.focus(); setter.call(f, String(g || "VT2609 · bloc BE"));
      f.dispatchEvent(new Event("input", { bubbles: true }));
      f.dispatchEvent(new Event("change", { bubbles: true }));
    }, grund);
    await warten(400);
  }
  // Le bouton de droite (`.btn-prim`) porte un libelle traduit ; sa PLACE et
  // sa classe, elles, ne le sont pas. Un bouton ferme n est jamais « clique » :
  // il dit pourquoi dans son `title`, et on le rapporte.
  const valide = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim")
      || document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.click(); return { ok: true };
  });
  await warten(900);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, valide: !!valide.ok, grund: valide.ok ? "" : valide.grund, boite_reste: reste };
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    if (!b) return null;
    return b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 8);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

const zuDokumente = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine", "dokumente");
const zuSchulungen = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Schulungen", "schulungen");
const zuUrlaub = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Urlaub", "urlaubverw");

// ------------------------------------------------------------
//  L UNTERLAGENKASTEN (section « 🗄️ ») — choisir l homme, lire ses pieces,
//  lire sa corbeille. TOUT part de la section : l ecran `dokumente` porte un
//  SECOND formulaire, celui du registre « 🗂️ », qui vient avant dans le DOM.
// ------------------------------------------------------------

/** Choisit le Mitarbeiter dans le select de la section 🗄️ (S21 : aucun homme
 *  n y est preselectionne, le choix est un geste). Rend ce que le select
 *  porte apres coup. */
const maWaehlen = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return { ok: false, grund: "aucune section « 🗄️ » (Unterlagenkasten) sur l ecran" };
  const sel = sec.querySelector(".sec-h select.inp");
  if (!sel) return { ok: false, grund: "aucun select de Mitarbeiter dans l en-tete de la section 🗄️" };
  const opt = [...sel.options].find((x) => n(x.text) === n(name));
  if (!opt) return { ok: false, grund: `« ${name} » n est pas dans la liste`, angeboten: [...sel.options].map((x) => n(x.text)).slice(0, 20) };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text), wert: opt.value };
}, name);

/** LE REGISTRE DES TYPES (section « 🗂️ »), lu par IDENTIFIANT et par etats non
 *  traduits. Chaque ligne vivante porte `[data-testid="dokumenttyp-stufen-<id>"]`
 *  (la corbeille des types, elle, n en a pas : elle est donc exclue d office).
 *  `pflicht` se lit sur `aria-pressed` de la bascule, `funktionen` sur la
 *  presence de `[data-testid="dokumenttyp-funktionen-<id>"]`, `medizinisch` sur
 *  le cadenas que le JSX ecrit devant le nom. */
const dokumentTypenRegister = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗂️");
  if (!sec) return null;
  const marke = "dokumenttyp-stufen-";
  return [...sec.querySelectorAll(`[data-testid^="${marke}"]`)].map((td) => {
    const id = (td.getAttribute("data-testid") || "").slice(marke.length);
    const tr = td.closest("tr");
    const namenszelle = tr ? tr.querySelector("td.b") : null;
    const text = namenszelle ? n(namenszelle.innerText) : "";
    const bascule = tr ? tr.querySelector("button[aria-pressed]") : null;
    return {
      id,
      text: text.slice(0, 160),
      medizinisch: text.startsWith("🔒"),
      pflicht: !!(bascule && bascule.getAttribute("aria-pressed") === "true"),
      funktionen: !!(tr && tr.querySelector(`[data-testid="dokumenttyp-funktionen-${id}"]`)),
    };
  });
});

/** Les pieces ACTIVES du dossier ouvert : pour chacune, ses pastilles d en-tete,
 *  sa pastille de CONTROLE (classe + texte), les boutons de controle encore
 *  offerts, et si elle porte notre marque. */
const dokZeilen = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const items = [...sec.querySelectorAll(".kf-liste .kf-item")]
    // la liste « funktions-lage » porte les memes classes, et la corbeille vit
    // dans un <details> : ni l une ni l autre n est un document actif.
    .filter((it) => !it.closest("[data-testid=funktions-lage]") && !it.closest("details"));
  return {
    leer: !items.length,
    zeilen: items.map((it, i) => {
      const zeilen = [...it.querySelectorAll(".kf-item-z")];
      const pz = zeilen.find((z) => z.querySelector("span.no-print button.linkbtn"));
      const chip = pz ? pz.querySelector(".kf-chip") : null;
      const txt = n(it.innerText);
      return {
        i,
        typ: n((it.querySelector(".kf-item-t") || {}).innerText),
        kopf_chips: [...it.querySelectorAll(".kf-item-h .kf-chip")]
          .map((c) => ({ klasse: c.className, text: n(c.innerText).slice(0, 60) })),
        pruef_klasse: chip ? chip.className : null,
        pruef_text: chip ? n(chip.innerText).slice(0, 120) : null,
        knoepfe: pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [],
        unsere: txt.includes(marke),
        text: txt.slice(0, 300),
      };
    }),
  };
}, marke);

/** La corbeille du dossier (« 🗃 Archivierte Dokumente ») : elle est dans un
 *  <details> qu on OUVRE d abord — un contenu replie ne se lit pas et ne se
 *  clique pas. Rend les identifiants (`data-archiv`), qui sont la seule visee
 *  sure : aucun format de date, aucun mot traduit.
 *  Rend `null` quand la SECTION manque — et `null` n est pas « corbeille
 *  vide » : c est une mesure qu on n a pas, et l appelant rend BLOCKED. */
const archivLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const det = sec.querySelector("details.vw-archiv");
  if (!det) return { da: false, ids: [], zeilen: [] };
  det.open = true;
  const items = [...det.querySelectorAll(".kf-item[data-archiv]")];
  return {
    da: true,
    ids: items.map((x) => x.getAttribute("data-archiv")),
    zeilen: items.map((x) => ({
      id: x.getAttribute("data-archiv"),
      typ: n((x.querySelector(".kf-item-t") || {}).innerText),
      zurueck: !!x.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
      endgueltig: !!x.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
      text: n(x.innerText).slice(0, 220),
    })),
  };
});

/** CE QUI EST NEUF DANS LA CORBEILLE, et ce que la liste active porte encore.
 *  L appelant exige ensuite UN SEUL id neuf et la corroboration par le type :
 *  « celui qui n etait pas la avant » designe la premiere piece du monde joue
 *  le jour ou la lecture « avant » manque ou ou deux ecritures se croisent. */
const archivDiff = (page, altIds, marke) => page.evaluate(({ alt, m }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .some((x) => n(x.innerText).includes(m));
  const det = sec.querySelector("details.vw-archiv");
  if (det) det.open = true;
  const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
  const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
  return {
    aktiv_noch: aktiv,
    neu: neu.map((x) => ({
      id: x.getAttribute("data-archiv"),
      typ: n((x.querySelector(".kf-item-t") || {}).innerText),
      text: n(x.innerText).slice(0, 220),
      zurueck: !!document.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
      endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
    })),
  };
}, { alt: altIds, m: marke });

/** Le juge de l identite : UN SEUL id neuf, et sa ligne porte le type depose.
 *  Rend { ok, zeile } ou { ok:false, grund } — et le motif est ecrit pour le
 *  pupitre, pas pour la machine. */
function einzigeNeueZeile(neu, erwarteterTyp, was = "la piece") {
  if (!neu || !neu.length) return { ok: false, grund: `${was} n apparait pas dans la corbeille` };
  if (neu.length > 1) return { ok: false,
    grund: `${neu.length} entrees NEUVES dans la corbeille au lieu d une seule : on ne sait plus laquelle est la notre, aucun bouton ne sera clique`,
    neu };
  const z = neu[0];
  if (erwarteterTyp && !String(z.text || "").includes(erwarteterTyp))
    return { ok: false,
      grund: `l entree neuve (id ${z.id}) ne porte pas « ${erwarteterTyp} » : elle ne vient pas de la recette, aucun bouton ne sera clique`,
      zeile: z };
  return { ok: true, zeile: z };
}

/** Clic sur un bouton de la ligne de controle, vise par son PREMIER caractere
 *  (« ✓ », « ? », « ✕ ») — ces trois signes ne passent pas par `tt()`. */
const pruefKlick = (page, marke, zeichen) => page.evaluate(({ marke, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return { ok: false, grund: "section 🗄️ absente" };
  const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .find((x) => n(x.innerText).includes(marke));
  if (!it) return { ok: false, grund: `aucune ligne ne porte la marque « ${marke} »` };
  const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
  if (!pz) return { ok: false, grund: "la ligne n a pas de rangee de controle (span.no-print button.linkbtn)" };
  const b = [...pz.querySelectorAll("span.no-print button.linkbtn")].find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `aucun bouton « ${zeichen} » sur la ligne`,
    angeboten: [...pz.querySelectorAll("span.no-print button.linkbtn")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sichtbar = r.width > 0 && r.height > 0 && r.top > -1 && r.bottom < (window.innerHeight + 1);
  b.click();
  return { ok: true, geklickt: n(b.innerText), sichtbar, rect: { top: Math.round(r.top), height: Math.round(r.height) } };
}, { marke, zeichen });

/** Clic sur le 🗑 de l en-tete de NOTRE ligne (le retrait, qui archive). */
const dokEntfernenKlick = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return { ok: false, grund: "section 🗄️ absente" };
  const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .find((x) => n(x.innerText).includes(marke));
  if (!it) return { ok: false, grund: `aucune ligne active ne porte la marque « ${marke} »` };
  const b = [...it.querySelectorAll(".kf-item-h button.linkbtn")].find((x) => n(x.innerText) === "🗑");
  if (!b) return { ok: false, grund: "aucun bouton 🗑 dans l en-tete de la ligne",
    angeboten: [...it.querySelectorAll(".kf-item-h button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, marke);

/** Clic sur un bouton de la corbeille, vise par son `data-testid` — donc par
 *  l IDENTIFIANT de la piece, jamais par un mot. */
const archivKnopfKlick = (page, testId) => page.evaluate((testId) => {
  const det = document.querySelector("section.sec details.vw-archiv");
  if (det) det.open = true;
  const b = document.querySelector(`[data-testid="${testId}"]`);
  if (!b) return { ok: false, grund: `aucun bouton [data-testid="${testId}"] — le RueckwegKnopf ne se rend pas sans le droit (VERWALTUNG_RUECKWEG_ROLLEN)` };
  if (b.disabled) return { ok: false, grund: `bouton [data-testid="${testId}"] ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, testId);

/** Referme un formulaire reste ouvert d un geste precedent — il cacherait le
 *  bouton « ＋ » (`{!form && <button …>}`). On vise le « Abbrechen » de la
 *  section NOMMEE : sa place dans `.kf-lt-akt` n est pas traduite, mais un
 *  `document.querySelector` global viserait le formulaire du registre 🗂️. */
const formularSchliessen = (page, pikto) => page.evaluate((p) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
  const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-ghost");
  if (!b) return false;
  b.click();
  return true;
}, pikto);

/** Depose NOTRE document si le dossier ne le porte pas deja. Chaque geste du
 *  lot l appelle : un rejeu partiel (--anker) doit pouvoir se jouer seul, et
 *  un rejeu complet ne doit pas deposer une seconde piece.
 *  LE TYPE EST CHOISI, PAS SUBI : ni Pflicht, ni Voraussetzung de fonction, ni
 *  medical — sinon l homme serait NICHT PLANBAR et sa paie bloquee entre le
 *  depot et le controle. */
async function dokumentSicherstellen(page, o) {
  const wahl = await maWaehlen(page, maName(MA));
  if (!wahl.ok) return { ok: false, grund: `le Mitarbeiter ${maName(MA)} ne se choisit pas : ${wahl.grund}` };
  await warten(900);
  await formularSchliessen(page, "🗄️");
  await warten(300);
  const da = await abwarten(page, (m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    if (!sec) return null;
    // « pret » : le dossier est monte (liste de pieces OU etat vide OU bouton ＋)
    const knopf = [...sec.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("＋"));
    return knopf ? { pret: true, unsere: [...sec.querySelectorAll(".kf-item")].some((x) => n(x.innerText).includes(m)) } : null;
  }, DOK_MARKE, 20);
  if (!da) return { ok: false, grund: "le dossier du Mitarbeiter ne se monte pas (aucun bouton « ＋ » dans la section 🗄️ en 20 s)" };
  if (da.unsere) {
    // La piece est deja la : on relit son TYPE pour que le nettoyage sache
    // quoi corroborer ensuite.
    const d = await dokZeilen(page, DOK_MARKE);
    const z = d && d.zeilen ? d.zeilen.find((x) => x.unsere) : null;
    const typ = z ? z.typ.replace(/^📄\s*/, "").replace(/^🔒\s*/, "") : null;
    return { ok: true, schon_da: true, typ, zeile: z ? z.text : null };
  }

  // LE TYPE QUI NE FERME PERSONNE. Le registre 🗂️ est sur le meme ecran.
  const register = await dokumentTypenRegister(page);
  if (!register) return { ok: false, grund: "le registre des Dokumenttypen (section « 🗂️ ») ne se lit pas : le type du document ne peut pas etre choisi en connaissance de cause" };
  const harmlos = register.filter((t) => t.id && !t.pflicht && !t.funktionen && !t.medizinisch);
  if (!harmlos.length) return { ok: false,
    grund: "aucun Dokumenttyp du registre ne ferme personne (tous Pflicht, Voraussetzung de fonction, ou medicaux) : deposer une piece fermerait "
      + `${maName(MA)} pour toutes ses fonctions et bloquerait sa paie — la recette ne joue pas ce prix-la`,
    register };

  // ＋ Dokument hinzufügen — le « ＋ » n est pas traduit, le reste du libelle si.
  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const b = sec && [...sec.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("＋"));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!auf) return { ok: false, grund: "le bouton « ＋ Dokument hinzufügen » est absent de la section 🗄️" };
  await warten(600);

  // Le formulaire, CHERCHE DANS SA SECTION : l ecran `dokumente` en porte un
  // second, celui du registre 🗂️, qui vient avant dans le DOM.
  const gefuellt = await page.evaluate(({ ablauf, marke, ids }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const form = sec && sec.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.kf-item.blau .fp-form de la section 🗄️) ne s est pas ouvert" };
    const poser = (el, v) => {
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = form.querySelector("select.inp");
    if (!sel) return { ok: false, grund: "aucun select « Dokumenttyp » dans le formulaire" };
    const opt = [...sel.options].find((x) => ids.includes(x.value));
    if (!opt) return { ok: false, grund: "aucun des types inoffensifs du registre n est offert au formulaire",
      angeboten: [...sel.options].map((x) => ({ wert: x.value, text: n(x.text) })) };
    poser(sel, opt.value);
    const daten = [...form.querySelectorAll("input[type=date]")];
    if (daten.length < 2) return { ok: false, grund: `le formulaire n a que ${daten.length} champ(s) de date` };
    poser(daten[1], ablauf);                       // Ablaufdatum (le 1er est « Ausgestellt am »)
    const ta = form.querySelector("textarea");
    if (ta) poser(ta, marke);
    return { ok: true, typ: n(opt.text), typId: opt.value, notiz: !!ta };
  }, { ablauf: DOK_ABLAUF, marke: DOK_MARKE, ids: harmlos.map((t) => t.id) });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, diag: gefuellt };
  await warten(400);

  const vorToasts = await toastsLesen(page);
  const gespeichert = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton « Speichern » dans le formulaire de la section 🗄️" };
    if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme (garde dokBusy)" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  });
  if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };

  const erschienen = await abwartenMitToast(page, (m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    if (!sec) return null;
    const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
      .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
      .find((x) => n(x.innerText).includes(m));
    return it ? { text: n(it.innerText).slice(0, 220) } : null;
  }, DOK_MARKE, 25, vorToasts);
  if (!erschienen.r) {
    // La NOTIZ vit dans `state:personalakte` (repository.js l.393, SENSIBEL) :
    // si elle ne se relit pas, la marque ne tient pas, et un second appel
    // deposerait une piece de plus. On s arrete, on le dit.
    return { ok: false,
      grund: erschienen.fehler
        ? `la porte refuse le depot : « ${erschienen.fehler} »`
        : "le document depose ne reparait pas avec sa Notiz dans le dossier en 25 s — la marque « " + DOK_MARKE
          + " » ne se relit pas (la Notiz vit dans state:personalakte) : on n en depose pas un second",
      toasts: erschienen.toasts };
  }
  if (o && typeof o.mesure === "function") o.mesure("be_vw2_dokument_gelegt", { typ: gefuellt.typ, zeile: erschienen.r.text });
  return { ok: true, schon_da: false, typ: gefuellt.typ, typId: gefuellt.typId, zeile: erschienen.r.text };
}

/** LE NETTOYAGE DE CE QUE LA RECETTE A DEPOSE — et de RIEN d autre.
 *  Il ne part que si CE geste a depose la piece (`schon_da === false`), il
 *  exige un SEUL identifiant neuf dans la corbeille, et il verifie que la
 *  ligne neuve porte le type depose. A la moindre ambiguite il s abstient :
 *  un doute sur l identifiant, ici, c est une purge Art. 17 irreversible sur
 *  une piece du monde joue. Rend toujours un compte rendu, jamais une
 *  exception : il tourne dans un `finally`. */
async function dokumentAufraeumen(page, gelegt) {
  try {
    if (!gelegt || !gelegt.ok) return { versucht: false, grund: "rien n a ete depose par ce geste" };
    if (gelegt.schon_da !== false) return { versucht: false, grund: "la piece etait deja la avant ce geste : elle ne lui appartient pas" };

    const d = await dokZeilen(page, DOK_MARKE);
    if (!d) return { versucht: false, grund: "la section 🗄️ ne se lit plus : nettoyage abandonne" };
    const unsere = d.zeilen ? d.zeilen.find((z) => z.unsere) : null;
    if (!unsere) return { versucht: false, grund: "la piece de la recette n est plus dans la liste active (deja retiree ou purgee par le geste)" };

    const vorher = await archivLesen(page);
    if (!vorher) return { versucht: false, grund: "la corbeille ne se lit pas : sans l etat d avant, aucun bouton de purge ne sera clique" };

    const k = await dokEntfernenKlick(page, DOK_MARKE);
    if (!k.ok) return { versucht: true, archiviert: false, grund: k.grund };
    const b1 = await frageBestaetigen(page, `${GRUND} · Aufraeumen der Probe`);
    if (!b1.valide) return { versucht: true, archiviert: false, grund: `la boite de retrait ne s est pas validee : ${b1.grund}` };

    const nachEntfernen = await abwartenMitToast(page, ({ alt, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      if (!sec) return null;
      const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
        .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
        .some((x) => n(x.innerText).includes(m));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
      const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
      if (aktiv || !neu.length) return null;
      return { neu: neu.map((x) => ({ id: x.getAttribute("data-archiv"), text: n(x.innerText).slice(0, 200) })) };
    }, { alt: vorher.ids, m: DOK_MARKE }, 25);
    if (!nachEntfernen.r) return { versucht: true, archiviert: false,
      grund: nachEntfernen.fehler ? `la porte refuse le retrait : « ${nachEntfernen.fehler} »`
        : "la piece ne quitte pas la liste active : nettoyage interrompu, la piece de la recette reste sur le dossier" };

    const juge = einzigeNeueZeile(nachEntfernen.r.neu, gelegt.typ, "la piece de la recette");
    if (!juge.ok) return { versucht: true, archiviert: true, gereinigt: false,
      grund: `${juge.grund} — la piece de la recette reste dans « 🗃 Archivierte Dokumente »` };

    const ke = await archivKnopfKlick(page, `dok-endgueltig-${juge.zeile.id}`);
    if (!ke.ok) return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id, grund: ke.grund };
    const b2 = await frageBestaetigen(page, `${GRUND} · Aufraeumen (Art. 17)`);
    if (!b2.valide) return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id,
      grund: `la boite de purge ne s est pas validee : ${b2.grund}` };

    const weg = await abwartenMitToast(page, (id) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      if (!sec) return null;
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const da = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
      return da ? null : { weg: true };
    }, juge.zeile.id, 30);
    if (!weg.r) return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id,
      grund: weg.fehler ? `la porte refuse la purge : « ${weg.fehler} » — la piece reste a la corbeille`
        : "la piece reste a la corbeille apres la purge confirmee" };
    return { versucht: true, archiviert: true, gereinigt: true, id: juge.zeile.id };
  } catch (e) {
    return { versucht: true, gereinigt: false, grund: `nettoyage interrompu : ${(e && e.message) || e}` };
  }
}

// ------------------------------------------------------------
//  LES SCHULUNGEN (section « 🎓 »)
// ------------------------------------------------------------

/** Le tableau des formations : une entree par ligne, cellule par cellule.
 *  L ordre des colonnes vient du JSX (Thema, Mitarbeiter, Zeitraum, Status,
 *  Kosten, Bezahlt, actions) — il ne depend d aucune traduction. */
const schulungZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  if (!sec) return null;
  const tbl = sec.querySelector("table.tbl");
  if (!tbl) return { kopf: n((sec.querySelector(".sec-t") || {}).innerText), zeilen: null };
  return {
    kopf: n((sec.querySelector(".sec-t") || {}).innerText),
    summen: [...sec.querySelectorAll(".conf-pill")].map((x) => n(x.innerText).slice(0, 160)),
    zeilen: [...tbl.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.children];
      const bez = td[5];
      const chip = bez ? bez.querySelector(".kf-chip") : null;
      return {
        i,
        thema: n(td[0] ? td[0].innerText : ""),
        mitarbeiter: n(td[1] ? td[1].innerText : ""),
        zeitraum: n(td[2] ? td[2].innerText : ""),
        status: n(td[3] ? td[3].innerText : ""),
        status_klasse: td[3] && td[3].querySelector(".kf-chip") ? td[3].querySelector(".kf-chip").className : null,
        kosten: n(td[4] ? td[4].innerText : ""),
        bezahlt_text: n(bez ? bez.innerText : ""),
        bezahlt_klasse: chip ? chip.className : null,
        bezahlt_knopf: !!(bez && bez.querySelector("button")),
      };
    }),
  };
});

/** La corbeille des formations, ouverte et lue par IDENTIFIANT.
 *  `null` = la SECTION manque : une mesure qu on n a pas, pas un monde vide. */
const schulungKorbLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  if (!sec) return null;
  const det = sec.querySelector("details.vw-archiv");
  if (!det) return { da: false, ids: [], zeilen: [] };
  det.open = true;
  const items = [...det.querySelectorAll(".kf-item[data-papierkorb]")];
  return {
    da: true,
    ids: items.map((x) => x.getAttribute("data-papierkorb")),
    zeilen: items.map((x) => ({
      id: x.getAttribute("data-papierkorb"),
      thema: n((x.querySelector(".kf-item-t") || {}).innerText),
      zurueck: !!x.querySelector(`[data-testid="schulung-zurueck-${x.getAttribute("data-papierkorb")}"]`),
      text: n(x.innerText).slice(0, 240),
    })),
  };
});

/** Clic sur un bouton de la colonne d actions d une formation (« ✎ » ou « 🗑 »). */
const schulungAktion = (page, thema, zeichen) => page.evaluate(({ thema, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  const tbl = sec && sec.querySelector("table.tbl");
  if (!tbl) return { ok: false, grund: "aucun tableau dans la section 🎓" };
  const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
  if (!tr) return { ok: false, grund: `aucune ligne « ${thema} » dans le tableau` };
  const b = [...tr.querySelectorAll("td:last-child button")].find((x) => n(x.innerText) === zeichen);
  if (!b) return { ok: false, grund: `aucun bouton « ${zeichen} » sur la ligne`,
    angeboten: [...tr.querySelectorAll("td:last-child button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { thema, zeichen });

/** RETIRE la formation de la recette — la sienne, jamais une autre. Elle part
 *  au Papierkorb (la porte DEMENAGE, elle ne detruit pas) : aucun ecran ne
 *  purge une Schulung, et c est dit dans le rapport de l appelant. */
async function schulungEntfernen(page, grund) {
  const vorToasts = await toastsLesen(page);
  const k = await schulungAktion(page, SCHULUNG_THEMA, "🗑");
  if (!k.ok) return { ok: false, grund: k.grund };
  const b = await frageBestaetigen(page, grund);
  if (!b.valide) return { ok: false, grund: `la boite « Schulung wirklich entfernen? » ne s est pas validee : ${b.grund}` };
  const weg = await abwartenMitToast(page, (thema) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const tbl = sec && sec.querySelector("table.tbl");
    if (!tbl) return null;
    const da = [...tbl.querySelectorAll("tbody tr")]
      .some((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
    return da ? null : { weg: true };
  }, SCHULUNG_THEMA, 25, vorToasts);
  if (!weg.r) return { ok: false,
    grund: weg.fehler ? `la porte refuse le retrait : « ${weg.fehler} »`
      : "la formation ne quitte pas le tableau apres le 🗑 confirme" };
  return { ok: true, boite: b.boite };
}

/** Depose NOTRE formation si le tableau ne la porte pas deja. */
async function schulungSicherstellen(page, o) {
  const vorher = await abwarten(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    return sec ? { pret: true } : null;
  }, null, 20);
  if (!vorher) return { ok: false, grund: "aucune section « 🎓 » (Ausbildung & Schulungen) sur l ecran" };
  // Meme precaution qu au dossier, et dans SA section : un formulaire reste
  // ouvert cacherait le bouton « ＋ Schulung » de l en-tete.
  await formularSchliessen(page, "🎓");
  await warten(300);
  const jetzt = await schulungZeilen(page);
  if (jetzt && jetzt.zeilen && jetzt.zeilen.some((z) => z.thema.includes(SCHULUNG_THEMA)))
    return { ok: true, schon_da: true };

  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const b = sec && [...sec.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋"));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!auf) return { ok: false, grund: "le bouton « ＋ Schulung » est absent de l en-tete de la section 🎓" };
  await warten(600);

  const gefuellt = await page.evaluate(({ thema, ma, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const form = sec && sec.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.kf-item.blau .fp-form de la section 🎓) ne s est pas ouvert" };
    const poser = (el, v) => {
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const txt = form.querySelector("input.inp:not([type=number])");
    if (!txt) return { ok: false, grund: "aucun champ « Thema » dans le formulaire" };
    poser(txt, thema);
    // Les trois selects se NOMMENT au lieu de se compter : la Baustelle porte
    // son `data-testid`, le paiement porte ses valeurs « offen »/« bezahlt »,
    // et le Mitarbeiter est celui qui reste. Un ordre de JSX se reordonne.
    const selects = [...form.querySelectorAll("select.inp")];
    const selBaustelle = form.querySelector('select[data-testid="schulung-baustelle"]');
    const selBezahlt = selects.find((s) => [...s.options].some((x) => x.value === "bezahlt"));
    const selMa = selects.find((s) => s !== selBaustelle && s !== selBezahlt);
    if (!selMa || !selBaustelle || !selBezahlt)
      return { ok: false, grund: `les trois selects du formulaire ne se nomment pas (${selects.length} select(s) trouves)` };
    const opt = [...selMa.options].find((x) => n(x.text) === n(ma));
    if (!opt) return { ok: false, grund: `« ${ma} » n est pas dans la liste des Mitarbeiter`,
      angeboten: [...selMa.options].map((x) => n(x.text)).slice(0, 20) };
    poser(selMa, opt.value);
    poser(selBaustelle, "");                      // Baustelle vide = cout GENERAL : aucun chantier n est charge
    poser(selBezahlt, "offen");                   // le paiement se jouera par « ⏳ offen — bezahlt? »
    const daten = [...form.querySelectorAll("input[type=date]")];
    if (daten.length < 2) return { ok: false, grund: `le formulaire n a que ${daten.length} champ(s) de date` };
    poser(daten[0], von); poser(daten[1], bis);
    const kosten = form.querySelector("input[type=number]");
    if (kosten) poser(kosten, "0");
    return { ok: true, mitarbeiter: n(opt.text) };
  }, { thema: SCHULUNG_THEMA, ma: maName(MA), von: SCHULUNG_VON, bis: SCHULUNG_BIS });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, diag: gefuellt };
  await warten(400);

  const vorToasts = await toastsLesen(page);
  const gespeichert = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton « Speichern » dans le formulaire de la section 🎓" };
    if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  });
  if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };

  const erschienen = await abwartenMitToast(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const tbl = sec && sec.querySelector("table.tbl");
    if (!tbl) return null;
    const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(t));
    return tr ? { text: n(tr.innerText).slice(0, 240) } : null;
  }, SCHULUNG_THEMA, 25, vorToasts);
  if (!erschienen.r) return { ok: false,
    grund: erschienen.fehler ? `la porte refuse la creation : « ${erschienen.fehler} »`
      : "la formation deposee ne reparait pas dans le tableau en 25 s",
    toasts: erschienen.toasts };
  if (o && typeof o.mesure === "function") o.mesure("be_vw2_schulung_gelegt", erschienen.r);
  return { ok: true, schon_da: false, mitarbeiter: gefuellt.mitarbeiter, zeile: erschienen.r.text };
}

// ------------------------------------------------------------
//  L URLAUB-VERWALTUNG (section « 🏖 »)
// ------------------------------------------------------------

/** Le compte de conges de toute l equipe, cellule par cellule, plus l etat de
 *  la Vorlage et celui du bandeau de Verfall.
 *  `anspruch_titel` EST LA CLEF DU LOT : la cellule Anspruch porte
 *  `title={anspr.ausVertrag ? tt("aus Vertrag") : ""}` (VerwaltungBereich.jsx
 *  l.1515). Un titre NON VIDE dit « ce droit est derive du contrat, il n a
 *  jamais ete saisi » — et une seule sauvegarde de la fiche le materialiserait
 *  pour toujours. On ne lit pas le MOT (il est traduit), on lit qu il y en a
 *  un. */
const urlaubLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
  if (!sec) return null;
  const vorlageZeile = sec.querySelector(".sec-b .kf-item-z.no-print");
  const knopf = vorlageZeile ? [...vorlageZeile.querySelectorAll("button.linkbtn")]
    .find((b) => n(b.innerText).startsWith("📎")) : null;
  const verfall = [...sec.querySelectorAll("[data-testid^='verfall-zurueck-']")][0] || null;
  const tbl = sec.querySelector("table.tbl");
  return {
    vorlage_zeile: vorlageZeile ? n(vorlageZeile.innerText).slice(0, 240) : null,
    vorlage_datei: knopf ? n(knopf.innerText) : null,
    datei_feld: !!sec.querySelector("input[type=file]"),
    verfall_knopf: !!verfall,
    verfall_testid: verfall ? verfall.getAttribute("data-testid") : null,
    verfall_bandeau: verfall && verfall.parentElement ? n(verfall.parentElement.innerText).slice(0, 220) : null,
    zeilen: tbl ? [...tbl.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.children];
      return {
        i,
        mitarbeiter: n(td[0] ? td[0].innerText : ""),
        anspruch: n(td[1] ? td[1].innerText : ""),
        anspruch_titel: td[1] ? (td[1].getAttribute("title") || "") : "",
        genommen: n(td[2] ? td[2].innerText : ""),
        uebertrag: n(td[3] ? td[3].innerText : ""),
        rest: n(td[4] ? td[4].innerText : ""),
        verfaellt: n(td[5] ? td[5].innerText : ""),
        bearbeitbar: !!(td[6] && td[6].querySelector("button.linkbtn")),
        in_bearbeitung: !!tr.querySelector("input.inp.cell"),
      };
    }) : null,
  };
});

// ============================================================
//  LA TABLE DES GESTES — dans l ORDRE UTILE : ce qui cree vient avant ce qui
//  modifie, ce qui modifie avant ce qui detruit.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S84 · LES DEUX RADARS — une LECTURE, et le clic qui mene au dossier.
  //  La fiche annonce trois faits : le radar rouge « WER IST NICHT PLANBAR »
  //  avec son motif par homme, le radar « LÄUFT DEMNÄCHST AB », et le clic
  //  (souris ou clavier, `klickbar()`) qui ouvre l Unterlagenkasten de la
  //  personne concernee.
  //  LE TROISIEME FAIT EST UNE CONDITION, PAS UNE NOTE. Le clic se juge sur
  //  son EFFET NOMME : le select de la section 🗄️ doit porter, apres coup, le
  //  NOM de la personne de la ligne cliquee. « La valeur a change » ne prouve
  //  rien (elle changerait aussi en ouvrant le dossier de quelqu un d autre).
  //  Le nom se lit dans la ligne : `kf-item-t` = « 👤 <nom> » au radar 🚫 ;
  //  au radar ⏳ le titre est le TYPE, et le nom vit dans le « 👤 » de la
  //  rangee du dessous.
  //  Les lignes du radar 🚫 sont cliquables PAR CONSTRUCTION (le JSX ne pose
  //  aucune condition) : s il en porte et qu aucune ne l est, c est un FAIL.
  //  Celles du radar ⏳ ne le sont pas quand le Mitarbeiter a quitte la maison
  //  (`d.mitarbeiterId && !d.maFehlt`, bord n°218) : le geste est alors
  //  BLOCKED, pas FAIL — l ecran a raison de ne pas offrir une porte vide.
  //  Un radar VIDE a sa forme (`.empty.vw-leer`) : on la DIT, et la lecture
  //  seule reste un PASS.
  // ------------------------------------------------------------
  "verwaltung-radare-dokumente": async (page, o) => {
    const wo = await zuDokumente(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
    const radare = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = (pikto) => [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === pikto);
      const sperr = sec("🚫"), ablauf = sec("⏳");
      if (!sperr || !ablauf) return null;
      // le nom de la personne : au radar 🚫 il EST le titre ; au radar ⏳ le
      // titre est le type, et le nom vit dans le « 👤 » de la rangee du bas.
      const person = (it) => {
        const t = n((it.querySelector(".kf-item-t") || {}).innerText);
        if (t.startsWith("👤")) return n(t.replace(/^👤\s*/, ""));
        const sp = [...it.querySelectorAll(".kf-item-z span")].find((x) => n(x.innerText).startsWith("👤"));
        return sp ? n(n(sp.innerText).replace(/^👤\s*/, "")) : "";
      };
      const lire = (s) => ({
        titel: n((s.querySelector(".sec-t") || {}).innerText),
        leer: !!s.querySelector(".empty.vw-leer"),
        leer_text: n((s.querySelector(".empty.vw-leer") || {}).innerText).slice(0, 160),
        zeilen: [...s.querySelectorAll(".kf-liste .kf-item")].slice(0, 12).map((it) => ({
          klasse: it.className,
          klickbar: it.classList.contains("klickbar"),
          titel: n((it.querySelector(".kf-item-t") || {}).innerText),
          person: person(it),
          chip: n((it.querySelector(".kf-chip") || {}).innerText).slice(0, 80),
          grund: n((it.querySelector(".kf-item-g") || {}).innerText).slice(0, 200),
          text: n(it.innerText).slice(0, 220),
        })),
      });
      return { nicht_planbar: lire(sperr), laeuft_ab: lire(ablauf) };
    }, null, 25);
    if (!radare) return { statut: "BLOCKED", grund: "les deux sections de radar (.sec-n « 🚫 » et « ⏳ ») ne se rendent pas en 25 s sur l ecran Dokumente & Scheine" };

    const alle = [...radare.nicht_planbar.zeilen, ...radare.laeuft_ab.zeilen];
    const cible = alle.find((z) => z.klickbar && z.person);

    if (!cible) {
      if (radare.nicht_planbar.zeilen.length)
        return { statut: "FAIL", lu: { ...radare, ecran: wo },
          grund: `le radar « nicht planbar » porte ${radare.nicht_planbar.zeilen.length} ligne(s) et aucune n est cliquable (classe « klickbar ») : le JSX les rend toutes cliquables, le troisieme fait de la fiche est perdu` };
      if (radare.laeuft_ab.zeilen.length)
        return { statut: "BLOCKED", lu: { ...radare, ecran: wo },
          grund: `le radar « läuft demnächst ab » porte ${radare.laeuft_ab.zeilen.length} ligne(s), aucune cliquable : c est le bord n°218 (le Mitarbeiter a quitte la maison, « maFehlt ») — l ecran n offre pas le saut vers un dossier qui n existe plus, le geste ne se joue pas` };
      return { statut: "PASS", lu: { ...radare, ecran: wo,
        sprung_zum_kasten: { versucht: false, grund: "les deux radars sont vides (.empty.vw-leer) : aucune ligne a cliquer, aucune alerte a lire" },
        hinweis: "le Verlauf et la cloche ne sont pas mesures par cette recette ; le second fait de la fiche (un seul exemplaire par type et par personne) non plus" } };
    }

    const vorher = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      const sel = sec && sec.querySelector(".sec-h select.inp");
      const opt = sel && sel.selectedOptions && sel.selectedOptions[0];
      return { wert: sel ? sel.value : null, name: opt ? n(opt.text) : null };
    });
    const geklickt = await page.evaluate((person) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (it) => {
        const t = n((it.querySelector(".kf-item-t") || {}).innerText);
        if (t.startsWith("👤")) return n(t.replace(/^👤\s*/, ""));
        const sp = [...it.querySelectorAll(".kf-item-z span")].find((x) => n(x.innerText).startsWith("👤"));
        return sp ? n(n(sp.innerText).replace(/^👤\s*/, "")) : "";
      };
      const sec = (p) => [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
      for (const p of ["🚫", "⏳"]) {
        const s = sec(p);
        const it = s && [...s.querySelectorAll(".kf-liste .kf-item.klickbar")].find((x) => nom(x) === person);
        if (it) { it.scrollIntoView({ block: "center", behavior: "instant" }); it.click(); return { ok: true, radar: p, person, text: n(it.innerText).slice(0, 160) }; }
      }
      return { ok: false, grund: `la ligne de « ${person} » n est plus cliquable au moment du clic` };
    }, cible.person);
    if (!geklickt.ok) return { statut: "FAIL", lu: { ...radare, ecran: wo, cible },
      grund: geklickt.grund };

    // L EFFET, jamais le clic : le select du dossier porte LE NOM de la ligne.
    const nachher = await abwarten(page, (person) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      const sel = sec && sec.querySelector(".sec-h select.inp");
      const opt = sel && sel.selectedOptions && sel.selectedOptions[0];
      const name = opt ? n(opt.text) : null;
      return name === person ? { wert: sel.value, name } : null;
    }, cible.person, 15);
    if (!nachher) {
      const jetzt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const sel = sec && sec.querySelector(".sec-h select.inp");
        const opt = sel && sel.selectedOptions && sel.selectedOptions[0];
        return { wert: sel ? sel.value : null, name: opt ? n(opt.text) : null };
      });
      return { statut: "FAIL", lu: { ...radare, ecran: wo, geklickt, vorher, jetzt },
        grund: `apres le clic sur la ligne de « ${cible.person} », le dossier de la section 🗄️ porte « ${jetzt.name} » : le saut vers l Unterlagenkasten de la personne concernee ne se fait pas` };
    }

    return { statut: "PASS", lu: { ...radare, ecran: wo,
      sprung_zum_kasten: { versucht: true, ...geklickt, vorher, nachher, wirkung: true },
      hinweis: "le Verlauf et la cloche ne sont pas mesures par cette recette ; le second fait de la fiche (un seul exemplaire par type et par personne) non plus" } };
  },

  // ------------------------------------------------------------
  //  S83 · LE CONTROLE D UN DOCUMENT — trois etats, trois relectures.
  //  La fiche : trois boutons selon l etat courant ; « unklar » et « ungültig »
  //  ouvrent une frage() dont le champ Motiv est PFLICHT (le bouton reste
  //  ferme sans lui) ; la porte refuse un statut inconnu et un motif manquant.
  //  CE QU ON RELIT, ET POURQUOI :
  //   · la CLASSE de la pastille de controle (orange = ungeprueft, rot =
  //     unklar/ungueltig, gruen = geprueft) — jamais le libelle d un bouton ;
  //   · la DISPARITION du bouton de l etat courant (un ecran qui n offre plus
  //     que deux boutons dit lequel il porte, sans une syllabe traduite) ;
  //   · le MOTIF lui-meme, que l ecran recopie en « 🔎 … » sous la ligne.
  //  CE QUE LA PIECE NE FAIT PAS : fermer un homme. Le type est choisi au
  //  registre parmi ceux qui ne sont ni Pflicht ni Voraussetzung de fonction
  //  (voir `dokumentSicherstellen`), sans quoi M15 serait NICHT PLANBAR et sa
  //  paie bloquee entre le depot et le controle. Et la piece est PURGEE dans
  //  un `finally` : un echec en cours de route ne laisse rien derriere lui.
  // ------------------------------------------------------------
  "verwaltung-dokument-pruefen": async (page, o) => {
    let gelegt = null;
    const lauf = async () => {
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      gelegt = await dokumentSicherstellen(page, o);
      if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };

      const unsere = async () => {
        const d = await dokZeilen(page, DOK_MARKE);
        return d && d.zeilen ? d.zeilen.find((z) => z.unsere) || null : null;
      };
      const anfang = await unsere();
      if (!anfang) return { statut: "FAIL", grund: `le document depose (Notiz « ${DOK_MARKE} ») ne se relit pas dans le dossier de ${maName(MA)}` };

      const etappen = [{ wann: "depose", chip: anfang.pruef_klasse, text: anfang.pruef_text, knoepfe: anfang.knoepfe }];

      // ① « ? unklar » — motif obligatoire.
      const v1 = await toastsLesen(page);
      const k1 = await pruefKlick(page, DOK_MARKE, "?");
      if (!k1.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ? unklar » ne se trouve pas : ${k1.grund}` };
      const b1 = await frageBestaetigen(page, `${GRUND} · unklar`);
      if (!b1.valide) return { statut: "BLOCKED", lu: { etappen, boite: b1 },
        grund: `la boite « unklar » ne s est pas validee : ${b1.grund}` };
      const nach1 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        // l effet attendu : le bouton « ? » n est plus offert (c est l etat courant)
        return knoepfe.length && !knoepfe.some((t) => t.startsWith("?"))
          ? { chip: chip ? chip.className : null, text: chip ? n(chip.innerText).slice(0, 120) : null,
            knoepfe, motiv: n(it.innerText).includes("VT2609 · bloc BE") ? "relu sous la ligne" : "absent" }
          : null;
      }, DOK_MARKE, 20, v1);
      if (!nach1.r) {
        if (nach1.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach1.toasts },
          grund: `la porte refuse le controle « unklar » : « ${nach1.fehler} »` };
        return { statut: "FAIL", lu: { etappen, toasts: nach1.toasts },
          grund: "apres « ? unklar » l ecran offre toujours le bouton « ? » et aucune erreur n a ete dite : le controle n a pas ete pose" };
      }
      if (!/rot/.test(nach1.r.chip || "")) return { statut: "FAIL", lu: { etappen, nach1: nach1.r },
        grund: `la pastille de controle devrait passer « rot » apres « unklar » ; elle porte « ${nach1.r.chip} »` };
      etappen.push({ wann: "unklar", chip: nach1.r.chip, text: nach1.r.text, knoepfe: nach1.r.knoepfe, motiv: nach1.r.motiv, boite: b1.boite });

      // ② « ✕ ungültig » — motif obligatoire, et le bouton « ? » revient.
      const v2 = await toastsLesen(page);
      const k2 = await pruefKlick(page, DOK_MARKE, "✕");
      if (!k2.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ✕ ungültig » ne se trouve pas : ${k2.grund}` };
      const b2 = await frageBestaetigen(page, `${GRUND} · ungueltig`);
      if (!b2.valide) return { statut: "BLOCKED", lu: { etappen, boite: b2 },
        grund: `la boite « ungültig » ne s est pas validee : ${b2.grund}` };
      const nach2 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        return knoepfe.length && !knoepfe.some((t) => t.startsWith("✕"))
          ? { chip: chip ? chip.className : null, text: chip ? n(chip.innerText).slice(0, 120) : null, knoepfe }
          : null;
      }, DOK_MARKE, 20, v2);
      if (!nach2.r) {
        if (nach2.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach2.toasts },
          grund: `la porte refuse le controle « ungültig » : « ${nach2.fehler} »` };
        return { statut: "FAIL", lu: { etappen, toasts: nach2.toasts },
          grund: "apres « ✕ ungültig » l ecran offre toujours le bouton « ✕ » et aucune erreur n a ete dite : le controle n a pas ete pose" };
      }
      if (!/rot/.test(nach2.r.chip || "")) return { statut: "FAIL", lu: { etappen, nach2: nach2.r },
        grund: `la pastille de controle devrait rester « rot » apres « ungültig » ; elle porte « ${nach2.r.chip} »` };
      etappen.push({ wann: "ungueltig", chip: nach2.r.chip, text: nach2.r.text, knoepfe: nach2.r.knoepfe, boite: b2.boite });

      // ③ « ✓ geprüft » — sans boite (la fiche : seul un statut douteux exige un motif).
      const v3 = await toastsLesen(page);
      const k3 = await pruefKlick(page, DOK_MARKE, "✓");
      if (!k3.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ✓ geprüft » ne se trouve pas : ${k3.grund}` };
      const nach3 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        return chip && /gruen/.test(chip.className)
          ? { chip: chip.className, text: n(chip.innerText).slice(0, 140), knoepfe }
          : null;
      }, DOK_MARKE, 20, v3);
      if (!nach3.r) {
        if (nach3.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach3.toasts },
          grund: `la porte refuse le controle « geprüft » : « ${nach3.fehler} »` };
        const jetzt = await unsere();
        return { statut: "FAIL", lu: { etappen, jetzt, toasts: nach3.toasts },
          grund: "apres « ✓ geprüft » la pastille de controle ne passe pas « gruen »" };
      }
      etappen.push({ wann: "geprueft", chip: nach3.r.chip, text: nach3.r.text, knoepfe: nach3.r.knoepfe });

      return { statut: "PASS", lu: {
        mitarbeiter: maName(MA), dokument: gelegt.typ || anfang.typ, marke: DOK_MARKE,
        etappen,
        // la pastille verte porte « ✓ geprüft · <qui> · <quand> » : le Bloc 9
        // exige « personne ayant verifie ; date de verification », et c est la
        // qu on le relit.
        kontrolle_signiert: /·/.test(nach3.r.text || ""),
        hinweis: "les traces dokument_unklar / dokument_ungueltig / dokument_geprueft ne sont pas relues au Verlauf par cette recette",
      } };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    return { ...r, lu: { ...(r.lu || {}), aufraeumen: putz } };
  },

  // ------------------------------------------------------------
  //  S84 · RETIRER PUIS RENDRE. La fiche : 🗑 ouvre une frage() NOMMEE (type,
  //  porteur, echeance) ; la porte pose un `deletedAt` — elle ARCHIVE, elle ne
  //  detruit pas ; la piece reparait sous « 🗃 Archivierte Dokumente » et
  //  « ↩ Wiederherstellen » la rend, avec un MOTIF obligatoire, un role
  //  habilite et le refus si le mois du retrait est clos.
  //  L IDENTITE se prend par `data-archiv`, et elle se CORROBORE : un seul id
  //  neuf, dont la ligne porte le type que la recette vient de deposer. Sans
  //  cela, « celui qui n etait pas la avant » finirait par designer une piece
  //  de la campagne — et ce sont les boutons de purge qu on lui appliquerait.
  //  La piece est purgee dans un `finally` : le geste ne laisse rien.
  // ------------------------------------------------------------
  "verwaltung-dokument-entfernen-retour": async (page, o) => {
    let gelegt = null;
    const lauf = async () => {
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      gelegt = await dokumentSicherstellen(page, o);
      if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };

      const archivVorher = await archivLesen(page);
      if (!archivVorher) return { statut: "BLOCKED",
        grund: "la corbeille « 🗃 Archivierte Dokumente » ne se lit pas (section 🗄️ absente) : sans l etat d avant, l identifiant neuf n est pas identifiable et aucun bouton ne sera clique" };

      const v1 = await toastsLesen(page);
      const k = await dokEntfernenKlick(page, DOK_MARKE);
      if (!k.ok) return { statut: "BLOCKED", grund: `le bouton 🗑 de la ligne ne se trouve pas : ${k.grund}` };
      const boite = await frageBestaetigen(page, null);
      if (!boite.valide) return { statut: "BLOCKED", lu: { boite },
        grund: `la boite « Dokument wirklich entfernen? » ne s est pas validee : ${boite.grund}` };

      // EFFET ①: la piece quitte la liste active ET entre dans la corbeille.
      const nachEntfernen = await abwartenMitToast(page, ({ alt, m }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .some((x) => n(x.innerText).includes(m));
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
        const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
        if (aktiv || !neu.length) return null;
        return { neu: neu.map((x) => ({
          id: x.getAttribute("data-archiv"),
          text: n(x.innerText).slice(0, 220),
          zurueck: !!document.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
          endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
        })) };
      }, { alt: archivVorher.ids, m: DOK_MARKE }, 25, v1);
      if (!nachEntfernen.r) {
        if (nachEntfernen.fehler) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, toasts: nachEntfernen.toasts },
          grund: `la porte refuse le retrait : « ${nachEntfernen.fehler} »` };
        return { statut: "FAIL", lu: { archiv_vorher: archivVorher.ids, toasts: nachEntfernen.toasts },
          grund: "apres le 🗑 confirme, la piece ne quitte pas la liste active ou n entre pas dans « 🗃 Archivierte Dokumente », et aucune erreur n a ete dite" };
      }
      const juge = einzigeNeueZeile(nachEntfernen.r.neu, gelegt.typ, "la piece retiree");
      if (!juge.ok) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, neu: nachEntfernen.r.neu },
        grund: juge.grund };
      const archiviert = juge.zeile;
      if (!archiviert.zurueck) return { statut: "BLOCKED", lu: { archiviert },
        grund: `la piece est bien archivee (id ${archiviert.id}) mais aucun bouton [data-testid="dok-zurueck-${archiviert.id}"] ne se rend : RueckwegKnopf n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung), lus sur verlaufAkteur().rolle` };

      // EFFET ②: le retour, avec son motif.
      const v2 = await toastsLesen(page);
      const kz = await archivKnopfKlick(page, `dok-zurueck-${archiviert.id}`);
      if (!kz.ok) return { statut: "BLOCKED", lu: { archiviert }, grund: kz.grund };
      const boite2 = await frageBestaetigen(page, `${GRUND} · Rueckweg Dokument`);
      if (!boite2.valide) return { statut: "BLOCKED", lu: { archiviert, boite: boite2 },
        grund: `la boite « Dokument wiederherstellen » ne s est pas validee : ${boite2.grund}` };
      const zurueck = await abwartenMitToast(page, ({ m, id }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const nochImKorb = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
        return it && !nochImKorb ? { aktiv_text: n(it.innerText).slice(0, 240), noch_im_korb: nochImKorb } : null;
      }, { m: DOK_MARKE, id: archiviert.id }, 25, v2);
      if (!zurueck.r) {
        // Le mois du retrait peut etre clos : `dokumentWiederherstellen`
        // (repository.js l.882) appelle `monatsWache(alt.deletedAt)`. C est un
        // refus LEGITIME, il se lit dans le toast, et il rend BLOCKED.
        if (zurueck.fehler) return { statut: "BLOCKED", lu: { archiviert, toasts: zurueck.toasts },
          grund: `la porte refuse le retour : « ${zurueck.fehler} »` };
        return { statut: "FAIL", lu: { archiviert, toasts: zurueck.toasts },
          grund: "apres « ↩ Wiederherstellen » confirme, la piece ne revient pas dans la liste active (ou reste dans la corbeille), et aucune erreur n a ete dite" };
      }
      return { statut: "PASS", lu: {
        mitarbeiter: maName(MA), dokument_id: archiviert.id, dokument_typ: gelegt.typ,
        entfernt: { boite: boite.boite, archiv_text: archiviert.text },
        zurueck: { boite: boite2.boite, aktiv_text: zurueck.r.aktiv_text },
        hinweis: "les traces dokument_entfernt / dokument_wiederhergestellt et la cloche « dispo:verwaltung » ne sont pas relues au Verlauf par cette recette",
      } };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    return { ...r, lu: { ...(r.lu || {}), aufraeumen: putz } };
  },

  // ------------------------------------------------------------
  //  S84 · LA PURGE ART. 17 DSGVO. La fiche est formelle : le bouton n existe
  //  QUE dans la liste des archives — jamais sur une piece active, donc jamais
  //  en un seul clic. La recette fait donc les DEUX gestes : elle archive
  //  d abord (c est la precondition que la porte exige, « Erst entfernen, dann
  //  endgültig löschen »), puis elle purge avec son motif.
  //  RELECTURE : la ligne quitte la corbeille ET ne revient pas dans la liste
  //  active — et le bouton de purge n existe plus, donc un second clic ne peut
  //  pas emporter la voisine. Le monde ressort sans la piece de la recette.
  //  CE QUE CE GESTE NE PROUVE PAS, ET NE PRETEND PLUS PROUVER : la promesse
  //  Art. 9 de la fiche (« le journal dit QU une piece de ce type a disparu,
  //  par qui et pourquoi — jamais son nom »). Elle se verifie a l ecran
  //  Verlauf, pas ici. Le champ `toasts` ne porte que ce que la maison a dit a
  //  l ecran PENDANT le geste, et il est nomme comme tel.
  // ------------------------------------------------------------
  "verwaltung-dokument-endgueltig": async (page, o) => {
    let gelegt = null;
    const lauf = async () => {
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      gelegt = await dokumentSicherstellen(page, o);
      if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };

      // Precondition de la fiche : la piece doit DEJA etre a la corbeille.
      const archivVorher = await archivLesen(page);
      if (!archivVorher) return { statut: "BLOCKED",
        grund: "la corbeille « 🗃 Archivierte Dokumente » ne se lit pas (section 🗄️ absente) : sans l etat d avant, aucun bouton de purge ne sera clique" };

      const v1 = await toastsLesen(page);
      const k = await dokEntfernenKlick(page, DOK_MARKE);
      if (!k.ok) return { statut: "BLOCKED", grund: `le 🗑 de la ligne (premier geste, obligatoire avant la purge) ne se trouve pas : ${k.grund}` };
      const boite = await frageBestaetigen(page, null);
      if (!boite.valide) return { statut: "BLOCKED", lu: { boite },
        grund: `la boite de retrait ne s est pas validee : ${boite.grund}` };
      const imKorb = await abwartenMitToast(page, ({ alt }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const det = sec && sec.querySelector("details.vw-archiv");
        if (!det) return null;
        det.open = true;
        const items = [...det.querySelectorAll(".kf-item[data-archiv]")];
        const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
        if (!neu.length) return null;
        return { neu: neu.map((x) => ({
          id: x.getAttribute("data-archiv"),
          text: n(x.innerText).slice(0, 220),
          endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
        })) };
      }, { alt: archivVorher.ids }, 25, v1);
      if (!imKorb.r) {
        if (imKorb.fehler) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, toasts: imKorb.toasts },
          grund: `la porte refuse le retrait, la purge ne peut pas etre jouee : « ${imKorb.fehler} »` };
        return { statut: "FAIL", lu: { archiv_vorher: archivVorher.ids, toasts: imKorb.toasts },
          grund: "la piece ne rejoint pas « 🗃 Archivierte Dokumente » et rien n a ete dit : la purge ne peut pas etre jouee sans ce premier geste" };
      }
      const juge = einzigeNeueZeile(imKorb.r.neu, gelegt.typ, "la piece retiree");
      if (!juge.ok) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, neu: imKorb.r.neu },
        grund: juge.grund };
      const archiviert = juge.zeile;
      if (!archiviert.endgueltig) return { statut: "BLOCKED", lu: { archiviert },
        grund: `aucun bouton [data-testid="dok-endgueltig-${archiviert.id}"] : le RueckwegKnopf de purge n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung), lus sur verlaufAkteur().rolle` };

      const v2 = await toastsLesen(page);
      const ke = await archivKnopfKlick(page, `dok-endgueltig-${archiviert.id}`);
      if (!ke.ok) return { statut: "BLOCKED", lu: { archiviert }, grund: ke.grund };
      const boite2 = await frageBestaetigen(page, `${GRUND} · Art. 17 DSGVO`);
      if (!boite2.valide) return { statut: "BLOCKED", lu: { archiviert, boite: boite2 },
        grund: `la boite « Dokument endgültig löschen » ne s est pas validee : ${boite2.grund}` };

      const weg = await abwartenMitToast(page, ({ m, id }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const imKorb = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
        const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .some((x) => n(x.innerText).includes(m));
        if (imKorb || aktiv) return null;
        return { im_korb: imKorb, in_aktiver_liste: aktiv,
          knopf_weg: !document.querySelector(`[data-testid="dok-endgueltig-${id}"]`),
          archiv_rest: det ? [...det.querySelectorAll(".kf-item[data-archiv]")].length : 0 };
      }, { m: DOK_MARKE, id: archiviert.id }, 30, v2);
      if (!weg.r) {
        // `dokumentEndgueltigLoeschen` (repository.js l.803) appelle
        // `monatsWache(alt.deletedAt)` : un mois clos REFUSE la purge, et la
        // fiche nomme ce bord. Un refus n est pas un rouge.
        if (weg.fehler) return { statut: "BLOCKED", lu: { archiviert, toasts: weg.toasts },
          grund: `la porte refuse la purge : « ${weg.fehler} »` };
        return { statut: "FAIL", lu: { archiviert, toasts: weg.toasts },
          grund: "apres « 🗑 Endgültig löschen » confirme, la piece est toujours lisible (corbeille ou liste active) et aucune erreur n a ete dite" };
      }
      return { statut: "PASS", lu: {
        mitarbeiter: maName(MA), dokument_id: archiviert.id, dokument_typ: gelegt.typ,
        erst_archiviert: archiviert.text,
        boite: boite2.boite,
        nach_der_purge: weg.r,
        // ce que la MAISON a dit a l ecran pendant le geste — releve DANS la
        // boucle, sinon un toast de 2 600 ms n est jamais la quand on regarde.
        gesagt: weg.toasts.map((x) => `${x.typ}: ${x.text}`),
        hinweis: "la trace dokument_endgueltig_geloescht et sa promesse Art. 9 (« ni le nom du fichier ni celui du type ») ne sont PAS mesurees ici : elles se lisent a l ecran Verlauf",
      } };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    return { ...r, lu: { ...(r.lu || {}), aufraeumen: putz } };
  },

  // ------------------------------------------------------------
  //  S85 · « ＋ Schulung ». La fiche : Thema et Von obligatoires, Bis jamais
  //  avant Von, Mitarbeiter vide = « alle / Gruppenschulung ». On NOMME le
  //  Mitarbeiter (une Gruppenschulung fermerait la periode a TOUT LE MONDE,
  //  bord explicite de la fiche) et on place la periode au 15-16.12.2026, hors
  //  des quatorze jours joues : la recette ne rend personne « nicht planbar »
  //  sur un jour de la campagne. Cout 0,00 €, Baustelle vide = cout general :
  //  aucune rentabilite de chantier ne bouge.
  //  UN PASS NE SE DONNE PAS A UN GESTE QUI N A PAS EU LIEU. Au second tour la
  //  formation est deja au tableau (le geste de retour la restitue) : la
  //  recette relisait alors la ligne d hier et rendait PASS sans avoir clique
  //  « ＋ Schulung » une seule fois. Elle RETIRE donc la sienne — la sienne
  //  seule, sous son theme — et la recree pour de bon.
  //  CE QUE CELA COUTE, ET QUI EST DIT : aucun ecran ne purge une Schulung
  //  retiree (la porte DEMENAGE vers `schulungenPapierkorb`). Le « Papierkorb —
  //  entfernte Schulungen » gagne donc une entree de la recette par rejeu,
  //  theme « VT2609 BE Probe Schulung », 0,00 €, hors campagne. Elle ne bloque
  //  ni planning ni paie ; le pupitre peut la laisser.
  //  RELECTURE : la ligne existe au tableau avec son theme, son homme, sa
  //  periode, sa pastille de phase et son imputation.
  // ------------------------------------------------------------
  "verwaltung-schulung-anlegen": async (page, o) => {
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vorher = await schulungZeilen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "aucune section « 🎓 » (Ausbildung & Schulungen) sur l ecran" };

    let zurueckgenommen = null;
    if (vorher.zeilen && vorher.zeilen.some((z) => z.thema.includes(SCHULUNG_THEMA))) {
      const weg = await schulungEntfernen(page, `${GRUND} · Platz machen fuer eine echte Anlage`);
      if (!weg.ok) return { statut: "BLOCKED", lu: { vorher },
        grund: `la formation de la recette est deja au tableau et ne se retire pas pour etre recreee : ${weg.grund} — sans ce retrait, le geste « ＋ Schulung » ne serait pas joue et son PASS serait un vert d hier` };
      zurueckgenommen = weg.boite;
    }

    const angelegt = await schulungSicherstellen(page, o);
    if (!angelegt.ok) return { statut: "BLOCKED", lu: { vorher }, grund: angelegt.grund };
    if (angelegt.schon_da !== false) return { statut: "BLOCKED", lu: { vorher },
      grund: "la formation etait encore au tableau apres son retrait : le bouton « ＋ Schulung » n a pas ete joue, et un PASS ne se donne pas a un geste qui n a pas eu lieu" };

    const nachher = await schulungZeilen(page);
    const zeile = nachher && nachher.zeilen
      ? nachher.zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA)) : null;
    if (!zeile) return { statut: "FAIL", lu: { vorher, nachher },
      grund: `la formation « ${SCHULUNG_THEMA} » ne se relit pas au tableau apres l enregistrement` };
    if (!zeile.mitarbeiter.includes(maName(MA)))
      return { statut: "FAIL", lu: { zeile },
        grund: `la ligne porte « ${zeile.mitarbeiter} » au lieu de « ${maName(MA)} » : la formation n est pas sur le bon homme` };
    return { statut: "PASS", lu: {
      wirklich_angelegt: true,
      ...(zurueckgenommen ? { vorher_entfernt: zurueckgenommen } : {}),
      zeile,
      kopf: nachher.kopf, summen: nachher.summen,
      zeitraum_gewollt: `${SCHULUNG_VON} → ${SCHULUNG_BIS}`,
      hinweis: "la trace schulung_angelegt et la cloche « ma:<id> » ne sont pas relues par cette recette ; l entree laissee au Papierkorb par le retrait prealable reste a l ecran",
    } };
  },

  // ------------------------------------------------------------
  //  S85 · « ⏳ offen — bezahlt? ». La fiche : clic DIRECT, sans boite de
  //  confirmation, meme porte que la creation, et une trace dediee
  //  `schulung_bezahlt`. Le chip passe au vert « ✓ bezahlt ».
  //  LE FAUX VERT QU ON EVITE ICI : « bezahlt » est ecrit DANS le bouton qui
  //  propose l action (« ⏳ offen — bezahlt? »). Chercher ce mot dans la
  //  cellule attraperait le bouton, pas le statut. On exige donc un
  //  `span.kf-chip.gruen` ET l absence de tout bouton dans la cellule.
  // ------------------------------------------------------------
  "verwaltung-schulung-bezahlt": async (page, o) => {
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vor = await schulungSicherstellen(page, o);
    if (!vor.ok) return { statut: "BLOCKED", grund: `precondition : ${vor.grund}` };

    let avant = (await schulungZeilen(page)).zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA));
    if (!avant) return { statut: "FAIL", grund: `la formation « ${SCHULUNG_THEMA} » ne se relit pas au tableau` };
    // REJEU : un tour precedent a deja regle cette formation. On ne se contente
    // pas de relire un vert d hier (« rejouer ecrase et duplique ») : on la
    // remet a « offen » par sa fiche, et le geste se joue pour de vrai.
    let ruecksetzung = null;
    if (!avant.bezahlt_knopf && /gruen/.test(avant.bezahlt_klasse || "")) {
      const auf = await schulungAktion(page, SCHULUNG_THEMA, "✎");
      if (!auf.ok) return { statut: "BLOCKED", lu: { avant },
        grund: `la formation est deja « bezahlt » et sa fiche ne s ouvre pas pour la remettre a « offen » : ${auf.grund}` };
      await warten(600);
      const zurueck = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        // DANS SA SECTION : l ecran des Schulungen n en porte qu un, mais la
        // regle du lot est la meme partout — un formulaire se cherche chez lui.
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
        const form = sec && sec.querySelector(".kf-item.blau .fp-form");
        if (!form) return { ok: false, grund: "la fiche ne s est pas ouverte" };
        const el = [...form.querySelectorAll("select.inp")]
          .find((s) => [...s.options].some((x) => x.value === "bezahlt"));
        if (!el) return { ok: false, grund: "aucun select « Bezahlt? » dans la fiche" };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, "offen");
        el.dispatchEvent(new Event("change", { bubbles: true }));
        const b = sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
        if (!b || b.disabled) return { ok: false, grund: "aucun bouton « Speichern » actif dans la fiche" };
        b.click(); return { ok: true };
      });
      if (!zurueck.ok) return { statut: "BLOCKED", lu: { avant }, grund: zurueck.grund };
      const offen = await abwarten(page, (thema) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
        const zelle = tr && tr.children[5];
        return zelle && zelle.querySelector("button") ? { text: n(zelle.innerText) } : null;
      }, SCHULUNG_THEMA, 25);
      if (!offen) return { statut: "BLOCKED", lu: { avant },
        grund: "la formation reste « bezahlt » : impossible de la remettre a « offen » pour rejouer le geste" };
      ruecksetzung = offen;
      avant = (await schulungZeilen(page)).zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA));
    }

    const vorToasts = await toastsLesen(page);
    const k = await page.evaluate((thema) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      const tbl = sec && sec.querySelector("table.tbl");
      if (!tbl) return { ok: false, grund: "aucun tableau dans la section 🎓" };
      const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      if (!tr) return { ok: false, grund: `aucune ligne « ${thema} »` };
      const b = tr.children[5] && tr.children[5].querySelector("button");
      if (!b) return { ok: false, grund: "la cellule « Bezahlt » n offre aucun bouton (deja regle ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, libelle: n(b.innerText), sichtbar: r.width > 0 && r.height > 0 };
    }, SCHULUNG_THEMA);
    if (!k.ok) return { statut: "BLOCKED", lu: { avant }, grund: k.grund };

    // L EFFET, jamais le clic : la pastille verte, et plus aucun bouton.
    const apres = await abwartenMitToast(page, (thema) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      const tbl = sec && sec.querySelector("table.tbl");
      if (!tbl) return null;
      const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      if (!tr) return null;
      const zelle = tr.children[5];
      const chip = zelle ? zelle.querySelector("span.kf-chip") : null;
      const knopf = zelle ? zelle.querySelector("button") : null;
      return chip && /gruen/.test(chip.className) && !knopf
        ? { klasse: chip.className, text: n(chip.innerText), knopf: false, zeile: n(tr.innerText).slice(0, 240) }
        : null;
    }, SCHULUNG_THEMA, 25, vorToasts);
    if (!apres.r) {
      const jetzt = (await schulungZeilen(page)).zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA));
      if (apres.fehler) return { statut: "BLOCKED", lu: { avant, jetzt, toasts: apres.toasts, geklickt: k },
        grund: `la porte refuse le reglement : « ${apres.fehler} »` };
      return { statut: "FAIL", lu: { avant, jetzt, toasts: apres.toasts, geklickt: k },
        grund: "apres le clic, la cellule « Bezahlt » ne porte pas de span.kf-chip.gruen sans bouton, et aucune erreur n a ete dite : le reglement n est pas relu a l ecran" };
    }
    return { statut: "PASS", lu: {
      ...(ruecksetzung ? { war_schon_bezahlt_und_zurueckgesetzt: ruecksetzung } : {}),
      avant: { bezahlt: avant.bezahlt_text, klasse: avant.bezahlt_klasse, knopf: avant.bezahlt_knopf },
      geklickt: k.libelle, apres: apres.r,
      hinweis: "la trace schulung_bezahlt n est pas relue au Verlauf par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S85 · 🗑 ENTFERNEN ET ↩ WIEDERHERSTELLEN. La fiche : la question demande
  //  un MOTIF (nouveaute du 04.09) et dit ou la piece va (« wandert in den
  //  Papierkorb — Kosten und Zeitraum bleiben lesbar ») ; la porte DEMENAGE
  //  vers `schulungenPapierkorb`, jamais un filter sec sur une piece qui porte
  //  de l argent ; le retour exige role, motif, et le mois du DEBUT de la
  //  formation non clos.
  //  IDENTITE par `data-papierkorb`, CORROBOREE par le theme lu dans la ligne
  //  neuve : rendre a la vie une Schulung que quelqu un avait deliberement
  //  retiree ramenerait ses couts au Statistiker et refermerait la periode
  //  d un homme. Un seul id neuf, et il porte notre theme, sinon rien.
  // ------------------------------------------------------------
  "verwaltung-schulung-loeschen-retour": async (page, o) => {
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vor = await schulungSicherstellen(page, o);
    if (!vor.ok) return { statut: "BLOCKED", grund: `precondition : ${vor.grund}` };

    const korbVorher = await schulungKorbLesen(page);
    if (!korbVorher) return { statut: "BLOCKED",
      grund: "le « Papierkorb — entfernte Schulungen » ne se lit pas (section 🎓 absente) : sans l etat d avant, l identifiant neuf n est pas identifiable et aucun bouton de retour ne sera clique" };

    const v1 = await toastsLesen(page);
    const k = await schulungAktion(page, SCHULUNG_THEMA, "🗑");
    if (!k.ok) return { statut: "BLOCKED", grund: `le bouton 🗑 de la ligne ne se trouve pas : ${k.grund}` };
    const boite = await frageBestaetigen(page, `${GRUND} · Schulung entfernen`);
    if (!boite.valide) return { statut: "BLOCKED", lu: { boite },
      grund: `la boite « Schulung wirklich entfernen? » ne s est pas validee : ${boite.grund}` };

    const imKorb = await abwartenMitToast(page, ({ thema, alt }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      if (!sec) return null;
      const tbl = sec.querySelector("table.tbl");
      const nochAktiv = tbl && [...tbl.querySelectorAll("tbody tr")]
        .some((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const items = det ? [...det.querySelectorAll(".kf-item[data-papierkorb]")] : [];
      const neu = items.filter((x) => !alt.includes(x.getAttribute("data-papierkorb")));
      if (nochAktiv || !neu.length) return null;
      return { neu: neu.map((x) => ({
        id: x.getAttribute("data-papierkorb"),
        text: n(x.innerText).slice(0, 260),
        zurueck: !!document.querySelector(`[data-testid="schulung-zurueck-${x.getAttribute("data-papierkorb")}"]`),
      })) };
    }, { thema: SCHULUNG_THEMA, alt: korbVorher.ids }, 25, v1);
    if (!imKorb.r) {
      if (imKorb.fehler) return { statut: "BLOCKED", lu: { korb_vorher: korbVorher.ids, toasts: imKorb.toasts },
        grund: `la porte refuse le retrait : « ${imKorb.fehler} »` };
      return { statut: "FAIL", lu: { korb_vorher: korbVorher.ids, toasts: imKorb.toasts },
        grund: "apres le 🗑 confirme, la formation ne quitte pas le tableau ou n entre pas dans « Papierkorb — entfernte Schulungen », et aucune erreur n a ete dite" };
    }
    const juge = einzigeNeueZeile(imKorb.r.neu, SCHULUNG_THEMA, "la formation retiree");
    if (!juge.ok) return { statut: "BLOCKED", lu: { korb_vorher: korbVorher.ids, neu: imKorb.r.neu },
      grund: juge.grund };
    const papierkorb = juge.zeile;
    if (!papierkorb.zurueck) return { statut: "BLOCKED", lu: { papierkorb },
      grund: `la formation est bien en corbeille (id ${papierkorb.id}) mais aucun bouton [data-testid="schulung-zurueck-${papierkorb.id}"] ne se rend : RueckwegKnopf n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung)` };

    const v2 = await toastsLesen(page);
    const kz = await page.evaluate((testId) => {
      const det = document.querySelector("section.sec details.vw-archiv");
      if (det) det.open = true;
      const b = document.querySelector(`[data-testid="${testId}"]`);
      if (!b) return { ok: false, grund: `aucun bouton [data-testid="${testId}"]` };
      if (b.disabled) return { ok: false, grund: "bouton ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
    }, `schulung-zurueck-${papierkorb.id}`);
    if (!kz.ok) return { statut: "BLOCKED", lu: { papierkorb }, grund: kz.grund };
    const boite2 = await frageBestaetigen(page, `${GRUND} · Rueckweg Schulung`);
    if (!boite2.valide) return { statut: "BLOCKED", lu: { papierkorb, boite: boite2 },
      grund: `la boite « Schulung wiederherstellen » ne s est pas validee : ${boite2.grund}` };

    const zurueck = await abwartenMitToast(page, ({ thema, id }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      if (!sec) return null;
      const tbl = sec.querySelector("table.tbl");
      const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
        .find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const nochImKorb = !!(det && det.querySelector(`.kf-item[data-papierkorb="${id}"]`));
      return tr && !nochImKorb
        ? { zeile: n(tr.innerText).slice(0, 260), noch_im_korb: nochImKorb,
          kosten: n(tr.children[4] ? tr.children[4].innerText : "") }
        : null;
    }, { thema: SCHULUNG_THEMA, id: papierkorb.id }, 25, v2);
    if (!zurueck.r) {
      // Le mois du DEBUT de la formation peut etre clos : la porte refuse, et
      // ce refus est correct — il rend BLOCKED, pas FAIL.
      if (zurueck.fehler) return { statut: "BLOCKED", lu: { papierkorb, toasts: zurueck.toasts },
        grund: `la porte refuse le retour : « ${zurueck.fehler} » — la formation reste au Papierkorb` };
      return { statut: "FAIL", lu: { papierkorb, toasts: zurueck.toasts },
        grund: "apres « ↩ Wiederherstellen » confirme, la formation ne revient pas au tableau (ou reste en corbeille), et aucune erreur n a ete dite" };
    }
    return { statut: "PASS", lu: {
      schulung_id: papierkorb.id,
      entfernt: { boite: boite.boite, papierkorb_text: papierkorb.text },
      zurueck: { boite: boite2.boite, zeile: zurueck.r.zeile, kosten: zurueck.r.kosten },
      hinweis: "les traces schulung_entfernt / schulung_wiederhergestellt et la cloche ne sont pas relues par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S86 · « 📤 Vorlage hochladen ». CE GESTE NE SE JOUE PAS, ET VOICI
  //  POURQUOI — le dire est la reparation, pas un aveu.
  //
  //  La fiche l ecrit elle-meme : la porte « ecrase l ancien modele (un seul a
  //  la fois) » et « aucune trace de version anterieure cote fichier — seul le
  //  Verlauf garde le nom de l ancien modele remplace ». Le code le confirme
  //  (repository.js l.1988) : `await sSet(VERWALTUNG_KEY, { ...S, urlaubVorlage:
  //  neu })`. Televerser le PNG de la recette effacerait donc le FORMULAIRE
  //  OFFICIEL DE DEMANDE DE CONGE de toute la maison : chaque Mitarbeiter qui
  //  clique « 📎 Formular » telechargerait un PNG d un pixel.
  //
  //  ET LE RETOUR N EXISTE PAS DEPUIS L ECRAN. `urlaubVorlageSetzen` demande un
  //  `fileId` ; l ecran n expose que le `fname` dans le libelle du bouton 📎
  //  (VerwaltungBereich.jsx l.1362). Aucune lecture du navigateur ne rend
  //  l identifiant de l ancien fichier, donc aucune remise en place ne peut
  //  etre PROUVEE — et une remise en place non prouvee n est pas une remise en
  //  place. Un objet de l entreprise ne se detruit pas pour un vert.
  //
  //  Quand la maison n a AUCUN modele, le geste ne detruirait rien — mais il
  //  installerait pour toujours un PNG d un pixel comme formulaire officiel,
  //  sans aucun ecran pour le retirer. Les deux cas sont donc BLOCKED, et le
  //  motif les distingue.
  //
  //  CE QUI DEBLOQUERAIT CE GESTE : un staging sans campagne, ou une porte qui
  //  rende le `fileId` courant a l ecran (un attribut sur le bouton 📎
  //  suffirait) pour que la recette puisse reposer l original et le relire.
  //  (Avant le 17.09.2026 ce geste televersait pour de bon et rendait PASS.)
  // ------------------------------------------------------------
  "verwaltung-urlaub-vorlage": async (page, o) => {
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    const bereit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      return sec && sec.querySelector("input[type=file]") ? { pret: true } : null;
    }, null, 25);
    if (!bereit) return { statut: "BLOCKED", grund: "aucun input[type=file] dans la section « 🏖 » : la ligne « 📄 Urlaubsantrag-Vorlage » ne se rend pas" };
    const jetzt = await urlaubLesen(page);

    const motif = jetzt && jetzt.vorlage_datei
      ? `la maison porte deja un modele officiel (« ${jetzt.vorlage_datei} ») et la porte urlaubVorlageSetzen n en garde qu UN SEUL : televerser ecraserait le formulaire de demande de conge de toute l entreprise. L ecran n expose que le NOM de l ancien fichier, jamais son fileId : aucune remise en place ne peut etre prouvee, donc le geste ne se joue pas.`
      : "la maison ne porte aucun modele officiel : televerser n ecraserait rien, mais installerait le PNG d un pixel de la recette comme formulaire officiel de demande de conge, et AUCUN ecran ne permet de le retirer ensuite. Le geste ne se joue pas.";

    return { statut: "BLOCKED",
      lu: {
        ecran: wo,
        vorlage_zeile: jetzt ? jetzt.vorlage_zeile : null,
        vorlage_datei: jetzt ? jetzt.vorlage_datei : null,
        datei_feld: jetzt ? jetzt.datei_feld : null,
        was_fehlt: "un fileId lisible a l ecran pour l ancien modele (ou un staging sans campagne)",
      },
      grund: `geste non joue — ${motif}` };
  },

  // ------------------------------------------------------------
  //  S86 · « ✎ bearbeiten » — corriger le compte de conges. La fiche : quatre
  //  cellules deviennent editables, la porte ecrit la DIFFERENCE entre ce que
  //  l ecran avait lu a l ouverture (`basis`) et la valeur fraiche du magasin.
  //
  //  LE PIEGE QUI FAISAIT DE CE GESTE UN DESTRUCTEUR (n°64). `start(m)`
  //  prerempli l Anspruch avec le droit DERIVE du contrat quand aucun n a ete
  //  saisi, mais envoie `basis.anspruch = ""`. Dans `urlaubSpeichern` :
  //  « `const b = zahlOderNull(basis[name]); if (b == null) return saisie;` ».
  //  Le premier enregistrement MATERIALISE donc le droit derive en valeur
  //  saisie a la main, et `urlaubAnspruchAnzeige` cesse pour toujours de dire
  //  « (aus Vertrag) » : le compte d un salarie reel cesse de suivre son
  //  contrat. Rien dans l ecran ne rend ce champ a l etat « non renseigne »
  //  (le champ est un `input[type=number]`, et un vide s enregistre en 0).
  //
  //  CE QUE LA RECETTE FAIT DONC : elle ne joue QUE sur une ligne dont
  //  l Anspruch est DEJA saisi a la main — la cellule le dit par son attribut
  //  `title`, vide dans ce cas, rempli quand le droit vient du contrat. Sur une
  //  telle ligne la difference vaut zero et la porte reecrit la meme valeur.
  //  Si aucune ligne du tableau n est dans ce cas, le geste rend BLOCKED en
  //  nommant ce qui manque.
  //
  //  CE QU ON TOUCHE, ET CE QU ON REND : l Übertrag seul, de +1, relu dans sa
  //  cellule, puis REMIS a sa valeur d origine et relu encore. Et le verdict
  //  COMPARE : Anspruch, Genommen, Rest et le drapeau « aus Vertrag » doivent
  //  ressortir identiques a ce qu ils etaient. Sinon FAIL, avec le mot.
  //  RESERVE NOMMEE : sur un compte dont le `genommen` n avait jamais ete
  //  saisi, la porte l ecrit a 0 — la valeur affichee ne bouge pas (0 et
  //  « non renseigne » se lisent pareil : `+konto.genommen || 0`), et la
  //  comparaison le prouve ligne a ligne.
  // ------------------------------------------------------------
  "verwaltung-urlaubskonto-bearbeiten": async (page, o) => {
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    const bereit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      const tbl = sec && sec.querySelector("table.tbl");
      return tbl && tbl.querySelectorAll("tbody tr").length ? { pret: true } : null;
    }, null, 25);
    if (!bereit) return { statut: "BLOCKED", grund: "le tableau du compte de conges (section « 🏖 ») ne se rend pas en 25 s" };

    const avant = await urlaubLesen(page);
    if (!avant || !avant.zeilen) return { statut: "BLOCKED", grund: "le tableau du compte de conges ne se lit pas" };

    const zahlAus = (s) => {
      const z = parseInt(String(s).replace(/[^0-9-]/g, ""), 10);
      return Number.isFinite(z) ? z : null;
    };
    // « anspruch_titel » vide = un droit DEJA saisi a la main. Le mot du titre
    // est traduit, sa PRESENCE ne l est pas : c est elle qu on lit.
    const spielbar = avant.zeilen.filter((z) => z.bearbeitbar && !String(z.anspruch_titel || "").trim()
      && zahlAus(z.uebertrag) != null);
    const zeile = spielbar.find((z) => z.mitarbeiter.includes(maName(MA))) || spielbar[0];
    if (!zeile) {
      const derives = avant.zeilen.filter((z) => String(z.anspruch_titel || "").trim()).length;
      return { statut: "BLOCKED",
        lu: { zeilen: avant.zeilen, mit_vertrags_anspruch: derives },
        grund: `aucune ligne du compte de conges ne porte un Anspruch DEJA saisi a la main (${derives} ligne(s) sur ${avant.zeilen.length} le derivent du contrat). `
          + "Enregistrer la fiche d une de ces lignes materialiserait pour toujours son droit derive (n°64 : le formulaire s ouvre prerempli, `basis.anspruch` reste vide, la porte ecrit la saisie) — "
          + "le compte d un salarie de la campagne cesserait de suivre son contrat, et aucun ecran ne le rendrait a son etat. Le geste ne se joue pas." };
    }

    const alt = zahlAus(zeile.uebertrag);
    const neu = alt + 1;
    const wer = zeile.mitarbeiter;

    /** Ouvre la fiche, pose l Übertrag, enregistre, et rend la cellule relue. */
    const setzen = async (wert) => {
      const auf = await page.evaluate((name) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr) return { ok: false, grund: "ligne introuvable" };
        const b = tr.children[6] && tr.children[6].querySelector("button.linkbtn");
        if (!b) return { ok: false, grund: "aucun bouton d edition sur la ligne" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
      }, wer);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      await warten(500);
      const gefuellt = await page.evaluate(({ name, wert }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr) return { ok: false, grund: "ligne introuvable apres le clic" };
        const champs = [...tr.querySelectorAll("input.inp.cell")];
        // Anspruch, Genommen, Übertrag, puis l annee : quatre champs, le
        // troisieme est celui qu on corrige.
        if (champs.length < 3) return { ok: false, grund: `la ligne n est pas passee en edition (${champs.length} champ(s))` };
        const el = champs[2];
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        el.focus(); setter.call(el, String(wert));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, felder: champs.map((c) => c.value) };
      }, { name: wer, wert });
      if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
      await warten(300);
      const vorToasts = await toastsLesen(page);
      const gespeichert = await page.evaluate((name) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        const b = tr && tr.children[6] && tr.children[6].querySelector("button.linkbtn");
        if (!b) return { ok: false, grund: "aucun bouton « ✓ Speichern » sur la ligne en edition" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true, libelle: n(b.innerText) };
      }, wer);
      if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };
      const relu = await abwartenMitToast(page, ({ name, wert }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr || tr.querySelector("input.inp.cell")) return null;   // encore en edition
        const zelle = n(tr.children[3] ? tr.children[3].innerText : "");
        const z = parseInt(zelle.replace(/[^0-9-]/g, ""), 10);
        return z === Number(wert)
          ? { uebertrag: zelle, anspruch: n(tr.children[1].innerText),
            anspruch_titel: tr.children[1].getAttribute("title") || "",
            genommen: n(tr.children[2].innerText),
            rest: n(tr.children[4].innerText), zeile: n(tr.innerText).slice(0, 240) }
          : null;
      }, { name: wer, wert }, 25, vorToasts);
      if (relu.r) return { ok: true, relu: relu.r, geklickt: gespeichert.libelle };
      return { ok: false, fehler: relu.fehler,
        grund: relu.fehler ? `la porte refuse : « ${relu.fehler} »` : `la cellule « Übertrag » ne relit pas ${wert}` };
    };

    const hin = await setzen(neu);
    if (!hin.ok) return { statut: hin.fehler ? "BLOCKED" : "FAIL", lu: { zeile_vorher: zeile },
      grund: `la correction de l Übertrag de ${wer} (${alt} → ${neu}) ne se relit pas : ${hin.grund}` };
    const zurueck = await setzen(alt);
    if (!zurueck.ok) return { statut: "FAIL", lu: { zeile_vorher: zeile, korrigiert: hin.relu },
      grund: `l Übertrag a bien ete corrige a ${neu} et relu, mais le RETOUR a ${alt} ne se relit pas : ${zurueck.grund} — le compte de ${wer} reste a ${neu}, a remettre a la main` };

    // LE VERDICT COMPARE, IL NE RANGE PAS. Trois cellules et un drapeau.
    const ecarts = [];
    if (zurueck.relu.anspruch !== zeile.anspruch) ecarts.push(`Anspruch « ${zeile.anspruch} » → « ${zurueck.relu.anspruch} »`);
    if (zurueck.relu.genommen !== zeile.genommen) ecarts.push(`Genommen « ${zeile.genommen} » → « ${zurueck.relu.genommen} »`);
    if (zurueck.relu.rest !== zeile.rest) ecarts.push(`Rest « ${zeile.rest} » → « ${zurueck.relu.rest} »`);
    if (String(zurueck.relu.anspruch_titel || "").trim() !== String(zeile.anspruch_titel || "").trim())
      ecarts.push("le drapeau « aus Vertrag » de la cellule Anspruch a change");
    if (ecarts.length) return { statut: "FAIL",
      lu: { mitarbeiter: wer, vorher: zeile, korrigiert: hin.relu, wieder_hergestellt: zurueck.relu, ecarts },
      grund: `le compte de ${wer} ne ressort pas comme il est entre : ${ecarts.join(" · ")}` };

    return { statut: "PASS", lu: {
      mitarbeiter: wer,
      warum_diese_zeile: "son Anspruch est deja saisi a la main (cellule sans attribut title) : la porte ne materialise donc aucun droit derive du contrat",
      vorher: { uebertrag: zeile.uebertrag, anspruch: zeile.anspruch, genommen: zeile.genommen, rest: zeile.rest },
      korrigiert: hin.relu,
      wieder_hergestellt: zurueck.relu,
      unveraendert: ["anspruch", "genommen", "rest", "aus-Vertrag-Flagge"],
      hinweis: "la trace urlaubkonto_korrigiert (deux lignes : l aller et le retour) n est pas relue au Verlauf par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S86 · « ↩ Verfall aufheben ». La fiche : le bandeau « Der Verfall des
  //  Vorjahres-Übertrags ist für dieses Jahr gebucht » porte le bouton ; la
  //  boite dit qu elle touche TOUS les comptes et exige un motif ; la porte
  //  retire la marque et verifie que mars de l annee suivante n est pas clos.
  //
  //  LA MARQUE EST UN OBJET DU MONDE, ET ELLE REVIENT — MAIS PAS TOUTE SEULE.
  //  `uebertragVerfallGebucht[jahr]` est posee une fois par annee et anti-double
  //  par construction. La retirer sans la reposer ferait disparaitre, pour toute
  //  la maison, l avertissement que le report de l an passe est perdu — sans
  //  qu aucun humain l ait decide. Elle se repose au MONTAGE de `UrlaubTab`
  //  (useEffect, VerwaltungBereich.jsx l.1269-1287).
  //  ATTENTION, ET C EST LE POINT : cet effet depend de `[vw.urlaubKonto]`, que
  //  le retrait de la marque ne change PAS — TanStack Query partage la
  //  structure, donc la reference du sous-objet survit au refetch et l effet ne
  //  refeu pas. Attendre sur place ne suffit pas. La recette QUITTE donc
  //  l ecran et y revient : `UrlaubTab` se remonte, l effet tourne, la marque
  //  est reposee. PASS n est accorde QUE si le bandeau est revenu ; sinon FAIL
  //  qui dit, mot pour mot, qu il reste un geste au pupitre.
  //  LE PRIX, ET IL EST NOMME : le rebooking ecrit une ligne
  //  `urlaub_uebertrag_verfallen` NEUVE pour l annee — la fiche prevoit ce
  //  chemin (« elle peut refaire booker le Verfall proprement »), mais le
  //  Verlauf de l annee portera deux lignes la ou la marque anti-double n en
  //  voulait qu une. C est le cout du geste, il est ecrit dans `lu`.
  //
  //  Ce geste vient EN DERNIER du lot : toute ecriture sur un compte de conges
  //  rebooke la marque, et on ne veut pas qu un geste voisin la repose entre
  //  la mesure et le verdict.
  // ------------------------------------------------------------
  "verwaltung-verfall-aufheben": async (page, o) => {
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    // La marque se pose au montage de l ecran (elle est automatique) : on lui
    // laisse le temps d aller au magasin et de revenir.
    const bandeau = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector("[data-testid^='verfall-zurueck-']");
      if (!b) return null;
      return { testid: b.getAttribute("data-testid"),
        text: b.parentElement ? n(b.parentElement.innerText).slice(0, 240) : null,
        gesperrt: !!b.disabled };
    }, null, 30);
    if (!bandeau) {
      const jetzt = await urlaubLesen(page);
      return { statut: "BLOCKED", lu: { ecran: jetzt },
        grund: "aucun bouton [data-testid^='verfall-zurueck-'] en 30 s : soit la marque uebertragVerfallGebucht n est pas posee pour cette annee (le bandeau n existe alors pas), soit le RueckwegKnopf ne se rend pas faute de role (VERWALTUNG_RUECKWEG_ROLLEN : master, chefin, verwaltung)" };
    }
    const jahr = String(bandeau.testid).replace("verfall-zurueck-", "");

    const vorToasts = await toastsLesen(page);
    const k = await page.evaluate((testId) => {
      const b = document.querySelector(`[data-testid="${testId}"]`);
      if (!b) return { ok: false, grund: "bouton disparu entre la lecture et le clic" };
      if (b.disabled) return { ok: false, grund: "bouton ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, sichtbar: r.width > 0 && r.height > 0 };
    }, bandeau.testid);
    if (!k.ok) return { statut: "BLOCKED", lu: { bandeau }, grund: k.grund };
    const boite = await frageBestaetigen(page, `${GRUND} · Verfall aufheben`);
    if (!boite.valide) return { statut: "BLOCKED", lu: { bandeau, boite },
      grund: `la boite « Verfall des Übertrags aufheben » ne s est pas validee : ${boite.grund}` };

    // EFFET ①: la marque est retiree, le bandeau s en va.
    const weg = await abwartenMitToast(page, (testId) => {
      const b = document.querySelector(`[data-testid="${testId}"]`);
      return b ? null : { weg: true };
    }, bandeau.testid, 20, vorToasts);
    if (!weg.r) {
      if (weg.fehler) return { statut: "BLOCKED", lu: { bandeau, boite: boite.boite, toasts: weg.toasts },
        grund: `la porte refuse le retour : « ${weg.fehler} »` };
      return { statut: "FAIL", lu: { bandeau, boite: boite.boite, toasts: weg.toasts },
        grund: "apres « ↩ Verfall aufheben » confirme, le bandeau et son bouton restent a l ecran sans un seul toast d erreur : la marque n a pas ete retiree" };
    }

    // EFFET ②: LE MONDE EST RENDU. On remonte l onglet — c est le montage de
    // `UrlaubTab` qui rebooke, pas le refetch (voir l en-tete de ce geste).
    const fortgehen = await zuSchulungen(page, o);
    const wiederkommen = await zuUrlaub(page, o);
    const wieder = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector("[data-testid^='verfall-zurueck-']");
      if (!b) return null;
      return { testid: b.getAttribute("data-testid"),
        text: b.parentElement ? n(b.parentElement.innerText).slice(0, 240) : null };
    }, null, 30);
    if (!wieder) {
      const jetzt = await urlaubLesen(page);
      return { statut: "FAIL",
        lu: { bandeau_vorher: bandeau.text, boite: boite.boite, marke_weg: true,
          rueckweg: { zu_schulungen: fortgehen.ok, zurueck_zu_urlaub: wiederkommen.ok }, ecran: jetzt },
        grund: `la marque de Verfall ${jahr} a ete RETIREE et n a pas ete reposee : apres un aller-retour d ecran (qui remonte UrlaubTab et declenche uebertragVerfallBuchen) le bandeau ne revient pas. `
          + "Toute la maison a perdu l avertissement « le report de l an passe est perdu » sans qu aucun humain l ait decide — il est a rebooker a la main." };
    }

    return { statut: "PASS", lu: {
      jahr,
      bandeau_vorher: bandeau.text,
      boite: boite.boite,
      marke_weg: true,
      // Le monde est rendu, et c est une CONDITION du verdict, pas une note.
      marke_wieder_gebucht: true,
      bandeau_nachher: wieder.text,
      wie: "aller-retour d ecran (Schulungen puis Urlaub) : le montage de UrlaubTab rappelle uebertragVerfallBuchen",
      preis: `le rebooking ecrit une ligne « urlaub_uebertrag_verfallen » NEUVE pour ${jahr}, avec un horodatage neuf : le Verlauf de l annee en porte desormais deux la ou la marque anti-double n en voulait qu une`,
      gesagt: weg.toasts.map((x) => `${x.typ}: ${x.text}`),
      hinweis: "la trace urlaub_uebertrag_verfall_aufgehoben et la cloche « dispo:verwaltung » ne sont pas relues au Verlauf par cette recette",
    } };
  },
};
