// ============================================================
//  23.12.2026 · K11 — LA SAISIE DU WOCHENPLAN PENDANT UNE COUPURE N'EST PLUS PERDUE.
//  read_from["fix:plan_funkloch_1223"] === "an" (AUS par défaut ; fiche docs/schalter/fix-plan-funkloch-1223.md).
//
//  Mesuré à deux navigateurs (1440 et 390) : 8 s sans réseau, un champ tapé, retour du réseau → l'écran revient seul à
//  l'ancienne valeur et le serveur n'a jamais rien reçu. L'écriture tombait à sa relecture, la file (schreibfile.js)
//  oubliait la valeur, et le bandeau promettait « Deine Eingaben werden gespeichert und später gesendet ».
//
//  Sous AN, une écriture qui tombe FAUTE DE RÉSEAU (istNetzAusfall ; un refus du serveur garde son chemin) attend et
//  repart au retour. Tant qu'elle attend elle est « en vol » pour la file : la relecture de l'écran ne la recouvre pas,
//  une saisie plus récente attend derrière elle, et le dernier souffle la dépose sur l'appareil si la page se ferme.
//  La base de fusion est celle du moment de la saisie : une relecture faite entre-temps ne fait pas passer le travail
//  d'un collègue pour le mien. Même champ des deux côtés : le conflit se montre, comme toujours.
//  Page rechargée ou fermée pendant la coupure : la saisie ET sa base restent sur l'appareil (24 h, même compte). À la
//  première lecture du plan, la même fusion ; si un champ se contredit, la valeur enregistrée reste et le bandeau nomme les
//  deux (`funklochStreitText`) jusqu'à « Verstanden ».
//  RIEN NE S'OUBLIE AVANT D'ÊTRE PARTI OU D'AVOIR ÉTÉ DIT (relecture COORD4) : semaine illisible ou erreur passagère du
//  serveur → la saisie reste et se réessaie à la lecture suivante ; refus définitif (droit, mois clos, Plansperre) ou plus
//  de 24 h → le bandeau nomme les valeurs, et seulement alors l'appareil les oublie.
// ============================================================
import { konfigAusstehend, schalterAn } from "../data/backendFlag.js"; import { schalterWertGemerkt } from "./schalterKarte.js";
import { istNetzAusfall, istServerPanne } from "./netzAusfall.js"; import { kastenSchluessel, konfliktOrt, materialAnker, planZusammenfuehren, zeilenAnker } from "./planMerge.js";

export const PLAN_FUNKLOCH_SCHALTER = "fix:plan_funkloch_1223";
export function planFunklochAn() { try { return schalterAn(PLAN_FUNKLOCH_SCHALTER) === true; } catch { return false; } }

let anschluss = null;          // { basis(tag), konto(), erledigt(tag, semaine) : le dépôt du dernier souffle s'efface } — posé par planung.js : ce fichier n'importe pas le magasin
const gehalten = new Map();    // semaine → { basis, fach } : la base de fusion du moment de la saisie et son rangement, seulement pendant l'attente
export function planFunklochAnschliessen(a) { anschluss = a; }
/** La base que l'écriture qui a attendu doit employer ; null hors attente (chemin d'hier). */
export function gehalteneBasis(tag) { const h = gehalten.get(String(tag)); return h ? h.basis : null; }

const FACH = "v2:planung:funkloch", TAG_MS = 24 * 60 * 60 * 1000;
const ablage = () => { try { return JSON.parse(localStorage.getItem(FACH) || "{}") || {}; } catch { return {}; } };
const ablegen = (o) => { try { if (Object.keys(o).length) localStorage.setItem(FACH, JSON.stringify(o)); else localStorage.removeItem(FACH); } catch { /* plus de place : le dépôt du dernier souffle reste */ } };
const vergessen = (fach) => { const o = ablage(); if (!o[fach]) return; delete o[fach]; ablegen(o); };
/** La saisie qui attend, sur l'appareil. Hors attente (aucune base tenue) : rien. Appelée aussi par le dernier souffle, avec la plus neuve.
 *  Une case par attente : ni un autre compte, ni une saisie d'une page d'avant ne sont recouverts. */
export function funklochAblegen(tag, woche) {
  const h = gehalten.get(String(tag)); if (!h || !anschluss || !anschluss.packen) return;
  if (h.panne && anschluss.sagen) { try { anschluss.sagen(String(tag), "wartet", anschluss.packen(h.basis), anschluss.packen(woche)); } catch { /* le bandeau ne retient pas la saisie */ } }   // le serveur est en panne, l'appareil est en ligne : personne d'autre ne le dirait
  ablegen({ ...ablage(), [h.fach]: { tag: String(tag), konto: h.konto, am: Date.now(), basis: anschluss.packen(h.basis), meins: anschluss.packen(woche) } });
}
const laeuft = new Set();
// Z3 26.12.2026 (netz:nicht_warten_1226) — LE DERNIER SOUFFLE GARDE AUSSI LA BASE. Mesuré : une case tapée dans un tunnel (« en ligne », rien ne passe), l'app fermée : l'écriture n'avait pas
// encore échoué, donc aucune base n'était tenue ; seule la semaine brute était déposée, et la rouverture la perdait. Ici : la saisie et la base du départ de son écriture, dans la même case que
// pendant une coupure ; elle s'efface quand cette écriture, ou une plus récente, aboutit. À la réouverture : la même fusion (funklochNachholen).
const flug = new Map(), atem = new Map();   // semaine → { basis } de l'écriture en vol ; semaine → { fach, woche, nr } du dernier souffle
export function funklochLetzterAtem(tag, woche) {
  let an = false; try { an = planFunklochAn() && schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { /* éteint */ }
  const t = String(tag); if (!an || !anschluss || !anschluss.packen || gehalten.has(t)) return false;
  const basis = (flug.get(t) || {}).basis || anschluss.basis(tag), konto = anschluss.konto() || null; if (!basis) return false;
  const fach = (atem.get(t) || {}).fach || `${konto || ""}|${t}|${Date.now()}-${++nummer}`;
  ablegen({ ...ablage(), [fach]: { tag: t, konto, am: Date.now(), basis: anschluss.packen(basis), meins: anschluss.packen(woche) } });
  if (!ablage()[fach]) return false;                             // plus de place : la semaine brute, comme hier
  atem.set(t, { fach, woche, nr: ++nummer }); return true;
}
function atemVorbei(t, wert, nr) { const a = atem.get(t); if (a && (a.woche === wert || nr > a.nr)) { atem.delete(t); vergessen(a.fach); } }
/** Après un rechargement : la semaine `tag` vient d'être lue au serveur. Rend « gesendet », « strittig », « abgelehnt », « alt »,
 *  « wartet » (gardée, réessayée à la prochaine lecture) ou null (rien à faire). */
export async function funklochNachholen(tag) {
  if (!planFunklochAn()) { aufKarteWarten(); return null; }
  const t = String(tag); if (!anschluss || !anschluss.nachholen || gehalten.has(t) || laeuft.has(t) || atem.has(t)) return null;
  const konto = anschluss.konto() || null, o = ablage();
  const meine = Object.keys(o).filter((f) => o[f] && o[f].tag === t && o[f].konto === konto).sort((x, y) => o[x].am - o[y].am);
  if (!meine.length) return null;
  laeuft.add(t); let raus = null;
  try { for (const f of meine) { if ((anschluss.konto() || null) !== konto) break; raus = await einNachholen(t, f, o[f]); if (raus === "wartet") break; } }
  finally { laeuft.delete(t); }
  return raus;
}
async function einNachholen(t, fach, e) {
  const sagen = (art, f = null) => { if (anschluss.sagen) anschluss.sagen(t, art, e.basis, e.meins, f); };
  if (!(Date.now() - e.am < TAG_MS)) { sagen("alt"); vergessen(fach); return "alt"; }
  try {
    const r = await anschluss.nachholen(t, e.basis, e.meins);
    if (!r) { sagen("wartet"); return "wartet"; }   // la semaine ne se lit pas : rien n'est parti
    vergessen(fach); clearTimeout(nochmalUhr); nochmalUhr = null; nochmalPause = 5000; return r;
  } catch (f) {
    console.warn("[plan] Funkloch nachholen", f);
    if (istNetzAusfall(f)) return "wartet";          // le bandeau de coupure le dit déjà
    if (!endgueltig(f)) { sagen("wartet", f); if (istServerPanne(f)) spaeterNochmal(); return "wartet"; }
    sagen("abgelehnt", f); vergessen(fach); return "abgelehnt";
  }
}
/** Le serveur a dit non, et le redirait : droit, mois clos, Plansperre. Tout le reste (5xx, délai, collision) est passager. */
const endgueltig = (e) => !!(anschluss && anschluss.endgueltig && anschluss.endgueltig(e));

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** La case se nomme : « Modellingen Hbf, Mo, RE: gesetzt », pas « Mo: „X“ ». */ const FELD = { uhrzeit: "Uhrzeit", kunde: "Kunde", anr: "Auftragsnummer", ln: "LN", lo: "LO", re: "RE", status: "Status", kritisch: "Kritisch", tp: "Treffpunkt", ap: "Ansprechpartner", pnr: "Projektnummer", sap: "SAP", addr: "Adresse", rechnr: "Rechnungsnummer" };
const HAKEN = /\.days\.\d+\.(ln|lo|re)$/, wertAn = (pfad, v) => (!HAKEN.test(pfad) ? wert(v) : v ? "gesetzt" : "nicht gesetzt"), wert = (v) => (v == null || v === "" ? "leer" : typeof v === "object" ? "geändert" : `„${v}“`);
const stelle = (woche, pfad) => { const o = konfliktOrt(pfad), b = o.bi != null && woche && woche.blocks ? woche.blocks[o.bi] : null, name = (b && b.titles && b.titles.find((t) => t)) || ""; return [name, o.d != null ? TAGE[o.d] : "", o.art === "tag" || o.art === "kastenfeld" ? FELD[o.feld] : ""].filter(Boolean).join(", ") || "Wochenplan"; };
const liste = (alle) => alle.slice(0, 3).join(" · ") + (alle.length > 3 ? ` · und ${alle.length - 3} weitere` : "");
/** Ce que le bandeau dit d'une saisie d'avant le rechargement qui contredit ce qui est enregistré. */
export function funklochStreitText(woche, konflikte) {
  return `Während der Unterbrechung hat noch jemand dieselbe Stelle geändert. ${liste(konflikte.map((k) => `${stelle(woche, k.pfad)}: deine Eingabe ${wertAn(k.pfad, k.meins)} wurde nicht übernommen, gespeichert ist ${wertAn(k.pfad, k.server)}`))}. Bitte im Wochenplan prüfen.`;
}
/** Ce que le bandeau dit d'une saisie gardée qui n'est pas partie. `art` : « alt », « abgelehnt » ou « wartet » ; `grund` : la phrase du serveur. */
export function funklochBleibtText(art, basis, meins, grund = "") {
  const m = planZusammenfuehren(basis, meins, basis);
  const was = liste(m.uebernommen.map((p) => (p.startsWith("blocks.+") ? "neuer Kasten" : `${stelle(m.ergebnis, p)}: ${wertAn(p, p.split(".").reduce((x, t) => (x == null ? x : x[t]), m.ergebnis))}`))) || "Wochenplan";
  if (art === "wartet") return `Deine Eingabe aus der Unterbrechung ist noch nicht gespeichert (${was}). Sie bleibt auf diesem Gerät und wird von selbst gesendet, sobald der Server wieder antwortet.`;
  return `Deine Eingabe aus der Unterbrechung wurde nicht gesendet (${was}). ${art === "alt" ? "Sie ist älter als 24 Stunden." : grund} Bitte im Wochenplan prüfen und bei Bedarf neu eintragen.`.replace(/ {2,}/g, " ");
}
/** Le plan vient d'être lu au serveur : tout ce que l'appareil garde encore, une semaine après l'autre, après le rendu. */
export function funklochAlleNachholen() { if (!planFunklochAn()) { aufKarteWarten(); return; } const tags = [...new Set(Object.values(ablage()).map((e) => e && e.tag).filter(Boolean))]; if (tags.length) setTimeout(async () => { for (const t of tags) await funklochNachholen(t); }, 0); }

/** Le plan peut être lu AVANT les interrupteurs (écran de panne à l'ouverture, app_config tombée) : la clé paraît alors éteinte.
 *  S'il reste une saisie sur l'appareil et qu'aucune carte n'est là, on repasse dès qu'elle arrive. Carte lue et clé éteinte : fini. */
let kartenUhr = null;
function aufKarteWarten() {
  if (kartenUhr || !Object.keys(ablage()).length) return;
  try { if (!konfigAusstehend()) return; } catch { return; }
  kartenUhr = setTimeout(() => { kartenUhr = null; funklochAlleNachholen(); }, 3000);
}

/** Le serveur est en panne après un rechargement : aucune lecture ne viendra réessayer toute seule. Une seule horloge, de plus en plus lente. */
let nochmalUhr = null, nochmalPause = 5000;
function spaeterNochmal() {
  if (nochmalUhr) return;
  nochmalUhr = setTimeout(async () => { nochmalUhr = null; nochmalPause = Math.min(60000, nochmalPause * 2); funklochAlleNachholen(); }, nochmalPause);
}

/** Tenue au retour du réseau, ou après `ms` : sans événement « online » (Wi-Fi sans Internet), on réessaie quand même. */
export function netzAbwarten(ms = 5000, fenster = typeof window !== "undefined" ? window : null) {
  return new Promise((fertig) => {
    let t = null; const los = () => { clearTimeout(t); try { fenster && fenster.removeEventListener("online", los); } catch { /* sans fenêtre */ } fertig(); };
    t = setTimeout(los, ms); try { fenster && fenster.addEventListener("online", los); } catch { /* sans fenêtre */ }
  });
}

let nummer = 0;
/** Écrit, et attend le réseau au lieu d'oublier. `sagen(e)` : une seule fois, quand l'appareil se croit en ligne (sinon le bandeau le dit déjà).
 *  `beginnt()` : l'attente commence ; qui attendait la fin de l'écriture (bouton, carte) reprend la main, comme hier après l'échec. */
export async function mitFunkloch(tag, wert, schreiben, { sagen = null, beginnt = null, an = planFunklochAn, warten = netzAbwarten } = {}) {
  if (!an() || !anschluss) return schreiben(tag, wert);   // AUS : comme hier
  const t = String(tag), basis = anschluss.basis(tag), konto = anschluss.konto();
  if (!basis) {   // aucune lecture de confiance (semaine montrée depuis la copie de l'appareil) : pas de fusion possible, donc pas d'envoi seul — la saisie attend l'accord de la personne
    try { return await schreiben(tag, wert); } catch (e) { if ((istNetzAusfall(e) || istServerPanne(e)) && anschluss.ohneBasis && anschluss.konto() === konto) anschluss.ohneBasis(tag, wert); throw e; }
  }
  let gesagt = false, pause = 5000, behalten = false; const nr = ++nummer, vol = { basis }; flug.set(t, vol);
  try {
    for (;;) {
      try { const r = await schreiben(tag, wert); if (anschluss.erledigt) anschluss.erledigt(tag, wert);
        if (gehalten.has(t) && r && r.konflikte && r.konflikte.length && anschluss.konflikte) anschluss.konflikte(tag, r.konflikte);   // une 2e saisie attend souvent derrière : son écriture sans conflit refermait le choix de la 1re, sans un mot
        return r; }
      catch (e) {
        const netz = istNetzAusfall(e), panne = !netz && istServerPanne(e) && !endgueltig(e), h = gehalten.has(t);
        if (anschluss.konto() !== konto) { behalten = true; throw e; }   // un autre compte : jamais rejoué ici, gardé pour le sien
        if (!netz && !panne && !(h && !endgueltig(e))) { if (h && anschluss.sagen) anschluss.sagen(t, "abgelehnt", anschluss.packen(basis), anschluss.packen(wert), e); throw e; }   // un refus du serveur garde son chemin
        if (!h) gehalten.set(t, { basis, konto: konto || null, fach: `${konto || ""}|${t}|${Date.now()}-${++nummer}` });
        gehalten.get(t).panne = panne || gehalten.get(t).panne;
        funklochAblegen(tag, wert); if (beginnt) beginnt();
        if (!gesagt && sagen && !(panne && anschluss.sagen) && !(typeof navigator !== "undefined" && navigator && navigator.onLine === false)) { gesagt = true; sagen(e); }
        await warten(pause); pause = netz ? 5000 : Math.min(60000, pause * 2);
        if (anschluss.konto() !== konto) { behalten = true; throw e; }
      }
    }
  } finally { if (flug.get(t) === vol) flug.delete(t); if (!behalten) atemVorbei(t, wert, nr); const h = gehalten.get(t); if (h) { gehalten.delete(t); if (!behalten) vergessen(h.fach); } }
}

/** A1 23.12 : les cases que `meins` avait changées, chacune avec la valeur enregistrée (planAbgelehntZurueck.js). */
export function funklochStellen(gespeichert, meins) {
  const w = (o, p) => p.split(".").reduce((x, t) => (x == null ? x : x[t]), o);
  return liste(planZusammenfuehren(meins, gespeichert, meins).uebernommen.map((p) => (p.startsWith("blocks.+") ? "Kasten" : `${stelle(gespeichert, p)}: ${wertAn(p, w(gespeichert, p))} statt ${wertAn(p, w(meins, p))}`)));
}
/** A1 23.12 : un conflit resté sans choix quand la page s'est fermée, ou dont la place n'existe plus. */
export function konfliktOhneWahlText(woche, konflikte) {
  return `Noch jemand hat dieselbe Stelle geändert, und die Auswahl blieb offen. ${liste(konflikte.map((k) => `${k.anker && k.anker.name ? [k.anker.name, TAGE[konfliktOrt(k.pfad).d], FELD[konfliktOrt(k.pfad).feld]].filter(Boolean).join(", ") : stelle(woche, k.pfad)}: deine Eingabe ${wertAn(k.pfad, k.meins)} wurde nicht übernommen, gespeichert ist ${wertAn(k.pfad, k.server)}`))}. Bitte im Wochenplan prüfen.`;
}

/** Z3 26.12.2026 (netz:nicht_warten_1226) — MA PROPRE ÉCRITURE ÉTAIT DÉJÀ ARRIVÉE. Mesuré : une position de matériel tapée, l'app fermée pendant une réponse lente ; l'envoi était passé au serveur,
 *  la réouverture rejoue la saisie gardée, et la fusion voit deux ajouts au même endroit : la ligne y était deux fois. Ici, avant la fusion : une ligne (matériel, personne) que je viens d'ajouter
 *  et que le serveur porte déjà à l'identique ne s'ajoute plus. Une ligne différente d'un collègue reste, comme avant. */
export function ohneSchonAngekommene(basis, meins, server) {
  let an = false; try { an = schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { /* éteint */ }
  if (!an || !meins || !Array.isArray(meins.blocks) || !server || !Array.isArray(server.blocks)) return meins;
  const bild = (e) => JSON.stringify(e, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().filter((f) => v[f] != null && v[f] !== "").map((f) => [f, v[f]])) : v));
  const sids = (w) => new Map((w && Array.isArray(w.blocks) ? w.blocks : []).map((b) => [kastenSchluessel(b), b]).filter(([k]) => k)), B = sids(basis), S = sids(server);
  return { ...meins, blocks: meins.blocks.map((m) => {
    const k = kastenSchluessel(m), s = k && S.get(k), b = (k && B.get(k)) || {}; if (!s) return m;
    const raus = { ...m };
    for (const [feld, anker] of [["mat", materialAnker], ["pers", zeilenAnker]]) {
      if (!Array.isArray(m[feld]) || !Array.isArray(s[feld])) continue;
      const alt = new Set((b[feld] || []).map(anker)), da = new Set(s[feld].map(bild));
      raus[feld] = m[feld].filter((e) => { const a = anker(e); return !a || alt.has(a) || !da.has(bild(e)); });   // seulement ce qui est NEUF chez moi : une ligne changée passe par la fusion
    }
    return raus;
  }) };
}
