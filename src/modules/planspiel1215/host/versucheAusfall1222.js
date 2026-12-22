// ============================================================
//  PLANSPIEL · « Jemand fällt aus » MIT DEINEN PROBEN (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5, mission 2 de COORD2 :
//  « la simulation P1 (Ausfall) prend en entrée les brouillons d'Einstellen, et montre AVANT/APRÈS »).
//  Clé planspiel:konzept_versuche_ausfall_1222, livrée AUS. Fiche : docs/schalter/planspiel-konzept-versuche-ausfall-1222.md.
//  Dépend de T5 (planspiel:konzept_versuche_wenn_1222 : PL_APP.versucheWenn, les brouillons et leur lecture O4) et de P1
//  (planspiel:wenn_simulation_1221 : PL_APP.wennSim, le choix gardé `merk`).
//
//  CE QUE DIT LE CODE (vérifié) : le moteur de « Jemand fällt aus » (fragilitaet.js#entfernen, lot Résilience de la V2) ne prend en entrée
//  que les besoins, les ressources, le plan, la personne retirée et les protégés. AUCUN réglage d'« Einstellen » n'y entre :
//  les Schichten touchées et le Ersatz sont les mêmes avec ou sans brouillon — c'est DIT, jamais maquillé.
//  Ce que chaque brouillon change VRAIMENT dans la suite de l'Ausfall, AVANT → APRÈS, par le calcul de l'app (lecteur O4,
//  lesen/wasWaere.js, déjà fait par T5) :
//   · Selbstständigkeit (globale, ou Bereich « planung ») → ce que fait le Zwilling pour les Schichten de cette Probe ;
//   · Vertretung de l'Einsatzleitung ou de la Teamleitung (ceux que P1 marque pour « Jemand fällt aus ») → qui reçoit la
//     Meldung quand ce profil manque ;
//   · Frist « abwesenheit_tag » ou « plan_bestaetigt » → la Frist qui vaut pour les Schichten touchées ;
//   · le reste (Soll, Netz, autres Fristen, autres Bereiche, autres profils) : « wirkt nicht auf diesen Ausfall ».
//  AUS : ausfallAnlegen rend l'objet tel quel, rien n'est enveloppé, aucun module chargé : la ville d'hier, à l'octet.
//  Rien n'est écrit, rien n'est envoyé. Ce fichier n'importe rien de la V2 : le calcul (versucheAusfallRechnen1222.js) est
//  chargé par import() à l'ouverture de l'onglet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

export const AUSFALL_SCHALTER = "planspiel:konzept_versuche_ausfall_1222";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const ausfallAn = (an = schalterAn) => { try { return an(AUSFALL_SCHALTER) === true; } catch { return false; } };

export const NG = "nicht gelesen";
/** Les profils que P1 marque pour « Jemand fällt aus » (wennSimulation1221.js#stadtMarken) : ceux qui reçoivent la Meldung. */
export const MELDUNG_AN = Object.freeze(["einsatzleiter", "teamleiter"]);
export const SELBST_BEREICH = "planung";
export const FRIST_ELEMENTE = Object.freeze(["abwesenheit_tag", "plan_bestaetigt"]);
export const GLEICH = "Schichten und Ersatz: unverändert durch deine Proben — der Einsatzplan rechnet den Ausfall ohne diese Einstellungen.";

const liste = (x) => (Array.isArray(x) ? x : []);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const txt = (x) => (x == null || x === "" ? NG : typeof x === "object" ? (x.text != null ? String(x.text) : NG) : String(x));
const profilName = (p) => DROLE_LABEL[p] || String(p || "");
const schichten = (n) => (n === 1 ? "1 Schicht" : `${n} Schichten`);

/** Le avant → après qu'O4 a calculé pour un brouillon (première ligne) ; refus de la règle → nachher dit le refus. */
function wechsel(g) {
  const e = liste(g && g.eintraege)[0] || null;
  if (!e) return { vorher: NG, nachher: NG };
  if (e.nein || e.grau) return { vorher: NG, nachher: `so nicht möglich: ${e.satz || ""}`.trim() };
  const z = liste(e.zeilen)[0];
  return z ? { vorher: txt(z.vorher), nachher: txt(z.nachher) } : { vorher: NG, nachher: NG };
}

/**
 * Pur : le résultat de « Jemand fällt aus » (`r`, sortie de ausfall()) avec les brouillons (`gruppen`, versucheWenn.gruppen()).
 * → null (pas de résultat, erreur, ou aucun brouillon) ; sinon { kopf, zeilen: [{ art, titel, satz, vorher, nachher }], ohneWirkung: [titre], gleich }.
 */
export function ausfallMitProben(r, gruppen) {
  const G = liste(gruppen);
  if (!r || r.fehler || !G.length) return null;
  const Z = liste(r.zeilen), offen = Z.filter((x) => !x.ersatz).length;
  const kopf = Z.length ? `Diese Probe trifft ${schichten(Z.length)}, ${offen ? `davon ${offen} ohne Ersatz` : "für alle gibt es Ersatz"}. Mit deinen Proben aus „Einstellen“:`
    : "Diese Probe trifft keine Schicht. Mit deinen Proben aus „Einstellen“:";
  const zeilen = [], ohneWirkung = [];
  for (const g of G) {
    const v = (g && g.versuch) || {}, e = v.eingabe || {}, n = v.name || v.art || "Einstellung";
    if (v.art === "selbst" && (e.bereich == null || e.bereich === SELBST_BEREICH)) {
      zeilen.push({ art: "selbst", titel: `Was der Zwilling bei ${offen ? `den ${schichten(offen)} ohne Ersatz` : "diesen Schichten"} tut`,
        satz: e.bereich ? "Selbstständigkeit im Bereich Planung." : "Selbstständigkeit überall (auch Planung).", ...wechsel(g) });
    } else if (v.art === "vertretung" && MELDUNG_AN.includes(e.profil)) {
      zeilen.push({ art: "vertretung", titel: `Wer die Meldung bekommt, wenn ${profilName(e.profil)} fehlt`,
        satz: `Bei „Jemand fällt aus“ geht die Meldung an ${MELDUNG_AN.map(profilName).join(" und ")}.`, ...wechsel(g) });
    } else if (v.art === "fristen" && FRIST_ELEMENTE.includes(e.element)) {
      zeilen.push({ art: "fristen", titel: `Frist für ${Z.length ? `die ${schichten(Z.length)} dieser Probe` : "diese Probe"}`,
        satz: e.element === "abwesenheit_tag" ? "Frist für eine gemeldete Abwesenheit." : "Frist, bis der Plan bestätigt ist.", ...wechsel(g) });
    } else ohneWirkung.push(n);
  }
  return { kopf, zeilen, ohneWirkung, gleich: GLEICH };
}

/** Pur : le bloc HTML (mêmes classes que l'onglet : .pl-wenn-k, .pl-liste, .pl-wenn-z, .pl-wenn-w). */
export function ausfallHtml(m) {
  if (!m) return "";
  const z = m.zeilen.map((x) => `<div class="pl-z pl-wenn-z" data-ausfall-probe="${esc(x.art)}"><span>${esc(x.titel)}</span><p class="pl-hinweis">${esc(x.satz)}</p><p class="pl-wenn-w" aria-label="vorher ${esc(x.vorher)}, nachher ${esc(x.nachher)}"><s>${esc(x.vorher)}</s><i aria-hidden="true">→</i><b>${esc(x.nachher)}</b></p></div>`).join("");
  const ohne = m.ohneWirkung.length ? `<p class="pl-hinweis" data-ausfall-ohne="">${esc(`Wirkt nicht auf diesen Ausfall: ${m.ohneWirkung.join(" · ")}.`)}</p>` : "";
  return `<div class="pl-wenn-k" data-planspiel-ausfall-proben="" data-anzahl="${m.zeilen.length}"><b>Mit deinen Proben</b><p>${esc(m.kopf)}</p>${z ? `<div class="pl-liste">${z}</div>` : `<p>${esc("Keine deiner Proben wirkt auf diesen Ausfall.")}</p>`}${ohne}<p class="pl-hinweis" data-ausfall-gleich="">${esc(m.gleich)}</p></div>`;
}

let rechnenP = null;
const rechnenLaden = () => (rechnenP || (rechnenP = import("./versucheAusfallRechnen1222.js")));

/**
 * Clé AN et T5 + P1 posés : enveloppe `app.wennSim.montieren` — un bloc SOUS la simulation P1, recalculé à chaque choix
 * (« Jemand fällt aus » → une personne) avec les brouillons de T5. AUS (ou T5 / P1 absents) : rien.
 */
export function ausfallAnlegen(app, { an = ausfallAn, laden = rechnenLaden } = {}) {
  if (!app || typeof app !== "object" || !an()) return app;
  const ws = Object.getOwnPropertyDescriptor(app, "wennSim") ? app.wennSim : null;
  if (!ws || typeof ws.montieren !== "function" || ws.ausfallProben || !Object.getOwnPropertyDescriptor(app, "versucheWenn")) return app;
  let box = null, ort = null, ab = null;
  const malen = () => {
    if (!box || !box.isConnected) return;
    const merk = ws.merk || {};
    if (merk.art !== "person" || merk.wahl == null) { box.innerHTML = ""; return; }
    laden().then((R) => {
      if (!box || !box.isConnected) return;
      let r = null; try { r = R.rechnen(merk.wahl, { heute: app._heute || undefined, profil: app._profil || null }); } catch { r = null; }
      let g = []; try { g = app.versucheWenn.gruppen(); } catch { g = []; }
      box.innerHTML = ausfallHtml(ausfallMitProben(r, g));
    }, () => { /* module tombé : rien */ });
  };
  const klick = () => { setTimeout(malen, 0); };
  const alt = ws.montieren;
  ws.montieren = function montieren(el) {
    const erg = alt.call(this, el);
    try {
      if (ort && ort !== el) { ort.removeEventListener("click", klick); ort = null; }
      if (box && (!el || !box.isConnected)) { box.remove(); box = null; }
      if (ab) { ab(); ab = null; }
      if (el) {
        const nach = el.nextElementSibling;
        if (nach && nach.hasAttribute && nach.hasAttribute("data-ausfall-box")) box = nach;
        else { box = el.ownerDocument.createElement("div"); box.setAttribute("data-ausfall-box", "1"); el.parentNode.insertBefore(box, el.nextSibling); }
        if (ort !== el) { el.addEventListener("click", klick); ort = el; }
        laden().then((R) => { if (box && R.abonnieren) ab = R.abonnieren(malen); }, () => {});
        malen();
      }
    } catch { /* le bloc tombe : la simulation reste */ }
    return erg;
  };
  Object.defineProperty(ws, "ausfallProben", { enumerable: false, configurable: true, value: true });
  return app;
}
