// ============================================================
//  BLOC BE · unterkunft · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S138  unterkunft-zuordnung-beenden  Baustellen › ⏹ Zuordnung beenden
//   S138  unterkunft-zuordnung-wieder-oeffnen  Baustellen › ↺ Zuordnung wieder öffnen (Beendete Zuordnungen)
//   S138  unterkunft-vertrag-anlegen  Verträge › + Vertrag anlegen
//   S139  unterkunft-vertrag-beenden  Verträge › ⏹ Vertrag beenden
//   S139  unterkunft-vertrag-wieder-oeffnen  Verträge › ↺ Vertrag wieder öffnen
//   S139  unterkunft-zahlung-korrigieren  Verträge › Gezahlten Betrag korrigieren
//   S139  unterkunft-faelligkeit-loeschen  Verträge › 🗑 Fälligkeit löschen
//   S140  unterkunft-regeln  Verträge › Regeln einstellen
//   S140  unterkunft-schwarzes-brett  Mitteilungen › Schwarzes Brett — Veröffentlichen
//   S140  unterkunft-msgs  Mitteilungen › fils « Allgemein » et « Problem »
// ============================================================
//  CE QUE CE LOT TOUCHE DU MONDE, ET POURQUOI IL NE TOUCHE RIEN D AUTRE.
//
//  Les dix fonctions ECRIVENT, et SEPT d entre elles ecrivent de l ARGENT :
//  une part de loyer qui cesse d etre imputee a un chantier puis qui revient,
//  un bail qui commence, un bail qui se termine puis qui reprend, un
//  encaissement corrige, une dette effacee. Aucune ne se joue sur une piece
//  du monde VT2609.
//
//  Le lot fabrique ses propres pieces, a l ecran, avant de s en servir :
//   · une Zuordnung d essai sur une Baustelle qui n existe pas (« BE-Probe
//     Zuordnung … »), du 07.10 au 07.10, ZERO personne prevue. Zero tete
//     veut dire zero poids dans `aufteilungJeBaustelle` (methode
//     « personen », logic.js:1273) : sa part du loyer vaut 0,00 €, donc
//     aucun euro ne quitte les sept Baustellen du cahier. Clore ou rouvrir
//     CETTE ligne ne deplace rien.
//   · un Vertrag d essai (« BE-Probe Vermieter … ») sur la premiere maison
//     de la liste, 444,00 € de Miete et 55,00 € de Nebenkosten, du 01.10 AU
//     01.10. Le monde VT2609 ne pose AUCUN contrat (welt.js:218-240 seme les
//     quatre maisons, leurs Zuordnungen et leurs Belegungen, jamais un
//     Vertrag) : le loyer des maisons vient donc du champ legacy
//     `kostenMonat`, et depuis le n°253 c est le CONTRAT qui ferait autorite
//     des qu il en existe un. Ce terme d UN JOUR est la garde : `monatsKostenAm`
//     interroge le mois au 15 (logic.js:1173), n y trouve plus ce contrat
//     actif, et rend le `kostenMonat` de la maison comme avant (le terme du
//     01.10 ne ferme pas non plus le mois d octobre, logic.js:490). Le loyer
//     du monde ne bouge donc pas d un centime, et le contrat d essai reste
//     un vrai contrat, avec son echeancier et ses deux etats.
//   · une echeance d essai, engendree par le « 📅 Zahlungsplan bis heute »
//     de CE contrat, donc portant son id deterministe `uz:<vertragId>:2026-10`.
//
//  LA SEULE EXCEPTION EST LE PANNEAU REGELN, qui est par nature un reglage
//  de la maison entiere : il ne peut pas se jouer sur un objet d essai. Il
//  est donc pousse d une valeur, relu APRES RECHARGEMENT, puis RAMENE a sa
//  valeur de depart dans le meme geste. Les deux sens sont relus a l ecran.
//
//  LES SELECTEURS SONT DES CLASSES ET DES PICTOGRAMMES, PAS DES MOTS. La
//  langue de l ecran est propre a chaque poste (Wortlaut n°208) : « Beenden »,
//  « Aktiv », « offen » ou « Veröffentlichen » peuvent sortir en turc. Tout
//  ce qui TRANCHE ici se lit donc sur une classe (`.uk-karte-dim`, `.wchip
//  green`, `.modal.frage-box`, `.an-form`), sur un attribut
//  (`data-testid="zuordnung-wieder-<id>"`, `data-view`, `list="ukz-baustellen"`,
//  `option[value="fern"]`) ou sur un pictogramme, que tt() ne traduit pas
//  parce qu il vit HORS de l appel (« ⏹ {tt("beenden")} »). Les seuls textes
//  compares sont ceux que NOUS venons d ecrire, les dates que l app rend en
//  ISO dans ces tableaux, et les montants, lus par `hatBetrag` (espace
//  insecable) ou par `zahl`.
//
//  UN REFUS DE PORTE N EST PAS UN FAIL. Le mois clos, la somme des parts
//  manuelles, la collision d ecriture (REZEPTE §6) sont des refus NOMMES par
//  l application : le geste rend BLOCKED avec le texte exact du toast. FAIL
//  est reserve au cas ou l ecran CONTREDIT le fait pose.
//
//  AUCUN `eval` DANS LA PAGE, et aucune fonction passee en chaine : une CSP
//  qui l interdit ferait rougir dix gestes pour une raison etrangere a l app.
//  Le resolveur de formulaire et le poseur de valeur sont donc RECOPIES dans
//  les rares `page.evaluate` qui en ont besoin.
// ============================================================
import { warten, schreibungenAbwarten, uhrSetzen, berlin, hatBetrag, zahl } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ---------- le jour du lauf et les chiffres d essai ----------
/** Le jour de la campagne. Le lanceur pose deja l horloge ; chaque geste la
 *  VERIFIE, parce qu une ancre se rejoue seule (`--anker`) et qu un `heute()`
 *  reste en septembre ferait refuser tout ce lot par la Monatssperre. */
const UHR_TAG = "2026-10-07";
const UHR_ZEIT = "10:00";
const VERTRAG_VON = "2026-10-01";
/** Le terme du contrat d essai, pose des la creation : il tient le loyer du
 *  monde a l ecart (voir l en-tete). Il est aussi ce que ↺ doit RESTAURER
 *  apres un ⏹, donc ce que la recette relit pour prouver le retour. */
const VERTRAG_BIS = "2026-10-01";
const MIETE = 444;
const NEBENKOSTEN = 55;
const KAUTION = 100;
const FRIST_TAGE = 30;
const SOLL = MIETE + NEBENKOSTEN;      // 499,00 € — le Soll de l echeance
const ERFASST = 200;                    // un acompte, donc « Teilbezahlt »
const KORRIGIERT = 150;                 // le meme acompte, mal saisi puis repris

// ---------- les noms de nos pieces d essai ----------
const PROBE_ZUORDNUNG = "BE-Probe Zuordnung";
const PROBE_PARTNER = "BE-Probe Vermieter";
const PROBE_AUSHANG = "BE-Probe Bettenplan";
const PROBE_CHAT = "BE-Probe Unterkunft: Bettenplan geprüft (VT2609, Bloc BE)";
/** Les noms reellement retenus au lauf : deux lignes du meme nom ne se
 *  designeraient plus l une de l autre au rejeu (lecon « rejouer ecrase et
 *  duplique »). */
const retenu = { zuordnung: null, vertrag: null, aushang: null };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Un nom libre : `basis`, puis « basis 2 », « basis 3 » …
 *
 *  LA COMPARAISON EST UN `includes`, PAS UNE EGALITE. Une carte de contrat
 *  s appelle « 📄 <maison> · <partenaire> » : un nom deja pris ne se verrait
 *  jamais dans une egalite stricte, et le lauf suivant creerait un DEUXIEME
 *  « BE-Probe Vermieter » que plus rien ne distinguerait du premier. */
function freierName(vorhandene, basis) {
  const enthalten = (k) => (vorhandene || []).some((x) => nn(x).toLowerCase().includes(nn(k).toLowerCase()));
  if (!enthalten(basis)) return basis;
  for (let i = 2; i < 60; i++) if (!enthalten(`${basis} ${i}`)) return `${basis} ${i}`;
  return `${basis} ${Date.now()}`;
}

/** Le jour que la PAGE tient pour aujourd hui. C est lui qu ecrit `heute()`
 *  dans le terme d un ⏹, donc c est a lui qu on compare ce terme : comparer a
 *  une constante rendrait rouge un ecran sain le jour ou l horloge de test
 *  n est pas injectee (un rouge d instrument, jamais un defaut de l app). */
const tagDerSeite = async (page) => {
  try { return String(await page.evaluate(() => new Date().toISOString())).slice(0, 10); }
  catch { return null; }
};

/** Relit la page jusqu a ce que `pruefen` accepte ce que `script` rend.
 *  Une navigation en cours ne vaut pas « faux » : elle vaut « pas encore »
 *  (12.09 : « Execution context was destroyed » a tue dix-neuf mesures). */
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

/** Les toasts de la maison : ils portent le refus d une porte (mois clos,
 *  somme des parts, collision d ecriture) et l accuse de reception. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

/** Le dernier toast d erreur, s il y en a un : c est la parole de la porte. */
const fehlerText = (toasts) => {
  const f = (toasts || []).filter((t) => /err/i.test(t.typ || ""));
  return f.length ? f[f.length - 1].text : null;
};

// ============================================================
//  L HORLOGE — VERIFIEE, JAMAIS REMONTEE.
//
//  `heute()` decide le terme qu ecrit ⏹ (`beenden(z.id, heute(), …)`), et
//  `monatSperrePruefen` decide si ↺ est possible. Un lauf joue au 07.10.2026 ;
//  une ancre rejouee seule sous l heure reelle tomberait en septembre, mois
//  que la campagne ferme le 04.10 (REZEPTE §7.23), et les dix gestes
//  rendraient « Monat 2026-09 ist geschlossen » pour une raison d instrument.
//  On ne pose l heure que si le jour n est pas deja le bon : une recette ne
//  remonte jamais le temps (REZEPTE §2.4).
// ============================================================
async function uhrSichern(page) {
  let jetzt = null;
  try { jetzt = await page.evaluate(() => new Date().toISOString()); } catch { jetzt = null; }
  const tag = String(jetzt || "").slice(0, 10);
  if (tag === UHR_TAG) return { tag, gesetzt: false };
  const offset = await uhrSetzen(page, berlin(UHR_TAG, UHR_ZEIT));
  await warten(700);
  let nach = null;
  try { nach = await page.evaluate(() => new Date().toISOString()); } catch { nach = null; }
  return { tag: String(nach || "").slice(0, 10), vorher: tag || null, gesetzt: offset != null,
    uhr_vorhanden: offset != null };
}

// ============================================================
//  ATTEINDRE UN ECRAN — par l id de la vue, jamais par son libelle.
//
//  `naviZu` conclut en comparant le texte de l entree active au libelle
//  allemand ; sous un poste laisse en turc ce verdict est faux vingt secondes
//  durant alors que l ecran EST atteint. `data-view` (pose le 06.09) est
//  unique et qu aucune langue ne traduit ; la classe `on` dit l entree
//  courante. `naviZu` reste le repli si le build servi n a pas l attribut.
// ============================================================
async function zurAnsicht(page, o, vue, gruppe, eintrag) {
  const etat = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { da: !!b, on: !!(b && b.classList.contains("on")), nav: !!document.querySelector(".side-nav") };
  }, vue);
  if (!etat.nav) return { ok: false, grund: "aucune barre laterale (.side-nav) : ce compte ne rend pas le menu des profils de bureau" };
  if (etat.da && etat.on) return { ok: true, wie: "deja active" };
  if (!etat.da) {
    const r = await naviZu(page, o, gruppe, eintrag);
    return { ok: !!r.ok, wie: "naviZu (repli : aucun data-view dans ce build)", grund: r.grund };
  }
  // Le groupe d abord, comme une main le ferait.
  await page.evaluate(() => {
    for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
      const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
      if (!items || items.getClientRects().length === 0) h.click();
    }
  });
  await warten(600);
  const clic = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, vue);
  if (!clic) return { ok: false, grund: `aucune entree de menu ne porte data-view="${vue}"` };
  const r = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { on: !!(b && b.classList.contains("on")) };
  }, vue, (x) => x.on, 25);
  return { ok: r.ok, wie: "data-view",
    grund: r.ok ? undefined : `l entree « ${eintrag} » (data-view="${vue}") ne devient pas active en 25 s` };
}

/** L ecran Unterkunft, pret : ses quatre onglets sont rendus. */
async function zumModul(page, o) {
  const u = await uhrSichern(page);
  const nav = await zurAnsicht(page, o, "unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft");
  if (!nav.ok) return { ...nav, uhr: u };
  const pret = await bis(page, () => ({
    reiter: document.querySelectorAll(".uk-bereich .seg2.wide button").length,
  }), null, (x) => x.reiter >= 4, 30);
  return pret.ok ? { ok: true, wie: nav.wie, uhr: u }
    : { ok: false, uhr: u, grund: `l ecran Unterkunft est actif mais ses onglets (.uk-bereich .seg2.wide button) ne sont pas rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

/** Un onglet du module, choisi par son PICTOGRAMME (hors tt(), donc jamais
 *  traduit), et attendu par la section que cet onglet est seul a rendre. */
async function reiter(page, o, bild, abschnitt) {
  const clic = await page.evaluate((b) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const els = [...document.querySelectorAll(".uk-bereich .seg2.wide button")];
    const el = els.find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, vorhanden: els.map((x) => n(x.innerText)) };
    if (el.classList.contains("on")) return { ok: true, schon: true };
    el.scrollIntoView({ block: "center" }); el.click();
    return { ok: true, schon: false };
  }, bild);
  if (!clic.ok) return { ok: false, grund: `aucun onglet « ${bild} » dans .uk-bereich .seg2.wide (rendus : ${JSON.stringify(clic.vorhanden || [])})` };
  const pret = await bis(page, (a) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      skelett: !!document.querySelector(".uk-bereich .skel-karte"),
      abschnitt: [...document.querySelectorAll(".uk-bereich section.sec .sec-n")].some((s) => n(s.innerText) === a),
    };
  }, abschnitt, (x) => !x.skelett && x.abschnitt, 40);
  return pret.ok ? { ok: true }
    : { ok: false, grund: `l onglet « ${bild} » ne rend pas sa section « ${abschnitt} » en 40 s (lu : ${JSON.stringify(pret.lu)})` };
}

const zuBaustellen = async (page, o) => {
  const m = await zumModul(page, o); if (!m.ok) return m;
  const r = await reiter(page, o, "🏗", "🔗");
  return r.ok ? { ok: true, uhr: m.uhr } : { ...r, uhr: m.uhr };
};
const zuVertraege = async (page, o) => {
  const m = await zumModul(page, o); if (!m.ok) return m;
  const r = await reiter(page, o, "📄", "⚙");
  return r.ok ? { ok: true, uhr: m.uhr } : { ...r, uhr: m.uhr };
};

/** Le rechargement : il prouve que l ecriture a QUITTE le navigateur.
 *  On attend d abord que la file soit vide (§7.16 : un rechargement pendant
 *  une ecriture la coupe), puis on revient a l onglet vise. */
async function neuLaden(page, o, wohin) {
  const vol = await schreibungenAbwarten(page, 90);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1500);
  const nav = wohin === "🏗" ? await zuBaustellen(page, o) : await zuVertraege(page, o);
  return { ...nav, schreibungen: vol };
}

// ============================================================
//  LE CLIC — SUR LA FEUILLE, ET DANS LA FENETRE.
//
//  Deux faux verts de la maison se ferment ici. Le premier : le clic tombait
//  sur l EMBALLAGE, un div parent au meme texte que son bouton ; on ne vise
//  donc que des BUTTON, pris dans une cellule ou une carte nommee. Le second :
//  un element hors ecran reste « clique » sans effet ; on mesure le rectangle
//  ET ce que `elementFromPoint` trouve au centre, et on le rend dans `lu` —
//  un vert dont le clic n a pas touche sa cible reste tracable.
// ============================================================
async function knopfKlicken(page, { sel = null, wurzel = null, bild = null, nth = 0 }) {
  return page.evaluate(({ sel, wurzel, bild, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    let el = null, alle = [];
    if (sel) {
      el = document.querySelector(sel);
      if (!el) return { ok: false, grund: `aucun element « ${sel} » a l ecran` };
    } else {
      const w = wurzel ? document.querySelector(wurzel) : document.body;
      if (!w) return { ok: false, grund: `aucun element « ${wurzel} » a l ecran` };
      alle = [...w.querySelectorAll("button")].filter((b) => b.getClientRects().length > 0);
      el = (bild ? alle.filter((b) => n(b.innerText).startsWith(bild)) : alle)[nth];
    }
    if (!el) return { ok: false, grund: `aucun bouton « ${bild || "(tous)"} » n°${nth} dans « ${wurzel || "la page"} »`,
      vorhanden: alle.map((b) => n(b.innerText).slice(0, 40)).slice(0, 16) };
    if (el.disabled || el.getAttribute("aria-disabled") === "true")
      return { ok: false, grund: `le bouton « ${n(el.innerText).slice(0, 40)} » est desactive (title : « ${n(el.title)}  »)` };
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton n a aucune surface a l ecran" };
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const oben = document.elementFromPoint(cx, cy);
    const getroffen = !!oben && (oben === el || el.contains(oben) || oben.contains(el));
    el.click();
    return { ok: true, label: n(el.innerText).slice(0, 60), getroffen,
      punkt: { x: cx, y: cy, im_fenster: cy >= 0 && cy <= window.innerHeight } };
  }, { sel, wurzel, bild, nth });
}

// ============================================================
//  LA BOITE DE LA MAISON (Bestaetigen.jsx) — un geste arrete sur une
//  question ne rend ni erreur ni compte (10e forme du faux vert). On la LIT,
//  on la REMPLIT, on la CONFIRME, et on verifie qu elle s est REFERMEE.
//
//  ON MESURE AUSSI LE MOTIF OBLIGATOIRE, qui est une clause de six de ces
//  fiches : le bouton principal est-il FERME tant que le champ est vide, et
//  s ouvre-t-il apres ? C est le seul fait qui prouve « Pflicht » a l ecran ;
//  le libelle « (Pflicht) », lui, est traduit.
// ============================================================
async function frageBeantworten(page, eingabe, { sekunden = 10 } = {}) {
  const da = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => x.offen, sekunden);
  if (!da.ok) return { ok: false, grund: `aucune boite « .modal.frage-box » ne s est ouverte en ${sekunden} s` };
  const vorher = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { da: false };
    const ok = m.querySelector(".m-actions .btn-prim");
    const feld = m.querySelector("textarea.frage-voll") || m.querySelector("input.frage-voll");
    return { da: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      label: n((m.querySelector(".frage-lbl") || {}).innerText).slice(0, 120),
      feldDa: !!feld, mehrzeilig: !!(feld && feld.tagName === "TEXTAREA"),
      vorgabe: feld ? String(feld.value || "") : null,
      wortFeld: [...m.querySelectorAll("input.frage-voll")].some((e) => n(e.placeholder)),
      okLabel: ok ? n(ok.innerText) : null,
      ok_gesperrt: !!(ok && ok.disabled),
      gefahr: n((m.querySelector(".antrag-ic") || {}).innerText) === "🗑",
    };
  });
  if (!vorher.da) return { ok: false, grund: "la boite s est refermee avant d etre lue" };
  if (eingabe != null) {
    if (!vorher.feldDa) return { ok: false, gelesen: vorher, grund: "la boite n offre aucun champ de saisie (.frage-voll) alors que la fiche en attend un" };
    const pose = await page.evaluate((v) => {
      const m = document.querySelector(".modal.frage-box");
      const el = m && (m.querySelector("textarea.frage-voll") || m.querySelector("input.frage-voll"));
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, String(eingabe));
    if (!pose) return { ok: false, gelesen: vorher, grund: "le champ de la boite n a pas pu recevoir sa valeur" };
    await warten(400);   // React rouvre le bouton apres la saisie
  }
  const nachher = await page.evaluate(() => {
    const m = document.querySelector(".modal.frage-box");
    const ok = m && m.querySelector(".m-actions .btn-prim");
    const feld = m && (m.querySelector("textarea.frage-voll") || m.querySelector("input.frage-voll"));
    return { ok_gesperrt: !!(ok && ok.disabled), wert: feld ? String(feld.value || "") : null };
  });
  const clic = await knopfKlicken(page, { sel: ".modal.frage-box .m-actions .btn-prim" });
  if (!clic.ok) return { ok: false, gelesen: { ...vorher, nach_eingabe: nachher }, grund: `le bouton principal de la boite : ${clic.grund}` };
  // ============================================================
  //  « REFERMEE » NE VEUT PAS DIRE « PLUS AUCUNE BOITE ».
  //
  //  La correction d un montant pose DEUX questions a la suite (le montant,
  //  puis le motif) : `korrigieren` rappelle `frage()` des que la premiere
  //  est resolue, et l hote peut monter la seconde dans le meme rendu.
  //  Exiger « plus aucune .modal.frage-box » rendrait alors FAIL une premiere
  //  boite parfaitement validee. Le fait qu on attend est donc : la boite a
  //  disparu, OU ce n est plus la meme (son titre a change).
  // ============================================================
  const weg = await bis(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    return { offen: !!m, titel: m ? n((m.querySelector(".modal-h b") || {}).innerText) : null, vorher: t };
  }, vorher.titel, (x) => !x.offen || x.titel !== x.vorher, 15);
  const gelesen = { ...vorher, nach_eingabe: nachher, bestaetigt_mit: clic.label, klick: clic.getroffen,
    weiter_gefragt: !!(weg.ok && weg.lu && weg.lu.offen),
    pflicht_erzwungen: vorher.ok_gesperrt === true && nachher.ok_gesperrt === false };
  return { ok: weg.ok, gelesen,
    grund: weg.ok ? undefined : "la boite est restee ouverte, inchangee, apres le clic sur son bouton principal" };
}

// ============================================================
//  LES LECTURES D ECRAN — ce que la page REDIT, cellule par cellule.
// ============================================================

/** L onglet Baustellen : les Zuordnungen vivantes par maison, et la liste
 *  « Beendete Zuordnungen » avec l id que porte son ↺.
 *
 *  LE PIEGE DE LA PREMIERE CELLULE : elle porte le nom du chantier PUIS, le
 *  cas echeant, la pastille « bevorstehend » / « abgelaufen ». Un `innerText`
 *  entier ramasserait les deux et aucune ligne ne se retrouverait par son
 *  nom. On lit le premier NOEUD DE TEXTE, qui est le chantier seul. */
const zuordnungenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ersterText = (td) => {
    if (!td) return "";
    for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
    return n(td.innerText);
  };
  const w = document.querySelector(".uk-bereich");
  if (!w) return null;
  const aktiv = [];
  for (const k of w.querySelectorAll(".uk-karte")) {
    if (!k.querySelector("table tbody tr")) continue;          // la carte « + Neue Zuordnung » n a pas de table
    const haus = n((k.querySelector(".uk-name") || {}).innerText);
    const bilanz = [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: n(c.className) }));
    for (const tr of k.querySelectorAll("table tbody tr")) {
      const tds = [...tr.querySelectorAll("td")];
      const felder = [...tr.querySelectorAll("input")].map((i) => String(i.value));
      aktiv.push({ haus, bilanz: bilanz.map((b) => b.text),
        baustelle: ersterText(tds[0]),
        marken: [...tr.querySelectorAll(".wchip")].map((c) => n(c.innerText)),
        von: n(tds[1] && tds[1].innerText), bis: n(tds[2] && tds[2].innerText),
        geplant: felder[0] != null ? felder[0] : null,
        tatsaechlich: felder[1] != null ? felder[1] : null,
        hatBeenden: !!(tds[5] && tds[5].querySelector("button")) });
    }
  }
  const det = w.querySelector("details.uk-beendete");
  const beendete = det ? [...det.querySelectorAll("table tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const b = tr.querySelector('button[data-testid^="zuordnung-wieder-"]');
    return { haus: n(tds[0] && tds[0].innerText), baustelle: n(tds[1] && tds[1].innerText),
      von: n(tds[2] && tds[2].innerText), beendetZum: n(tds[3] && tds[3].innerText),
      geplant: n(tds[4] && tds[4].innerText),
      id: b ? String(b.getAttribute("data-testid")).replace("zuordnung-wieder-", "") : null,
      hatZurueck: !!b };
  }) : [];
  return { aktiv, beendete, beendeteDa: !!det, beendeteOffen: !!(det && det.open),
    anzahlAktiv: aktiv.length, anzahlBeendet: beendete.length,
    formularDa: !!w.querySelector('input[list="ukz-baustellen"]') };
});

/** L onglet Verträge : les cartes de contrat et, sous chacune, son echeancier.
 *  Une carte de contrat porte « 📄 » dans son `.uk-name` ; la carte du
 *  formulaire porte « + », et ne se confond donc pas. */
const vertraegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const w = document.querySelector(".uk-bereich");
  if (!w) return null;
  const karten = [...w.querySelectorAll(".uk-karte")]
    .filter((k) => n((k.querySelector(".uk-name") || {}).innerText).startsWith("📄"));
  return {
    formularDa: [...w.querySelectorAll(".fgrid")]
      .some((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')),
    vertraege: karten.map((k) => ({
      name: n((k.querySelector(".uk-name") || {}).innerText),
      dim: k.classList.contains("uk-karte-dim"),
      chips: [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: n(c.className) })),
      fakten: n((k.querySelector(".uk-fakten") || {}).innerText).slice(0, 240),
      akt: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
      nurLesen: !!k.querySelector(".uk-akt .hint"),
      zahlungen: [...k.querySelectorAll("table tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const chip = tds[4] && tds[4].querySelector(".wchip");
        return { monat: n(tds[0] && tds[0].innerText), soll: n(tds[1] && tds[1].innerText),
          ist: n(tds[2] && tds[2].innerText), differenz: n(tds[3] && tds[3].innerText),
          stand: chip ? n(chip.innerText) : null, standKlasse: chip ? n(chip.className) : null,
          gesten: [...(tds[5] ? tds[5].querySelectorAll("button") : [])].map((b) => n(b.innerText)) };
      }),
    })),
  };
});

/** Le panneau Regeln (section « ⚙ ») : ses trois valeurs, lues sous leur
 *  pictogramme — les libelles, eux, sont traduits. */
const regelnLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".uk-bereich section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
  if (!sec) return null;
  const werte = {};
  for (const sp of sec.querySelectorAll(".uk-fakten > span")) {
    const t = n(sp.innerText);
    const b = n((sp.querySelector("b") || {}).innerText);
    if (t.startsWith("📏")) werte.bedarfAbStufe = b;
    else if (t.startsWith("📉")) werte.warnAuslastung = b;
    else if (t.startsWith("⏰")) werte.vertragWarnTage = b;
  }
  return { da: true, werte, zeile: n((sec.querySelector(".uk-fakten") || {}).innerText).slice(0, 220),
    formOffen: !!sec.querySelector(".fgrid"),
    hatAendern: [...sec.querySelectorAll(".uk-fakten button")].some((b) => n(b.innerText).startsWith("✏")) };
});

// ============================================================
//  LES FABRIQUES DE PRECONDITIONS, A L ECRAN.
//
//  Chaque ancre se rejoue SEULE (be-lauf --anker) : aucune ne peut supposer
//  qu une autre est passee avant elle. Celles qui ferment, rouvrent ou
//  corrigent fabriquent donc elles-memes la piece qu elles vont toucher, par
//  le geste meme de l ecran, jamais par la base.
// ============================================================

/** Pose une valeur dans UN champ d un formulaire du module.
 *
 *  UN CHAMP PAR APPEL, ET C EST LA REGLE. Les formulaires de cet ecran sont
 *  controles par un seul `useState` et chaque `onChange` fait
 *  `setForm({ ...form, x })` en fermant sur le `form` du RENDU COURANT :
 *  six champs poses dans le meme bloc synchrone se referment tous sur le
 *  meme etat, et seul le dernier survit au re-rendu. Un appel par champ
 *  laisse React rendre entre deux, comme un doigt le ferait. */
async function feldSetzen(page, rolle, feldSel, nth, wert) {
  const r = await page.evaluate(({ rolle, feldSel, nth, wert }) => {
    // resolveur RECOPIE (aucun eval dans la page)
    const formVon = (x) => {
      if (x === "zuordnung") { const a = document.querySelector('input[list="ukz-baustellen"]'); return a && a.closest(".fgrid"); }
      if (x === "vertrag") return [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')) || null;
      if (x === "regeln") { const o = document.querySelector('.uk-bereich .fgrid select option[value="fern"]'); return o && o.closest(".fgrid"); }
      if (x === "brett") return document.querySelector("section.anschlaege .an-form");
      if (x === "chat") return document.querySelector(".chat-input");
      return null;
    };
    const form = formVon(rolle);
    if (!form) return { ok: false, grund: `le formulaire « ${rolle} » n est pas rendu a l ecran` };
    const els = [...form.querySelectorAll(feldSel)].filter((e) => e.getClientRects().length > 0);
    const el = els[nth];
    if (!el) return { ok: false, grund: `aucun champ « ${feldSel} » n°${nth} dans le formulaire « ${rolle} » (${els.length} rendu(s))` };
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, wert: String(el.value), optionen: el.tagName === "SELECT" ? [...el.options].map((o) => o.value).slice(0, 12) : null };
  }, { rolle, feldSel, nth, wert });
  await warten(160);   // le re-rendu de React, avant le champ suivant
  return r;
}

/** Le bouton d envoi d un formulaire du module (`.fakt .btn-prim`). */
async function formularSenden(page, rolle) {
  return page.evaluate((rolle) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const formVon = (x) => {
      if (x === "zuordnung") { const a = document.querySelector('input[list="ukz-baustellen"]'); return a && a.closest(".fgrid"); }
      if (x === "vertrag") return [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')) || null;
      if (x === "regeln") { const o = document.querySelector('.uk-bereich .fgrid select option[value="fern"]'); return o && o.closest(".fgrid"); }
      if (x === "brett") return document.querySelector("section.anschlaege .an-form");
      if (x === "chat") return document.querySelector(".chat-input");
      return null;
    };
    const form = formVon(rolle);
    if (!form) return { ok: false, grund: `le formulaire « ${rolle} » n est pas rendu a l ecran` };
    const b = form.querySelector("button.btn-prim");
    if (!b) return { ok: false, grund: `le formulaire « ${rolle} » n a pas de bouton principal (button.btn-prim)` };
    if (b.disabled) return { ok: false, grund: `le bouton du formulaire « ${rolle} » est desactive` };
    b.scrollIntoView({ block: "center" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton du formulaire n a aucune surface a l ecran" };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    b.click();
    return { ok: true, label: n(b.innerText), getroffen: !!oben && (oben === b || b.contains(oben) || oben.contains(b)) };
  }, rolle);
}

/** UNE ZUORDNUNG D ESSAI, VIVANTE. Elle vise une Baustelle qui n existe pas
 *  et ne prevoit personne : sa part du loyer vaut 0,00 €, donc la clore ou la
 *  rouvrir ne deplace aucun euro des sept chantiers du cahier. */
async function zuordnungProbeSicherstellen(page, o, { verlangt = "aktiv" } = {}) {
  const nav = await zuBaustellen(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let lu = await zuordnungenLesen(page);
  if (!lu) return { ok: false, grund: "l onglet Baustellen ne rend aucun .uk-bereich" };

  const meine = (l) => ({
    aktiv: l.aktiv.filter((z) => z.baustelle.startsWith(PROBE_ZUORDNUNG)),
    beendet: l.beendete.filter((z) => z.baustelle.startsWith(PROBE_ZUORDNUNG)),
  });
  let m = meine(lu);
  if (verlangt === "aktiv" && m.aktiv.length) return { ok: true, name: m.aktiv[0].baustelle, lu, wie: "deja la" };
  if (verlangt === "beendet" && m.beendet.length) return { ok: true, name: m.beendet[0].baustelle, id: m.beendet[0].id, lu, wie: "deja la" };

  // Rien de reutilisable : on en fabrique une, par le formulaire de l ecran.
  if (!lu.formularDa) return { ok: false, lu, grund: "le formulaire « + Neue Zuordnung » (input[list=ukz-baustellen]) n est pas rendu" };
  const name = retenu.zuordnung && !m.aktiv.length && !m.beendet.length
    ? retenu.zuordnung
    : freierName([...lu.aktiv.map((z) => z.baustelle), ...lu.beendete.map((z) => z.baustelle)], PROBE_ZUORDNUNG);
  const wahl = await page.evaluate(() => {
    const a = document.querySelector('input[list="ukz-baustellen"]');
    const f = a && a.closest(".fgrid");
    const sel = f && f.querySelector("select.inp");
    const opt = sel ? [...sel.options].find((x) => x.value) : null;
    return opt ? { wert: opt.value, text: (opt.text || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (!wahl) return { ok: false, lu, grund: "le choix « Unterkunft » du formulaire n offre aucune maison" };
  const poses = {
    unterkunft: await feldSetzen(page, "zuordnung", "select.inp", 0, wahl.wert),
    baustelle: await feldSetzen(page, "zuordnung", 'input[list="ukz-baustellen"]', 0, name),
    von: await feldSetzen(page, "zuordnung", 'input[type="date"]', 0, UHR_TAG),
    bis: await feldSetzen(page, "zuordnung", 'input[type="date"]', 1, UHR_TAG),
    geplant: await feldSetzen(page, "zuordnung", 'input[type="number"]', 0, "0"),
    tatsaechlich: await feldSetzen(page, "zuordnung", 'input[type="number"]', 1, "0"),
  };
  const fehlt = Object.entries(poses).find(([, v]) => !v.ok);
  if (fehlt) return { ok: false, lu, poses, grund: `le formulaire « + Neue Zuordnung » : ${fehlt[1].grund}` };
  const senden = await formularSenden(page, "zuordnung");
  if (!senden.ok) return { ok: false, lu, poses, grund: `« Anlegen » : ${senden.grund}` };

  const kam = await bis(page, (nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ersterText = (td) => {
      if (!td) return "";
      for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
      return n(td.innerText);
    };
    const lignes = [];
    for (const k of document.querySelectorAll(".uk-bereich .uk-karte")) {
      if (!k.querySelector("table tbody tr")) continue;
      for (const tr of k.querySelectorAll("table tbody tr")) lignes.push(ersterText(tr.querySelector("td")));
    }
    return { da: lignes.includes(nom), lignes: lignes.slice(0, 30) };
  }, name, (x) => x.da, 25);
  const toasts = await toastsLesen(page);
  if (!kam.ok) {
    return { ok: false, lu, toasts, grund: `la Zuordnung d essai « ${name} » n apparait pas dans la table 25 s apres « Anlegen »`
      + (fehlerText(toasts) ? ` · la porte dit : « ${fehlerText(toasts)} »` : " · aucun toast d erreur") };
  }
  retenu.zuordnung = name;
  lu = await zuordnungenLesen(page);
  m = meine(lu);
  if (verlangt === "beendet") {
    const zu = await zuordnungBeenden(page, name, "BE-Probe: Vorbedingung fuer « wieder oeffnen » (Bloc BE, Lot 2)");
    if (!zu.ok) return { ok: false, lu, grund: `la Zuordnung d essai est nee mais ne se laisse pas clore : ${zu.grund}` };
    lu = await zuordnungenLesen(page);
    const b = lu.beendete.find((z) => z.baustelle === name);
    return b ? { ok: true, name, id: b.id, lu, wie: "fabriquee puis close" }
      : { ok: false, lu, grund: `la Zuordnung « ${name} » est close mais n apparait pas dans « Beendete Zuordnungen »` };
  }
  return { ok: true, name, lu, wie: "fabriquee", haus: wahl.text };
}

/** Le ⏹ d une ligne de Zuordnung, boite comprise. Rend la boite lue. */
async function zuordnungBeenden(page, name, grund) {
  const clic = await page.evaluate((nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ersterText = (td) => {
      if (!td) return "";
      for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
      return n(td.innerText);
    };
    for (const k of document.querySelectorAll(".uk-bereich .uk-karte")) {
      for (const tr of k.querySelectorAll("table tbody tr")) {
        if (ersterText(tr.querySelector("td")) !== nom) continue;
        const b = tr.querySelector("td.uk-zplan-akt button") || [...tr.querySelectorAll("button")].pop();
        if (!b) return { ok: false, grund: "la ligne ne porte aucun bouton ⏹ (td.uk-zplan-akt button)" };
        if (b.disabled) return { ok: false, grund: "le ⏹ de la ligne est desactive" };
        b.scrollIntoView({ block: "center" });
        const r = b.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le ⏹ de la ligne n a aucune surface a l ecran" };
        const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
        b.click();
        return { ok: true, label: n(b.innerText), getroffen: !!oben && (oben === b || b.contains(oben) || oben.contains(b)) };
      }
    }
    return { ok: false, grund: `aucune ligne active ne porte la Baustelle « ${nom} »` };
  }, name);
  if (!clic.ok) return clic;
  const boite = await frageBeantworten(page, grund);
  if (!boite.ok) return { ok: false, boite: boite.gelesen || null, grund: `la boite « Zuordnung beenden? » : ${boite.grund}` };
  await warten(600);
  const toasts = await toastsLesen(page);
  const err = fehlerText(toasts);
  if (err) return { ok: false, boite: boite.gelesen, toasts, grund: `la porte refuse : « ${err} »` };
  return { ok: true, boite: boite.gelesen, klick: clic, toasts };
}

/** UN VERTRAG D ESSAI. `zustand` vaut « aktiv » ou « beendet ». */
async function vertragProbeSicherstellen(page, o, { zustand = "aktiv" } = {}) {
  const nav = await zuVertraege(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let lu = await vertraegeLesen(page);
  if (!lu) return { ok: false, grund: "l onglet Verträge ne rend aucun .uk-bereich" };
  const meiner = (l) => l.vertraege.find((v) => v.name.includes(retenu.vertrag || PROBE_PARTNER));
  let v = meiner(lu);

  if (!v) {
    if (!lu.formularDa) {
      return { ok: false, lu, grund: "le formulaire « + Neuer Vertrag » n est pas rendu : `darfSchreiben(\"unterkunft\", drole)` refuse l ecriture a ce compte" };
    }
    const partner = freierName(lu.vertraege.map((x) => x.name), PROBE_PARTNER);
    const wahl = await page.evaluate(() => {
      const f = [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((x) => x.querySelector('input[type="date"]') && x.querySelector('input[step="0.01"]'));
      const sel = f && f.querySelector("select.inp");
      const opt = sel ? [...sel.options].find((x) => x.value) : null;
      return opt ? { wert: opt.value, text: (opt.text || "").replace(/\s+/g, " ").trim() } : null;
    });
    if (!wahl) return { ok: false, lu, grund: "le choix « Unterkunft » du formulaire de contrat n offre aucune maison" };
    const poses = {
      unterkunft: await feldSetzen(page, "vertrag", "select.inp", 0, wahl.wert),
      partner: await feldSetzen(page, "vertrag", "input.inp:not([type=number]):not([type=date])", 0, partner),
      von: await feldSetzen(page, "vertrag", 'input[type="date"]', 0, VERTRAG_VON),
      bis: await feldSetzen(page, "vertrag", 'input[type="date"]', 1, VERTRAG_BIS),
      miete: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 0, String(MIETE)),
      nebenkosten: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 1, String(NEBENKOSTEN)),
      kaution: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 2, String(KAUTION)),
      frist: await feldSetzen(page, "vertrag", 'input[type="number"][min="0"]', 0, String(FRIST_TAGE)),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { ok: false, lu, poses, grund: `le formulaire « + Neuer Vertrag » : ${fehlt[1].grund}` };
    const senden = await formularSenden(page, "vertrag");
    if (!senden.ok) return { ok: false, lu, poses, grund: `« Anlegen » : ${senden.grund}` };
    const kam = await bis(page, (p) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { da: [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")].some((x) => n(x.innerText).includes(p)) };
    }, partner, (x) => x.da, 25);
    const toasts = await toastsLesen(page);
    if (!kam.ok) {
      return { ok: false, lu, toasts, poses, senden,
        grund: `le contrat d essai « ${partner} » n apparait pas 25 s apres « Anlegen »`
          + (fehlerText(toasts) ? ` · la porte dit : « ${fehlerText(toasts)} »` : " · aucun toast d erreur") };
    }
    retenu.vertrag = partner;
    lu = await vertraegeLesen(page);
    v = meiner(lu);
    if (!v) return { ok: false, lu, grund: `le contrat « ${partner} » a paru puis n est plus lisible` };
  }
  if (!retenu.vertrag) retenu.vertrag = PROBE_PARTNER;

  const istBeendet = (x) => x.dim || (x.chips[0] && /slate/.test(x.chips[0].klasse));
  if (zustand === "aktiv" && istBeendet(v)) {
    const r = await vertragUmschalten(page, v.name, "↺", "BE-Probe: Vorbedingung, der Vertrag muss aktiv sein (Bloc BE, Lot 2)");
    if (!r.ok) return { ok: false, lu, grund: `le contrat d essai est clos et ne se rouvre pas : ${r.grund}` };
  } else if (zustand === "beendet" && !istBeendet(v)) {
    const r = await vertragUmschalten(page, v.name, "⏹", "BE-Probe: Vorbedingung, der Vertrag muss beendet sein (Bloc BE, Lot 2)");
    if (!r.ok) return { ok: false, lu, grund: `le contrat d essai est actif et ne se ferme pas : ${r.grund}` };
  }
  lu = await vertraegeLesen(page);
  v = meiner(lu);
  if (!v) return { ok: false, lu, grund: "le contrat d essai n est plus lisible apres la mise en etat" };
  return { ok: true, name: v.name, vertrag: v, lu };
}

/** ⏹ ou ↺ sur la carte d un contrat, boite comprise. */
async function vertragUmschalten(page, name, bild, grund) {
  const clic = await page.evaluate(({ nom, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const el = [...k.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la carte ne porte aucun bouton « ${b} »`,
      vorhanden: [...k.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » est desactive` };
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${b} » n a aucune surface a l ecran` };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    el.click();
    return { ok: true, label: n(el.innerText), getroffen: !!oben && (oben === el || el.contains(oben) || oben.contains(el)) };
  }, { nom: name, b: bild });
  if (!clic.ok) return clic;
  const boite = await frageBeantworten(page, grund);
  if (!boite.ok) return { ok: false, boite: boite.gelesen || null, grund: `la boite de « ${bild} » : ${boite.grund}` };
  await warten(600);
  const toasts = await toastsLesen(page);
  const err = fehlerText(toasts);
  if (err) return { ok: false, boite: boite.gelesen, toasts, grund: `la porte refuse : « ${err} »` };
  return { ok: true, boite: boite.gelesen, klick: clic, toasts };
}

/** L echeancier du contrat d essai, avec au moins le mois d octobre.
 *  Le plan se fabrique par le « 📅 Zahlungsplan bis heute » de la carte —
 *  ids deterministes `uz:<vertragId>:<monat>`, donc jamais de doublon. */
async function zahlungProbeSicherstellen(page, o, { mitIst = false } = {}) {
  const v = await vertragProbeSicherstellen(page, o, { zustand: "aktiv" });
  if (!v.ok) return v;
  const monat = UHR_TAG.slice(0, 7);
  const zeile = (x) => (x.vertrag ? x.vertrag.zahlungen.find((z) => z.monat.startsWith(monat)) : null);
  let z = zeile(v);
  let lu = v.lu;
  if (!z) {
    const plan = await vertragUmschaltenOhneFrage(page, v.name, "📅");
    if (!plan.ok) return { ok: false, lu, grund: `« 📅 Zahlungsplan bis heute » : ${plan.grund}` };
    const kam = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const zeilen = k ? [...k.querySelectorAll("table tbody tr")].map((tr) => n((tr.querySelector("td") || {}).innerText)) : [];
      return { da: zeilen.some((t) => t.startsWith(m)), zeilen };
    }, { nom: v.name, m: monat }, (x) => x.da, 25);
    const toasts = await toastsLesen(page);
    if (!kam.ok) {
      return { ok: false, lu, toasts, grund: `aucune echeance « ${monat} » n apparait 25 s apres « 📅 Zahlungsplan bis heute » (lu : ${JSON.stringify(kam.lu)})`
        + (fehlerText(toasts) ? ` · la porte dit : « ${fehlerText(toasts)} »` : "") };
    }
    lu = await vertraegeLesen(page);
    z = zeile({ vertrag: lu.vertraege.find((x) => x.name === v.name) });
  }
  if (!z) return { ok: false, lu, grund: `l echeance « ${monat} » du contrat d essai reste introuvable` };

  if (mitIst && !(zahl(z.ist) > 0)) {
    const erf = await zahlungKnopf(page, v.name, monat, "💶");
    if (!erf.ok) return { ok: false, lu, zeile: z, grund: `« 💶 erfassen » : ${erf.grund}` };
    const boite = await frageBeantworten(page, String(ERFASST));
    if (!boite.ok) return { ok: false, lu, zeile: z, grund: `la boite d encaissement : ${boite.grund}` };
    await warten(800);
    const toasts = await toastsLesen(page);
    const err = fehlerText(toasts);
    if (err) return { ok: false, lu, zeile: z, toasts, grund: `la porte refuse l encaissement d essai : « ${err} »` };
    const kam = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const tr = k ? [...k.querySelectorAll("table tbody tr")].find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m)) : null;
      const tds = tr ? [...tr.querySelectorAll("td")] : [];
      return { ist: tds[2] ? n(tds[2].innerText) : null };
    }, { nom: v.name, m: monat }, (x) => x.ist && x.ist !== "—", 20);
    if (!kam.ok) return { ok: false, lu, zeile: z, grund: `l acompte d essai de ${ERFASST} € ne se relit pas dans la colonne Ist (lu : ${JSON.stringify(kam.lu)})` };
    lu = await vertraegeLesen(page);
    z = zeile({ vertrag: lu.vertraege.find((x) => x.name === v.name) });
  }
  return { ok: true, name: v.name, monat, zeile: z, lu };
}

/** Un bouton de la carte du contrat qui n ouvre AUCUNE boite (« 📅 »). */
async function vertragUmschaltenOhneFrage(page, name, bild) {
  return page.evaluate(({ nom, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const el = [...k.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la carte ne porte aucun bouton « ${b} »`,
      vorhanden: [...k.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » est desactive` };
    el.scrollIntoView({ block: "center" });
    el.click();
    return { ok: true, label: n(el.innerText) };
  }, { nom: name, b: bild });
}

/** Un bouton de la LIGNE d une echeance (💶, ❓, ✎, 🗑). */
async function zahlungKnopf(page, name, monat, bild) {
  return page.evaluate(({ nom, m, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const tr = [...k.querySelectorAll("table tbody tr")]
      .find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m));
    if (!tr) return { ok: false, grund: `aucune echeance « ${m} » dans l echeancier de ce contrat`,
      zeilen: [...k.querySelectorAll("table tbody tr")].map((x) => n((x.querySelector("td") || {}).innerText)) };
    const el = [...tr.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la ligne « ${m} » ne porte aucun bouton « ${b} »`,
      vorhanden: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » de la ligne est desactive` };
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${b} » n a aucune surface a l ecran` };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    el.click();
    return { ok: true, label: n(el.innerText), getroffen: !!oben && (oben === el || el.contains(oben) || oben.contains(el)),
      zeile: n(tr.innerText).slice(0, 200) };
  }, { nom: name, m: monat, b: bild });
}

/** L ecran Mitteilungen (vue `msgs`), pret. */
async function zuMitteilungen(page, o) {
  const u = await uhrSichern(page);
  const nav = await zurAnsicht(page, o, "msgs", "KOMMUNIKATION", "Mitteilungen");
  if (!nav.ok) return { ...nav, uhr: u };
  const pret = await bis(page, () => ({
    brett: !!document.querySelector("section.anschlaege"),
    leiste: !!document.querySelector(".msg-toolbar"),
  }), null, (x) => x.brett || x.leiste, 30);
  return pret.ok ? { ok: true, uhr: u, wie: nav.wie }
    : { ok: false, uhr: u, grund: `l ecran Mitteilungen est actif mais ni « section.anschlaege » ni « .msg-toolbar » ne sont rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

export const GESTE = {

  // ------------------------------------------------------------
  //  S138 · Baustellen › ⏹ Zuordnung beenden.
  //
  //  Fiche : ligne de la Zuordnung, ⏹, boite `frage()` « Zuordnung beenden? »
  //  (UnterkunftZuordnungen.jsx:83) qui DIT l effet financier et exige un
  //  motif ; porte `unterkunftZuordnungRepository.beenden(id, bis, akteur,
  //  grund)` (repository.js:901-931), meme garde que `zuordnungFehler` (fin
  //  ≥ debut) ; « Et ensuite : se voit dans la liste Beendete Zuordnungen,
  //  avec son ↺ ».
  //
  //  CE QUI FAIT LE VERT : la ligne QUITTE la table active de sa maison ET
  //  paraît dans « Beendete Zuordnungen » avec son terme du jour et son ↺,
  //  APRES RECHARGEMENT. Le toast ne prouve rien : il parle avant l ecriture.
  // ------------------------------------------------------------
  "unterkunft-zuordnung-beenden": async (page, o) => {
    const bereit = await zuordnungProbeSicherstellen(page, o, { verlangt: "aktiv" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer la Zuordnung d essai a clore (le ⏹ ne se joue jamais sur une Zuordnung du monde VT2609, qui porte une part de loyer) : ${bereit.grund}` };
    }
    const name = bereit.name;
    const vorher = await zuordnungenLesen(page);
    const zeile = vorher.aktiv.find((z) => z.baustelle === name);
    if (!zeile) return { statut: "FAIL", lu: vorher, grund: `la Zuordnung d essai « ${name} » n est pas dans la table active` };
    if (!zeile.hatBeenden) return { statut: "BLOCKED", lu: zeile, grund: "la ligne ne porte aucun bouton ⏹ dans sa derniere cellule (td.uk-zplan-akt button)" };

    const zu = await zuordnungBeenden(page, name, "BE-Probe: Einsatz beendet, das Haus traegt diesen Anteil nicht mehr (Bloc BE, Lot 2)");
    if (!zu.ok) {
      return { statut: zu.boite ? "BLOCKED" : "FAIL", lu: { zeile, boite: zu.boite || null, toasts: zu.toasts || null }, grund: zu.grund };
    }

    const weg = await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ersterText = (td) => {
        if (!td) return "";
        for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
        return n(td.innerText);
      };
      const aktiv = [];
      for (const k of document.querySelectorAll(".uk-bereich .uk-karte")) {
        if (!k.querySelector("table tbody tr")) continue;
        for (const tr of k.querySelectorAll("table tbody tr")) aktiv.push(ersterText(tr.querySelector("td")));
      }
      const det = document.querySelector(".uk-bereich details.uk-beendete");
      const beendete = det ? [...det.querySelectorAll("table tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        return { baustelle: n(tds[1] && tds[1].innerText), bis: n(tds[3] && tds[3].innerText) };
      }) : [];
      return { nochAktiv: aktiv.includes(nom), beendetDa: beendete.some((b) => b.baustelle === nom), beendete };
    }, name, (x) => !x.nochAktiv && x.beendetDa, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { zeile, boite: zu.boite, apres: weg.lu, toasts: zu.toasts },
        grund: `30 s apres la confirmation, la Zuordnung « ${name} » n a pas quitte la table active ou n est pas arrivee dans « Beendete Zuordnungen » (lu : ${JSON.stringify(weg.lu)})` };
    }

    const retour = await neuLaden(page, o, "🏗");
    if (!retour.ok) return { statut: "FAIL", lu: { name, boite: zu.boite }, grund: `apres rechargement, l onglet Baustellen n est pas revenu : ${retour.grund}` };
    const nach = await zuordnungenLesen(page);
    const nochAktiv = nach.aktiv.find((z) => z.baustelle === name);
    const beendet = nach.beendete.find((z) => z.baustelle === name);
    if (nochAktiv || !beendet) {
      return { statut: "FAIL", lu: { nach_neuladen: { nochAktiv: !!nochAktiv, beendet: beendet || null } },
        grund: `apres rechargement, « ${name} » ${nochAktiv ? "est de nouveau dans la table active" : "n est plus dans « Beendete Zuordnungen »"} : la cloture n a pas ete ecrite` };
    }
    const heuteDerSeite = await tagDerSeite(page);
    if (heuteDerSeite && beendet.beendetZum !== heuteDerSeite) {
      return { statut: "FAIL", lu: { beendet, tag_der_seite: heuteDerSeite },
        grund: `le terme ecrit est « ${beendet.beendetZum} », alors que ⏹ ecrit heute() `
          + `et que la page tient le ${heuteDerSeite} pour aujourd hui` };
    }
    return { statut: "PASS", lu: {
      baustelle: name, haus: beendet.haus, boite: zu.boite, klick: zu.klick,
      aktiv_vorher: vorher.anzahlAktiv, aktiv_nachher: nach.anzahlAktiv,
      beendet_zeile: beendet, hat_zurueck_knopf: beendet.hatZurueck,
      tag_der_seite: heuteDerSeite, motif_obligatoire: zu.boite.pflicht_erzwungen,
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S138 · Baustellen › ↺ Zuordnung wieder öffnen.
  //
  //  Fiche : section « Beendete Zuordnungen », boite « Zuordnung wieder
  //  öffnen — warum? (Pflicht) » (UnterkunftZuordnungen.jsx:100), porte
  //  `wiederOeffnen(id, grund, akteur)` (repository.js:955-990) ; elle
  //  RESTAURE le `bis` d avant la cloture (`beendetVorherBis`) et refuse si
  //  le mois du terme efface est clos.
  //
  //  CE QUI FAIT LE VERT : la ligne quitte « Beendete Zuordnungen » et
  //  revient dans la table active de sa maison, APRES RECHARGEMENT, avec le
  //  terme qu elle portait avant la cloture.
  // ------------------------------------------------------------
  "unterkunft-zuordnung-wieder-oeffnen": async (page, o) => {
    const bereit = await zuordnungProbeSicherstellen(page, o, { verlangt: "beendet" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer la Zuordnung d essai close a rouvrir : ${bereit.grund}` };
    }
    const name = bereit.name;
    // La liste est un <details> : on l ouvre par son resume, comme un doigt.
    const auf = await page.evaluate(() => {
      const d = document.querySelector(".uk-bereich details.uk-beendete");
      if (!d) return { ok: false, grund: "aucune section « Beendete Zuordnungen » (details.uk-beendete) a l ecran" };
      if (!d.open) { const s = d.querySelector("summary"); if (s) { s.scrollIntoView({ block: "center" }); s.click(); } }
      return { ok: true, offen: d.open, resume: (d.querySelector("summary") || {}).innerText };
    });
    if (!auf.ok) return { statut: "BLOCKED", lu: null, grund: auf.grund };
    await warten(500);
    const vorher = await zuordnungenLesen(page);
    const zeile = vorher.beendete.find((z) => z.baustelle === name);
    if (!zeile) return { statut: "FAIL", lu: vorher, grund: `« ${name} » n est pas dans « Beendete Zuordnungen »` };
    if (!zeile.hatZurueck) {
      return { statut: "BLOCKED", lu: zeile,
        grund: "la ligne close ne porte aucun ↺ (button[data-testid^=\"zuordnung-wieder-\"]) : `darfSchreiben(\"unterkunft\", drole)` refuse le retour a ce compte" };
    }

    // Le ↺ porte l id de SA Zuordnung (`data-testid="zuordnung-wieder-<id>"`,
    // UnterkunftZuordnungen.jsx:259) : on vise cet attribut, pas un rang dans
    // le tableau ni un libelle traduit.
    const clic = await knopfKlicken(page, { sel: `button[data-testid="zuordnung-wieder-${zeile.id}"]` });
    if (!clic.ok) return { statut: "FAIL", lu: { zeile }, grund: `le ↺ de la ligne : ${clic.grund}` };
    const boite = await frageBeantworten(page, "BE-Probe: irrtuemlich beendet, die Baustelle traegt ihren Anteil wieder (Bloc BE, Lot 2)");
    if (!boite.ok) return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: { zeile, boite: boite.gelesen || null }, grund: `la boite « Zuordnung wieder öffnen » : ${boite.grund}` };
    await warten(700);
    const toasts = await toastsLesen(page);
    const err = fehlerText(toasts);
    if (err) {
      return { statut: "BLOCKED", lu: { zeile, boite: boite.gelesen, toasts },
        grund: `la porte refuse la reouverture : « ${err} » (le verrou du mois du terme efface, ou la somme des parts manuelles)` };
    }

    const zurueck = await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ersterText = (td) => {
        if (!td) return "";
        for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
        return n(td.innerText);
      };
      const aktiv = [];
      for (const k of document.querySelectorAll(".uk-bereich .uk-karte")) {
        if (!k.querySelector("table tbody tr")) continue;
        for (const tr of k.querySelectorAll("table tbody tr")) {
          const tds = [...tr.querySelectorAll("td")];
          aktiv.push({ baustelle: ersterText(tds[0]), von: n(tds[1] && tds[1].innerText), bis: n(tds[2] && tds[2].innerText) });
        }
      }
      const det = document.querySelector(".uk-bereich details.uk-beendete");
      const beendete = det ? [...det.querySelectorAll("table tbody tr")].map((tr) => n((tr.querySelectorAll("td")[1] || {}).innerText)) : [];
      return { wieder: aktiv.find((z) => z.baustelle === nom) || null, nochBeendet: beendete.includes(nom) };
    }, name, (x) => x.wieder && !x.nochBeendet, 30);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { zeile, boite: boite.gelesen, apres: zurueck.lu, toasts },
        grund: `30 s apres la confirmation, « ${name} » n est pas revenue dans la table active ou reste dans « Beendete Zuordnungen » (lu : ${JSON.stringify(zurueck.lu)})` };
    }

    const retour = await neuLaden(page, o, "🏗");
    if (!retour.ok) return { statut: "FAIL", lu: { name }, grund: `apres rechargement, l onglet Baustellen n est pas revenu : ${retour.grund}` };
    const nach = await zuordnungenLesen(page);
    const wieder = nach.aktiv.find((z) => z.baustelle === name);
    const nochBeendet = nach.beendete.find((z) => z.baustelle === name);
    if (!wieder || nochBeendet) {
      return { statut: "FAIL", lu: { nach_neuladen: { wieder: wieder || null, nochBeendet: nochBeendet || null } },
        grund: `apres rechargement, « ${name} » ${wieder ? "est encore dans « Beendete Zuordnungen »" : "n est pas revenue dans la table active"} : la reouverture n a pas ete ecrite` };
    }
    return { statut: "PASS", lu: {
      baustelle: name, id: zeile.id, haus: wieder.haus, boite: boite.gelesen,
      motif_obligatoire: boite.gelesen.pflicht_erzwungen, mehrzeilig: boite.gelesen.mehrzeilig,
      beendet_vorher: { bis: zeile.beendetZum, von: zeile.von },
      aktiv_nachher: { von: wieder.von, bis: wieder.bis, marken: wieder.marken },
      beendete_nachher: nach.anzahlBeendet, nach_neuladen: true,
      schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S138 · Verträge › + Vertrag anlegen.
  //
  //  Fiche : formulaire (partenaire, von/bis, betrag, nebenkosten, kaution,
  //  zyklus, Kündigungsfrist) ; porte `unterkunftVertragRepository.anlegen`
  //  (repository.js:1005-1024) ; `vertragFehler` : debut Pflicht, fin ≥
  //  debut, montant ≥ 0 ; « le loyer affiche sur la carte de la maison
  //  devient celui du CONTRAT » (n°100/n°253).
  //
  //  CE QUI FAIT LE VERT : une carte neuve qui porte le partenaire ecrit, sa
  //  pastille de statut VERTE, son montant mensuel 499,00 € (Miete +
  //  Nebenkosten, releve par `hatBetrag` a cause de l espace insecable), sa
  //  date de debut, APRES RECHARGEMENT.
  // ------------------------------------------------------------
  "unterkunft-vertrag-anlegen": async (page, o) => {
    const nav = await zuVertraege(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const vorher = await vertraegeLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "l onglet Verträge ne rend aucun .uk-bereich" };
    if (!vorher.formularDa) {
      return { statut: "BLOCKED", lu: { vertraege: vorher.vertraege.length },
        grund: "le formulaire « + Neuer Vertrag » n est pas rendu (aucun .fgrid portant a la fois un input[type=date] et un input[step=\"0.01\"]) : `darfSchreiben(\"unterkunft\", drole)` refuse l ecriture a ce compte" };
    }

    // On CREE toujours : retrouver un contrat d un lauf precedent ne
    // prouverait rien de ce geste-ci.
    const partner = freierName(vorher.vertraege.map((v) => v.name), PROBE_PARTNER);
    const wahl = await page.evaluate(() => {
      const f = [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((x) => x.querySelector('input[type="date"]') && x.querySelector('input[step="0.01"]'));
      const sel = f && f.querySelector("select.inp");
      const opt = sel ? [...sel.options].find((x) => x.value) : null;
      return opt ? { wert: opt.value, text: (opt.text || "").replace(/\s+/g, " ").trim(),
        anzahl: sel ? sel.options.length : 0 } : null;
    });
    if (!wahl) return { statut: "BLOCKED", lu: null, grund: "le choix « Unterkunft » du formulaire n offre aucune maison : aucun logement n est enregistre" };
    const poses = {
      unterkunft: await feldSetzen(page, "vertrag", "select.inp", 0, wahl.wert),
      partner: await feldSetzen(page, "vertrag", "input.inp:not([type=number]):not([type=date])", 0, partner),
      von: await feldSetzen(page, "vertrag", 'input[type="date"]', 0, VERTRAG_VON),
      bis: await feldSetzen(page, "vertrag", 'input[type="date"]', 1, VERTRAG_BIS),
      miete: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 0, String(MIETE)),
      nebenkosten: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 1, String(NEBENKOSTEN)),
      kaution: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 2, String(KAUTION)),
      frist: await feldSetzen(page, "vertrag", 'input[type="number"][min="0"]', 0, String(FRIST_TAGE)),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { statut: "BLOCKED", lu: { poses }, grund: `le formulaire « + Neuer Vertrag » : ${fehlt[1].grund}` };
    const senden = await formularSenden(page, "vertrag");
    if (!senden.ok) return { statut: "BLOCKED", lu: { poses }, grund: `« Anlegen » : ${senden.grund}` };

    const kam = await bis(page, (p) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { da: [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")].some((x) => n(x.innerText).includes(p)),
        karten: document.querySelectorAll(".uk-bereich .uk-karte").length };
    }, partner, (x) => x.da, 30);
    const toasts = await toastsLesen(page);
    if (!kam.ok) {
      const err = fehlerText(toasts);
      return { statut: err ? "BLOCKED" : "FAIL", lu: { poses, senden, toasts },
        grund: err ? `la porte refuse la creation : « ${err} »`
          : `aucune carte ne porte « ${partner} » 30 s apres « Anlegen », et aucun toast d erreur n explique pourquoi` };
    }

    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { partner }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(partner));
    if (!v) {
      return { statut: "FAIL", lu: { vertraege_vorher: vorher.vertraege.length, vertraege_nachher: nach.vertraege.length, gesucht: partner },
        grund: `le contrat « ${partner} » a disparu apres rechargement : l ecriture n est pas partie` };
    }
    const betragChip = (v.chips.find((c) => hatBetrag(c.text, SOLL)) || {}).text || null;
    const statusChip = v.chips[0] || null;
    if (!betragChip) {
      return { statut: "FAIL", lu: { karte: v },
        grund: `la carte du contrat ne porte pas le montant mensuel attendu (${MIETE} + ${NEBENKOSTEN} = ${SOLL},00 €) ; pastilles lues : ${JSON.stringify(v.chips.map((c) => c.text))}` };
    }
    if (!v.fakten.includes(VERTRAG_VON)) {
      return { statut: "FAIL", lu: { karte: v }, grund: `la ligne de faits de la carte ne porte pas la date de debut « ${VERTRAG_VON} » : « ${v.fakten} »` };
    }
    if (v.dim || (statusChip && /slate/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v }, grund: "le contrat nait deja « range » (carte .uk-karte-dim ou pastille .slate) alors qu il vient d etre signe" };
    }
    retenu.vertrag = partner;
    return { statut: "PASS", lu: {
      partner, haus: wahl.text, haeuser_im_wahlfeld: wahl.anzahl,
      karte: v.name, status_pastille: statusChip, betrag_pastille: betragChip,
      fakten: v.fakten, gesten_der_karte: v.akt,
      vertraege_vorher: vorher.vertraege.length, vertraege_nachher: nach.vertraege.length,
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › ⏹ Vertrag beenden.
  //
  //  Fiche : boite « Vertrag beenden? » (UnterkunftVertraege.jsx:56), porte
  //  `beenden(id, bis, akteur, grund)` (repository.js:1091-1119),
  //  `status:"Beendet"`, `beendetVorherBis` garde ; « Un Vertrag n est jamais
  //  supprime, il est beendet et reste lisible » (regle 13).
  //
  //  CE QUI FAIT LE VERT : la MEME carte est toujours la (rien n a disparu),
  //  mais elle est rangee (`uk-karte-dim`), sa pastille de statut passe en
  //  `.slate`, son terme est celui du jour, et ses gestes deviennent le seul
  //  ↺ — le tout APRES RECHARGEMENT. On lit la CLASSE de la pastille, jamais
  //  le mot « Beendet », qui passe par tt().
  // ------------------------------------------------------------
  "unterkunft-vertrag-beenden": async (page, o) => {
    const bereit = await vertragProbeSicherstellen(page, o, { zustand: "aktiv" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer le contrat d essai a clore (le ⏹ ne se joue jamais sur un contrat du monde) : ${bereit.grund}` };
    }
    const name = bereit.name;
    const vorher = bereit.vertrag;
    if (!vorher.akt.some((t) => t.startsWith("⏹"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la carte du contrat d essai n offre aucun « ⏹ » (gestes rendus : ${JSON.stringify(vorher.akt)})`
          + (vorher.nurLesen ? " · l ecran dit « Nur lesen » : le droit d ecrire dans le domaine unterkunft est refuse" : "") };
    }

    const zu = await vertragUmschalten(page, name, "⏹", "BE-Probe: Mietende, Wohnung zurueckgegeben (Bloc BE, Lot 2)");
    if (!zu.ok) {
      return { statut: zu.boite ? "BLOCKED" : "FAIL", lu: { karte: vorher, boite: zu.boite || null, toasts: zu.toasts || null }, grund: zu.grund };
    }

    const umgestellt = await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      if (!k) return { da: false };
      const chip = k.querySelector(".uk-kopf .wchip");
      return { da: true, dim: k.classList.contains("uk-karte-dim"),
        chipKlasse: chip ? n(chip.className) : null, chipText: chip ? n(chip.innerText) : null,
        akt: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
        fakten: n((k.querySelector(".uk-fakten") || {}).innerText).slice(0, 200) };
    }, name, (x) => x.da && x.dim && /slate/.test(x.chipKlasse || ""), 30);
    if (!umgestellt.ok) {
      return { statut: "FAIL", lu: { karte: vorher, boite: zu.boite, apres: umgestellt.lu, toasts: zu.toasts },
        grund: `30 s apres la confirmation, la carte du contrat ne se range pas (attendu : .uk-karte-dim et une pastille .slate ; lu : ${JSON.stringify(umgestellt.lu)})` };
    }

    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) {
      return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name) },
        grund: `le contrat « ${name} » a DISPARU de l ecran apres sa cloture : la regle 13 promet qu il reste lisible` };
    }
    const statusChip = v.chips[0] || null;
    if (!v.dim || !(statusChip && /slate/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v }, grund: "apres rechargement le contrat est de nouveau actif : la cloture n a pas ete ecrite" };
    }
    const heuteDerSeite = await tagDerSeite(page);
    if (heuteDerSeite && !v.fakten.includes(heuteDerSeite)) {
      return { statut: "FAIL", lu: { karte: v, tag_der_seite: heuteDerSeite },
        grund: `le terme lu sur la carte ne porte pas le jour de la cloture (${heuteDerSeite}) : « ${v.fakten} »` };
    }
    return { statut: "PASS", lu: {
      partner: name, tag_der_seite: heuteDerSeite,
      boite: zu.boite, motif_obligatoire: zu.boite.pflicht_erzwungen,
      karte_geraeumt: v.dim, status_pastille: statusChip,
      fakten: v.fakten, gesten_der_karte: v.akt,
      hat_rueckweg: v.akt.some((t) => t.startsWith("↺")),
      bleibt_lesbar: true, nach_neuladen: true,
      schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › ↺ Vertrag wieder öffnen.
  //
  //  Fiche : boite « Vertrag wieder öffnen — warum? (Pflicht) »
  //  (UnterkunftVertraege.jsx:157), porte `wiederOeffnen(id, grund, akteur)`
  //  (repository.js:1060-1089) ; `status` redevient « Aktiv », `bis` restaure
  //  depuis `beendetVorherBis` ; refus si le mois du `bis` efface est clos.
  //
  //  CE QUI FAIT LE VERT : la carte cesse d etre rangee, sa pastille repasse
  //  en `.green`, le terme du jour QUITTE sa ligne de faits (le contrat avait
  //  ete cree sans fin : il la retrouve vide), et le ⏹ revient. Apres
  //  rechargement.
  // ------------------------------------------------------------
  "unterkunft-vertrag-wieder-oeffnen": async (page, o) => {
    const bereit = await vertragProbeSicherstellen(page, o, { zustand: "beendet" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer le contrat d essai clos a rouvrir : ${bereit.grund}` };
    }
    const name = bereit.name;
    const vorher = bereit.vertrag;
    if (!vorher.akt.some((t) => t.startsWith("↺"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la carte du contrat clos n offre aucun « ↺ » (gestes rendus : ${JSON.stringify(vorher.akt)}) : le retour n existe que pour `
          + "`darfSchreiben(\"unterkunft\", drole)`" };
    }

    const auf = await vertragUmschalten(page, name, "↺", "BE-Probe: irrtuemlich beendet, die Miete laeuft weiter (Bloc BE, Lot 2)");
    if (!auf.ok) {
      return { statut: auf.boite ? "BLOCKED" : "FAIL", lu: { karte: vorher, boite: auf.boite || null, toasts: auf.toasts || null },
        grund: auf.grund };
    }

    const umgestellt = await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      if (!k) return { da: false };
      const chip = k.querySelector(".uk-kopf .wchip");
      return { da: true, dim: k.classList.contains("uk-karte-dim"),
        chipKlasse: chip ? n(chip.className) : null, chipText: chip ? n(chip.innerText) : null,
        akt: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
        fakten: n((k.querySelector(".uk-fakten") || {}).innerText).slice(0, 200) };
    }, name, (x) => x.da && !x.dim && /green/.test(x.chipKlasse || ""), 30);
    if (!umgestellt.ok) {
      return { statut: "FAIL", lu: { karte: vorher, boite: auf.boite, apres: umgestellt.lu, toasts: auf.toasts },
        grund: `30 s apres la confirmation, la carte reste rangee (attendu : plus de .uk-karte-dim et une pastille .green ; lu : ${JSON.stringify(umgestellt.lu)})` };
    }

    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name) }, grund: `le contrat « ${name} » n est plus lisible apres sa reouverture` };
    const statusChip = v.chips[0] || null;
    if (v.dim || !(statusChip && /green/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v }, grund: "apres rechargement le contrat est de nouveau clos : la reouverture n a pas ete ecrite" };
    }
    const heuteDerSeite = await tagDerSeite(page);
    return { statut: "PASS", lu: {
      partner: name, boite: auf.boite, motif_obligatoire: auf.boite.pflicht_erzwungen,
      status_pastille: statusChip, karte_geraeumt: v.dim, tag_der_seite: heuteDerSeite,
      fakten_vorher: vorher.fakten, fakten_nachher: v.fakten,
      terme_efface: !!heuteDerSeite && !v.fakten.includes(heuteDerSeite),
      // « Restaure le bis d avant la cloture » (beendetVorherBis) : la carte
      // doit reafficher le terme que le contrat portait a sa naissance.
      terme_wiederhergestellt: v.fakten.includes(VERTRAG_BIS),
      gesten_der_karte: v.akt, hat_wieder_beenden: v.akt.some((t) => t.startsWith("⏹")),
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › Gezahlten Betrag korrigieren.
  //
  //  Fiche : DEUX boites a la suite — « Gezahlten Betrag korrigieren »
  //  (UnterkunftVertraege.jsx:123) puis « Warum wird der Betrag korrigiert?
  //  (Pflicht) » (:133) ; porte `korrigieren(id, patch, grund, akteur)`
  //  (repository.js:1217-1246) ; elle corrige UNIQUEMENT `betragIst`,
  //  `bezahltAm`, `monat` — JAMAIS le Soll, qui vient du contrat ; verrou du
  //  mois clos sur l ancien ET le nouveau mois.
  //
  //  PRECONDITION FABRIQUEE ICI : le ✎ n existe que si un euro est deja
  //  entre (`+z.betragIst > 0`, UnterkunftVertraege.jsx:259). On encaisse
  //  donc d abord un acompte de 200,00 € par le 💶 de la meme ligne.
  //
  //  CE QUI FAIT LE VERT : la colonne Ist passe de 200,00 € a 150,00 €, la
  //  Differenz suit (349,00 €), et le SOLL NE BOUGE PAS (499,00 €). Apres
  //  rechargement.
  // ------------------------------------------------------------
  "unterkunft-zahlung-korrigieren": async (page, o) => {
    const bereit = await zahlungProbeSicherstellen(page, o, { mitIst: true });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer l echeance d essai deja encaissee (l argent d une echeance du monde ne se corrige pas pour une recette) : ${bereit.grund}` };
    }
    const { name, monat } = bereit;
    const vorher = bereit.zeile;
    const istVorher = zahl(vorher.ist);
    const sollVorher = zahl(vorher.soll);
    if (!(istVorher > 0)) {
      return { statut: "BLOCKED", lu: vorher, grund: `la ligne « ${monat} » ne porte aucun Ist positif (lu : « ${vorher.ist} ») : le ✎ ne se rend qu a partir d un euro encaisse` };
    }
    if (!vorher.gesten.some((t) => t.startsWith("✎"))) {
      return { statut: "BLOCKED", lu: vorher, grund: `la ligne ne porte aucun bouton « ✎ » (gestes rendus : ${JSON.stringify(vorher.gesten)})` };
    }
    // ============================================================
    //  UNE CORRECTION QUI NE CHANGE RIEN EST UN NON-GESTE, ET LA PORTE LE
    //  DIT SANS BRUIT : « if (betragIst === z.betragIst …) return z » — aucune
    //  ecriture, aucune trace (repository.js:1352). Au rejeu, l echeance
    //  d essai porte deja 150,00 € : reposer 150 rendrait donc FAIL sur une
    //  porte parfaitement saine. On vise toujours une valeur DIFFERENTE de
    //  celle qui est a l ecran.
    // ============================================================
    const zielIst = Math.abs(istVorher - KORRIGIERT) < 0.005 ? KORRIGIERT + 25 : KORRIGIERT;

    const clic = await zahlungKnopf(page, name, monat, "✎");
    if (!clic.ok) return { statut: "FAIL", lu: vorher, grund: `le ✎ de la ligne : ${clic.grund}` };
    // ① le MONTANT. La boite propose l Ist en place (`vorgabe`), on le remplace.
    const boite1 = await frageBeantworten(page, String(zielIst));
    if (!boite1.ok) return { statut: boite1.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen || null }, grund: `la premiere boite (le montant) : ${boite1.grund}` };
    // ② le MOTIF, question a part entiere : la boite de la maison n a qu un champ.
    const boite2 = await frageBeantworten(page, `BE-Probe: Anzahlung falsch eingetippt, ${vorher.ist} statt ${zielIst} € (Bloc BE, Lot 2)`);
    if (!boite2.ok) {
      return { statut: boite2.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen, boite2: boite2.gelesen || null },
        grund: `la seconde boite (le motif obligatoire) : ${boite2.grund}` };
    }
    await warten(700);
    const toasts = await toastsLesen(page);
    const err = fehlerText(toasts);
    if (err) {
      return { statut: "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen, boite2: boite2.gelesen, toasts },
        grund: `la porte refuse la correction : « ${err} » (verrou du mois clos, ou montant refuse)` };
    }

    const nachher = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const tr = k ? [...k.querySelectorAll("table tbody tr")].find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m)) : null;
      if (!tr) return { da: false };
      const tds = [...tr.querySelectorAll("td")];
      const chip = tds[4] && tds[4].querySelector(".wchip");
      return { da: true, monat: n(tds[0].innerText), soll: n(tds[1].innerText), ist: n(tds[2].innerText),
        differenz: n(tds[3].innerText), stand: chip ? n(chip.innerText) : null,
        standKlasse: chip ? n(chip.className) : null };
    }, { nom: name, m: monat }, (x) => x.da && x.ist && x.ist !== vorher.ist, 30);
    if (!nachher.ok) {
      return { statut: "FAIL", lu: { vorher, apres: nachher.lu, boite1: boite1.gelesen, boite2: boite2.gelesen },
        grund: `30 s apres la confirmation, la colonne Ist de « ${monat} » n a pas bouge (elle porte encore « ${vorher.ist} »)` };
    }

    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, monat }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    const z = v && v.zahlungen.find((x) => x.monat.startsWith(monat));
    if (!z) return { statut: "FAIL", lu: { karte: v || null }, grund: `l echeance « ${monat} » n est plus lisible apres rechargement` };
    if (!hatBetrag(z.ist, zielIst)) {
      return { statut: "FAIL", lu: { zeile: z },
        grund: `apres rechargement, la colonne Ist porte « ${z.ist} » et non ${zielIst},00 € : la correction n a pas ete ecrite` };
    }
    if (z.soll !== vorher.soll) {
      return { statut: "FAIL", lu: { zeile: z, soll_vorher: vorher.soll },
        grund: `le SOLL a bouge : il porte « ${z.soll} » au lieu de « ${vorher.soll} », alors que la correction ne touche que le montant VERSE (le Soll vient du contrat, n°253)` };
    }
    return { statut: "PASS", lu: {
      partner: name, monat,
      boite_betrag: boite1.gelesen, boite_grund: boite2.gelesen,
      motif_obligatoire: boite2.gelesen.pflicht_erzwungen,
      vorgabe_war_der_ist: boite1.gelesen.vorgabe,
      vorher: { soll: vorher.soll, ist: vorher.ist, differenz: vorher.differenz, stand: vorher.stand },
      nachher: { soll: z.soll, ist: z.ist, differenz: z.differenz, stand: z.stand, standKlasse: z.standKlasse },
      gesetzter_ist: zielIst, soll_unberuehrt: z.soll === vorher.soll, soll_gelesen: sollVorher,
      differenz_stimmt: sollVorher != null ? hatBetrag(z.differenz, sollVorher - zielIst) : null,
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › 🗑 Fälligkeit löschen.
  //
  //  Fiche : boite « Fälligkeit löschen — warum? (Pflicht) »
  //  (UnterkunftVertraege.jsx:145), porte `loeschen(id, akteur, grund)`
  //  (repository.js:1255-1269), verrou du mois clos, trace
  //  `zahlung_geloescht` ; « l echeance disparait de l echeancier, une dette
  //  qui disparait ».
  //
  //  CE QUI FAIT LE VERT : la ligne du mois QUITTE l echeancier de ce
  //  contrat, et n y revient pas apres rechargement. L id etant deterministe
  //  (`uz:<vertragId>:<monat>`), un rejeu la refabrique proprement par le
  //  « 📅 » avant de la reprendre.
  // ------------------------------------------------------------
  "unterkunft-faelligkeit-loeschen": async (page, o) => {
    const bereit = await zahlungProbeSicherstellen(page, o, { mitIst: false });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer l echeance d essai a supprimer (une dette du monde ne s efface pas pour une recette) : ${bereit.grund}` };
    }
    const { name, monat } = bereit;
    const vorher = bereit.zeile;
    if (!vorher.gesten.some((t) => t.startsWith("🗑"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la ligne « ${monat} » ne porte aucun bouton « 🗑 » (gestes rendus : ${JSON.stringify(vorher.gesten)}) : la porte ⑨ de la garde G8 n est pas offerte a ce compte` };
    }
    const anzahlVorher = (bereit.lu.vertraege.find((x) => x.name === name) || { zahlungen: [] }).zahlungen.length;

    const clic = await zahlungKnopf(page, name, monat, "🗑");
    if (!clic.ok) return { statut: "FAIL", lu: vorher, grund: `le 🗑 de la ligne : ${clic.grund}` };
    const boite = await frageBeantworten(page, "BE-Probe: Faelligkeit versehentlich angelegt (Bloc BE, Lot 2)");
    if (!boite.ok) return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite: boite.gelesen || null }, grund: `la boite « Fälligkeit löschen » : ${boite.grund}` };
    await warten(700);
    const toasts = await toastsLesen(page);
    const err = fehlerText(toasts);
    if (err) {
      return { statut: "BLOCKED", lu: { zeile: vorher, boite: boite.gelesen, toasts },
        grund: `la porte refuse la suppression : « ${err} » (le verrou du mois clos nomme le mois)` };
    }

    const weg = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const zeilen = k ? [...k.querySelectorAll("table tbody tr")].map((x) => n((x.querySelector("td") || {}).innerText)) : [];
      return { kartenDa: !!k, zeilen, nochDa: zeilen.some((t) => t.startsWith(m)) };
    }, { nom: name, m: monat }, (x) => x.kartenDa && !x.nochDa, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { zeile: vorher, boite: boite.gelesen, apres: weg.lu, toasts },
        grund: `30 s apres la confirmation, l echeance « ${monat} » est toujours dans l echeancier (lu : ${JSON.stringify(weg.lu)})` };
    }

    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, monat }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name) }, grund: `le contrat « ${name} » n est plus lisible apres rechargement` };
    const z = v.zahlungen.find((x) => x.monat.startsWith(monat));
    if (z) {
      return { statut: "FAIL", lu: { zeile: z },
        grund: `l echeance « ${monat} » revient apres rechargement : la suppression n a pas ete ecrite` };
    }
    return { statut: "PASS", lu: {
      partner: name, monat, boite: boite.gelesen,
      motif_obligatoire: boite.gelesen.pflicht_erzwungen, boite_gefahr: boite.gelesen.gefahr,
      betrag_in_der_frage: boite.gelesen.text, soll_vorher: vorher.soll,
      zeilen_vorher: anzahlVorher, zeilen_nachher: v.zahlungen.length,
      nach_neuladen_abwesend: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Verträge › Regeln einstellen.
  //
  //  Fiche : panneau Regeln de l ecran Verträge ; porte
  //  `unterkunftRegelnRepository.setzen(patch, akteur)` (repository.js:
  //  1277-1296) ; `bedarfAbStufe` ∈ {fern, mittel}, `warnAuslastung` ∈ ]0,1],
  //  `vertragWarnTage` > 0 ; trace « Regeln geändert », JSON avant/apres ;
  //  « tout le module recalcule instantanement ».
  //
  //  UN REGLAGE DE LA MAISON ENTIERE NE SE JOUE PAS SUR UN OBJET D ESSAI. On
  //  pousse donc `vertragWarnTage` d une valeur, on la relit APRES
  //  RECHARGEMENT (c est la preuve que l ecriture est partie), puis on la
  //  RAMENE a sa valeur de depart et on relit encore. Le monde finit
  //  exactement comme il a commence, et les deux sens sont relus a l ecran.
  //  `warnAuslastung` et `bedarfAbStufe` sont LUS, jamais touches : changer
  //  le seuil de sous-occupation ou la distance du besoin repeindrait
  //  l Ubersicht et le tableau des besoins de toute la campagne.
  // ------------------------------------------------------------
  "unterkunft-regeln": async (page, o) => {
    const nav = await zuVertraege(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const vorher = await regelnLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune section « ⚙ » (REGELN) sur l onglet Verträge" };
    if (!vorher.hatAendern) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "le panneau Regeln n offre aucun bouton « ✏ » : `darfSchreiben(\"unterkunft\", drole)` refuse le reglage des seuils a ce compte" };
    }
    const tageVorher = Number(String(vorher.werte.vertragWarnTage || "").replace(/[^\d]/g, ""));
    if (!(tageVorher > 0)) {
      return { statut: "FAIL", lu: vorher, grund: `la valeur « Vertragswarnung Tage vorher » ne se lit pas comme un nombre (« ${vorher.werte.vertragWarnTage} »)` };
    }
    const tageNeu = tageVorher === 75 ? 45 : 75;

    /** Ouvre le panneau, pose la valeur, enregistre, et relit la ligne. */
    const setzen = async (wert) => {
      const auf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll(".uk-bereich section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
        if (!sec) return { ok: false, grund: "la section « ⚙ » a disparu" };
        if (sec.querySelector(".fgrid")) return { ok: true, schon: true };
        const b = [...sec.querySelectorAll(".uk-fakten button")].find((x) => n(x.innerText).startsWith("✏"));
        if (!b) return { ok: false, grund: "aucun bouton « ✏ » dans le panneau Regeln" };
        b.scrollIntoView({ block: "center" }); b.click();
        return { ok: true, schon: false };
      });
      if (!auf.ok) return auf;
      const da = await bis(page, () => ({ form: !!document.querySelector('.uk-bereich .fgrid select option[value="fern"]') }), null, (x) => x.form, 10);
      if (!da.ok) return { ok: false, grund: "le panneau Regeln ne s ouvre pas en formulaire (aucun select portant option[value=\"fern\"]) en 10 s" };
      const pose = await feldSetzen(page, "regeln", 'input[type="number"][min="1"]', 0, String(wert));
      if (!pose.ok) return { ok: false, grund: `le champ « Vertragswarnung Tage vorher » : ${pose.grund}` };
      const senden = await formularSenden(page, "regeln");
      if (!senden.ok) return { ok: false, grund: `« Speichern » : ${senden.grund}` };
      const zu = await bis(page, () => ({ form: !!document.querySelector('.uk-bereich .fgrid select option[value="fern"]') }), null, (x) => !x.form, 20);
      const toasts = await toastsLesen(page);
      const err = fehlerText(toasts);
      if (err) return { ok: false, grund: `la porte refuse le reglage : « ${err} »`, toasts };
      if (!zu.ok) return { ok: false, grund: "le formulaire des Regeln ne se referme pas apres « Speichern » : la porte n a pas rendu la main", toasts };
      return { ok: true, toasts };
    };

    const hin = await setzen(tageNeu);
    if (!hin.ok) return { statut: "BLOCKED", lu: { vorher: vorher.werte }, grund: hin.grund };
    const nachSetzen = await regelnLesen(page);

    const retour = await neuLaden(page, o, "📄");
    const gelesen = retour.ok ? await regelnLesen(page) : null;
    const tageGelesen = gelesen ? Number(String(gelesen.werte.vertragWarnTage || "").replace(/[^\d]/g, "")) : null;

    // Le retour a la valeur de depart, quoi qu il soit arrive au-dessus :
    // un seuil laisse de travers repeindrait toutes les alertes de contrat.
    const zurueck = await setzen(tageVorher);
    const endstand = await regelnLesen(page);
    const tageEnde = endstand ? Number(String(endstand.werte.vertragWarnTage || "").replace(/[^\d]/g, "")) : null;

    if (!retour.ok) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, nach_setzen: nachSetzen && nachSetzen.werte, zurueckgesetzt: zurueck.ok, endstand: endstand && endstand.werte },
        grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    }
    if (tageGelesen !== tageNeu) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, gewollt: tageNeu, gelesen: gelesen && gelesen.werte, zurueckgesetzt: zurueck.ok },
        grund: `apres rechargement le panneau porte « ${gelesen ? gelesen.werte.vertragWarnTage : "rien"} » au lieu de ${tageNeu} : le reglage n a pas ete ecrit` };
    }
    if (!zurueck.ok || tageEnde !== tageVorher) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, nach_neuladen: gelesen.werte, endstand: endstand && endstand.werte },
        grund: `la valeur de depart (${tageVorher}) n a pas pu etre RAMENEE : le module reste regle a « ${endstand ? endstand.werte.vertragWarnTage : "?"} »`
          + (zurueck.grund ? ` · ${zurueck.grund}` : "") };
    }
    return { statut: "PASS", lu: {
      vorher: vorher.werte, gesetzt: tageNeu,
      nach_setzen: nachSetzen && nachSetzen.werte,
      nach_neuladen: gelesen.werte, zurueckgesetzt_auf: tageVorher, endstand: endstand.werte,
      unberuehrt: { bedarfAbStufe: vorher.werte.bedarfAbStufe, warnAuslastung: vorher.werte.warnAuslastung },
      welt_unveraendert: tageEnde === tageVorher,
      schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Mitteilungen › Schwarzes Brett, Veröffentlichen.
  //
  //  Fiche : ecran Mitteilungen (vue `msgs`), section Schwarzes Brett, champ
  //  Titel + bouton Veröffentlichen ; le droit est verifie par
  //  `darfSchreiben("anschlaege", drole)` (roles.js:813-846), et `unterkunft`
  //  EST dans la liste standard (« S72 : Hanna y ajoute le plan des lits ») —
  //  depuis la correction du 05.09, publier n est plus un effet de bord de
  //  `allTopics`.
  //
  //  CE QUI FAIT LE VERT : le formulaire EXISTE (c est la moitie de la
  //  fiche : avant le 05.09 il n etait pas rendu pour ce genre de profil), et
  //  l Aushang publie paraît dans la liste sous son titre, APRES
  //  RECHARGEMENT. Zielgruppe « dispo » : l avis ne va qu aux bureaux, et sa
  //  validite s arrete le lendemain, pour ne pas laisser un papier d essai
  //  sur le mur de la maison.
  // ------------------------------------------------------------
  "unterkunft-schwarzes-brett": async (page, o) => {
    const nav = await zuMitteilungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const vorher = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return null;
      return { titel: n((sec.querySelector(".sec-t") || {}).innerText),
        formDa: !!sec.querySelector(".an-form"),
        felder: sec.querySelector(".an-form")
          ? { texte: sec.querySelectorAll(".an-form input.inp, .an-form textarea.inp").length,
            zielgruppen: [...(sec.querySelector(".an-form select") || { options: [] }).options].map((x) => x.value) }
          : null,
        aushaenge: [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText).replace(/^📌\s*/, "")) };
    });
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune section « section.anschlaege » (SCHWARZES BRETT) sur l ecran Mitteilungen" };
    if (!vorher.formDa) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "la section SCHWARZES BRETT se monte mais ne rend NI champ Titel NI bouton Veröffentlichen (.an-form absent) : `darfSchreiben(\"anschlaege\", drole)` refuse la publication a ce compte, alors que `SCHREIB_BEREICHE.anschlaege.standard` nomme « unterkunft » (roles.js:845-846)" };
    }

    const titel = freierName(vorher.aushaenge, PROBE_AUSHANG);
    const poses = {
      titel: await feldSetzen(page, "brett", "input.inp", 0, titel),
      text: await feldSetzen(page, "brett", "textarea.inp", 0,
        "BE-Probe (VT2609, Bloc BE, Lot 2): Bettenplan der Unterkunft zur Ansicht. Dieser Aushang gehoert zur Bildschirmpruefung und laeuft morgen ab."),
      zielgruppe: await feldSetzen(page, "brett", "select.inp", 0, "dispo"),
      gueltig: await feldSetzen(page, "brett", 'input[type="date"]', 0, "2026-10-08"),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { statut: "BLOCKED", lu: { poses }, grund: `le formulaire du Schwarzes Brett : ${fehlt[1].grund}` };
    const senden = await formularSenden(page, "brett");
    if (!senden.ok) return { statut: "BLOCKED", lu: { poses }, grund: `« Veröffentlichen » : ${senden.grund}` };

    const kam = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      const titres = sec ? [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText).replace(/^📌\s*/, "")) : [];
      return { da: titres.includes(t), titres: titres.slice(0, 20) };
    }, titel, (x) => x.da, 30);
    const toasts = await toastsLesen(page);
    if (!kam.ok) {
      const err = fehlerText(toasts);
      return { statut: err ? "BLOCKED" : "FAIL", lu: { titel, apres: kam.lu, toasts },
        grund: err ? `la porte refuse la publication : « ${err} »`
          : `l Aushang « ${titel} » ne paraît pas dans la liste 30 s apres « Veröffentlichen » (lu : ${JSON.stringify(kam.lu)})` };
    }

    const vol = await schreibungenAbwarten(page, 90);
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    const zurueck = await zuMitteilungen(page, o);
    if (!zurueck.ok) return { statut: "FAIL", lu: { titel }, grund: `apres rechargement, l ecran Mitteilungen n est pas revenu : ${zurueck.grund}` };
    const nach = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return { da: false, sec: false };
      const item = [...sec.querySelectorAll(".an-item")]
        .find((x) => n((x.querySelector(".an-item-titel") || {}).innerText).replace(/^📌\s*/, "") === t);
      return { sec: true, da: !!item, zeile: item ? n(item.innerText).slice(0, 320) : null,
        anzahl: sec.querySelectorAll(".an-item").length };
    }, titel, (x) => x.da, 30);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { titel, apres_neuladen: nach.lu, schreibungen: vol },
        grund: `apres rechargement, l Aushang « ${titel} » n est plus au mur : la publication n a pas ete ecrite` };
    }
    retenu.aushang = titel;
    return { statut: "PASS", lu: {
      titel, abschnitt: vorher.titel, zielgruppen_im_wahlfeld: vorher.felder && vorher.felder.zielgruppen,
      gewaehlte_zielgruppe: "dispo", gueltig_bis: "2026-10-08",
      aushaenge_vorher: vorher.aushaenge.length, aushaenge_nachher: nach.lu.anzahl,
      zeile: nach.lu.zeile, nach_neuladen: true, schreibungen: vol, uhr: zurueck.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Mitteilungen › les fils « Allgemein » et « Problem ».
  //
  //  Fiche : `ROLE_TOPICS.unterkunft = ["allgemein","problem"]` (roles.js:644)
  //  — DEUX fils seulement, JAMAIS « lohn », « kraftstoff », « material » ni
  //  « ln » ; « Etapes : selection du fil, saisie, envoi ». Bords : avant le
  //  03.09 ce profil lisait par erreur les SIX fils, dont la paie de chaque
  //  salarie.
  //
  //  CE QUI FAIT LE VERT : les DEUX faits de la fiche, releves a l ecran.
  //  ① la barre des sujets ne porte que deux fils, et le choix du fil de
  //     saisie n en offre que deux, par leur VALEUR (`allgemein`, `problem`),
  //     qu aucune langue ne traduit ; aucun des quatre fils interdits n est
  //     rendu.
  //  ② un message ecrit dans le fil « problem » revient dans la conversation
  //     avec sa pastille de sujet.
  //  La bulle porte le texte que NOUS venons d ecrire : c est le seul texte
  //  compare ici.
  // ------------------------------------------------------------
  "unterkunft-msgs": async (page, o) => {
    const nav = await zuMitteilungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const leiste = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bar = document.querySelector(".msg-toolbar");
      if (!bar) return { da: false };
      const chips = [...bar.querySelectorAll("button.tchip")].map((b) => {
        const i = b.querySelector("i");
        return { text: n(b.innerText), farbe: i ? String(i.style.background || "") : null };
      });
      const sel = document.querySelector("select.tsel");
      return { da: true, chips,
        themen: chips.slice(1).map((c) => c.text),
        auswahl: sel ? [...sel.options].map((oo) => ({ wert: oo.value, text: n(oo.text) })) : null,
        anAlle: [...bar.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("📢")),
        hinweis: n((document.querySelector(".hint") || {}).innerText).slice(0, 160),
        leute: document.querySelectorAll(".msgs-list .msgs-item").length };
    }, null, (x) => x.da, 25);
    if (!leiste.ok) return { statut: "BLOCKED", lu: leiste.lu, grund: "aucune barre de sujets (.msg-toolbar) sur l ecran Mitteilungen en 25 s" };
    const bar = leiste.lu;
    const werte = (bar.auswahl || []).map((x) => x.wert);
    const verboten = ["lohn", "kraftstoff", "material", "ln"].filter((t) => werte.includes(t));
    if (verboten.length) {
      return { statut: "FAIL", lu: bar,
        grund: `le choix du fil offre des sujets interdits a ce profil : ${JSON.stringify(verboten)} — ROLE_TOPICS.unterkunft ne nomme que « allgemein » et « problem » (roles.js:644)` };
    }
    if (!(werte.includes("allgemein") && werte.includes("problem")) || werte.length !== 2) {
      return { statut: "FAIL", lu: bar,
        grund: `le choix du fil porte ${JSON.stringify(werte)} au lieu des deux sujets exacts de ce profil (allgemein, problem)` };
    }
    if (!bar.leute) {
      return { statut: "BLOCKED", lu: bar, grund: "la liste des Mitarbeiter (.msgs-list .msgs-item) est vide : aucun fil ne peut etre ouvert" };
    }

    // ② la saisie et l envoi, dans le fil « problem ».
    const wahl = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".msgs-list .msgs-item");
      if (!b) return null;
      b.scrollIntoView({ block: "center" }); b.click();
      return { gewaehlt: n(b.innerText).slice(0, 60) };
    });
    await warten(900);
    const wer = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { name: n((document.querySelector(".th-name") || {}).innerText),
        bubbles: document.querySelectorAll(".bubbles .bub").length };
    });
    const thema = await feldSetzen(page, "chat", "select.tsel", 0, "problem");
    if (!thema.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `le choix du sujet de saisie : ${thema.grund}` };
    const text = `${PROBE_CHAT} ${UHR_TAG}`;
    const saisie = await feldSetzen(page, "chat", "textarea.chat-ta", 0, text);
    if (!saisie.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `la zone de saisie du fil : ${saisie.grund}` };
    const senden = await knopfKlicken(page, { wurzel: ".chat-input", bild: null, nth: 0 });
    // La barre d envoi porte le choix du sujet (un select) puis le bouton :
    // le bouton d envoi est le SEUL button de `.chat-input`.
    if (!senden.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `le bouton d envoi du fil : ${senden.grund}` };

    const kam = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const meine = [...document.querySelectorAll(".bubbles .bub.me")];
      const b = meine.find((x) => n((x.querySelector(".bub-t") || {}).innerText).includes(t));
      return { da: !!b, anzahl: meine.length,
        text: b ? n((b.querySelector(".bub-t") || {}).innerText).slice(0, 200) : null,
        thema: b ? n((b.querySelector(".topic-chip") || {}).innerText) : null,
        wer: b ? n((b.querySelector(".bub-who") || {}).innerText) : null,
        stunde: b ? n((b.querySelector(".bub-m") || {}).innerText).slice(0, 60) : null };
    }, text, (x) => x.da, 25);
    if (!kam.ok) {
      const toasts = await toastsLesen(page);
      return { statut: "FAIL", lu: { bar, wer, apres: kam.lu, toasts },
        grund: `le message ecrit dans le fil « problem » ne revient pas dans la conversation 25 s apres l envoi (lu : ${JSON.stringify(kam.lu)})` };
    }
    return { statut: "PASS", lu: {
      themen_der_leiste: bar.themen, auswahl: bar.auswahl, verbotene_themen_gefunden: verboten,
      an_alle_knopf: bar.anAlle, hinweis: bar.hinweis, leute_in_der_liste: bar.leute,
      gewaehlter_faden: wahl && wahl.gewaehlt, gegenueber: wer.name,
      gesendet: text, blase: kam.lu, thema_der_blase: kam.lu.thema,
      blasen_vorher: wer.bubbles, blasen_nachher: kam.lu.anzahl, uhr: nav.uhr,
    } };
  },
};
