// ============================================================
//  LAUF 4 · K9 · AGIR ET LIRE DANS LA PAGE, PAR LES ANCRES DE LA MAISON (Wortlaut 540).
//
//  Ce que ce module reprend de la maison, au lieu de le réinventer :
//    · l'ancre se cherche sous trois écritures, `[data-anker]`, `[data-testid]`
//      et `#id` (selektorVon, scripts/v10/schirm/proben/_hauswahl.mjs) ;
//    · une ancre proposée par le Drehbuch et résolue au LAUF 3 se lit par ses
//      ancres réelles (docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json) ;
//    · une liste de choix est une JosanWahl : bouton `.jw-knopf`, feuille
//      `[role=listbox]` posée dans body, ancre `<ancre>.blatt`, options
//      `[role=option]` avec `data-wert` depuis le 09.10 (JosanWahl.jsx:217) ;
//      le libellé se compare par `treffer` (les sept niveaux de la maison) ;
//      la feuille se referme par un second clic sur le bouton, jamais par
//      Échap (blattZu, audit 9 du LAUF 3) ;
//    · l'état de l'écran se lit par des classes, jamais par des mots :
//      `nav.side-nav`, `.maapp`/`nav.tabbar`, `.pw-h1`, le formulaire e-mail
//      plus mot de passe (schirmLesen, scripts/v10/gemeinsam.mjs:328) ;
//    · un refus se lit dans `[data-testid=toast]` (data-typ ok|warn|err) ou
//      sous une ancre `-refus` / `.refus` ; un bouton sans droit est absent,
//      ou `disabled` avec son `title`.
//  Ce que Playwright apporte : le clic est un vrai geste de souris (il émet
//  pointerdown, que la Sentinelle et le garde de session écoutent), il attend
//  que l'élément soit visible, stable et atteignable avant d'agir.
//
//  Les fonctions passées à `page.evaluate` sont AUTONOMES (Playwright envoie
//  leur texte à la page) : aucune ne lit une variable de ce module.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { selektorVon, treffer } from "../../schirm/proben/_hauswahl.mjs";
import { adresseBauen, maAdresseBauen, MA_ADRESS_TABS } from "../../../../src/lib/navigation/adresse.js";
import { kopfAufloesen } from "./schirmnamen.mjs";
import { RACINE } from "../geste-schema.mjs";
import { istP5, p5Tuer } from "./p5.mjs";
import { istBlinderAnker, blindGrund } from "./befehle.mjs";

// ------------------------------------------------------------
//  L'ANCRE ET SA RÉSOLUTION
// ------------------------------------------------------------
let RESOLUTION = null;
export function ankerResolution(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "ANKER-RESOLUTION-LAUF3.json")) {
  if (RESOLUTION) return RESOLUTION;
  try { RESOLUTION = existsSync(datei) ? (JSON.parse(readFileSync(datei, "utf8")).resolues || {}) : {}; } catch { RESOLUTION = {}; }
  return RESOLUTION;
}

/**
 * Le sélecteur CSS d'une ancre (ou d'un sélecteur déjà écrit), résolution
 * comprise.
 *
 * QUATRE ÉCRITURES, PAS TROIS. `selektorVon` (la maison) cherche sous
 * `data-anker`, `data-testid` et `id`. Mais l'app pose aussi `data-geste` sur
 * des boutons réels : le bouton générique `dossier.geste` de
 * `DossierSchirm.jsx` s'y désambigue, et `FgVorschlaege.jsx` en pose aussi.
 * Découverte du lot K16V, décision de la coordination du 13.10 : le juge et le
 * joueur apprennent cette forme, parce qu'une ancre que l'APP POSE elle-même
 * et que l'exécuteur ignore fabrique des « sans ancre » FAUX.
 *
 * On l'ajoute ICI plutôt que dans `selektorVon` : cette fonction appartient au
 * lot des sondes de la maison (`scripts/v10/schirm/proben/_hauswahl.mjs`), et
 * ce lot n'écrit pas chez les autres. Aucun fichier de `src/` n'est touché :
 * l'app pose déjà l'attribut, c'est l'exécuteur qui ne le lisait pas.
 */
export function ankerSelektor(anker, resolution = ankerResolution()) {
  const a = String(anker || "").trim();
  if (!a) throw new Error("ancre vide");
  const echte = resolution && Array.isArray(resolution[a]) && resolution[a].length ? resolution[a] : [a];
  return echte.map((x) => mitGeste(selektorVon(x), x)).join(",");
}

/** `data-geste` ajouté à la liste des écritures, pour une ancre nommée. */
function mitGeste(selektor, cible) {
  const c = String(cible);
  // un sélecteur déjà écrit (`.btn-prim`, `[data-x]`) n'est pas une ancre
  if (selektor === c) return selektor;
  return `${selektor},[data-geste="${c.replace(/"/g, '\\"')}"]`;
}

// ------------------------------------------------------------
//  L'ADRESSE D'UN ÉCRAN (concept de navigation du 07.10, clause 407)
// ------------------------------------------------------------
/** Le lundi (date locale, minuit) de la semaine d'un jour AAAA-MM-JJ. */
export function montagVon(tag) {
  const [j, m, t] = String(tag).split("-").map(Number);
  const d = new Date(j, m - 1, t);
  const wt = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - wt);
  return d;
}

/**
 * LA FORME DE LA MAISON. Les gestes convertis écrivent un écran comme un
 * humain le dit : « durchfuehrung › Zeiterfassung » (la vue, puis le volet
 * qu'on y ouvre), « ma-tab:plan » (un onglet du Mitarbeiter, le nom que
 * l'inventaire donne à ses quinze onglets), « defizit (Wirtschaft) » (une
 * précision entre parenthèses). Seule la VUE a une adresse : le volet et la
 * précision n'en ont pas, et ils s'ouvrent par un pas (`klick` sur leur
 * ancre). On les garde donc, nommés, au lieu de les perdre : un échec dira
 * « volet Zeiterfassung » au lieu de « ancre absente ».
 * UN ONGLET NU EST UN ONGLET, POUR QUI N'A QUE DES ONGLETS. Mesure du 12.10 :
 * 804 lectures de Mitarbeiter nomment « heute », « plan », « antr » sans
 * préfixe, et 751 écrans de bureau portent les mêmes mots comme VUES (`plan`
 * et `material` sont l'un et l'autre). La résolution dépend donc du profil
 * qui lit : un Mitarbeiter n'a pas de vues, seulement ses sept onglets, et un
 * profil de bureau n'a pas d'onglets. `opts.profil` tranche ; sans lui, le mot
 * reste une vue, comme avant.
 * Rend { kopf, volet } : la vue ou l'onglet, et ce qui la précisait.
 */
export function schirmForm(schirm, { profil = null } = {}) {
  const roh = String(schirm == null ? "" : schirm).trim();
  // La parenthèse se retire D'ABORD : elle peut elle-même porter un « › »
  // (« antr (KOMMUNIKATION › Anträge) »), et la couper laisserait une tête
  // ouverte que rien ne saurait lire.
  const klammer = [];
  const ohneKlammer = roh.replace(/\s*\(([^)]*)\)/g, (_, x) => { klammer.push(x.trim()); return ""; }).trim();
  const teile = ohneKlammer.split("\u203a");                          // « › »
  let kopf = teile[0].trim();
  const volet = [teile.slice(1).join(" \u203a ").trim(), ...klammer].filter(Boolean).join(" \u203a ") || null;
  // L'onglet du Mitarbeiter, sous ses trois écritures, ramené à sa forme adressable.
  const tab = /^ma[-:/]([a-z]+)$/.exec(kopf) || /^ma-tab[-:/]([a-z]+)$/.exec(kopf);
  if (tab && MA_ADRESS_TABS.includes(tab[1])) return { kopf: `ma/${tab[1]}`, volet, quelle: "onglet du Mitarbeiter" };
  if (profil === "mitarbeiter" && MA_ADRESS_TABS.includes(kopf)) return { kopf: `ma/${kopf}`, volet, quelle: "onglet du Mitarbeiter" };
  kopf = kopf.replace(/^ma-tab[:/]/, "ma/");
  if (/^ma\//.test(kopf)) return { kopf, volet, quelle: "onglet du Mitarbeiter" };
  // LE NOM TEL QUE LE MENU DE L'APP L'ÉCRIT (schirmnamen.mjs) : l'id d'une vue
  // passe en premier, donc rien de ce qui se résout aujourd'hui ne change ; un
  // titre allemand, un id à la casse près, un écran P5 ou la cloche se
  // résolvent ensuite, et ce qui ne s'écrit pas exactement est REFUSÉ en
  // nommant ce qu'il faut écrire, jamais deviné.
  const n = kopfAufloesen(kopf, { profil });
  // L'ÉCHELLE ENRICHIT, ELLE NE REFUSE PAS. L'autorité de ce qui est
  // adressable reste `adresseBauen` (src/lib/navigation/adresse.js) : elle
  // connaît des vues que l'inventaire ne liste pas (`statistik`, `radar`), et
  // elle rend « / » pour ce qu'elle ne connaît pas. Un refus de l'échelle est
  // donc un AVIS, porté au juge pour qu'il nomme ce qu'il faut écrire, et
  // jamais une raison d'empêcher le joueur d'arriver.
  if (n.fehlt) return { kopf, volet, quelle: null, fehlt: n.fehlt, grund: n.grund };
  return { kopf: n.art === "ma-tab" ? `ma/${n.id}` : n.id, volet, quelle: n.quelle, art: n.art };
}

/**
 * Le chemin d'un écran, construit par les fonctions de l'app elles-mêmes
 * (src/lib/navigation/adresse.js) :
 *   "/…"                    chemin littéral
 *   "ma/<onglet>"           un onglet du Mitarbeiter (/ma/plan, …)
 *   "<vue>"                 un écran de la coque ; la semaine du jour du geste
 *                           s'ajoute pour les écrans qui en portent une
 *   { view, objekt }        un écran et la chose ouverte (kasten, akte, …)
 * Rend { pfad, view } ; view vaut null pour un chemin littéral.
 */
export function schirmAdresse(schirm, tag, { profil = null } = {}) {
  if (schirm && typeof schirm === "object") {
    const view = String(schirm.view || schirm.schirm || "");
    return { pfad: adresseBauen({ view, montag: montagVon(tag), objekt: schirm.objekt || null }), view, volet: schirm.volet || null };
  }
  const roh = String(schirm == null ? "" : schirm).trim();
  if (!roh) throw new Error("écran non nommé");
  if (roh.startsWith("/")) return { pfad: roh, view: null, volet: null };
  const { kopf, volet, fehlt } = schirmForm(roh, { profil });
  if (!kopf) throw new Error(`écran non nommé (« ${roh} »)`);
  const ma = /^ma[/:]([a-z]+)$/.exec(kopf);
  if (ma) {
    if (!MA_ADRESS_TABS.includes(ma[1])) throw new Error(`onglet du Mitarbeiter sans adresse : ${ma[1]} (les sept adressables : ${MA_ADRESS_TABS.join(", ")})`);
    return { pfad: maAdresseBauen(ma[1]), view: `ma/${ma[1]}`, volet };
  }
  // UN ÉCRAN P5 N'A PAS D'ADRESSE, IL A UNE PORTE (p5.mjs) : on arrive par sa
  // vue hôte, et le volet s'ouvre par les ancres que l'app lui donne.
  if (istP5(kopf)) {
    const t = p5Tuer(kopf);
    if (t.fehlt) throw new Error(t.fehlt);
    const tiefer = t.schirm ? schirmAdresse(t.schirm, tag, { profil }) : { pfad: null, view: null };
    return {
      pfad: tiefer.pfad, view: tiefer.view, p5: kopf, tuerenZahl: t.tuerenZahl,
      volet: [volet, t.volet].filter(Boolean).join(" › ") || null,
      voletAnker: t.voletAnker,
    };
  }
  const pfad = adresseBauen({ view: kopf, montag: montagVon(tag) });
  // Ce que l'app elle-même ne sait pas adresser. Si l'échelle des noms sait
  // POURQUOI, c'est elle qui parle : « écran illisible » n'apprend rien au lot
  // qui a écrit le geste, « Statistik est une section du menu » lui dit tout.
  if (pfad === "/") throw new Error(fehlt || `écran illisible : « ${roh} »`);
  return { pfad, view: kopf, volet };
}

// ------------------------------------------------------------
//  LE RELEVÉ DE LA PAGE, en un seul aller-retour (pour la cause d'un échec)
// ------------------------------------------------------------
/**
 * Autonome : s'exécute DANS la page. `a` = { schirmSel, objektSel, objektText }.
 * Rend { sitzung, schirm, schicht, objekt } au format d'ursacheBenennen.
 * DEUX APPELS : `page.evaluate(befundInDerSeite, a)` (sélecteurs CSS purs),
 * ou `locator.evaluateAll(befundInDerSeite, a)` — alors les éléments de
 * l'objet arrivent en premier, trouvés par le moteur de Playwright, qui
 * comprend `:has-text` là où `document.querySelectorAll` lève (relecture
 * adverse de 435cd262e). `befundLesen` prend toujours le second chemin.
 */
export function befundInDerSeite(x, y) {
  const vorab = Array.isArray(x) ? x : null;
  const a = vorab ? (y || {}) : x;
  const q = (s) => { try { return s ? Array.from(document.querySelectorAll(s)) : []; } catch (e) { return []; } };
  const sichtbar = (el) => !!el && el.getClientRects().length > 0;
  const norm = (x) => String(x || "").replace(/\s+/g, " ").trim().toLowerCase();
  const formulare = q("form");
  const anmelde = formulare.some((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
  const haus = !!document.querySelector("nav.side-nav") || !!document.querySelector(".maapp, nav.tabbar");
  const profilwahl = !!document.querySelector(".pw-h1");
  const laedt = !!document.querySelector("#boot0, .boot");
  let jeton = false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^sb-.+-auth-token$/.test(k || "")) jeton = String(localStorage.getItem(k) || "").indexOf("access_token") >= 0;
    }
  } catch (e) { /* stockage fermé */ }
  const warteschlange = q(".off-leiste").filter(sichtbar).length > 0;
  let sitzung;
  if (anmelde) sitzung = { lebt: false, grund: "le formulaire de connexion est à l'écran" };
  else if (!jeton) sitzung = { lebt: false, grund: "aucun jeton sb-*-auth-token dans la page" };
  else if (warteschlange) sitzung = { lebt: false, grund: "des écritures attendent dans la file hors ligne (session expirée au moment de l'écriture ?)" };
  else if (haus || profilwahl) sitzung = { lebt: true, grund: profilwahl ? "Profil wählen" : "la maison est rendue" };
  else sitzung = { lebt: false, grund: laedt ? "l'app charge encore (Wird geladen)" : "ni maison, ni formulaire : écran indécis" };

  const ziele = vorab ? vorab.slice() : q(a.objektSel);
  const schirmEl = a.schirmSel ? q(a.schirmSel).filter(sichtbar) : [];
  let schirm;
  if (profilwahl) schirm = { da: false, grund: "« Profil wählen » n'est pas traversé" };
  else if (a.schirmSel) schirm = { da: schirmEl.length > 0, grund: schirmEl.length ? "écran présent" : `ancre de l'écran absente (${a.schirmSel})`, pfad: location.pathname };
  else schirm = { da: haus, grund: haus ? "la maison est rendue" : "la maison n'est pas rendue", pfad: location.pathname };

  const enthaeltZiel = (hulle) => ziele.some((z) => hulle.contains(z));
  const blatt = q(".jw-blatt").filter(sichtbar).find((b) => !enthaeltZiel(b));
  const modal = q(".modal-bg").filter(sichtbar).find((m) => !enthaeltZiel(m));
  const warnung = q('[data-anker="sitzung.warnung"]').filter(sichtbar)[0];
  let schicht = { offen: false };
  if (warnung) schicht = { offen: true, art: "avertissement de fin de session", anker: "sitzung.warnung" };
  else if (blatt) schicht = { offen: true, art: "feuille JosanWahl", anker: blatt.getAttribute("data-anker") || blatt.id || "" };
  else if (modal) schicht = { offen: true, art: "fenêtre par-dessus l'écran", anker: (modal.querySelector(".modal-h") || {}).textContent || "" };
  else if (laedt) schicht = { offen: true, art: "voile de chargement", anker: "#boot0/.boot" };

  let objekt = { da: true, grund: "aucun objet demandé" };
  if (a.objektSel) {
    const vis = ziele.filter(sichtbar);
    const mitText = a.objektText ? vis.filter((z) => norm(z.textContent).indexOf(norm(a.objektText)) >= 0) : vis;
    objekt = mitText.length
      ? { da: true, grund: `${mitText.length} élément(s)` }
      : { da: false, grund: ziele.length ? (a.objektText ? `aucun élément ne porte « ${a.objektText} »` : "présent mais invisible") : `ancre absente (${a.objektSel})` };
  }
  return { sitzung, schirm, schicht, objekt };
}

/** Le relevé, du côté de Node. */
export async function befundLesen(page, { schirmSel = null, objektSel = null, objektText = null } = {}) {
  // l'objet est trouvé par un LOCALISATEUR (moteur de Playwright) ; sans
  // objet, un localisateur qui ne trouve rien (`evaluateAll` sur zéro élément)
  const a = { schirmSel, objektSel, objektText };
  try { return await page.locator(objektSel || "lauf4-kein-objekt").evaluateAll(befundInDerSeite, a).catch(() => page.evaluate(befundInDerSeite, a)); }
  catch (e) { return { sitzung: { lebt: false, grund: `page illisible : ${String(e.message || e).slice(0, 120)}` } }; }
}

// ------------------------------------------------------------
//  LIRE UNE ANCRE
// ------------------------------------------------------------
/**
 * Autonome : ce que montre chaque élément d'un sélecteur. DEUX APPELS :
 * `page.evaluate(ankerInDerSeite, sel)` (CSS pur seulement : dans la page,
 * `:has-text`, `:text`, `:visible`, `>>` LÈVENT, et la lecture rendait
 * « 0 élément » — le faux « archive repliée » de 435cd262e), ou
 * `page.locator(sel).evaluateAll(ankerInDerSeite)`, où les éléments arrivent
 * trouvés par Playwright. Le code de Node passe par `ankerAuswerten`.
 */
export function ankerInDerSeite(selOderEls) {
  let els = [];
  if (Array.isArray(selOderEls)) els = selOderEls.slice();
  else try { els = Array.from(document.querySelectorAll(selOderEls)); } catch (e) { return { anzahl: 0, fehler: String(e.message || e), elemente: [] }; }
  const t = (x) => String(x || "").replace(/\s+/g, " ").trim();
  return {
    anzahl: els.length,
    elemente: els.slice(0, 20).map((el) => ({
      sichtbar: el.getClientRects().length > 0,
      text: t(el.textContent).slice(0, 300),
      wert: el.getAttribute("data-wert") != null ? el.getAttribute("data-wert") : ("value" in el && typeof el.value === "string" ? el.value : null),
      anzeige: el.classList && el.classList.contains("jw-knopf") ? t((el.querySelector(".jw-wert") || {}).textContent) : null,
      zustand: {
        disabled: !!el.disabled || el.getAttribute("aria-disabled") === "true",
        selected: el.getAttribute("aria-selected"), checked: el.getAttribute("aria-checked") || (typeof el.checked === "boolean" ? String(el.checked) : null),
        pressed: el.getAttribute("aria-pressed"), expanded: el.getAttribute("aria-expanded"),
        status: el.getAttribute("data-status") || el.getAttribute("data-zustand") || el.getAttribute("data-typ"),
        label: el.getAttribute("aria-label"), titel: el.getAttribute("title"),
        klassen: el.className && typeof el.className === "string" ? el.className : "",
      },
    })),
  };
}

/**
 * LIRE PAR UN LOCALISATEUR, jamais par `document.querySelectorAll` : une
 * ancre du Drehbuch peut être écrite à la Playwright
 * (`button:has-text("Veröffentlichen")`, verbot.mjs), et le DOM la refuse.
 * Un sélecteur que Playwright refuse retombe sur la lecture dans la page,
 * qui rend { anzahl: 0, fehler } ; une page morte y lève, comme avant.
 */
export async function ankerAuswerten(page, sel) {
  try { return await page.locator(sel).evaluateAll(ankerInDerSeite); }
  catch { return page.evaluate(ankerInDerSeite, sel); }
}

export async function ankerLesen(page, anker) {
  const sel = ankerSelektor(anker);
  return { sel, ...(await ankerAuswerten(page, sel)) };
}

const norm = (x) => String(x == null ? "" : x).normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();

/** Un nombre lu à l'allemande (« 1.234,56 € ») ou à l'anglaise ; null sinon. */
export function zahlLesen(text) {
  const m = String(text || "").replace(/−/g, "-").match(/-?\d[\d.\s']*(?:,\d+)?|-?\d+(?:\.\d+)?/);
  if (!m) return null;
  let s = m[0].replace(/[\s']/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * Un élément lu porte-t-il la valeur attendue ? `wert` : un nombre (comparé à
 * 0,005 près, lu à l'allemande), une chaîne (égalité après normalisation, sur
 * le texte, la valeur, ou l'affichage d'une JosanWahl), ou { enthaelt }.
 */
export function wertPasst(el, wert) {
  if (wert === undefined) return true;
  const kandidaten = [el.text, el.wert, el.anzeige].filter((x) => x != null);
  if (typeof wert === "number") return kandidaten.some((k) => { const z = zahlLesen(k); return z != null && Math.abs(z - wert) < 0.005; });
  if (wert && typeof wert === "object" && "enthaelt" in wert) return kandidaten.some((k) => norm(k).includes(norm(wert.enthaelt)));
  return kandidaten.some((k) => norm(k) === norm(wert));
}

/**
 * LE VOCABULAIRE DÉCLARÉ DES ÉTATS. En dehors de ces mots, `zustandPasst`
 * retombe sur le dernier barreau : il faut que la valeur attendue soit
 * CONTENUE dans le `status`, une classe, le libellé ou le `title` de
 * l'élément. Un mot y arrive (« geprüft » est dans la pastille) ; une phrase
 * presque jamais. Mesuré le 13.10 sur le Drehbuch : 2 667 `zustand` déclarés,
 * aucun du vocabulaire, 1 524 d'un seul mot, 1 143 de plusieurs. Le compte est
 * rendu par le juge (`zustandPhrasen`), la décision n'est pas de ce lot.
 */
export const ZUSTAND_WOERTER = Object.freeze([
  "disabled", "deaktiviert", "enabled", "aktiv", "selected", "checked", "pressed", "expanded",
  "unselected", "unchecked", "unpressed", "unexpanded", "sichtbar", "visible",
]);

/** L'état attendu (« bestätigt », « disabled », « selected »…) se lit dans les attributs, jamais dans un mot seul. */
export function zustandPasst(el, zustand) {
  if (zustand === undefined) return true;
  const z = norm(zustand);
  const s = el.zustand || {};
  if (z === "disabled" || z === "deaktiviert") return !!s.disabled;
  if (z === "enabled" || z === "aktiv") return !s.disabled;
  if (["selected", "checked", "pressed", "expanded"].includes(z)) return s[z] === "true";
  // LA NÉGATION, ajoutée le 12.10 au soir : un gabarit sert au retrait (case
  // cochée avant le clic) ET à la rendue (décochée), donc l'état attendu doit
  // pouvoir se dire dans les deux sens.
  const ohne = /^un(selected|checked|pressed|expanded)$/.exec(z);
  if (ohne) return s[ohne[1]] === "false";
  if (z === "sichtbar" || z === "visible") return !!el.sichtbar;
  const klassen = norm(s.klassen).split(" ");
  return norm(s.status) === z || klassen.includes(z) || norm(s.label).includes(z) || norm(s.titel).includes(z);
}

/**
 * Une assertion qui réessaie jusqu'à son délai : « Wird geladen » n'est pas un
 * sol vide. `pruefung` rend { ok, ... } ; on rend le dernier relevé.
 */
export async function wiederholtPruefen(pruefung, { timeoutMs = 15000, taktMs = 400, warten = (ms) => new Promise((r) => setTimeout(r, ms)), jetzt = () => Date.now() } = {}) {
  const ende = jetzt() + timeoutMs;
  let letzt = null;
  for (let i = 0; ; i++) {
    try { letzt = await pruefung(i); } catch (e) { letzt = { ok: false, fehler: String(e.message || e) }; }
    if (letzt && letzt.ok) return { ...letzt, versuche: i + 1 };
    if (jetzt() >= ende) return { ...(letzt || { ok: false }), versuche: i + 1 };
    await warten(taktMs);
  }
}

/** La lecture d'un lecteur de `lesen` : l'ancre présente, visible, avec la valeur et l'état attendus. */
/**
 * LE VOLET D'UN LECTEUR S'OUVRE AVANT QU'ON LE JUGE (mesure du lot M3, 12.10 :
 * huit absences sur onze venaient de là). Un lecteur n'a pas de pas : il nomme
 * son volet dans `lesen[].voletAnker`, et c'est par cette ANCRE qu'il s'ouvre
 * — jamais par son libellé (essayé : le clic part, le volet ne s'ouvre pas).
 * Rend { ok, grund } ; un volet qui ne s'ouvre pas le DIT, au lieu de laisser
 * dire « ancre absente ».
 */
export async function voletOeffnen(page, leser, { timeoutMs = 8000, voletAnker = null } = {}) {
  const kandidaten = [...new Set([].concat((leser && leser.voletAnker) || [], voletAnker || []).filter(Boolean))];
  if (!kandidaten.length) return { ok: true, grund: "aucun volet nommé" };
  // UN LECTEUR D'ABSENCE NE SE SONDE PAS PAR SON ANCRE : elle est justement
  // censée manquer, et on conclurait « le volet ne s'est pas ouvert » pour une
  // absence réussie. C'est le TÉMOIN qui dit que le sol est là.
  const roh = leser && leser.ohne !== undefined ? (leser.zeuge || null) : leser.anker;
  // l'enveloppe de la cloche est toujours là : c'est son PANNEAU qui dit « ouvert »
  const sonde = istGlocke(roh) ? "schale-glocke-panel" : roh;
  if (!sonde) return { ok: true, grund: "lecture d'absence sans témoin : rien à ouvrir" };
  const schon = await lesenPruefen(page, { anker: sonde }, { timeoutMs: 1200 });
  if (schon.ok) return { ok: true, grund: "le volet est déjà ouvert" };
  const versucht = [];
  for (const anker of kandidaten) {
    // UN VERBE QUI AGIT NE S'OUVRE PAS : le registre de l'app donne les ancres
    // du volet, et l'une d'elles peut être un bouton d'exécution. On ne paie
    // pas une ouverture avec un acte dans les données (garde de M3).
    if (istAktAnker(anker)) { versucht.push(`${anker} non cliqué : verbe qui agit`); continue; }
    // ET UNE COMMANDE SANS QUESTION NON PLUS : le verbe ne la trahit pas
    // (« pruefen » n'est pas dans les dix-huit), mais l'app déclare que son
    // premier clic écrit, sans champ ni confirmation (befehle.mjs). La liste
    // noire par COMPORTEMENT se calcule depuis la table de l'app.
    if (istBlinderAnker(anker)) { versucht.push(`${anker} non cliqué : ${blindGrund(anker)}`); continue; }
    const k = await klicken(page, anker, { timeoutMs: Math.min(timeoutMs, 4000) });
    versucht.push(`${anker} ${k.ok ? "cliqué" : k.grund}`);
    if (!k.ok) continue;
    const danach = await lesenPruefen(page, { anker: sonde }, { timeoutMs });
    if (danach.ok) return { ok: true, grund: `volet ouvert par ${anker}` };
  }
  return { ok: false, grund: `le volet ne s'est pas ouvert : ${versucht.join(" ; ")}, ${sonde} reste absent` };
}

/**
 * LES LIGNES DONT L'ÉTAT EST UN CODE (B1, LAUF 4). `bestaetigung.zeile`
 * (SchichtBestaetigung.jsx:72) porte `data-status` = le code interne de la
 * réponse ; sa pastille n'en montre que le libellé TRADUIT. Le Drehbuch écrit
 * l'état comme il se lit (« bestätigt », « unsicher ») et nomme souvent la
 * ligne dans le vocabulaire du lecteur (`mitarbeiter-schicht-bestaetigen`,
 * ANKER-LECTEUR-V3-TABLE). Pour une telle ligne, un `zustand` connu se
 * traduit en code et se compare à data-status SEUL — ni classe, ni title, ni
 * libellé. Le nom traduit ne sert qu'à LIRE (jamais à cliquer : voir
 * ankren-lecteur.mjs, une ancre de lecture n'est pas un bouton).
 */
export const STATUS_ZEILEN = Object.freeze({
  "bestaetigung.zeile": Object.freeze({
    namen: Object.freeze(["mitarbeiter-schicht-bestaetigen"]),
    codes: Object.freeze({
      offen: "offen",
      bestaetigt: "bestaetigt", "bestätigt": "bestaetigt",
      abgelehnt: "abgelehnt",
      pendeln: "pendeln", unsicher: "pendeln", "noch unsicher": "pendeln",
      geaendert: "geaendert", "geändert": "geaendert", "neu zu bestätigen": "geaendert",
    }),
  }),
});

/** L'ancre de ligne à état codé que nomme `anker` (elle-même ou son nom traduit), sinon null. */
export function statusZeile(anker) {
  const a = String(anker || "").trim();
  for (const [zeile, d] of Object.entries(STATUS_ZEILEN)) if (a === zeile || d.namen.includes(a)) return zeile;
  return null;
}

/** Le code de data-status qu'attend `zustand` sur cette ligne, sinon null (hors vocabulaire). */
export function statusCode(anker, zustand) {
  const zeile = statusZeile(anker);
  if (!zeile || zustand === undefined || zustand === null) return null;
  return STATUS_ZEILEN[zeile].codes[norm(zustand)] || null;
}

/**
 * LA CLOCHE EST UNE LISTE D'AVIS (journal du 26.11, rechte-entzug|anschlaege
 * et entscheidung_vorschlag) : « glocke » se résout sur l'ENVELOPPE
 * `schale-glocke` (NotificationBell.jsx:235-288), toujours visible, dont le
 * texte panneau fermé n'est que la pastille (« 3 »), et panneau ouvert la
 * pastille PLUS tous les avis. Une valeur écrite en chaîne par le Drehbuch y
 * nomme UN avis (« Schreibrecht entzogen ») : elle se lit « contenu dans »,
 * jamais « égal à ». Et le volet de la cloche n'est ouvert que si son
 * PANNEAU est rendu (`schale-glocke-panel`, rendu seulement `open`).
 */
export const GLOCKE_ANKER = Object.freeze(["glocke", "schale-glocke", "schale-glocke-panel"]);
export const istGlocke = (anker) => GLOCKE_ANKER.includes(String(anker || "").trim());
export function glockeWert(anker, wert) {
  return istGlocke(anker) && typeof wert === "string" ? { enthaelt: wert } : wert;
}

/**
 * L'ARCHIVE DU VERLAUF (journal du 26.11, onze BLOCKED « verlauf-zeile ») :
 * l'horloge de la page est avancée au jour joué (uhr.mjs), la fenêtre vive
 * du Verlauf se borne à jetzt − 14 jours (verlaufTabelle.js:214, LIVE_TAGE),
 * et une écriture datée par le serveur tombe alors dans l'ARCHIVE, qui ne
 * se lit qu'au clic « 🗄 Archiv einblenden » (VerlaufView.jsx:488-490, sans
 * ancre). Le bouton se vise par son libellé dans `verlauf.liste` ; déjà
 * déplié, il dit « Archiv ausblenden » et on n'y touche pas.
 */
export const VERLAUF_ARCHIV = '[data-anker="verlauf.liste"] button:has-text("Archiv einblenden")';
export async function verlaufArchivOeffnen(page, { timeoutMs = 4000 } = {}) {
  // Le clic passe par `klicken`, comme tout clic de ce fichier (banc ⑱).
  const k = await klicken(page, VERLAUF_ARCHIV, { timeoutMs });
  return k.ok ? { ok: true, grund: "archive du Verlauf dépliée" } : { ok: false, grund: `« Archiv einblenden » non cliqué : ${k.grund || "absent (archive déjà dépliée, ou écran autre)"}` };
}

/**
 * REPLIER L'ARCHIVE (troisième relecture adverse) : le dépliage est un
 * useState de VerlaufView (VerlaufView.jsx:241 `mitArchiv`, bouton :488-490),
 * et le lecteur suivant du même compte rejoint le Verlauf SANS remount
 * (navigieren rend « schon ») : l'archive dépliée par un lecteur restait
 * ouverte au suivant, dont la PREMIÈRE lecture voyait alors les vieilles
 * lignes et rendait PASS. Chaque lecteur « verlauf-zeile » commence donc ici,
 * sur la vue sans archive. Rend { ok, geklickt, grund } ; ok:false = la vue
 * est restée dépliée, et rien ne peut être conclu.
 */
export const VERLAUF_ARCHIV_ZU = '[data-anker="verlauf.liste"] button:has-text("Archiv ausblenden")';
// LE TÉMOIN DU REPLI passe par un LOCALISATEUR (relecture adverse de
// 435cd262e) : `:has-text` évalué DANS la page lève, la lecture rendait
// 0 élément, et la vue dépliée passait pour repliée sans clic.
async function archivOffen(page) {
  const loc = page.locator(VERLAUF_ARCHIV_ZU);
  const n = await loc.count();
  for (let i = 0; i < n; i++) if (await loc.nth(i).isVisible()) return true;
  return false;
}
export async function verlaufArchivSchliessen(page, { timeoutMs = 4000 } = {}) {
  if (!(await archivOffen(page))) return { ok: true, geklickt: false, grund: "archive du Verlauf repliée" };
  const k = await klicken(page, VERLAUF_ARCHIV_ZU, { timeoutMs });
  if (!k.ok) return { ok: false, geklickt: false, grund: `« Archiv ausblenden » non cliqué : ${k.grund || "?"}` };
  const bis = Date.now() + timeoutMs;
  for (;;) {
    if (!(await archivOffen(page))) return { ok: true, geklickt: true, grund: "archive du Verlauf repliée" };
    if (Date.now() >= bis) return { ok: false, geklickt: true, grund: "« Archiv ausblenden » cliqué, l'archive reste dépliée" };
    await new Promise((ok) => setTimeout(ok, 100));
  }
}

/**
 * LES LIGNES DU VERLAUF TELLES QU'ELLES SONT RENDUES (cause M n°2) : pour
 * chaque `verlauf-zeile`, son code (data-wert), son heure (`.vlf-zeit`,
 * berlinZeit, VerlaufView.jsx:546) et son texte, qui porte l'acteur
 * (werName + werMail, VerlaufView.jsx:555). Sans le plafond de vingt
 * d'`ankerInDerSeite` : une mesure qui ne voit pas toutes les lignes le DIT
 * (`unvollstaendig`), et le juge n'en conclut rien. Autonome : s'exécute
 * dans la page.
 */
export const VERLAUF_ZEILEN_MAX = 5000;
export function verlaufZeilenInDerSeite(els, max) {
  const t = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const alle = Array.isArray(els) ? els : [];
  const zeilen = alle.slice(0, max).map((el) => {
    let zeit = null;
    try { const z = el.querySelector && el.querySelector(".vlf-zeit"); zeit = z ? t(z.textContent) : null; } catch (e) { zeit = null; }
    return { wert: el.getAttribute("data-wert"), zeit, text: t(el.textContent).slice(0, 600), sichtbar: el.getClientRects().length > 0 };
  });
  return { anzahl: alle.length, zeilen, unvollstaendig: alle.length > zeilen.length };
}
export async function verlaufZeilenLesen(page) {
  const sel = ankerSelektor("verlauf-zeile");
  try { return await page.locator(sel).evaluateAll(verlaufZeilenInDerSeite, VERLAUF_ZEILEN_MAX); }
  catch (err) { return { anzahl: 0, zeilen: [], unvollstaendig: true, fehler: String((err && err.message) || err).slice(0, 200) }; }
}

export async function lesenPruefen(page, leser, opts = {}) {
  if (leser && leser.ohne !== undefined) return ohnePruefen(page, leser, opts);
  if (leser && istGlocke(leser.anker) && typeof leser.wert === "string") leser = { ...leser, wert: glockeWert(leser.anker, leser.wert) };
  const zeile = statusZeile(leser.anker);
  const code = zeile ? statusCode(zeile, leser.zustand) : null;
  return wiederholtPruefen(async () => {
    const r = await ankerLesen(page, zeile || leser.anker);
    const vis = r.elemente.filter((e) => e.sichtbar);
    const passtZustand = code ? (e) => norm((e.zustand || {}).status) === code : (e) => zustandPasst(e, leser.zustand);
    const passend = vis.filter((e) => wertPasst(e, leser.wert) && passtZustand(e));
    return {
      ok: passend.length > 0, sel: r.sel, anzahl: r.anzahl, sichtbar: vis.length,
      gelesen: (passend[0] || vis[0] || r.elemente[0] || null),
    };
  }, opts);
}

/**
 * L'ABSENCE, LUE SANS SE MENTIR (mesure du 13.10 : sur les 955 lecteurs dont
 * l'état attendu est une phrase, 362 demandent en réalité une ABSENCE, dont
 * 275 fois « aucun avis de ce geste » sur la cloche). `lesenPruefen` exige
 * au contraire qu'un élément COLLE : ces 362 lectures ne pouvaient pas
 * passer, quoi qu'on fasse du vocabulaire des états. Ce n'était pas une
 * question de mots, c'était une capacité qui manquait à cet exécuteur.
 *
 * TROIS FORMES, et la troisième est la seule qui serve vraiment :
 *   { anker, ohne: true }                 l'ancre ne montre AUCUN élément visible
 *   { anker, ohne: "<texte>" }            l'ancre est là, et aucun de ses
 *   { anker, ohne: { enthaelt: "…" } }    éléments visibles ne porte ce texte
 *
 * ET LE PIÈGE, QUI EST TOUT LE SUJET : une absence est vraie sur une page
 * vide, sur une page qui n'a pas chargé, sur un écran où l'on n'est jamais
 * arrivé. Un vert ne vaut donc rien sans un TÉMOIN que le sol est là. Pour
 * les deux formes avec un texte, le témoin est l'ancre elle-même : si elle
 * est absente, la lecture est rendue NON CONCLUANTE (`ok: null`), jamais
 * verte. Pour `ohne: true`, le témoin est nommé par le lecteur
 * (`zeuge: "<ancre>"`) ; sans lui, c'est l'arrivée à l'écran qui sert de
 * témoin, et la lecture le DIT, pour qu'on ne lise pas un vert plus fort
 * qu'il n'est.
 */
export async function ohnePruefen(page, leser, opts = {}) {
  const zeuge = leser.zeuge || null;
  return wiederholtPruefen(async () => {
    if (zeuge) {
      const z = await ankerLesen(page, zeuge);
      if (!z.elemente.some((e) => e.sichtbar)) {
        return { ok: null, sel: z.sel, anzahl: 0, sichtbar: 0, gelesen: null,
          grund: `témoin absent : ${zeuge} ne se voit pas, une absence sur un écran vide ne prouve rien` };
      }
    }
    const r = await ankerLesen(page, leser.anker);
    const vis = r.elemente.filter((e) => e.sichtbar);
    const gemein = { sel: r.sel, anzahl: r.anzahl, sichtbar: vis.length };
    if (leser.ohne === true) {
      return { ...gemein, ok: vis.length === 0, gelesen: vis[0] || null,
        grund: vis.length === 0
          ? `aucun élément visible sous ${leser.anker} (témoin : ${zeuge || "l'arrivée à l'écran"})`
          : `${vis.length} élément(s) visible(s) sous ${leser.anker}, alors que le lecteur en attend aucun` };
    }
    // UNE ABSENCE DANS QUELQUE CHOSE : il faut d'abord que ce quelque chose
    // soit là. Sinon on rend non concluant, parce qu'un sol manquant est une
    // autre faute que celle qu'on cherchait.
    if (!vis.length) {
      return { ...gemein, ok: null, gelesen: null,
        grund: `${leser.anker} ne se voit pas : l'absence attendue ne se prouve pas sur un sol manquant` };
    }
    const traeger = vis.filter((e) => wertPasst(e, leser.ohne));
    return { ...gemein, ok: traeger.length === 0, gelesen: traeger[0] || vis[0],
      grund: traeger.length === 0
        ? `${leser.anker} est là (${vis.length} élément(s) visible(s)) et aucun ne porte ${JSON.stringify(leser.ohne)}`
        : `${leser.anker} porte ${JSON.stringify(leser.ohne)}, alors que le lecteur l'attend absent` };
  }, opts);
}

// ------------------------------------------------------------
//  AGIR
// ------------------------------------------------------------
/** Le premier élément VISIBLE d'une ancre, ou null. */
async function sichtbaresElement(page, anker, timeoutMs) {
  const loc = page.locator(ankerSelektor(anker));
  try { await loc.first().waitFor({ state: "attached", timeout: timeoutMs }); } catch { return null; }
  const n = await loc.count();
  for (let i = 0; i < n; i++) if (await loc.nth(i).isVisible()) return loc.nth(i);
  return null;
}

/**
 * LA CONDITION D'UN PAS (`wenn` / `wennNicht`) : l'ancre montre-t-elle un
 * élément visible ? On attend jusqu'à `timeoutMs` qu'il paraisse, parce qu'un
 * « absent » lu trop tôt (la semaine encore en chargement) ferait prendre la
 * mauvaise branche — pour rz-el-schicht, créer un Kasten jumeau. Lecture
 * seule. Rend true / false.
 */
export async function sichtbarDa(page, anker, { timeoutMs = 4000, schrittMs = 250 } = {}) {
  const sel = ankerSelektor(anker);
  const bis = Date.now() + timeoutMs;
  for (;;) {
    const r = await ankerAuswerten(page, sel).catch(() => ({ anzahl: 0, elemente: [] }));
    if ((r.elemente || []).some((x) => x.sichtbar)) return true;
    if (Date.now() >= bis) return false;
    await new Promise((ok) => setTimeout(ok, schrittMs));
  }
}

/**
 * LA MESURE D'UN PAS `miss` (schritte.mjs), dans la page : le nombre
 * d'éléments VISIBLES du sélecteur, et, si `attr` est nommé, la plus grande
 * valeur numérique de cet attribut parmi eux (null si aucun n'en porte).
 * Autonome : elle part dans la page par son texte.
 */
export function messInDerSeite(x, y) {
  // `locator.evaluateAll(messInDerSeite, { attr })` (éléments trouvés par
  // Playwright, `:has-text` compris) ou `page.evaluate(messInDerSeite, { sel, attr })` (CSS pur)
  const a = Array.isArray(x) ? (y || {}) : x;
  let els = [];
  if (Array.isArray(x)) els = x.slice();
  else try { els = Array.from(document.querySelectorAll(a.sel)); } catch (e) { return { anzahl: 0, max: null, fehler: String(e.message || e) }; }
  const vis = els.filter((el) => el.getClientRects().length > 0);
  let max = null;
  if (a.attr) {
    for (const el of vis) {
      const v = el.getAttribute(a.attr);
      const n = v === null || String(v).trim() === "" ? NaN : Number(v);
      if (Number.isFinite(n) && (max === null || n > max)) max = n;
    }
  }
  return { anzahl: vis.length, max };
}

/**
 * Un pas `miss` : mesure (lecture seule), et si `soll` est un nombre, attend
 * jusqu'à `timeoutMs` que la mesure le vaille. Rend { ok, wert, grund }.
 * Avec `attr`, une mesure sans aucune valeur lisible est un rouge : rien ne
 * désigne la ligne qu'on voulait viser.
 */
export async function messen(page, anker, { attr = null, soll = null, timeoutMs = 8000 } = {}) {
  const sel = ankerSelektor(anker);
  const einmal = async () => {
    const r = await page.locator(sel).evaluateAll(messInDerSeite, { sel, attr })
      .catch(() => page.evaluate(messInDerSeite, { sel, attr }))
      .catch((e) => ({ anzahl: 0, max: null, fehler: String(e.message || e) }));
    const wert = attr ? r.max : r.anzahl;
    const ok = r.fehler ? false : wert === null ? false : soll === null ? true : wert === soll;
    return { ok, wert, fehler: r.fehler || null };
  };
  const w = soll === null ? await einmal() : await wiederholtPruefen(einmal, { timeoutMs });
  const was = attr ? `le plus grand ${attr} visible` : "le nombre d'éléments visibles";
  return {
    ok: w.ok, wert: w.wert,
    grund: w.ok ? "" : w.fehler ? `mesure illisible : ${w.fehler}`
      : w.wert === null ? `${was} de ${anker} : aucun`
        : `${was} de ${anker} vaut ${w.wert}, attendu ${soll}`,
  };
}

/** Ce que l'action montre avant qu'on la touche : présente, visible, désactivée, son title. */
export async function aktionLesen(page, anker, { timeoutMs = 8000 } = {}) {
  const el = await sichtbaresElement(page, anker, timeoutMs);
  if (!el) {
    const r = await ankerLesen(page, anker).catch(() => ({ anzahl: 0 }));
    return { da: r.anzahl > 0, sichtbar: false };
  }
  const z = await el.evaluate((e) => ({ deaktiviert: !!e.disabled || e.getAttribute("aria-disabled") === "true", titel: e.getAttribute("title") || "", jw: e.classList.contains("jw-knopf"), tag: e.tagName }));
  return { da: true, sichtbar: true, ...z };
}

/**
 * LES VERBES QUI AGISSENT, que M3 refuse au clic. Une ancre dont le dernier
 * segment est l'un d'eux déclenche un acte dans les données : on ne la clique
 * pas pour OUVRIR quelque chose ni pour prouver qu'elle existe. Liste
 * déclarée, jamais devinée (transmise par la coordination le 13.10).
 */
export const AKT_VERBEN = Object.freeze([
  "ja", "nein", "ausfuehren", "senden", "speichern", "anlegen", "loeschen", "bestaetigen", "abrechnen",
  "melden", "freigeben", "buchen", "absenden", "starten", "uebertragen", "zuordnen", "erfassen", "abschliessen",
]);

/** Le dernier segment d'une ancre est-il un verbe qui agit ? */
export function istAktAnker(anker) {
  const letzte = String(anker || "").split(/[.\-_/]/).pop().toLowerCase();
  return AKT_VERBEN.includes(letzte);
}

/**
 * CE QU'EST UNE ANCRE, AVANT DE LA CLIQUER.
 *
 * Mesuré par M3 le 13.10 : `plan.import-vorschau` EST le `div.modal-bg`
 * (`App.jsx:3185`), et son `onClick` FERME quand on touche le fond. Cliquer
 * cette ancre referme le panneau qu'on voulait ouvrir, et l'exécuteur conclut
 * « rien ne s'est ouvert ». Pire pour ce lot : cette ancre est listée comme
 * ancre de volet dans le registre de l'app (`schirme-nach-abbildung.json`),
 * c'est-à-dire dans la table que `voletOeffnen` clique.
 *
 * La règle qui en sort : une ancre qui EST le panneau n'est pas le geste. Sa
 * seule présence vaut constat, et on ne la clique pas.
 */
export function panneauInDerSeite(sel) {
  const el = document.querySelector(sel);
  if (!el) return { da: false };
  const tag = el.tagName.toLowerCase();
  const interaktiv = ["button", "a", "input", "select", "textarea", "summary", "label", "option"].includes(tag)
    || el.getAttribute("role") === "button" || el.getAttribute("role") === "option" || el.hasAttribute("tabindex");
  return {
    da: true, tag, interaktiv,
    hintergrund: el.classList.contains("modal-bg") || el.classList.contains("jw-blatt"),
    titel: ((el.querySelector(".modal-h b") || {}).textContent || "").trim().slice(0, 60),
  };
}

export async function klicken(page, anker, { doppelt = false, timeoutMs = 8000, tiefe = 0 } = {}) {
  const el = await sichtbaresElement(page, anker, timeoutMs);
  if (!el) return { ok: false, art: "absent", grund: `ancre ${anker} absente ou invisible` };
  const z = await el.evaluate((e) => {
    const nom = (x) => x.getAttribute("data-anker") || x.getAttribute("data-testid") || x.id || "";
    const mien = nom(e);
    // CE QUI FAIT UN GESTE N'EST PAS LA BALISE (mesure de la coordination, le
    // 13.10 au soir) : une case du raster est un `div` à curseur pointeur qui
    // ouvre le détail du Kasten, et la refuser au clic fermait cinq écrans
    // pour rien. Le test fiable est le GESTIONNAIRE ou le CURSEUR.
    const interaktiv = ["button", "a", "input", "select", "textarea", "label", "summary"].includes(e.tagName.toLowerCase())
      || e.getAttribute("role") === "button" || e.hasAttribute("tabindex") || typeof e.onclick === "function";
    let zeiger = false;
    try { zeiger = String((getComputedStyle(e) || {}).cursor || "") === "pointer"; } catch { zeiger = false; }
    // ET UNE ANCRE DE PORTE EST SOUVENT UN CONTENEUR dont le geste est un
    // enfant : `assistent.reiter` est le `nav` (AssistentFrage.jsx:600), et
    // ses onglets sont `assistent.reiter-<id>` avec le `onClick`
    // (AssistentFrage.jsx:603). Cliquer le `nav` ne fait rien, et l'exécuteur
    // dirait « cliqué ». On descend donc vers l'enfant dont le nom PROLONGE
    // celui du conteneur, et seulement celui-là : une RESSEMBLANCE ne compte
    // pas, il faut un séparateur après le nom du conteneur.
    let kind = "";
    if (mien) {
      for (const k of e.querySelectorAll("[data-anker],[data-testid],[id]")) {
        const x = nom(k);
        if (!x || x === mien || x.indexOf(mien) !== 0) continue;
        if (!/^[.\-_/]/.test(x.slice(mien.length))) continue;
        const r = k.getBoundingClientRect ? k.getBoundingClientRect() : { width: 1, height: 1 };
        if (!(r.width > 0 && r.height > 0)) continue;
        if (!kind || x.length < kind.length) kind = x;
      }
    }
    return {
      aus: !!e.disabled || e.getAttribute("aria-disabled") === "true", titel: e.getAttribute("title") || e.getAttribute("aria-description") || e.getAttribute("aria-label") || "",
      hintergrund: e.classList.contains("modal-bg"),
      tag: e.tagName.toLowerCase(), interaktiv, zeiger, kind,
    };
  });
  if (z.aus) return { ok: false, art: "deaktiviert", grund: z.titel || "action désactivée" };
  // UNE ANCRE QUI EST LE PANNEAU N'EST PAS LE GESTE : le fond d'un modal
  // referme en se faisant cliquer (`plan.import-vorschau` EST le
  // `div.modal-bg`, App.jsx:3185). Sa présence vaut constat.
  if (z.hintergrund) {
    return { ok: false, art: "panneau", grund: `l'ancre ${anker} EST le panneau (${z.tag}.modal-bg, qui se referme en se faisant cliquer) : sa présence vaut constat, on ne la clique pas` };
  }
  // LE CONTENEUR SANS GESTE PROPRE : on descend d'UN cran, et on dit lequel.
  // Un seul cran : au delà, ce ne serait plus une descente, ce serait une
  // recherche, et une recherche devine.
  if (!z.interaktiv && !z.zeiger && z.kind && tiefe < 1) {
    const k = await klicken(page, z.kind, { doppelt, timeoutMs, tiefe: tiefe + 1 });
    if (!k.ok) return { ...k, grund: `${anker} est un conteneur (${z.tag}) et son enfant ${z.kind} ne se clique pas : ${k.grund}` };
    return { ...k, statt: z.kind, grund: `${anker} est un conteneur (${z.tag} sans geste propre ni curseur) : cliqué son enfant ${z.kind}, dont le nom le prolonge` };
  }
  // 05.11.2026 — UN CLIC QUI N'ABOUTIT PAS EST UNE MESURE, PAS UNE PANNE DU
  //  JOUEUR. Le 29.11, un `.modal-bg` resté ouvert recouvrait la loupe
  //  (`schale-suche-oeffnen`) : le TimeoutError de Playwright remontait hors de
  //  `voletOeffnen` et arrêtait TOUTE la journée (rc=1, 327 s). Le refus se
  //  rend ici, avec sa cause (« recouvert par … »), et le geste est jugé.
  try {
    if (doppelt) await el.dblclick({ timeout: timeoutMs }); else await el.click({ timeout: timeoutMs });
  } catch (err) {
    const msg = String((err && err.message) || err);
    const deckel = /<([a-z]+)[^>]*class="([^"]*)"[^>]*>[^<]*<\/[a-z]+> intercepts pointer events/.exec(msg);
    return { ok: false, art: deckel ? "verdeckt" : "zeit",
      grund: deckel ? `${anker} recouvert par ${deckel[1]}.${deckel[2].split(/\s+/).join(".")} (le clic n'aboutit pas en ${timeoutMs} ms)`
        : `${anker} : le clic n'aboutit pas en ${timeoutMs} ms (${msg.split("\n")[0].slice(0, 160)})` };
  }
  const art = doppelt ? "doppelklick" : "klick";
  // Ni balise interactive, ni curseur, ni enfant : on clique quand même,
  // parce que React attache ses gestionnaires hors du DOM et qu'un refus
  // fermerait des écrans pour rien. Mais le BEWEIS le DIT.
  if (!z.interaktiv && !z.zeiger) return { ok: true, art, hinweis: `${anker} est un ${z.tag} sans balise interactive, sans curseur pointeur et sans enfant qui prolonge son nom : cliqué quand même` };
  return { ok: true, art };
}

/**
 * UN FICHIER D'ÉPREUVE, fabriqué en mémoire. On ne dépose aucun fichier dans
 * le dépôt et on ne dépend d'aucun fichier du PC : le geste nomme le nom et le
 * type, l'exécuteur fabrique le plus petit contenu VALIDE de ce type. Un PDF
 * d'une page, un PNG de 1×1, sinon du texte.
 */
export function probeDatei(name = "probe.pdf", typ = null) {
  const art = String(typ || (/\.png$/i.test(name) ? "image/png" : /\.pdf$/i.test(name) ? "application/pdf" : "text/plain"));
  if (art === "application/pdf") {
    const pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
      + "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 72 72]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
    return { name, mimeType: art, buffer: Buffer.from(pdf, "latin1") };
  }
  if (art === "image/png") {
    const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==";
    return { name, mimeType: art, buffer: Buffer.from(png, "base64") };
  }
  return { name, mimeType: art, buffer: Buffer.from(`LAUF 4, piece d'epreuve : ${name}\n`, "utf8") };
}

/**
 * Un fichier déposé dans un champ de fichier. L'app en cache beaucoup
 * (`input[type=file]` derrière un bouton), et un champ caché NE SE CLIQUE PAS :
 * Playwright y pose les fichiers directement, sans boîte de dialogue du
 * système. On ne cherche donc PAS un élément visible ici.
 */
export async function laden(page, anker, { name, typ = null, timeoutMs = 8000 } = {}) {
  const el = page.locator(ankerSelektor(anker)).first();
  try { await el.waitFor({ state: "attached", timeout: timeoutMs }); }
  catch { return { ok: false, art: "absent", grund: `champ de fichier ${anker} absent` }; }
  const z = await el.evaluate((e) => ({ tag: e.tagName, typ: (e.getAttribute("type") || "").toLowerCase(), aus: !!e.disabled }));
  if (z.tag !== "INPUT" || z.typ !== "file") return { ok: false, art: "nichtdatei", grund: `${anker} n'est pas un input[type=file] (${z.tag}${z.typ ? ` type=${z.typ}` : ""})` };
  if (z.aus) return { ok: false, art: "deaktiviert", grund: "champ de fichier désactivé" };
  await el.setInputFiles(probeDatei(name, typ), { timeout: timeoutMs });
  return { ok: true, art: "datei", name };
}

/**
 * UN TRAIT, pour une signature. L'app fait signer sur un canvas : un clic ne
 * laisse rien, il faut un mouvement. On trace le plus court trait qui compte
 * comme une signature, en travers du quart central de l'élément.
 */
export async function zeichnen(page, anker, { timeoutMs = 8000 } = {}) {
  const el = await sichtbaresElement(page, anker, timeoutMs);
  if (!el) return { ok: false, art: "absent", grund: `surface à signer ${anker} absente ou invisible` };
  const b = await el.boundingBox();
  if (!b || b.width < 4 || b.height < 4) return { ok: false, art: "winzig", grund: `surface à signer ${anker} sans étendue (${b ? `${b.width}×${b.height}` : "aucune boîte"})` };
  const y = b.y + b.height / 2;
  await page.mouse.move(b.x + b.width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.5, y - b.height * 0.15, { steps: 6 });
  await page.mouse.move(b.x + b.width * 0.7, y, { steps: 6 });
  await page.mouse.up();
  return { ok: true, art: "strich" };
}

export async function fuellen(page, anker, wert, { timeoutMs = 8000 } = {}) {
  const el = await sichtbaresElement(page, anker, timeoutMs);
  if (!el) return { ok: false, art: "absent", grund: `champ ${anker} absent ou invisible` };
  const z = await el.evaluate((e) => ({ jw: e.classList.contains("jw-knopf") || !!e.querySelector(".jw-knopf"), tag: e.tagName, aus: !!e.disabled }));
  if (z.jw) return { ok: false, art: "hauswahl", grund: `${anker} est une JosanWahl : « waehle », pas « fuelle »` };
  if (z.tag === "SELECT") return { ok: false, art: "nativ", grund: `${anker} est une liste native : « waehle », pas « fuelle »` };
  if (z.aus) return { ok: false, art: "deaktiviert", grund: "champ désactivé" };
  await el.fill(String(wert), { timeout: timeoutMs });
  await el.blur();                 // les onBlur de l'app écrivent (NamensWahl, Kasten)
  return { ok: true, art: "feld" };
}

/**
 * Choisir dans une liste : JosanWahl ou <select>. `ziel` : un libellé, un
 * rang (nombre), une liste de fragments, ou { wert } (data-wert, égalité stricte).
 */
export async function waehlen(page, anker, ziel, { timeoutMs = 8000 } = {}) {
  const el = await sichtbaresElement(page, anker, timeoutMs);
  if (!el) return { ok: false, art: null, grund: `liste ${anker} absente ou invisible` };
  const f = await el.evaluate((e) => {
    const k = e.classList.contains("jw-knopf") ? e : e.querySelector(".jw-knopf");
    return { tag: e.tagName, jw: !!k, aus: !!(k || e).disabled, anker: (k || e).getAttribute("data-anker") || "", offen: k ? k.getAttribute("aria-expanded") === "true" : false };
  });
  if (f.tag === "SELECT") {
    const optionen = await el.evaluate((s) => Array.from(s.options).map((o) => ({ wert: o.value, text: o.textContent.replace(/\s+/g, " ").trim(), gesperrt: o.disabled })));
    const t = ziel && typeof ziel === "object" && !Array.isArray(ziel) && "wert" in ziel
      ? { i: optionen.findIndex((o) => String(o.wert) === String(ziel.wert)), niveau: "wert" }
      : treffer(optionen, ziel, "nativ");
    if (t.i < 0) return { ok: false, art: "nativ", grund: `option absente : ${JSON.stringify(ziel)} parmi ${optionen.slice(0, 12).map((o) => o.text).join(" | ")}` };
    if (optionen[t.i].gesperrt) return { ok: false, art: "nativ", grund: `option gesperrt : ${optionen[t.i].text}` };
    await el.selectOption({ index: t.i });
    return { ok: true, art: "nativ", treffer: t.niveau, text: optionen[t.i].text };
  }
  if (!f.jw) return { ok: false, art: null, grund: `${anker} n'est ni une JosanWahl ni une liste native` };
  if (f.aus) return { ok: false, art: "hauswahl", grund: "liste désactivée (Gesperrt)" };
  const knopf = (await el.evaluate((e) => e.classList.contains("jw-knopf"))) ? el : el.locator(".jw-knopf").first();
  if (!f.offen) await knopf.click({ timeout: timeoutMs });
  // La feuille : par son ancre, sinon par l'aria-controls du bouton ouvert ; jamais « la première .jw-blatt ».
  const blattSel = f.anker ? `[data-anker="${f.anker.replace(/"/g, '\\"')}.blatt"]` : null;
  let blatt = null;
  const ende = Date.now() + timeoutMs;
  while (!blatt && Date.now() < ende) {
    const sel = blattSel || await knopf.evaluate((k) => { const id = k.getAttribute("aria-controls"); return id ? `[id="${id.replace(/"/g, '\\"')}"]` : null; });
    if (sel && await page.locator(sel).count()) blatt = page.locator(sel).first();
    else await new Promise((r) => setTimeout(r, 120));
  }
  const zu = async () => { if ((await knopf.getAttribute("aria-expanded")) === "true") await knopf.click().catch(() => {}); };
  if (!blatt) { await zu(); return { ok: false, art: "hauswahl", grund: "la feuille ne s'est pas ouverte" }; }
  const zeilen = blatt.locator('[role="option"]');
  const optionen = await zeilen.evaluateAll((zs) => zs.map((z) => ({ wert: z.getAttribute("data-wert"), text: ((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim(), gesperrt: !!z.disabled })));
  if (!optionen.length) { await zu(); return { ok: false, art: "hauswahl", grund: "feuille vide (Nichts zur Auswahl)" }; }
  const t = ziel && typeof ziel === "object" && !Array.isArray(ziel) && "wert" in ziel
    ? { i: optionen.findIndex((o) => o.wert != null && String(o.wert) === String(ziel.wert)), niveau: "wert" }
    : treffer(optionen, ziel, "hauswahl");
  if (t.i < 0) { await zu(); return { ok: false, art: "hauswahl", grund: `option absente : ${JSON.stringify(ziel)} parmi ${optionen.slice(0, 12).map((o) => o.text).join(" | ")}` }; }
  if (optionen[t.i].gesperrt) { await zu(); return { ok: false, art: "hauswahl", grund: `option gesperrt : ${optionen[t.i].text}` }; }
  await zeilen.nth(t.i).click({ timeout: timeoutMs });
  // Le clic n'est pas l'état : relire le bouton.
  const relu = await wiederholtPruefen(async () => {
    const r = await knopf.evaluate((k) => ({ anzeige: ((k.querySelector(".jw-wert") || k).textContent || "").replace(/\s+/g, " ").trim(), offen: k.getAttribute("aria-expanded") === "true" }));
    return { ok: !r.offen && r.anzeige.replace(/\s+/g, " ").trim() === optionen[t.i].text, ...r };
  }, { timeoutMs: 3500, taktMs: 150 });
  if (!relu.ok) return { ok: false, art: "hauswahl", grund: `le bouton affiche « ${relu.anzeige} » au lieu de « ${optionen[t.i].text} »` };
  return { ok: true, art: "hauswahl", treffer: t.niveau, text: optionen[t.i].text, wert: optionen[t.i].wert };
}

/** Le refus affiché après un geste : un toast warn/err, ou une ancre -refus visible. */
export function refusInDerSeite() {
  const t = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const toasts = (window.__rzToasts || []).filter((x) => x.typ === "err" || x.typ === "warn").map((x) => x.text);
  const jetzt = Array.from(document.querySelectorAll('[data-testid="toast"]')).filter((e) => ["err", "warn"].includes(e.getAttribute("data-typ"))).map((e) => t(e.textContent));
  const unter = Array.from(document.querySelectorAll('[data-anker$="-refus"], [data-anker$=".refus"], [data-testid$="-refus"]')).filter((e) => e.getClientRects().length > 0 && t(e.textContent)).map((e) => t(e.textContent));
  const alle = [...new Set([...toasts, ...jetzt, ...unter])];
  return alle.length ? alle.join(" · ").slice(0, 400) : null;
}

// ------------------------------------------------------------
//  ARRIVER, NAVIGUER, ATTENDRE LES ÉCRITURES
// ------------------------------------------------------------
/**
 * Le guetteur de toasts, posé par addInitScript dans chaque document : un
 * refus vit trois secondes, il faut l'avoir vu passer (même logique que
 * rzToastWache, scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs:163).
 */
export const TOAST_QUELLE = `(() => {
  if (window.__rzToastsAn) return; window.__rzToastsAn = true; window.__rzToasts = [];
  const nimm = (el) => { if (!el || el.nodeType !== 1 || !el.matches || !el.matches("[data-testid=toast]")) return;
    window.__rzToasts.push({ typ: el.getAttribute("data-typ") || "", text: (el.textContent || "").replace(/\\s+/g, " ").trim() }); };
  const beobachten = () => { const w = document.body || document.documentElement;
    if (!w) { document.addEventListener("DOMContentLoaded", beobachten, { once: true }); return; }
    new MutationObserver((muts) => { for (const m of muts) for (const n of m.addedNodes) { nimm(n);
      if (n.querySelectorAll) for (const e of n.querySelectorAll("[data-testid=toast]")) nimm(e); } }).observe(w, { childList: true, subtree: true }); };
  beobachten();
})();`;

/**
 * Le refus affiché, qu'il soit passé (le guetteur l'a vu) ou encore à
 * l'écran : un toast vit trois secondes, et un refus d'adresse arrive pendant
 * qu'on recharge. On lit les deux.
 */
export async function refusGelesen(page) {
  const vus = (await toastsHolen(page)).filter((t) => t.typ === "err" || t.typ === "warn").map((t) => t.text);
  const jetzt = await page.evaluate(refusInDerSeite).catch(() => null);
  return [...new Set([...vus, ...(jetzt ? [jetzt] : [])])].join(" · ") || null;
}

/** Les toasts vus depuis le dernier appel (et vide la boîte). */
export async function toastsHolen(page) {
  return page.evaluate(() => { const l = window.__rzToasts || []; window.__rzToasts = []; return l; }).catch(() => []);
}

/** Autonome : l'écran a-t-il fini de se poser ? (la maison, la porte du profil, ou le formulaire) */
export function hausInDerSeite() {
  const formulare = Array.from(document.querySelectorAll("form"));
  return {
    haus: !!document.querySelector("nav.side-nav") || !!document.querySelector(".maapp, nav.tabbar"),
    profilwahl: !!document.querySelector(".pw-h1"),
    tiles: document.querySelectorAll("button.pw-tile").length,
    formular: formulare.some((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]")),
    laedt: !!document.querySelector("#boot0, .boot"),
    pfad: location.pathname,
  };
}

/**
 * Amène la page dans l'app, sur `pfad`, au premier passage : goto, attente de
 * la maison (jusqu'à 90 s : le premier chargement d'un paquet est long),
 * porte « Profil wählen » traversée si une seule tuile s'offre, puis un geste
 * neutre au clavier (Maj) qui ferme la fenêtre de chargement de la Sentinelle
 * (src/lib/sentinelle.js écoute pointerdown et keydown sur document) sans rien
 * toucher de l'app. Rend { ok, grund }.
 */
/** Le navigateur dit-il que la page est morte ? */
export const istAbsturz = (err) => /Target crashed|Page crashed|Target page, context or browser has been closed|ERR_INSUFFICIENT_RESOURCES/i.test(String((err && err.message) || err || ""));
const absturzBefund = (err) => ({ ok: false, ursache: "umgebung", abgestuerzt: true, grund: `la page a planté (${String((err && err.message) || err).slice(0, 120)}) : environnement, le contexte sera rouvert` });

export async function ankommen(page, basisUrl, pfad, { timeoutMs = 90000 } = {}) {
  const url = new URL(pfad || "/", basisUrl).toString();
  // UNE PAGE MORTE NE SE SONDE PAS 180 s (journal du 26.11 : « Target
  // crashed » toutes les 0,5 s jusqu'au bout du délai, sous ERR_INSUFFICIENT_
  // RESOURCES). Le premier plantage arrête l'arrivée, avec la cause
  // `umgebung` : c'est la machine, pas l'app ni la recette.
  try { await page.goto(url, { waitUntil: "domcontentloaded", timeout: timeoutMs }); }
  catch (err) { if (istAbsturz(err)) return absturzBefund(err); throw err; }
  const r = await wiederholtPruefen(async () => {
    let h;
    try { h = await page.evaluate(hausInDerSeite); }
    catch (err) { if (istAbsturz(err)) return { ok: true, abgestuerzt: String(err.message || err) }; throw err; }
    return { ok: h.haus || h.profilwahl || h.formular, ...h };
  }, { timeoutMs, taktMs: 500 });
  if (r.abgestuerzt) return absturzBefund(r.abgestuerzt);
  if (r.formular) return { ok: false, ursache: "sitzung", grund: "le formulaire de connexion est à l'écran : l'état de session ne porte plus de session vivante" };
  if (!r.ok) return { ok: false, ursache: "schirm", grund: `l'app ne s'est pas posée en ${Math.round(timeoutMs / 1000)} s (chargement : ${r.laedt ? "oui" : "non"})` };
  if (r.profilwahl && !r.haus) {
    if (r.tiles !== 1) return { ok: false, ursache: "schirm", grund: `« Profil wählen » offre ${r.tiles} tuiles : le profil à choisir n'est pas nommé` };
    await page.locator("button.pw-tile").first().click();
    const h = await wiederholtPruefen(async () => { const x = await page.evaluate(hausInDerSeite); return { ok: x.haus, ...x }; }, { timeoutMs: 30000, taktMs: 500 });
    if (!h.ok) return { ok: false, ursache: "schirm", grund: "« Profil wählen » traversé, la maison ne s'est pas posée" };
  }
  await page.keyboard.press("Shift").catch(() => {});
  // 12.10.2026, mesure du lot M3 : un RABATTEMENT n'est pas une arrivée.
  // `pfad=/vorschuss` sous master, l'app a refusé l'adresse (une adresse n'est
  // pas un droit : `go` juge, écrit au Verlauf et garde l'écran courant) et a
  // montré le Wochenplan ; `ankommen` répondait « maison posée ». On compare
  // donc le chemin obtenu au chemin demandé, et un autre écran est un refus
  // nommé, jamais un oui.
  const ziel = new URL(url).pathname;
  if (ziel !== "/") {
    const jetzt = await page.evaluate(() => location.pathname).catch(() => null);
    if (jetzt && jetzt !== ziel && !jetzt.startsWith(`${ziel}/`)) {
      const refus = await refusGelesen(page);
      return { ok: false, ursache: "schirm", grund: `l'app a rabattu ${ziel} sur ${jetzt} : l'adresse est refusée à ce profil${refus ? ` (« ${refus} »)` : ""}` };
    }
  }
  return { ok: true, grund: "maison posée" };
}

/** Autonome : aller à une adresse comme le fait le bouton Retour (popstate), sans recharger. */
export function geheInDerSeite(pfad) {
  if (location.pathname === pfad) return "schon";
  history.pushState({ josanOrt: pfad }, "", pfad + location.search);
  window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: pfad } }));
  return "push";
}

/**
 * Aller à l'écran `pfad`. La relecture de l'adresse passe par `go`, qui juge
 * les droits ; un refus garde l'écran courant, montre un toast et réécrit
 * l'adresse après 1,5 s (App.jsx:4636-4665). On attend donc 2 s que
 * l'adresse TIENNE avant de dire l'écran ouvert. Rend { ok, grund }.
 */
/**
 * CE QUI EST OUVERT PAR-DESSUS L'ÉCRAN MANGE LES CLICS, et il faut le refermer
 * avant d'enchaîner.
 *
 * Mesuré au navigateur par la fenêtre de la porte 3 le 13.10 : la fiche du
 * Datencenter s'ouvre en MODAL dont le fond `.modal-bg` intercepte TOUS les
 * clics, le menu devient inatteignable, et c'est ce qui a arrêté sa première
 * passe. Sans cette fermeture, tous les pas suivants échouent sur un sol muet
 * et on lit ça comme des ancres absentes.
 *
 * On referme par le `×` de la maison (`.m-x`, vingt occurrences dans `src/`),
 * qui est un pur fermer : pour la fiche du Datencenter il appelle
 * `setAnsicht(null)` (`DatencenterView.jsx:740`) et n'écrit rien.
 *
 * UNE EXCEPTION, ET ELLE COMPTE : une BOÎTE DE QUESTION (`.frage-box`) ne se
 * referme jamais ainsi, parce que son `×` ANNULE la demande. Une question
 * ouverte se RÉPOND par le pas `bestaetige`, elle ne se ferme pas. Rend
 * { geschlossen, grund }.
 */
/**
 * UNE BOÎTE DE QUESTION EST-ELLE OUVERTE PAR-DESSUS L'ÉCRAN ? La question se
 * pose à part de `fensterSchliessen`, parce que la réponse ne mène PAS au même
 * geste : une fenêtre se referme par son « × », une question se RÉPOND
 * (`bestaetige`). Posée le 15.10.2026 pour l'essai interdit, qui jugeait
 * l'écran sans jamais voir la boîte qu'il venait d'ouvrir.
 */
export async function frageOffen(page) {
  try {
    return await page.evaluate(() => {
      const sichtbar = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
      return Array.from(document.querySelectorAll(".modal-bg")).filter(sichtbar).some((m) => !!m.querySelector(".frage-box"));
    });
  } catch { return false; }
}

export async function fensterSchliessen(page, { timeoutMs = 4000 } = {}) {
  const lage = await page.evaluate(() => {
    const sichtbar = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
    const modale = Array.from(document.querySelectorAll(".modal-bg")).filter(sichtbar);
    if (!modale.length) return { offen: false };
    const m = modale[modale.length - 1];
    const frage = !!m.querySelector(".frage-box");
    const x = m.querySelector("button.m-x");
    const titel = ((m.querySelector(".modal-h b") || {}).textContent || "").trim().slice(0, 60);
    return { offen: true, frage, hatX: !!x && sichtbar(x), titel, anzahl: modale.length };
  });
  if (!lage.offen) return { geschlossen: false, grund: "rien par-dessus l'écran" };
  if (lage.frage) return { geschlossen: false, grund: `une boîte de question est ouverte (« ${lage.titel} ») : elle se répond par « bestaetige », elle ne se ferme pas` };
  if (!lage.hatX) return { geschlossen: false, grund: `une fenêtre est ouverte par-dessus l'écran (« ${lage.titel} ») et ne porte pas de « × » : elle ne se referme pas d'elle-même` };
  // « .m-x » et non « button.m-x » : le second n'est pas reconnu comme un
  // sélecteur par la maison (`istSelektor`) et serait cherché comme une ancre.
  const k = await klicken(page, ".m-x", { timeoutMs });
  if (!k.ok) return { geschlossen: false, grund: `le « × » de « ${lage.titel} » ne s'est pas cliqué : ${k.grund}` };
  const reste = await page.evaluate(() => Array.from(document.querySelectorAll(".modal-bg")).filter((e) => !!(e.offsetParent || e.getClientRects().length)).length);
  return { geschlossen: reste < lage.anzahl, grund: reste < lage.anzahl ? `fenêtre « ${lage.titel} » refermée par son « × »` : `le « × » de « ${lage.titel} » a été cliqué, la fenêtre est toujours là` };
}

export async function navigieren(page, pfad, { haltenMs = 2000, warten = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  // Ce qui est ouvert par-dessus l'écran mange les clics : on le referme avant
  // de demander une adresse, sinon le menu est inatteignable (fensterSchliessen).
  const zu = await fensterSchliessen(page).catch(() => ({ geschlossen: false, grund: "fermeture non tentée" }));
  const art = await page.evaluate(geheInDerSeite, pfad);
  const vorher = zu.geschlossen ? `${zu.grund} ; ` : "";
  if (art === "schon") return { ok: true, grund: `${vorher}déjà sur ${pfad}` };
  await warten(haltenMs);
  const jetzt = await page.evaluate(() => location.pathname);
  if (jetzt === pfad || jetzt.startsWith(pfad + "/")) return { ok: true, grund: `${vorher}écran ${pfad}` };
  const refus = await refusGelesen(page);
  return { ok: false, ursache: "schirm", grund: `${vorher}l'adresse ${pfad} n'a pas tenu (l'app est sur ${jetzt})${refus ? ` : « ${refus} »` : ""}`
    + (!zu.geschlossen && /par-dessus l'écran/.test(zu.grund) ? ` — ${zu.grund}` : "") };
}

/** Autonome : ce profil voit-il cette entrée de menu ? (les entrées sont toujours dans le DOM, repliées ou non) */
export function menueHatInDerSeite(view) {
  if (!view) return true;
  const ma = /^ma\/([a-z]+)$/.exec(view);
  if (ma) return !!document.querySelector(`[data-anker="ma-tab-${ma[1]}"]`) || !!document.querySelector(".maapp");
  return !!document.querySelector(`[data-view="${view}"]`);
}

/** Attend que les écritures en vol de l'app retombent à zéro (window.__josanInFlight, ZAEHLER_QUELLE). */
export async function schreibungenAbwarten(page, { timeoutMs = 90000 } = {}) {
  return wiederholtPruefen(async () => {
    const n = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : null));
    return { ok: n === 0, inFlight: n };
  }, { timeoutMs, taktMs: 500 });
}
