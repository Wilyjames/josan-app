// ============================================================
//  LE COÛT DU TRAVAIL, PAR CHANTIER, SANS UNE SEULE FICHE DE PAIE.
//
//  13.09.2026. Défaut de CLASSE A mesuré le même jour : sur le MÊME écran, le
//  MÊME jour et le MÊME monde, la ligne « Summe » de « Rentabilität je
//  Baustelle » rendait deux vérités.
//      master        Lohn  88 131,80 €   Kosten  131 181,80 €
//      statistiker   Lohn       0,00 €   Kosten   43 050,00 €
//  Le cahier attend 130 830 € et 30,89 % de marge : le master tombe juste, le
//  statistiker lisait 77 % de marge sur les mêmes chantiers. Une marge fausse
//  des deux tiers, et c'est le chiffre sur lequel une direction décide
//  d'ouvrir ou de fermer un chantier.
//
//  IL N'Y AVAIT PAS D'IMPORT À RÉPARER : IL N'Y EN AVAIT AUCUN. Le coût du
//  travail n'est transporté nulle part. Il est RECALCULÉ à chaque ouverture
//  d'écran, dans le navigateur de celui qui regarde, depuis les taux bruts
//  (`rateFor` → `sd.loehne[maId]`, lib/lohn.js l.725, qui rend 0 sans un mot
//  quand le barème manque). Vérifié le même jour : même la Freigabe d'un mois
//  n'enregistre aucun montant — `state:lohnfreigabe` ne garde que qui a libéré
//  et quand. Le Lohn-Monat affiche 52 631,06 € pour octobre, et ce nombre
//  n'existe plus dès que l'écran se ferme. Deux écrans refaisaient le même
//  calcul depuis la même source brute, et l'un des deux n'avait pas le droit
//  de lire cette source. Il manquait un TRANSPORT.
//
//  POURQUOI PAS SIMPLEMENT OUVRIR LES SALAIRES AU STATISTIKER. Les deux voies
//  directes ont été essayées le 13.09, et chacune ouvre une porte qu'il ne
//  faut pas ouvrir :
//   · lui donner la VUE `loehne` lui donnerait aussi le droit de MODIFIER les
//     salaires — `darfLohnsaetze` (lib/lohnsaetze.js l.128) est la garde
//     d'écriture des taux (l.240) et n'est rien d'autre que cette vue. Il n'y
//     a pas de lecture seule par ce chemin ;
//   · lui donner `lohnsatz.select` ferait arriver TOUS les barèmes dans son
//     navigateur. L'écran ne les montrerait pas, mais le réseau les livrerait,
//     et cela casse l'invariante que la maison tient depuis Q15 (03.09) :
//     « ce que l'écran cache, le réseau le cache aussi ».
//
//  CE QUE CE FICHIER TRANSPORTE, ET CE QU'IL NE TRANSPORTE JAMAIS.
//  Uniquement des sommes par chantier et par période :
//      { "2026-10": { "VT2609-B02 Mannheim": 1072020 } }   (centimes)
//  Jamais un nom, jamais un taux, jamais une heure, jamais un homme. On ne
//  remonte pas d'une somme de chantier à ce que gagne quelqu'un. C'est
//  exactement la frontière tracée par Q15 : « ce que coûte un chantier ce
//  mois-ci » d'un côté, « ce que gagne chaque personne à l'heure » de l'autre.
//  La clé s'appelle donc `state:lohnkosten` À DESSEIN : elle tombe sous le
//  `like 'state:lohn%'` de `app_state_ist_lohn`, donc sous `lohn.select` — la
//  permission du SUIVI, celle que l'Einsatzleitung porte déjà pour piloter.
//  Elle n'est pas nommée au hasard et ne doit pas être renommée sans relire
//  cette phrase : un nom qui échapperait au LIKE la rendrait lisible par tout
//  compte connecté.
//
//  QUI DÉPOSE, QUI LIT. Celui qui a les taux calcule déjà le vrai chiffre :
//  quand il ouvre la rentabilité, il dépose l'agrégat de la période regardée.
//  Celui qui ne les a pas le LIT au lieu de rendre zéro. Aucun geste nouveau
//  pour personne, et le dépôt est idempotent : il n'écrit que si le contenu a
//  bougé, sinon il se tait.
//
//  CE QU'IL NE PRÉTEND PAS ÊTRE. Un agrégat déposé est une PHOTO, pas la
//  vérité vivante : il porte sa date de dépôt. Si personne d'habilité n'a
//  jamais ouvert la période, il n'y a rien — et l'écran doit le dire, car se
//  taire reste préférable à afficher zéro.
// ============================================================
import { sGet, sSet, DEMO, istTeamModus, istVerweigert, istGlobalDemo } from "../../lib/storage.js"; import { schalterAn } from "../../data/backendFlag.js"; import { LUECKE_TEXT, nichtAllesGeladen } from "../../lib/planUngelesen.js"; import { REGEL, vorabRpc } from "../../lib/refusVorab1218.js";   // ST-12 (41)
import { rechteGeladen, rechteAbonnieren, liveRollen, serverSagtNein } from "../../lib/rechteSpeicher.js";
import { torWache, mitWache } from "../../lib/torwache.js"; import { kostenVollAn } from "./kostenVoll1224.js"; import { tt } from "../../i18n.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { sortiereRentabilitaet, periodenKey } from "./logic.js"; import { istKleineGruppe } from "./lohnSichtbarkeit.js"; import { nachLadefenster } from "../../lib/sentinelle.js";   // AUD-D19-G1-004 · ST-12 (41) : periodenKey, voir fin de fichier

export const LOHNKOSTEN_KEY = "state:lohnkosten";
export const LOHNKOSTEN_QK = ["lohnkosten"];

const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const ct = (euros) => Math.round((+euros || 0) * 100);
const eur2 = (c) => Math.round(c) / 100;

/** La forme attendue, sans rien inventer : un objet de périodes, chacune un
 *  objet de chantiers, chacun un entier de centimes. Tout le reste est jeté. */
export function normLohnkosten(roh) {
  const out = {};
  if (!roh || typeof roh !== "object") return out;
  for (const [periode, chantiers] of Object.entries(roh)) {
    if (!chantiers || typeof chantiers !== "object") continue;
    const p = {};
    for (const [b, v] of Object.entries(chantiers)) {
      if (b === "_ts") continue;
      const n = Number(v);
      if (Number.isFinite(n)) p[clean(b)] = Math.round(n);
    }
    if (typeof chantiers._ts === "string") p._ts = chantiers._ts;
    out[clean(periode)] = p;
  }
  return out;
}

// ============================================================
//  22.10.2026 · A17 — CE QUI EST PAYÉ SANS CHANTIER VOYAGE AUSSI, SOUS SON NOM.
//
//  MESURÉ (banc `statistik/__tests__/sim5-a17-kosten-rapprochement.test.js`,
//  fixture de campagne et oracles SOLL-RECALCUL) : 48 400 ct présentés au
//  transport, 32 800 ct arrivés. 15 600 ct perdus en route — exactement les
//  deux journées payées SANS chantier de la fixture (une formation UP et un
//  jour de Büro que la fixture marque `allocation: "CENTRAL"`).
//
//  LA CAUSE ÉTAIT CETTE FONCTION, et elle tenait en une ligne : l'agrégat est
//  indexé PAR CHANTIER, et `if (!b) continue` jetait toute ligne qui n'en
//  porte pas. Or le calcul central (`lohnkostenJeBaustelle`, lohn/logic.js)
//  rend À DESSEIN dans des SEAUX NOMMÉS tout ce qui n'a pas de chantier : les
//  absences payées (décision 29 / n°277 — une absence n'a pas de Baustelle) et
//  le plancher 8 h (volet 4 : l'Aufstockung n'est PAS attribuée par chantier
//  tant que Proprietaire n'a pas tranché). Un seau n'a pas de chantier. Il ne
//  montait donc pas, et le coût de l'entreprise était faux de son montant.
//
//  CE QUI A ÉTÉ TRANCHÉ (CONSIGNES §0 bis, 22.10 22 h 38) : les seaux sont
//  TRANSPORTÉS et MONTRÉS en lignes visibles chez le statistiker, une par
//  seau, comptées dans le total de l'entreprise et dans AUCUNE marge de
//  chantier. Jamais au prorata — ce serait inventer une attribution que deux
//  décisions interdisent. Jamais une clé invisible seule — un chiffre que
//  personne ne voit n'est pas remonté, il est caché.
//
//  LA FORME : une clé RÉSERVÉE par seau, préfixée `#ohneBaustelle:`. Elle ne
//  peut pas collisionner avec un nom de chantier (aucun n'en porte le dièse),
//  elle survit à `normLohnkosten` sans qu'il ait à la connaître, et
//  `mitLohnkosten` ne la posera sur aucune ligne — elle n'est le `baustelle`
//  d'aucune d'elles.
// ============================================================
const SEAU = "#ohneBaustelle:";
/** Les seaux d'un agrégat, dépliés : `[{ schluessel, art, betrag }]` (euros). */
export function seaueVon(agregat) {
  return Object.entries(agregat || {})
    .filter(([k]) => k.startsWith(SEAU))
    .map(([k, v]) => ({ schluessel: k, art: k.slice(SEAU.length), betrag: eur2(v) }))
    .sort((a, b) => a.art.localeCompare(b.art));
}
/** Un chantier, ou un seau ? Les écrans en ont besoin pour ne pas afficher une
 *  clé réservée comme si c'était un chantier. */
export const istSeau = (schluessel) => String(schluessel || "").startsWith(SEAU);
/** 25.12.2026 — was im Lohn einer Baustelle keinen Arbeitgeberanteil trägt (VMA, freie Zuschläge ; lib/beitragsfrei1225.js). Es reist neben der Summe mit, damit ein Profil ohne Sätze dieselben Kosten liest ; es ist IN der Summe schon drin und zählt nie dazu. */
export const FREI = "#ohneBeitrag:";
export const freiOrt = (schluessel) => (String(schluessel || "").startsWith(FREI) ? String(schluessel).slice(FREI.length) : null);

/** L'agrégat d'une période, tel que la rentabilité vient de le calculer.
 *  `zeilen` sont les lignes de `rentabilitaetJeBaustelle` (en euros).
 *  `seaue` est ce que le calcul central tient HORS chantier — `ohneBaustelle`
 *  de `lohnkostenJeBaustelle`, en euros : `{ kategorien, mindest }`. Passé
 *  vide, rien ne change pour les appelants d'avant. */
export function agregatVon(zeilen, seaue = null) {
  const out = {};
  for (const z of zeilen || []) {
    const b = clean(z && z.baustelle);
    if (!b) continue;
    out[b] = (out[b] || 0) + ct(z.lohn); if (ct(z.lohnFrei) > 0) out[FREI + b] = (out[FREI + b] || 0) + ct(z.lohnFrei);
  }
  // Un seau à zéro ne se transporte pas : il n'y a rien à montrer, et une
  // ligne vide à l'écran serait du bruit, pas une information.
  for (const [art, eur] of Object.entries(seaue || {})) {
    const c = ct(eur);
    if (!c) continue;
    out[SEAU + art] = (out[SEAU + art] || 0) + c;
  }
  return out;
}

/** Deux agrégats disent-ils la même chose ? (le `_ts` ne compte pas) */
export function gleich(a, b) {
  const sec = (o) => Object.entries(o || {}).filter(([k]) => k !== "_ts")
    .sort(([x], [y]) => x.localeCompare(y));
  const A = sec(a), B = sec(b);
  if (A.length !== B.length) return false;
  return A.every(([k, v], i) => B[i][0] === k && B[i][1] === v);
}

const _lohnkostenRepositoryRoh = {
  async liste() {
    return normLohnkosten(await sGet(LOHNKOSTEN_KEY, null));
  },

  /** Dépose l'agrégat d'UNE période. N'écrit que si le contenu a changé : un
   *  écran qui s'ouvre dix fois ne doit pas écrire dix fois. Rend ce qui s'est
   *  passé, pour que l'appelant puisse le mesurer au lieu de le croire. */
  async hinterlegen(periodeKey, agregat) {
    const p = clean(periodeKey);
    if (!p) return { geschrieben: false, grund: "keine Periode" };
    // AUD-D19-G1-004 (04.11.2026) : le dépôt d'ouverture partait AVANT tout
    // geste (Sentinelle, famille i : « state:lohnkosten »). Il attend le premier
    // geste ou la fin du chargement — puis relit, et n'écrit que s'il a changé.
    await nachLadefenster();
    const alt = await this.liste();
    if (gleich(alt[p], agregat)) return { geschrieben: false, grund: "unverändert" }; if (vomServer(p, alt[p])) return { geschrieben: false, grund: "vom Server gerechnet" };
    await sSet(LOHNKOSTEN_KEY, { ...alt, [p]: { ...agregat, _ts: new Date().toISOString() } }, { ohneGeste: true });   // R3.5.4 (EXT-25, Zusatz B) : dépôt d'ouverture — refusé, il ne va pas en file (storage.js sSet)
    // 23.09.2026 (Gate Sweep ⑨) — LE DÉPÔT SE DIT. Cet agrégat franchit la
    // frontière de la paie (Q15) : il met les coûts salariaux d'une période à
    // la portée de la Statistik, qui ne lit pas les taux. Une publication
    // de ce genre doit pouvoir se dater — quand, par quelle main, pour
    // combien de chantiers. SANS MONTANT : la ligne du Verlauf se lit plus
    // largement que la paie, et Q15 garde les chiffres de l'autre côté.
    // Rare par construction : seul un agrégat qui a CHANGÉ arrive ici.
    try {
      await logEreignis({ domaene: "statistik", aktion: "lohnkosten_hinterlegt", ref: p,
        vorher: alt[p] ? "vorhanden" : null, nachher: "aktualisiert",
        details: { periode: p, baustellen: Object.keys(agregat).length } });
    } catch (e) { console.warn("[lohnkosten] Verlauf", e); }
    return { geschrieben: true, periode: p, baustellen: Object.keys(agregat).length };
  },
};
// 17.09.2026 — domaine `kosten` (Kosten-Zuordnung), celui de l'ecran qui
// depose cet agregat (StatistikBereich.jsx:320).
// 27.10.2026 R3.3 Inhaber-Entscheid : le dépôt a son PROPRE droit (`schreiben.lohnkosten_ablage` :
// master, chefin, lohn) — plus celui de la Kosten-Zuordnung, qui refusait la rôle lohn.
export const lohnkostenRepository = mitWache(_lohnkostenRepositoryRoh, torWache("lohnkosten_ablage"), { nurLesen: ["liste"], still: ["hinterlegen"] });   // R3.3 P2 : sans le droit, le dépôt d'ouverture ne se tente pas (pas de ligne « zugriff_verweigert » à chaque ouverture)

/** R3.3 Etappe 2 (1) — LE DÉPÔT NE SE TAIT PLUS. Il rend `{ geschrieben, fehler }`
 *  et ne jette jamais : un refus (garde `kosten`, réseau) devient un MOT que
 *  l'écran affiche, au lieu d'un `.catch(() => {})` qui laissait la Statistik
 *  lire « Lohn fehlt » sans que personne sache pourquoi. Aucun droit ne change. */
// R3.4 (28.10.2026, Koordinator) — benannte Ausnahme `lohnkosten_ablage` : der
// Eröffnungs-Dépôt versucht HÖCHSTENS EINMAL je Periode und Seite und Inhalt
// (Hash des Aggregats), auch wenn der Versuch scheiterte — die Rentabilität
// rechnet bei jedem Rendern neu, ein gesperrter PATCH kam sonst immer wieder.
const ABLAGE_VERSUCHT = new Map(); const ABLAGE_ABGELEGT = new Map();   // P058-2 : période → hash de l'agrégat ÉCRIT sur cette page
const ablageHash = (agregat) => JSON.stringify(Object.entries(agregat || {}).filter(([k]) => k !== "_ts").sort(([x], [y]) => x.localeCompare(y)));
export const _ablageVersuchtLeeren = () => { ABLAGE_VERSUCHT.clear(); ABLAGE_ABGELEGT.clear(); ABLAGE_IM_FLUG.clear(); };
// EXT-38 · 28.10.2026 — « statzuord 2× » : la marque ci-dessus ne se pose qu'APRÈS l'écriture ; deux dépôts
// simultanés du même agrégat (l'effet repart quand `roh.res` change d'identité) écrivaient donc deux fois
// (2 × sSet + 2 × Verlauf). Le second attend le premier et reçoit sa réponse.
const ABLAGE_IM_FLUG = new Map();
export function lohnkostenAblegen(periodeKey, agregat) {   // A4 24.12 : une semaine non lue donnait une période trop basse, déposée pour tous
  if (nichtAllesGeladen()) return Promise.resolve({ geschrieben: false, grund: null, fehler: LUECKE_TEXT });
  const p = clean(periodeKey), h = ablageHash(agregat), fl = p && ABLAGE_IM_FLUG.get(p);
  if (fl && fl.h === h) return fl.lauf;
  const lauf = lohnkostenAblegenEinmal(p, h, periodeKey, agregat);
  if (p) { ABLAGE_IM_FLUG.set(p, { h, lauf }); lauf.finally(() => { if (ABLAGE_IM_FLUG.get(p)?.lauf === lauf) ABLAGE_IM_FLUG.delete(p); }); }
  return lauf;
}
// K4-LESEN-LOHN · 29.10.2026 — LESEN SCHREIBT NIE, AUCH NICHT IM STARTFENSTER.
// Gemessen (src/__tests__/k4-lesen-schreibt-nie-lohnkosten.test.js) : master und
// chefin STARTEN auf der Rentabilität ; ist `role_permissions` dann noch nicht
// gelesen, urteilte `torWache("lohnkosten_ablage").still` nach dem Code-Standard
// und der Dépôt schrieb sofort (state:lohnkosten + Verlauf). Im Team-Modus wartet
// er deshalb auf die Tabelle und urteilt erst nach IHR. Kommt sie nicht (Frist,
// Lesefehler, abgemeldet), wird NICHTS geschrieben und nichts als « versucht »
// markiert : der nächste Anstoß fragt neu. Demo und lokaler Modus wie bisher.
export const LOHNKOSTEN_RECHTE_FRIST_MS = 20000;
const rechteDa = (frist) => new Promise((fertig) => {
  if (rechteGeladen()) { fertig(true); return; }
  let weg = () => {};
  const uhr = setTimeout(() => { weg(); fertig(rechteGeladen()); }, frist);
  weg = rechteAbonnieren(() => { if (rechteGeladen()) { clearTimeout(uhr); weg(); fertig(true); } });
});
// K4-LESEN-LOHN · 29.10.2026 — Koordinator 12:55 (#43, Option A, Auflage b) : ein ABGELEHNTER
// Dépôt (403/42501 — Mess-Rundgang mit Schreibwache, Rechte-Entzug) wird nicht bei jeder
// Seitenladung neu versucht. Die Sperre liegt in sessionStorage (überlebt das Neuladen des Tabs),
// je Periode mit dem Hash des Aggregats (Stand) und der Rechte-Signatur (Profil + Träger von
// `schreiben.lohnkosten_ablage` laut Tabelle) : erst ein Stand- oder Rechtewechsel versucht wieder,
// genau einmal. Ohne sessionStorage (Banc, privat) gilt nur die Seiten-Marke darüber.
const SPERRE_KEY = "josan.lohnkosten_ablage.abgelehnt";
const rechteSignatur = () => {
  const a = verlaufAkteur();
  const live = liveRollen("schreiben.lohnkosten_ablage");
  return `${(a && a.drole) || ""}|${live ? [...live].sort().join(",") : "standard"}`;
};
const sperreLesen = () => { try { return (typeof sessionStorage !== "undefined" && JSON.parse(sessionStorage.getItem(SPERRE_KEY) || "{}")) || {}; } catch { return {}; } };
const sperreSchreiben = (m) => { try { if (typeof sessionStorage !== "undefined") sessionStorage.setItem(SPERRE_KEY, JSON.stringify(m)); } catch { /* ohne Platz : nur die Seiten-Marke */ } };
async function lohnkostenAblegenEinmal(p, h, periodeKey, agregat) {
  if (p && ABLAGE_VERSUCHT.get(p) === h) return ABLAGE_ABGELEGT.get(p) === h ? { geschrieben: false, bereitsAbgelegt: true, grund: null, fehler: null } : { geschrieben: false, grund: "auf dieser Seite schon versucht", fehler: null };   // P058-2 : la relance après un succès dit le succès (aucune 2e écriture)
  if (!DEMO && istTeamModus() && !(await rechteDa(LOHNKOSTEN_RECHTE_FRIST_MS))) return { geschrieben: false, grund: "Rechte noch nicht gelesen", fehler: null };
  const sig = rechteSignatur(), alt = p ? sperreLesen()[p] : null;
  if (alt && alt.h === h && alt.sig === sig) { ABLAGE_VERSUCHT.set(p, h); return { geschrieben: false, grund: "abgelehnt — erst nach Stand- oder Rechtewechsel wieder", fehler: null }; }
  try {
    const r = await lohnkostenRepository.hinterlegen(periodeKey, agregat);
    // R3.3 P2 : sauté sans trace (`still`) — l'écran garde son MOT, le motif de la garde.
    if (r && r.still) return { ...r, geschrieben: false, fehler: torWache("lohnkosten_ablage").still("hinterlegen") };
    if (p) { ABLAGE_VERSUCHT.set(p, h); if (r && r.geschrieben) ABLAGE_ABGELEGT.set(p, h); else ABLAGE_ABGELEGT.delete(p); if (alt) { const m = sperreLesen(); delete m[p]; sperreSchreiben(m); } }
    return { ...(r || {}), geschrieben: !!(r && r.geschrieben), fehler: null };
  } catch (e) {
    if (p) { ABLAGE_VERSUCHT.set(p, h); if (istVerweigert(e)) sperreSchreiben({ ...sperreLesen(), [p]: { h, sig } }); }
    return { geschrieben: false, fehler: String((e && e.message) || e) };
  }
}


// ------------------------------------------------------------
//  COMPLÉTER UN RÉSULTAT DE RENTABILITÉ AVEC L'AGRÉGAT DÉPOSÉ.
//
//  Appelé UNIQUEMENT quand le lecteur n'a pas les taux : ses lignes portent
//  alors un coût salarial nul, et tout ce qui en dérive (coûts, bénéfice,
//  marge, « déficitaire ») est faux du même montant. On réinjecte la somme du
//  chantier et l'on refait descendre le calcul comme
//  `rentabilitaetJeBaustelle` le fait lui-même : les euros se dérivent des
//  centimes, jamais l'inverse, sinon deux arrondis finissent par se
//  contredire.
//
//  Une ligne dont le chantier n'est PAS dans l'agrégat n'est pas touchée et
//  reste comptée comme manquante : un agrégat partiel ne doit pas pouvoir se
//  faire passer pour un agrégat complet.
// ------------------------------------------------------------
export function mitLohnkosten(res, agregat) {
  if (!res || !agregat) return { res, ergaenzt: 0, fehlend: 0 };
  let ergaenzt = 0, fehlend = 0;
  const neu = (res.zeilen || []).map((z) => {
    const lohnCt = agregat[clean(z.baustelle)] ?? (z.anzahl === 0 ? 0 : undefined);   // 24.12.2026 : aucune Schicht dans la période (seulement un coût) : le Lohn est 0, il ne manque pas
    if (!Number.isFinite(lohnCt)) { fehlend++; return teilAblageEhrlichAn() ? { ...z, lohnkostenFehlen: true } : z; }   // G15 Teil-Ablage (statistik:teil_ablage_ehrlich_1122, fin de fichier) : AN, la ligne se dit « Lohnkosten fehlen » ; AUS, intacte
    ergaenzt++; const { lohnFrei: _weg, ...ohne } = z, freiCt = agregat[FREI + clean(z.baustelle)]; z = freiCt > 0 ? { ...ohne, lohnFrei: eur2(freiCt) } : ohne;
    const c = z._ct || {};
    const deltaCt = lohnCt - (c.lohn || 0);
    if (deltaCt === 0) return z;
    const kostenCt = (c.kosten || 0) + deltaCt;
    const gewinnCt = (c.erloes || 0) - kostenCt;
    return { ...z,
      lohn: eur2(lohnCt), kosten: eur2(kostenCt), gewinn: eur2(gewinnCt),
      marge: c.erloes > 0 ? Math.round((gewinnCt / c.erloes) * 1000) / 10 : null,
      defizit: c.erloes > 0 && gewinnCt < 0, kleineGruppe: istKleineGruppe(z.personen, lohnCt),   // mod-statistik 6 (11.11.2026) : C7 — l'avertissement « Kleine Gruppe » se recalcule avec le Lohn posé (il était jugé sur un Lohn à 0)
      // ============================================================
      //  BUGS-947 · S192-1 — `erloesFehlt` SURVIVAIT À SON PROPRE CALCUL.
      //
      //  Cette fonction recalcule `kosten`, `gewinn`, `marge` et `defizit`
      //  après avoir posé le vrai Lohn — mais recopiait `erloesFehlt` tel
      //  quel. Or ce drapeau dit « ce chantier a des coûts et AUCUN Erlös »
      //  (`logic.js` : `erloesCt === 0 && kostenCt > 0`). Un chantier dont
      //  les SEULS coûts arrivent par le Lohn (agrégat du serveur) en avait
      //  zéro au premier calcul : `erloesFehlt` valait false, et il le
      //  restait après qu'on lui ait ajouté sa masse salariale. L'écran ne
      //  signalait donc pas la facture manquante du chantier le plus
      //  coûteux — exactement celui qu'il faut voir.
      //
      //  Même formule, même autorité qu'en amont : on la relit, on ne
      //  l'invente pas.
      // ============================================================
      erloesFehlt: (c.erloes || 0) === 0 && kostenCt > 0,
      _ct: { ...c, lohn: lohnCt, kosten: kostenCt, gewinn: gewinnCt } };
  });
  // R3.3 : les Gewinne viennent de changer — le tri choisi se refait sur eux
  // (sinon « Defizit zuerst » montrait l'ordre calculé avec un Lohn à zéro).
  const zeilen = res.sortBy ? sortiereRentabilitaet(neu, res.sortBy) : neu;
  const s = zeilen.reduce((a, z) => {
    const c = z._ct || {};
    return { lohn: a.lohn + (c.lohn || 0), kosten: a.kosten + (c.kosten || 0),
      erloes: a.erloes + (c.erloes || 0), gewinn: a.gewinn + (c.gewinn || 0) };
  }, { lohn: 0, kosten: 0, erloes: 0, gewinn: 0 });
  // ------------------------------------------------------------
  //  A17 — LES SEAUX ENTRENT DANS LE TOTAL DE L'ENTREPRISE, ET SUR AUCUNE
  //  LIGNE DE CHANTIER. C'est la décision du §0 bis, mot pour mot : « dans le
  //  total entreprise et dans AUCUNE marge de chantier ».
  //  Ils ne touchent donc ni `zeilen` (aucune n'a pour `baustelle` une clé
  //  réservée) ni les marges par chantier ; ils s'ajoutent au coût et se
  //  retranchent du résultat de la maison, et `summe.seaue` les NOMME pour
  //  que l'écran les montre un par un.
  // ------------------------------------------------------------
  const seaue = seaueVon(agregat);
  const seauCt = seaue.reduce((a, x) => a + ct(x.betrag), 0);
  // S192-1 : et le COMPTE du bandeau se recompte, comme `defizitaer` juste
  // en dessous. `res.summe.erloesFehlt` restait celui d'avant le Lohn.
  const erloesFehlt = zeilen.filter((z) => z.erloesFehlt).length;
  return {
    res: { ...res, zeilen,
      summe: { ...res.summe,
        lohn: eur2(s.lohn + seauCt), kosten: eur2(s.kosten + seauCt),
        gewinn: eur2(s.gewinn - seauCt),
        marge: s.erloes > 0 ? Math.round(((s.gewinn - seauCt) / s.erloes) * 1000) / 10 : null,
        defizitaer: zeilen.filter((z) => z.defizit).length,
        erloesFehlt,
        // Les seaux, nommés, pour que l'écran en fasse une ligne chacun.
        seaue, seaueSumme: eur2(seauCt),
        // Σ par chantier SEULE, sans les seaux : le rapprochement a besoin des
        // deux nombres, et un écran qui les additionne doit pouvoir les séparer.
        kostenJeBaustelle: eur2(s.kosten) } },
    ergaenzt, fehlend, seaue,
  };
}

// ============================================================
//  ST-12 (train 41, C2b Statistik) — LE LOHN PAR CHANTIER, CALCULÉ PAR LE SERVEUR.
//  Interrupteur `statistik:lohnkosten_server` (fiche docs/schalter/statistik-lohnkosten-server.md).
//  Code neuf en FIN de fichier : ce fichier est cité par numéro de ligne (gate-sweep).
//
//  La fonction serveur `lohnkosten_je_baustelle(p_monat text, p_demo boolean)` (SQL rédigé par M1.a3-sql,
//  posé et numéroté par M4 ; droit `personalkosten.select`) rend, pour UN mois, une ligne par chantier :
//  `{ baustelle, summe_ct }` (centimes, jamais une fiche, jamais un nom). Zéro ligne = « ? » : le mois n'est
//  pas mesuré, l'écran dit « nicht gemessen » — jamais zéro. Un refus du serveur REMONTE (il ne devient
//  pas « zéro ligne » : un refus et un mois sans données ne disent pas la même chose).
//
//  AUS (défaut) : la clé `state:lohnkosten` (agrégat déposé par celui qui a les taux), comme avant.
//  EIN (« an »), en mode équipe : pour chaque MOIS regardé, l'agrégat du serveur remplace celui de la clé ;
//  les autres périodes (semaines, année) gardent la clé. Hors mode équipe : rien ne change.
// ============================================================
export const LOHNKOSTEN_SERVER_SCHALTER = "statistik:lohnkosten_server";
export function lohnkostenServerAn() { try { return schalterAn(LOHNKOSTEN_SERVER_SCHALTER) && istTeamModus(); } catch { return false; } }

/** Les mois (YYYY-MM) des périodes « monat » regardées, sans doublon, triés. */
export function serverMonate(perioden) {
  const out = new Set();
  for (const p of perioden || []) {
    if (!p || p.periode !== "monat") continue;
    const k = periodenKey(p.anker instanceof Date ? p.anker.toISOString() : p.anker, "monat");
    if (k && /^\d{4}-(0[1-9]|1[0-2])$/.test(k)) out.add(k);
  }
  return [...out].sort();
}

/** Les lignes du serveur → l'agrégat d'un mois (chantier → centimes). Zéro ligne utilisable → null (« ? »). */
export function serverZeilenAgregat(zeilen) {
  const out = {};
  for (const r of zeilen || []) {
    const b = clean(r && r.baustelle);
    const n = r && r.summe_ct != null ? Number(r.summe_ct) : NaN;
    if (!b || !Number.isFinite(n)) continue;
    out[b] = (out[b] || 0) + Math.round(n); if (typeof r.stand === "string" && r.stand) out._ts = r.stand;
  }
  return Object.keys(out).length ? out : null;
}

/** La lecture des écrans : AUS → la clé ; EIN → la clé, et pour chaque mois l'agrégat du serveur à la place.
 *  `rpc` : pour le banc (sinon le client Supabase). */
export async function lohnkostenLaden(monate = [], { rpc = null, an = lohnkostenServerAn() } = {}) {
  const basis = await lohnkostenRepository.liste();
  const liste = (monate || []).filter((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || "")));
  if (!an || !liste.length) return basis;
  // C2-ROLLEN16 23.12. : sans personalkosten.select ni lohn.select le serveur répond 403, un appel par mois. Même refus, sans l'appel.
  const ich = verlaufAkteur(), profile = ich ? [ich.drole, ...(Array.isArray(ich.droles) ? ich.droles : [])].filter(Boolean) : [];
  if (profile.length && serverSagtNein(["personalkosten.select", "lohn.select"], profile)) throw new Error("lohnkosten_je_baustelle: " + tt("Keine Berechtigung"));
  const rufe = rpc || (async (name, args) => (await import("../../supabase.js")).supabase.rpc(name, args));
  const out = { ...basis }, antworten = await Promise.all(liste.map((m) => vorabRpc("lohnkosten_je_baustelle", REGEL.LOHNKOSTEN, () => rufe("lohnkosten_je_baustelle", { p_monat: m, p_demo: !!istGlobalDemo() }), { warten: true })));   // les mois ensemble (23.12.2026) : l'un derrière l'autre, six mois attendaient six fois le réseau
  for (const [i, m] of liste.entries()) {
    const { data, error } = antworten[i];
    if (error) throw new Error("lohnkosten_je_baustelle: " + (error.vorab ? tt("Keine Berechtigung") : error.message || String(error)));
    const ag = serverZeilenAgregat(data);
    if (ag) out[m] = ag; else delete out[m];   // « ? » : pas d'agrégat déposé qui parlerait à la place du serveur
  }
  return out;
}

// ============================================================
//  T41 · P1 P33 (= ST-03, QCM A4 du propriétaire, 30.10.2026) — « Archivage du
//  coût salarial : a) Automatiquement, pour toutes les périodes, à la clôture
//  du mois de paie ». Source feat/qcm-los-a1 @3074351c06, part A4, réécrite sur
//  le gel. Couloir LE-a (lohnein), repris par M1.a3-sql (M5).
//
//  Jusqu'ici l'agrégat ne se déposait que si quelqu'un d'habilité OUVRAIT la
//  rentabilité de la période : un mois que personne n'avait regardé restait
//  sans photo, et le Statistiker y lisait « ? ». Sous l'interrupteur, la
//  clôture du Lohn-Monat (MonatsAbschluss) dépose elle-même :
//    · le MOIS clos (`AAAA-MM`) ;
//    · l'ANNÉE (`AAAA`), de janvier jusqu'au mois clos.
//  Le chiffre vient du calcul CENTRAL (`lohnkostenJeBaustelle`, lohn/logic.js),
//  fourni par l'appelant qui tient les taux, et passe par la MÊME porte
//  (`lohnkostenAblegen` : garde, idempotence, Verlauf). Jamais un nom, jamais
//  un taux : des sommes par chantier.
//  INTERRUPTEUR : read_from["abschluss:lohnkosten_beim_abschluss"] = "an".
//  AUS (standard) : `lohnkostenBeimAbschluss` ne calcule rien et ne dépose
//  rien — la clôture est celle d'aujourd'hui.
// ============================================================
export const LOHNKOSTEN_BEIM_ABSCHLUSS_SCHALTER = "abschluss:lohnkosten_beim_abschluss";
export function lohnkostenBeimAbschlussAn() { try { return schalterAn(LOHNKOSTEN_BEIM_ABSCHLUSS_SCHALTER); } catch { return false; } }

/** `lohnkostenJeBaustelle(...)` → agrégat `{ chantier: centimes, seaux }`. */
export function lohnkostenAgregatVon(jeBaustelle) {
  const r = jeBaustelle || {};
  const zeilen = Object.values(r.baustellen || {}).map((g) => ({ baustelle: g && g.baustelle, lohn: g && g.gesamt }));
  const o = r.ohneBaustelle || {};
  return agregatVon(zeilen, { kategorien: o.kategorien || 0, mindest: o.mindest || 0 });
}

/** Les périodes que la clôture d'un mois dépose : le mois, puis l'année
 *  jusqu'à lui. `[{ key, vonMonat, bisMonat }]`. Un mois illisible : rien. */
export function abschlussPerioden(monat) {
  const m = clean(monat);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return [];
  const jahr = m.slice(0, 4);
  return [{ key: m, vonMonat: m, bisMonat: m }, { key: jahr, vonMonat: jahr + "-01", bisMonat: m }];
}

/** Le dépôt de la clôture. Relecture paie (NON, 15.11.2026) : le dépôt est
 *  CELUI DE LA RENTABILITÉ, rien d'autre. `rechne({ vonMonat, bisMonat,
 *  periode, anker })` rend le résultat de la rentabilité de la période
 *  (`{ res, lohnSeaue, lohnDatenFehlen }`, voir `abschlussRechnerFuer`) ; le
 *  dépôt est `abschlussAgregat` de ce résultat. Un résultat sans les seaux de
 *  l'entreprise (ancienne forme, sources non lues) ne dépose RIEN. L'année est
 *  l'année de la rentabilité (`jahr`, même plage), pas « janvier → mois clos ».
 *  Ne jette jamais : la clôture est faite, le dépôt se DIT s'il échoue. AUS :
 *  `[]`, sans appeler `rechne`. */
export async function lohnkostenBeimAbschluss(monat, rechne) {
  if (!lohnkostenBeimAbschlussAn() || typeof rechne !== "function") return [];
  const ergebnisse = [];
  const anker = `${clean(monat)}-15`;
  for (const p of abschlussPerioden(monat)) {
    try {
      const erg = await rechne({ vonMonat: p.vonMonat, bisMonat: p.bisMonat, periode: p.key.length === 4 ? "jahr" : "monat", anker });
      const agregat = abschlussAgregat(erg);
      if (!agregat) { ergebnisse.push({ key: p.key, geschrieben: false, fehler: null, leer: true, ...(erg && erg.lohnSeaue ? {} : { ohneSeaue: true }) }); continue; }
      const r = await lohnkostenAblegen(p.key, agregat);
      ergebnisse.push({ key: p.key, geschrieben: !!(r && r.geschrieben), fehler: (r && r.fehler) || null });
    } catch (e) { ergebnisse.push({ key: p.key, geschrieben: false, fehler: String((e && e.message) || e) }); }
  }
  return ergebnisse;
}

/** Les absences payées d'une SPANNE de mois, pour le seau `kategorien` :
 *  `fuer(monat)` est la coupe d'un mois (Map nom → liste) que le Lohn-Monat
 *  tient déjà ; on les met bout à bout, mois après mois. */
export function kategorienSpanne(fuer, vonMonat, bisMonat) {
  const out = new Map();
  if (typeof fuer !== "function") return out;
  const [vj, vm] = String(vonMonat || "").split("-").map(Number), [bj, bm] = String(bisMonat || "").split("-").map(Number);
  if (!vj || !vm || !bj || !bm) return out;
  for (let j = vj, m = vm; j < bj || (j === bj && m <= bm); m === 12 ? (j++, m = 1) : m++) {
    const map = fuer(`${j}-${String(m).padStart(2, "0")}`);
    for (const [name, kats] of (map instanceof Map ? map : [])) out.set(name, [...(out.get(name) || []), ...(kats || [])]);
  }
  return out;
}

/** Relecture paie (15.11.2026) : l'agrégat de la clôture, par la RÈGLE DE LA
 *  RENTABILITÉ (StatistikBereich.jsx, dépôt de `useRentabilitaet`) :
 *  `agregatVon(res.zeilen, lohnSeaue)`. Rien (`null`) si le Lohn manque, si
 *  les seaux de l'entreprise n'ont pas été calculés (Büro, AZK, absences : un
 *  agrégat partiel ne se dépose pas), ou s'il n'y a aucune ligne. */
export function abschlussAgregat(erg) {
  if (!erg || erg.lohnDatenFehlen || !erg.lohnSeaue || !erg.res || !(erg.res.zeilen || []).length) return null;
  const a = agregatVon(erg.res.zeilen, erg.lohnSeaue);
  return Object.keys(a).length ? a : null;
}

/** Le calcul que le Lohn-Monat passe à la clôture : LA RENTABILITÉ de la
 *  période, avec les MÊMES entrées que la Statistik (buildGeld → rentabilité →
 *  porte de la paie → seaux de l'entreprise, firmenkosten.js mitFirmenSeaue).
 *  Les sources (Statistik, Büro, AZK, Anträge, Schulungen, Sonderfälle) se
 *  lisent AU PREMIER APPEL, donc seulement à une clôture sous l'interrupteur
 *  EIN : AUS ne lit rien de plus. Sources illisibles : le calcul jette, la
 *  clôture le dit et ne dépose rien. `lesen` : pour le banc. */
export function abschlussRechnerFuer({ data, fin = null, fuelwk = undefined, rechnreg = null, ist = {}, befund = null, konfig = null, statusMap = null, lesen = {} } = {}) {
  let vorrat = null;
  const laden = () => vorrat || (vorrat = (async () => {
    const [{ buildGeld }, F, { lohnPforte }, H, Q] = await Promise.all([import("../../lib/geld.js"), import("./firmenkosten.js"),
      import("./lohnPforte.js"), lesen.statistik ? null : import("./hooks.js"), lesen.quellen ? null : import("./firmenQuellen.js")]);
    const [st, quellen] = await Promise.all([lesen.statistik ? lesen.statistik() : H.statistikDatenLaden(), lesen.quellen ? lesen.quellen() : Q.firmenQuellenLesen()]);
    if (!quellen) throw new Error("Quellen der Firmenkosten nicht gelesen");
    const lohnZaehlt = konfig ? lohnPforte(konfig, statusMap) : null;
    return { F, st: st || {}, quellen, geld: buildGeld(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt }) };
  })());
  return async ({ periode, anker }) => {
    const { F, st, quellen, geld } = await laden();
    const res = F.rentabilitaetGesamt({ geld, st, periode, anker });
    const lohnDatenFehlen = F.lohnDatenFehlenIn(geld, res);
    const { lohnSeaue } = F.mitFirmenSeaue(res, { geld, sd: (data && data.stammdaten) || {}, quellen, lohnDatenFehlen, periode, anker, ist, befund });
    return { res, lohnSeaue, lohnDatenFehlen };
  };
}

// ============================================================
//  G15 « TEIL-ABLAGE » (M3, nuit 22.11.2026 ; anciens lots n°676 / n°674) —
//  UNE MARGE SANS LOHNKOSTEN N'EST PAS UNE MARGE.
//  Interrupteur read_from["statistik:teil_ablage_ehrlich_1122"] (fiche
//  docs/schalter/statistik-teil-ablage-ehrlich-1122.md). Code neuf en FIN de
//  fichier (ce fichier est cité par numéro de ligne) ; une seule ligne
//  remplacée plus haut, dans `mitLohnkosten`.
//
//  Lecteur sans taux, agrégat déposé PARTIEL : la ligne d'un chantier absent
//  de l'agrégat gardait Lohn 0 — Kosten trop bas, Gewinn et Marge trop hauts,
//  et la Summe avec eux ; seul le compteur « ohne hinterlegte Lohnkosten » le
//  disait. AN : `mitLohnkosten` marque la ligne `lohnkostenFehlen` ; la passe
//  `lohnkostenFehlenAusSumme`, posée par les lecteurs APRÈS tout ce qui
//  recalcule encore la Summe (seaux de l'entreprise, marge sur factures), met
//  Gewinn/Marge de la ligne à null (« — ») et la SORT des totaux Gewinn/Marge
//  (et de « Baustellen im Minus »). La ligne reste dans le tableau, nommée
//  dans `summe.lohnkostenFehlen` ; Erlös et Kosten de la maison ne bougent
//  pas (le Lohn inconnu n'est pas inventé). AUS : rien n'est marqué, la passe
//  rend le MÊME objet. Le calcul de la paie n'est pas touché.
// ============================================================
export const TEIL_ABLAGE_EHRLICH_SCHALTER = "statistik:teil_ablage_ehrlich_1122";
export const LOHNKOSTEN_FEHLEN_WORT = "Lohnkosten fehlen";
export function teilAblageEhrlichAn() { try { return schalterAn(TEIL_ABLAGE_EHRLICH_SCHALTER); } catch { return false; } }

/** La passe finale des totaux. Idempotente : une ligne déjà sortie (Gewinn null) ne se retranche pas deux fois. */
export function lohnkostenFehlenAusSumme(res) {
  if (!res || !Array.isArray(res.zeilen) || !res.summe || !teilAblageEhrlichAn()) return res;
  const offen = res.zeilen.filter((z) => z && z.lohnkostenFehlen && (z.gewinn != null || z.marge != null || z.defizit));
  if (!offen.length) return res;
  const alle = res.zeilen.filter((z) => z && z.lohnkostenFehlen);
  const gCt = offen.reduce((a, z) => a + ct(z.gewinn), 0);
  const zeilen = res.zeilen.map((z) => (z && z.lohnkostenFehlen ? { ...z, gewinn: null, marge: null, defizit: false } : z));
  const s = res.summe;
  const gewinnCt = ct(s.gewinn) - gCt;
  const basisCt = ct(s.erloes) - alle.reduce((a, z) => a + ct(z.erloes), 0);
  return { ...res, zeilen, summe: { ...s,
    gewinn: eur2(gewinnCt), marge: basisCt > 0 ? Math.round((gewinnCt / basisCt) * 1000) / 10 : null,
    defizitaer: zeilen.filter((z) => z && z.defizit).length,
    lohnkostenFehlen: { anzahl: alle.length, baustellen: alle.map((z) => z.baustelle),
      erloes: eur2(alle.reduce((a, z) => a + ct(z.erloes), 0)), kostenOhneLohn: eur2(alle.reduce((a, z) => a + ct(z.kosten), 0)) } } };
}

// ============================================================
//  24.12.2026 (COORD, 18:38) — L'ÉCRAN N'ÉCRASE PLUS LA SOMME DU SERVEUR. Le serveur refait chaque semaine, mois, trimestre et année au moins une fois par
//  jour (20261224009200) ; un écran ouvert depuis hier calculait avec d'anciennes données et déposait par-dessus. Clé `statistik:kosten_voll_1224` : une somme
//  de moins de 26 heures reste. Plus vieille : le serveur est arrêté, l'écran dépose comme avant. Le jour seul (« 2026-12-24 ») n'est jamais fait par le serveur.
// ============================================================
export function vomServer(periode, eintrag, jetzt = Date.now()) {
  if (!kostenVollAn() || !istTeamModus() || /^\d{4}-\d{2}-\d{2}$/.test(periode)) return false;
  const t = eintrag && Date.parse(eintrag._ts); return Number.isFinite(t) && jetzt - t < 26 * 3600e3;
}
