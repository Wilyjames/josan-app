// ============================================================
//  LAUF 4 · LE BANC · DE L'EINGABE AUX ARGUMENTS DE LA PORTE (Wortlaut 540).
//
//  Un geste dit ce que l'utilisateur saisit (`eingabe` : « B05, 13:00-19:00,
//  bestätigt »), pas les arguments de la porte (un `schichtKey`, un `snap`,
//  un id de pièce). Entre les deux, l'écran fait un travail : il retrouve la
//  Schicht dans la semaine, l'entrée du Büro dans la liste, la demande dans
//  la boîte. Ce module fait ce même travail, porte par porte, avec les
//  fonctions de l'app (weekEinsaetze, schnappschuss, wochenBauen du monde) et
//  sans en recopier une.
//
//  TROIS FAÇONS D'ÉCRIRE UN EINGABE, dans cet ordre :
//    1. `eingabe.aufruf` : la liste des arguments, telle quelle. Les chaînes
//       « {{ma:m03.name}} », « {{ma:m03.id}} », « {{baustelle:B05.name}} »,
//       « {{akteur.name}} », « {{akteur.drole}} », « {{tag}} », « {{woche}} »
//       y sont remplacées par leur valeur du monde. C'est la voie de toute
//       porte qui n'a pas d'adaptateur ci-dessous ;
//    2. un ADAPTATEUR de la porte (table AUFRUFER) : il lit l'eingabe
//       sémantique et le monde, et rend les arguments, ou dit que le monde ne
//       porte pas l'objet (`{ monde: "…" }`, classe M du comparateur), ou
//       rend le geste au lot qui l'a écrit (`{ unspielbar: "…" }`) quand
//       l'eingabe ne DIT PAS ce que la porte exige : un geste qui écrit
//       « km: nach Tacho » ne nomme pas de relevé, et le banc n'en invente
//       pas un. Les deux issues ne se confondent pas : « monde » dit qu'une
//       chose manque au monde, « unspielbar » qu'une chose manque au GESTE ;
//    3. sinon : la porte reçoit l'eingabe comme unique argument objet (la
//       forme de la plupart des portes de la maison), et la preuve le dit
//       (`modus: "objet"`).
//
//  Un adaptateur peut rendre un `vorlauf` : les portes que l'écran appelle
//  AVANT celle du bouton dans le même geste (créer la semaine avant d'y
//  poser un Kasten), jouées sous la même session et nommées dans la preuve.
//
//  Les adaptateurs connus, avec leur eingabe :
//    planungRepository.writeWeekZusammengefuehrt | writeWeek   (« Schicht setzen »)
//      { maId, baustelle, datum?, von, bis, funktion }
//    bestaetigungRepository.antwort
//      { baustelle, datum?, schicht?: "HH:MM-HH:MM", antwort: bestaetigt|abgelehnt|pendeln, grund?, maId? }
//    bestaetigungRepository.zuruecknehmen      { datum?, maId?, grund }
//    durchfuehrungRepository.setzen
//      { maId, baustelle, datum?, status, grundId?, notiz? }
//    bueroRepository.eintragen                 { maId, datum?, von, bis, notiz? }
//    bueroRepository.pruefen                   { maId, datum? }
//    bueroRepository.pruefungAufheben          { maId, datum?, grund }
//    bueroRepository.loeschen                  { maId, datum?, grund }
//    sonstigeAntraegeRepository.antragLoeschen { maId?, typ, grund }
//    fahrgemeinschaftenRepository.bestaetigen  { baustelle, datum?, abfahrtZeit, fahrer, mitfahrer[], kennzeichen?, treffpunkt? }
//    sonstigeAntraegeRepository.antragStellen  { typ, betrag, grund?, id?, maId? }
//    sonstigeAntraegeRepository.antragBearbeiten { maId, typ, status, notiz? }
//  `datum` vaut par défaut le jour du geste ; `maId` celui de l'acteur quand
//  c'est un Mitarbeiter.
// ============================================================
import { isoDay, weekTagFor, dayDate } from "../../../../src/lib/dates.js";
import { weekEinsaetze, schnappschuss } from "../../../../src/lib/woche.js";
import { bestaetigungRepository } from "../../../../src/modules/bestaetigung/repository.js";
import { wochenStatus, faelligeVon, alleSchichtenVon } from "../../../../src/modules/bestaetigung/logic.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { materialRepository } from "../../../../src/modules/material/repository.js";
import { kraftstoffRepository } from "../../../../src/modules/kraftstoff/repository.js";
import { fuhrparkRepository } from "../../../../src/modules/fuhrpark/repository.js";
import { chatRepository } from "../../../../src/modules/chat/repository.js";
import { schichtKonvId, direktKonvId } from "../../../../src/modules/chat/logic.js";
import { ABWESENHEIT_KEY } from "../../../../src/modules/abwesenheit/repository.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../../../src/modules/fahrgemeinschaft/repository.js";
import { koordinationRepository } from "../../../../src/modules/koordination/repository.js";
import { sSet, MEM } from "../../../../src/lib/storage.js";
import { baustelleName, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { wochenBauen } from "../../../../src/__tests__/vt2609/welt/kalender.js";

const D = (iso) => new Date(`${iso}T00:00:00`);
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
/** Le tag de semaine du plan (« 23.11-29.11.2026 ») d'une date. */
export const wocheVon = (iso) => weekTagFor(montagVon(iso));

/** Le Mitarbeiter d'un eingabe : `maId` écrit, sinon l'acteur s'il en est un. */
function maDes(eingabe, ctx) {
  const id = (eingabe && eingabe.maId) || (ctx.akteur && ctx.akteur.maId);
  return id ? maVon(id) : null;
}
const datumDes = (eingabe, ctx) => (eingabe && eingabe.datum) || ctx.tag;

/** Le véhicule qu'un Kennzeichen nomme, ou { monde }. */
async function fahrzeugFinden(kennzeichen) {
  const k = String(kennzeichen || "").trim();
  if (!k) return { monde: "Fuhrpark : le geste ne nomme pas le véhicule" };
  const nackt = (x) => String(x || "").replace(/[\s-]/g, "").toLowerCase();
  const { fahrzeuge = [] } = await fuhrparkRepository.uebersicht();
  const f = fahrzeuge.find((x) => x.kennzeichen === k)
    || fahrzeuge.find((x) => nackt(x.kennzeichen) === nackt(k))
    || fahrzeuge.find((x) => x.id === k);
  return f ? { f } : { monde: `aucun véhicule « ${k} » au parc` };
}

/** Le fil que le geste nomme : le groupe d'une Schicht, ou le privé A ↔ B.
 *  Les deux ids viennent des fonctions de l'app (chat/logic.js:38 et :43). */
async function konversationFinden(name, ctx) {
  const n = String(name || "").trim();
  if (!n) return { unspielbar: "Chat : le geste ne nomme pas la conversation" };
  // « M07 ↔ M14 » : un privé, assis sur le fil de groupe de la Schicht commune.
  const paar = n.split(/[↔<>-]{1,2}/).map((x) => x.trim()).filter(Boolean);
  const beide = paar.length === 2 ? paar.map(maVon) : null;
  if (beide && beide.every(Boolean)) {
    const g = await gruppenFaden({ maId: beide[0].id, datum: ctx.tag }, ctx);
    if (g.monde) return g;
    return { konvId: direktKonvId(g.konvId, beide[0].name, beide[1].name), privat: beide };
  }
  // « Schicht B06 2026-11-26 06:00-18:00 » : le groupe de CETTE Schicht.
  const b = n.match(/\b(B\d{2})\b/);
  const d = n.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const u = n.match(/\b(\d{2}:\d{2}-\d{2}:\d{2})\b/);
  if (!b) return { unspielbar: `Chat : « ${n} » ne nomme ni un chantier ni deux hommes` };
  return gruppenFaden({ maId: (ctx.akteur.maId || null), baustelle: b[1],
    datum: (d && d[1]) || ctx.tag, schicht: u ? u[1] : null }, ctx);
}

/** Le fil de groupe de la Schicht que ces repères désignent, ou { monde }. */
async function gruppenFaden({ maId, baustelle = null, datum, schicht = null }) {
  const r = await einsatzFinden({ maId, baustelle, datum, schicht });
  if (r.monde) return r;
  const tag = wocheVon(datum);
  const week = await wocheLesen(tag);
  return { konvId: schichtKonvId(week.tag, r.e.block, r.e.tag), einsatz: r.e };
}

/** LE message de l'acteur dans le fil que le geste nomme par son genre
 *  (« gruppe », « privat ») — ce que l'écran a sous le pouce. */
async function meineNachricht(genre, ctx) {
  const g = String(genre || "").toLowerCase();
  const ma = ctx.akteur.maId ? maVon(ctx.akteur.maId) : null;
  if (!ma) return { monde: "Chat : l'acteur n'est pas un Mitarbeiter du monde" };
  const faden = await gruppenFaden({ maId: ma.id, datum: ctx.tag }, ctx);
  if (faden.monde) return faden;
  const meines = async (id) => {
    const liste = await chatRepository.nachrichten(id);
    return (liste || []).filter((m) => m && m.vonName === ma.name && !m.zurueckgenommen);
  };
  if (g === "gruppe" || g === "groupe") {
    const meine = await meines(faden.konvId);
    if (!meine.length) return { monde: `aucun message de ${ma.name} dans le fil de groupe` };
    return { konvId: faden.konvId, nachricht: meine[meine.length - 1], michId: ma.id };
  }
  if (g === "privat" || g === "direkt") {
    // Le geste ne nomme pas l'autre : le MONDE le dit. Les privés de cette
    // Schicht sont les fils `d_<fil de groupe>_…` (chat/logic.js:43) ; celui
    // de l'acteur est celui où il a parlé.
    const privat = Object.keys(MEM).filter((k) => k.startsWith(`chat:konv:d_${faden.konvId}_`))
      .map((k) => k.slice("chat:konv:".length));
    for (const id of privat) {
      const meine = await meines(id);
      if (meine.length) return { konvId: id, nachricht: meine[meine.length - 1], michId: ma.id };
    }
    return { monde: `aucun message privé de ${ma.name} sur le fil de cette Schicht` };
  }
  return { unspielbar: `Chat : « ${genre} » ne nomme ni le fil de groupe ni un privé` };
}

/** La semaine telle que l'app la relit, ou null. */
async function wocheLesen(tag, basis = false) {
  return planungRepository.readWeek(tag, { basis });
}

/** L'Einsatz d'un homme, à un chantier, un jour (et à une heure si elle est dite). */
export async function einsatzFinden({ maId, baustelle, datum, schicht = null }) {
  const ma = maVon(maId);
  // Un id absent se NOMME comme absent : « undefined » imprimé tel quel a
  // empoisonné le registre de la Seitenabdeckung (quittance 3, audit-schirm-rendu).
  if (!ma) return { monde: maId === undefined || maId === null || maId === ""
    ? "aucun maId dans le geste : le monde ne peut pas etre interroge"
    : `aucun Mitarbeiter « ${maId} » dans le monde` };
  const tag = wocheVon(datum);
  const week = await wocheLesen(tag);
  if (!week) return { monde: `la semaine ${tag} n'existe pas au plan` };
  const bName = baustelle ? baustelleName(baustelle) : null;
  // 12.10.2026 — LA SCHICHT COMME LE GESTE L'ÉCRIT. Les jours de perturbation
  // nomment la Schicht avec sa date devant (« 26.11.2026 13:00-19:00 »), comme
  // la carte de l'écran la titre ; l'horaire que le plan porte est le seul
  // « HH:MM-HH:MM ». On ne compare donc que cette part, et un geste qui écrit
  // l'horaire seul passe comme avant.
  const uhr = (String(schicht || "").match(/\d{2}:\d{2}-\d{2}:\d{2}/) || [null])[0];
  const treffer = weekEinsaetze(week).filter((e) => {
    const d = dayDate(week.monday, e.tag);
    return d && isoDay(d) === datum && e.name === ma.name
      && (!bName || e.baustelle === bName) && (!uhr || e.uhrzeit === uhr);
  });
  if (!treffer.length) return { monde: `aucune Schicht de ${ma.name}${bName ? ` à ${bName}` : ""} le ${datum}${uhr ? ` (${uhr})` : ""} au plan` };
  if (treffer.length > 1) return { monde: `${treffer.length} Schichten de ${ma.name} le ${datum} : le geste doit dire baustelle et schicht` };
  return { e: treffer[0], week, tag, ma, alle: weekEinsaetze(week).filter((x) => x.name === ma.name) };
}

const sKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ------------------------------------------------------------
//  Les gabarits de « eingabe.aufruf »
// ------------------------------------------------------------
export function gabaritAufloesen(x, ctx) {
  if (Array.isArray(x)) return x.map((v) => gabaritAufloesen(v, ctx));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, gabaritAufloesen(v, ctx)]));
  if (typeof x !== "string" || !x.includes("{{")) return x;
  const wert = (ausdruck) => {
    const [kopf, feld] = ausdruck.trim().split(".");
    if (kopf === "tag") return ctx.tag;
    if (kopf === "woche") return wocheVon(ctx.tag);
    if (kopf === "akteur") return ctx.akteur && ctx.akteur[feld];
    const [art, id] = kopf.split(":");
    if (art === "ma") { const m = maVon(id); return m && m[feld || "id"]; }
    if (art === "baustelle") return feld === "name" || !feld ? baustelleName(id) : null;
    throw new Error(`gabarit inconnu : {{${ausdruck}}}`);
  };
  const ganz = x.match(/^\{\{([^}]+)\}\}$/);
  if (ganz) return wert(ganz[1]);
  return x.replace(/\{\{([^}]+)\}\}/g, (_, a) => String(wert(a)));
}

// ------------------------------------------------------------
//  LA SIGNATURE DE LA PORTE, QUAND AUCUN ADAPTATEUR NE PARLE (12.10.2026)
// ------------------------------------------------------------
//  La plupart des portes de la maison prennent UN objet (`async eintragen({
//  maId, datum, … })`) : le joueur leur passe l'eingabe, et c'est juste.
//  Mais une famille entière prend ses arguments UN PAR UN — `monatSchliessen(
//  monat, akteur, rolle, schreibRechte)` (lohn/buero.js:582),
//  `globalDemoAktivieren(akteur, rolle)` (demo/global.js:62). Leur passer un
//  seul objet laisse tous les autres paramètres vides, et la porte refuse en
//  disant « Rolle fehlt » ou « Nur der Administrator (Master) darf das » —
//  un refus que le banc fabriquait lui-même, et qui ne dit RIEN de l'app.
//
//  Le joueur lit donc la SIGNATURE de la fonction qu'il tient (son texte, pas
//  une table recopiée) et remplit chaque paramètre PAR SON NOM : ce que le
//  geste saisit vient de l'eingabe, ce que la session porte vient de la
//  session — exactement le partage que les crochets de l'app font
//  (modules/kraftstoff/hooks.js:183-184, `fn({ bearbeiter, rolle,
//  schreibRechte, ...args })`).
//
//  DEUX PRUDENCES, parce qu'une règle générale ne doit rien casser :
//    · la règle ne s'applique que si TOUS les paramètres sont nommables (un
//      nom simple, et une valeur connue de l'eingabe ou de la session) ;
//      sinon le joueur garde le passage par objet, qui vaut pour le reste ;
//    · pour les sept champs de SESSION, la session l'emporte sur l'eingabe :
//      à l'écran, « qui fait ceci » et « avec quel droit » ne viennent JAMAIS
//      du formulaire. Un geste qui écrit `akteur: "p-rolle-lohn"` nomme un
//      compte là où l'écran passe un homme ; le banc joue l'homme, et le
//      compte reste au compte rendu comme un défaut du geste.
// ------------------------------------------------------------
const SITZUNGSFELD = {
  akteur: (ctx) => ctx.akteur.name,
  wer: (ctx) => ctx.akteur.name,
  bearbeiter: (ctx) => ctx.akteur.name,
  name: (ctx) => ctx.akteur.name,
  rolle: (ctx) => ctx.akteur.drole,
  drole: (ctx) => ctx.akteur.drole,
  schreibRechte: () => null,
};

/** Les noms des paramètres d'une fonction, ou null si l'un n'est pas un nom
 *  simple (un paramètre déstructuré, un reste `...`, une valeur par défaut
 *  qui contient une virgule). */
export function parameterNamen(fn) {
  const txt = String(fn);
  const auf = txt.indexOf("(");
  if (auf < 0) return null;
  let tiefe = 0; let ende = -1;
  for (let i = auf; i < txt.length; i++) {
    const c = txt[i];
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (!tiefe) { ende = i; break; } }
  }
  if (ende < 0) return null;
  const inner = txt.slice(auf + 1, ende).trim();
  if (!inner) return [];
  const teile = [];
  let t = 0; let kopf = 0;
  for (let i = 0; i <= inner.length; i++) {
    const c = inner[i];
    if (c === "{" || c === "[" || c === "(") t++;
    else if (c === "}" || c === "]" || c === ")") t--;
    if (i === inner.length || (c === "," && !t)) { teile.push(inner.slice(kopf, i)); kopf = i + 1; }
  }
  const namen = [];
  for (const brut of teile) {
    const nom = brut.split("=")[0].trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(nom)) return null;
    namen.push(nom);
  }
  return namen;
}

// ------------------------------------------------------------
//  LA SESSION DANS L'OBJET QU'ON PASSE (12.10.2026, phase C)
// ------------------------------------------------------------
//  Les portes qui prennent UN objet attendent souvent, dans ce même objet, ce
//  que la session fournit : `lohnRepository.freigeben({ …, akteur, drole })`
//  (lohn/repository.js:542), `abschlussRepository.schliessen({ …, akteur,
//  rolle })` (abschluss/repository.js:197). Un eingabe ne porte pas ces
//  champs — à l'écran ils ne viennent jamais du formulaire : le crochet les
//  place devant la saisie (`fn({ bearbeiter, rolle, schreibRechte, ...args })`,
//  kraftstoff/hooks.js:184). Sans eux la porte refusait « Rolle fehlt », un
//  refus que le banc fabriquait lui-même.
//
//  LE SENS DE LA RÈGLE, et pourquoi elle est plus VRAIE et non plus laxiste :
//  plusieurs gardes de droit se TAISENT quand le rôle est absent
//  (`entscheidungsRechtFehler`, kraftstoff/repository.js:262 : « rolle == null
//  → null »). Un banc qui ne nomme pas le rôle joue donc sous une règle plus
//  LARGE que l'app, où la session le nomme toujours. En le nommant, le banc
//  rend ces gardes actives, comme à l'écran.
//
//  La prudence : on n'AJOUTE que ce que le geste ne dit pas, et seulement ces
//  champs-là ; aucune donnée métier n'est inventée, et un geste qui écrit son
//  acteur garde le sien.
// ------------------------------------------------------------
const SITZUNG_IM_OBJEKT = Object.freeze(["akteur", "drole", "rolle", "schreibRechte"]);

// ------------------------------------------------------------
//  L'IDENTITÉ, SOUS LES DEUX NOMS QUE LA MAISON EMPLOIE (12.10.2026)
// ------------------------------------------------------------
//  Mesure des 28 jours : 76 gestes jouables se font refuser par une porte qui
//  dit « un champ manque » alors que le geste le NOMME, sous l'autre nom de la
//  maison. « Mitarbeiter ist Pflicht » quand le geste écrit `mitarbeiter: "M03"`
//  et que la porte lit `maId` ou `name` ; « Fahrzeug wählen » quand le geste
//  écrit `fahrzeug: "F-VT 2601"` et que la porte lit `fahrzeugId` ; « Thema ist
//  Pflicht » quand le geste écrit `titel`.
//
//  La règle n'AJOUTE que des synonymes d'IDENTITÉ, et seulement quand le geste
//  ne porte pas déjà le nom attendu : aucune valeur n'est remplacée, aucun
//  chiffre n'est inventé, et un geste qui nomme son champ garde le sien. Les
//  paires sont celles que la mesure a trouvées, pas une liste par précaution :
//  un synonyme qui n'a pas été VU en manque n'entre pas dans la table.
// ------------------------------------------------------------
const IDENTITAET = Object.freeze([
  // L'homme : « mitarbeiter », « empfaengerId » → son id, son nom.
  { quellen: ["maId", "mitarbeiter", "empfaengerId", "maName"], ziele: ["maId", "name", "maName", "mitarbeiterId"],
    wert: (v) => { const m = maVon(v); return m ? { maId: m.id, mitarbeiterId: m.id, name: m.name, maName: m.name } : null; } },
  // Le sujet d'une formation ou d'une pièce : « titel » ↔ « thema ».
  { quellen: ["thema", "titel", "betreff"], ziele: ["thema", "titel"],
    wert: (v) => (v ? { thema: v, titel: v } : null) },
]);

function mitSitzung(x, ctx) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return x;
  const out = { ...x };
  for (const k of SITZUNG_IM_OBJEKT) {
    if (Object.prototype.hasOwnProperty.call(out, k)) continue;
    out[k] = k === "akteur" ? ctx.akteur.name : k === "schreibRechte" ? null : ctx.akteur.drole;
  }
  for (const regel of IDENTITAET) {
    const quelle = regel.quellen.find((q) => out[q] != null && out[q] !== "");
    if (!quelle) continue;
    const werte = regel.wert(out[quelle]);
    if (!werte) continue;
    for (const ziel of regel.ziele) {
      if (out[ziel] == null || out[ziel] === "") out[ziel] = werte[ziel] ?? out[ziel];
    }
  }
  // Le véhicule : « fahrzeug », « kennzeichen » → son id, lu au parc. La
  // lecture est asynchrone : elle se fait dans l'adaptateur par défaut.
  return out;
}

/** L'id du véhicule qu'un objet nomme par son Kennzeichen, ajouté s'il manque. */
async function mitFahrzeug(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return x;
  const nenner = x.fahrzeug || x.kennzeichen || null;
  if (!nenner || x.fahrzeugId) return x;
  const f = await fahrzeugFinden(nenner);
  return f.monde ? x : { ...x, fahrzeugId: f.f.id };
}

/** Les arguments positionnels d'une porte, ou null si sa signature ne se
 *  remplit pas entièrement (le joueur garde alors le passage par objet). */
export function argumenteNachSignatur(fn, eingabe, ctx) {
  const namen = parameterNamen(fn);
  if (!namen || namen.length < 2) return null;
  const args = [];
  for (const n of namen) {
    if (SITZUNGSFELD[n]) { args.push(SITZUNGSFELD[n](ctx)); continue; }
    if (Object.prototype.hasOwnProperty.call(eingabe, n)) { args.push(gabaritAufloesen(eingabe[n], ctx)); continue; }
    return null;
  }
  return args;
}

// ------------------------------------------------------------
//  Les adaptateurs
// ------------------------------------------------------------
async function schichtSetzen(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return { monde: !eingabe || eingabe.maId === undefined || eingabe.maId === null || eingabe.maId === ""
    ? "Schicht setzen : eingabe.maId absent du geste (forme V3 brute ? le joueur attend maId)"
    : `Schicht setzen : aucun Mitarbeiter « ${eingabe.maId} »` };
  const datum = datumDes(eingabe, ctx);
  const s = { datum, maId: ma.id, baustelle: eingabe.baustelle, von: eingabe.von, bis: eingabe.bis, funktion: eingabe.funktion };
  // Le Kasten du monde : wochenBauen (kalender.js) le bâtit pour UNE Schicht.
  const frisch = wochenBauen([s]);
  const tag = frisch.index[0];
  const neu = frisch.wochen.get(tag);
  const index = (await planungRepository.listWeeks()) || [];
  const bName = baustelleName(s.baustelle);
  const d = (D(datum).getDay() + 6) % 7;
  // UNE SEMAINE NEUVE NAÎT COMME À L'ÉCRAN : `addWeek` (src/legacy/App.jsx:2561)
  // écrit l'index puis la semaine vide par `writeWeek` (persistAll, :2249-2253),
  // et seulement ensuite le Kasten passe par la porte du bouton. C'est le
  // « vorlauf » du geste, joué sous la même session.
  let vorlauf = null;
  let alt = null;
  if (!index.includes(tag)) {
    const leer = { tag, monday: neu.monday, blocks: [] };
    vorlauf = [
      { tor: "planungRepository.writeIndex", args: [[...index, tag]] },
      { tor: "planungRepository.writeWeek", args: [tag, leer] },
    ];
    alt = leer;
  } else alt = await wocheLesen(tag, true);
  const week = structuredClone(alt || { tag, monday: neu.monday, blocks: [] });
  // Le Kasten de ce chantier et de cet homme dans la semaine, s'il existe déjà.
  const bi = (week.blocks || []).findIndex((b) => b && (b.titles || []).includes(bName)
    && (b.pers || []).some((p) => (p.perDay || []).some((pd) => pd && pd.maId === ma.id)));
  if (bi < 0) week.blocks = [...(week.blocks || []), neu.blocks[0]];
  else {
    const b = week.blocks[bi];
    const sid = b.days[d] && b.days[d].sid;
    b.titles[d] = neu.blocks[0].titles[d];
    // La cellule garde son identité (`sid`) : l'écran modifie une cellule, il ne la recrée pas.
    b.days[d] = sid ? { ...neu.blocks[0].days[d], sid } : neu.blocks[0].days[d];
    b.pers[0].perDay[d] = neu.blocks[0].pers[0].perDay[d];
  }
  return { args: [tag, week], vorlauf, objekt: { woche: tag, baustelle: bName, maId: ma.id, datum, neueWoche: !!vorlauf } };
}

async function antwort(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return { monde: "Bestätigung : aucun Mitarbeiter désigné" };
  const f = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle, datum: datumDes(eingabe, ctx), schicht: eingabe.schicht || null });
  if (f.monde) return f;
  const status = eingabe.antwort || eingabe.status;
  const arg = {
    tag: f.tag, name: f.e.name, schichtKey: sKey(f.e), status,
    snap: schnappschuss(f.e, f.week.monday), quelle: eingabe.quelle || "app",
    alleSchichten: f.alle.map(sKey), baustelle: f.e.baustelle,
  };
  if (eingabe.grund !== undefined) arg.grund = eingabe.grund;
  if (eingabe.stellvertretend) { arg.stellvertretend = true; arg.erfasstVon = ctx.akteur.name; }
  return { args: [arg], objekt: { woche: f.tag, schichtKey: arg.schichtKey, name: f.e.name } };
}

async function zuruecknehmen(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return { monde: "Rücknahme : aucun Mitarbeiter désigné" };
  return { args: [wocheVon(datumDes(eingabe, ctx)), ma.name, eingabe.grund], objekt: { name: ma.name } };
}

async function durchfuehrung(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return { monde: "Durchführung : aucun Mitarbeiter désigné" };
  const datum = datumDes(eingabe, ctx);
  const f = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle, datum, schicht: eingabe.schicht || null });
  if (f.monde) return f;
  return {
    args: [{
      tag: f.tag, name: f.e.name, maId: ma.id, schichtKey: sKey(f.e), status: eingabe.status || "durchgefuehrt",
      grundId: eingabe.grundId, notiz: eingabe.notiz, akteur: ctx.akteur.name, rolle: ctx.akteur.drole,
      baustelle: f.e.baustelle, schichtDatum: datum,
    }],
    objekt: { woche: f.tag, schichtKey: sKey(f.e), name: f.e.name },
  };
}

async function bueroEintrag(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return { monde: "Büro : aucun Mitarbeiter désigné" };
  const datum = datumDes(eingabe, ctx);
  const e = (await bueroRepository.liste()).find((x) => x.maId === ma.id && x.datum === datum
    && (!eingabe.von || x.von === eingabe.von));
  return e ? { e, ma, datum } : { monde: `aucune entrée Büro de ${ma.name} le ${datum}` };
}

export const AUFRUFER = {
  "planungRepository.writeWeekZusammengefuehrt": schichtSetzen,
  "planungRepository.writeWeek": schichtSetzen,
  "bestaetigungRepository.antwort": antwort,
  "bestaetigungRepository.zuruecknehmen": zuruecknehmen,
  "durchfuehrungRepository.setzen": durchfuehrung,
  "bueroRepository.eintragen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Büro : aucun Mitarbeiter désigné" };
    return {
      args: [{ maId: ma.id, datum: datumDes(eingabe, ctx), von: eingabe.von, bis: eingabe.bis,
        stunden: eingabe.stunden ?? null, notiz: eingabe.notiz ?? "", akteur: ctx.akteur.name }],
      objekt: { maId: ma.id },
    };
  },
  "bueroRepository.pruefen": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return r.monde ? r : { args: [r.e.id, ctx.akteur.name], objekt: { id: r.e.id } };
  },
  "bueroRepository.pruefungAufheben": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return r.monde ? r : { args: [r.e.id, eingabe.grund, ctx.akteur.name, ctx.akteur.drole], objekt: { id: r.e.id } };
  },
  "bueroRepository.loeschen": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return r.monde ? r : { args: [r.e.id, ctx.akteur.name, eingabe.grund, ctx.akteur.drole], objekt: { id: r.e.id } };
  },
  "sonstigeAntraegeRepository.antragLoeschen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Antrag : aucun Mitarbeiter désigné" };
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const seine = antraege.filter((a) => a.mitarbeiterId === ma.id && a.typ === eingabe.typ);
    if (!seine.length) return { monde: `aucune demande « ${eingabe.typ} » de ${ma.name}` };
    return { args: [seine[seine.length - 1].id, eingabe.grund], objekt: { id: seine[seine.length - 1].id } };
  },
  // LA FAHRGEMEINSCHAFT CONFIRMÉE. Le geste nomme les gens comme l'écran les
  // montre (« M03 », « M05 ») ; la porte veut des objets, et sa garde le dit :
  // `fgFehler` (modules/fahrgemeinschaft/logic.js:1390) exige `fahrer.name` ou
  // `fahrer.maId`, et au moins un Mitfahrer. L'adaptateur fait cette
  // traduction, comme l'écran la fait : rien d'inventé, les noms viennent du
  // monde (`maVon`).
  "fahrgemeinschaftenRepository.bestaetigen": async (eingabe, ctx) => {
    const personne = (x) => {
      const m = maVon(x);
      return m ? { maId: m.id, name: m.name } : { maId: null, name: String(x || "") };
    };
    const fahrer = eingabe.fahrer ? personne(eingabe.fahrer) : null;
    if (!fahrer || (!fahrer.maId && !fahrer.name)) return { monde: "Fahrgemeinschaft : aucun conducteur nommé par le geste" };
    const mit = [].concat(eingabe.mitfahrer || []).map(personne);
    if (!mit.length) return { monde: "Fahrgemeinschaft : aucun Mitfahrer nommé par le geste" };
    const daten = {
      datum: datumDes(eingabe, ctx), baustelle: baustelleName(eingabe.baustelle),
      fahrer, mitfahrer: mit,
      abfahrt: eingabe.abfahrtZeit || eingabe.uhrzeit || null,
      uhrzeit: eingabe.abfahrtZeit || eingabe.uhrzeit || null,
      kennzeichen: eingabe.kennzeichen || null, treffpunkt: eingabe.treffpunkt || null,
    };
    return { args: [daten, ctx.akteur.name], objekt: { baustelle: daten.baustelle, datum: daten.datum, fahrer: fahrer.name } };
  },

  // ============================================================
  //  LES ONZE ADAPTATEURS DU 12.10.2026 (instruction des 87 FAIL du 26.11)
  //
  //  Chacun fait le travail que l'ÉCRAN fait entre la saisie et la porte, et
  //  rien d'autre : il retrouve dans le monde l'objet que le geste nomme comme
  //  l'utilisateur le voit (un article par son nom, une Anfrage par son
  //  numéro, un véhicule par son Kennzeichen, un message par son fil), et il
  //  porte les champs que la SESSION fournit à l'écran (`bearbeiter`, `rolle`,
  //  la clef d'envoi du brouillon). Aucun chiffre, aucun relevé, aucun titre
  //  n'est inventé : ce que le geste ne dit pas, l'adaptateur le rend au lot
  //  qui l'a écrit (`unspielbar`).
  // ============================================================

  // ① LE MATÉRIEL SORTI PAR QR. Le geste nomme l'article comme l'étiquette le
  //    montre (« VT2609 Absperrmaterial ») ; la porte veut son id
  //    (material/repository.js:696, « Artikel nicht gefunden »). L'écran du
  //    comptoir fait la même lecture : `uebersicht().inventar`, par le nom.
  "materialRepository.bewegungBuchen": async (eingabe, ctx) => {
    const name = String(eingabe.artikel || eingabe.name || "").trim();
    if (!name) return { unspielbar: "Material : le geste ne nomme pas l'article" };
    const { inventar = [] } = await materialRepository.uebersicht();
    const a = inventar.find((x) => x.name === name)
      || inventar.find((x) => String(x.name || "").toLowerCase() === name.toLowerCase());
    if (!a) return { monde: `aucun article « ${name} » à l'inventaire` };
    const ma = eingabe.empfaengerId ? maVon(eingabe.empfaengerId) : null;
    const daten = { artikelId: a.id, typ: eingabe.typ, baustelle: baustelleName(eingabe.baustelle),
      menge: eingabe.menge, wer: ctx.akteur.name,
      empfaenger: eingabe.empfaenger || (ma && ma.name) || null,
      empfaengerId: (ma && ma.id) || eingabe.empfaengerId || null,
      uebergabeArt: eingabe.uebergabeArt || null, zustand: eingabe.zustand || null,
      notiz: eingabe.notiz || null };
    // `empfaengerGeplant` est ce que l'ÉCRAN sait du plan, pas une donnée du
    // geste : on le LIT du plan, comme l'écran, au lieu de l'affirmer.
    if (daten.typ === "ausgabe" && daten.empfaengerId) {
      const e = await einsatzFinden({ maId: daten.empfaengerId, baustelle: eingabe.baustelle,
        datum: datumDes(eingabe, ctx) });
      daten.empfaengerGeplant = !e.monde;
      if (e.monde && eingabe.abweichungGrund) daten.abweichungGrund = eingabe.abweichungGrund;
    }
    return { args: [daten], objekt: { artikelId: a.id, artikel: a.name, typ: daten.typ } };
  },

  // ② LA FREIGABE D'UNE ANFRAGE DE CARBURANT. Le geste la nomme « nr 1 »,
  //    comme le Leitstand l'affiche ; la porte veut son id
  //    (kraftstoff/repository.js:1044). Le numéro se relit dans la
  //    désignation que la demande porte (« … · Anfrage 1 · … »), et la
  //    session fournit `bearbeiter` et `rolle` (hooks.js:183-184).
  "kraftstoffRepository.annehmen": async (eingabe, ctx) => {
    const nr = String(eingabe.anfrage || "").match(/(\d+)/);
    if (!nr) return { unspielbar: "Kraftstoff : le geste ne nomme pas la demande par son numéro" };
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : null;
    const { anfragen = [] } = await kraftstoffRepository.uebersicht(ma ? ma.id : null);
    const marke = new RegExp(`Anfrage\\s+${nr[1]}(?!\\d)`);
    const a = anfragen.find((x) => marke.test(String(x.grund || x.bezeichnung || ""))
      && (!ma || x.maId === ma.id || x.name === ma.name));
    if (!a) return { monde: `aucune Anfrage « nr ${nr[1]} »${ma ? ` de ${ma.name}` : ""} au monde` };
    return { args: [{ anfrageId: a.id, betragFreigegeben: eingabe.betragFreigegeben,
      notiz: eingabe.notiz, bearbeiter: ctx.akteur.name, rolle: ctx.akteur.drole }],
      objekt: { anfrageId: a.id, nr: nr[1] } };
  },

  // ③ LA DEMANDE DE CARBURANT DÉPOSÉE. La porte d'idempotence existe
  //    (kraftstoff/repository.js:538-540, « même clientRequestId → rien de
  //    ré-appliqué »), mais la façade frappe une clef NEUVE quand l'appelant
  //    n'en donne aucune (l.2330) : sans clef, un second envoi entre comme une
  //    demande neuve. L'écran, lui, garde SA clef dans le brouillon
  //    (components/KraftstoffAnfrage.jsx:56, localStorage). Le banc fait de
  //    même : la clef est celle du GESTE, donc la même au double clic et au
  //    rejeu — c'est ce que le pouce de l'utilisateur présente deux fois.
  "kraftstoffRepository.einreichen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Kraftstoff : aucun Mitarbeiter désigné" };
    const b = (eingabe.schicht && eingabe.schicht.baustelle) || eingabe.baustelle || null;
    return { args: [{
      ...eingabe, maId: ma.id, maName: ma.name, name: ma.name,
      besonderheit: eingabe.besonderheit === undefined ? true : eingabe.besonderheit,
      schichtInfo: eingabe.schichtInfo || (b ? { baustelle: baustelleName(b) } : undefined),
      clientRequestId: eingabe.clientRequestId || `banc:${ctx.geste.id}`,
    }], objekt: { maId: ma.id, grund: eingabe.grund || null } };
  },

  // ④ L'ABSENCE DÉPOSÉE. La porte exige une KENNUNG (abwesenheit/repository.js:98,
  //    « Antrag ohne Kennung ») et l'UNIQUE écrivain de sa clef (`schreibe`) :
  //    l'écran lui donne les deux. L'id est celui du geste — stable, donc le
  //    rejeu retombe sur `doppelt` au lieu de fabriquer une seconde absence.
  "abwesenheitTor.erfassen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Abwesenheit : aucun Mitarbeiter désigné" };
    const von = eingabe.von || eingabe.datum || ctx.tag;
    const bis = eingabe.bis || von;
    const neu = { id: `banc-${ctx.geste.id}`, typ: eingabe.typ, name: ma.name,
      mitarbeiterId: ma.id, von, bis, status: "beantragt",
      grund: eingabe.grund || eingabe.titel || eingabe.thema || null,
      createdAt: new Date(ctx.geste.uhr).toISOString() };
    if (eingabe.ohneAu) neu.ohneAu = true;
    const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
    return { args: [{ neu, schreibe }], objekt: { id: neu.id, typ: neu.typ } };
  },

  // ⑤ ET ⑥ LE FUHRPARK. Le geste nomme le véhicule par son Kennzeichen, comme
  //    la carte du parc l'affiche ; la porte veut son id
  //    (fuhrpark/repository.js:296, « Fahrzeug nicht gefunden »).
  "fuhrparkRepository.zuordnen": async (eingabe, ctx) => {
    const f = await fahrzeugFinden(eingabe.fahrzeug);
    if (f.monde) return f;
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : null;
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.mitarbeiter} » dans le monde` };
    return { args: [{ fahrzeugId: f.f.id, mitarbeiterId: ma.id, mitarbeiterName: ma.name,
      akteur: ctx.akteur.name, rolle: ctx.akteur.drole }],
      objekt: { fahrzeugId: f.f.id, maId: ma.id } };
  },
  "fuhrparkRepository.protokollAnlegen": async (eingabe, ctx) => {
    const f = await fahrzeugFinden(eingabe.fahrzeug);
    if (f.monde) return f;
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : null;
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.mitarbeiter} » dans le monde` };
    // Le relevé du compteur est un CHIFFRE, lu sur le tableau de bord
    // (fuhrpark/logic.js:952). « nach Tacho » n'en est pas un, et le banc
    // n'invente pas un kilométrage : le geste retourne à son lot.
    const km = typeof eingabe.km === "number" ? eingabe.km : Number(String(eingabe.km || "").replace(",", "."));
    if (!(km >= 0)) return { unspielbar: `le geste écrit « km: ${eingabe.km} » : il ne nomme pas le relevé du compteur, et le banc n'en invente pas un` };
    const ART = { uebergabe: "uebernahme", uebernahme: "uebernahme", rueckgabe: "rueckgabe" };
    const art = ART[String(eingabe.art || "").toLowerCase()];
    if (!art) return { unspielbar: `« art: ${eingabe.art} » n'est ni une Übernahme ni une Rückgabe (fuhrpark/logic.js:950)` };
    return { args: [{ fahrzeugId: f.f.id, maId: ma.id, maName: ma.name, art, km,
      zustand: eingabe.zustand || null, tank: eingabe.tank || null,
      bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: `banc-${ctx.geste.id}`, akteur: ctx.akteur.name }],
      objekt: { fahrzeugId: f.f.id, art } };
  },

  // ⑦ ⑧ ⑨ LE CHAT. Trois portes, un même travail d'écran : retrouver le FIL
  //    que le geste nomme (le groupe d'une Schicht, ou le privé entre deux
  //    hommes), puis, pour une reprise, LE message de l'acteur dans ce fil.
  //    `senden(konvId, msg)` prend deux arguments positionnels
  //    (chat/repository.js:140) : passé en un seul objet, `msg` était vide et
  //    la porte rendait `{ leer: true }` — rien n'était envoyé.
  "chatRepository.senden": async (eingabe, ctx) => {
    const k = await konversationFinden(eingabe.konversation, ctx);
    if (k.monde || k.unspielbar) return k;
    const ma = ctx.akteur.maId ? maVon(ctx.akteur.maId) : null;
    return { args: [k.konvId, { text: eingabe.text, vonName: ctx.akteur.name,
      vonId: (ma && ma.id) || null, vonRolle: ctx.akteur.drole,
      dateiName: eingabe.datei || null,
      // La clef d'envoi du brouillon (chat/logic.js:505) : le même geste
      // rejoué retombe sur le même message, il n'en pose pas un second.
      sendeSchluessel: `banc:${ctx.geste.id}` }],
      objekt: { konvId: k.konvId } };
  },
  "chatRepository.nachrichtBearbeiten": async (eingabe, ctx) => {
    const m = await meineNachricht(eingabe.nachricht, ctx);
    if (m.monde || m.unspielbar) return m;
    return { args: [m.konvId, m.nachricht.id, { text: eingabe.text, michId: m.michId,
      jetzt: new Date(ctx.geste.uhr).getTime() }],
      objekt: { konvId: m.konvId, nachrichtId: m.nachricht.id } };
  },
  "chatRepository.nachrichtZuruecknehmen": async (eingabe, ctx) => {
    const m = await meineNachricht(eingabe.nachricht, ctx);
    if (m.monde || m.unspielbar) return m;
    return { args: [m.konvId, m.nachricht.id, { michId: m.michId,
      grund: eingabe.grund || "zurückgenommen", jetzt: new Date(ctx.geste.uhr).getTime() }],
      objekt: { konvId: m.konvId, nachrichtId: m.nachricht.id } };
  },

  // ⑩ LE CAS DE CLARIFICATION DE LA PAIE. La porte veut le NOM de l'homme
  //    (lohn/klaerung.js:479) et l'acteur en second argument.
  "lohnKlaerungRepository.anlegen": async (eingabe, ctx) => {
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : maDes(eingabe, ctx);
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.mitarbeiter} » dans le monde` };
    return { args: [{ name: ma.name, monat: String(datumDes(eingabe, ctx)).slice(0, 7),
      schicht: eingabe.schicht || null, grund: eingabe.grund, frist: eingabe.frist || null },
      ctx.akteur.name], objekt: { name: ma.name } };
  },

  // ⑪ LA CLÔTURE DU MOIS DE BUREAU : quatre arguments POSITIONNELS
  //    (lohn/buero.js:582) ; en un seul objet, « Rolle fehlt ».
  //    `akteur` et `rolle` viennent de la SESSION, jamais du geste : à l'écran,
  //    « qui clôt ce mois » n'est pas un champ du formulaire. Un geste qui
  //    écrit `akteur: "p-rolle-lohn"` nomme un COMPTE là où l'écran passe un
  //    homme, et c'est ce compte qui atterrissait dans la colonne « qui » du
  //    journal.
  "bueroRepository.monatSchliessen": async (eingabe, ctx) => ({
    args: [eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7),
      ctx.akteur.name, ctx.akteur.drole],
    objekt: { monat: eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7) },
  }),

  // ⑫ « GANZE WOCHE BESTÄTIGEN ». La porte ne décide PAS elle-même quelles
  //    Schichten sont dues : elle reçoit `faellige` et `alleSchichten`, que
  //    la commande de l'app bâtit avec ses propres fonctions
  //    (modules/bestaetigung/befehle.js:213-216, `faelligeVon` et
  //    `alleSchichtenVon`, logic.js:266 et :328). Sans elles, `faellige` est
  //    vide : la porte posait le tampon « gedeckt » et ne traçait rien, ce
  //    qui ressemblait à un journal muet alors que rien n'avait été confirmé.
  //    L'adaptateur appelle les deux fonctions de la maison, et rien d'autre.
  "bestaetigungRepository.wocheBestaetigen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Ganze Woche : aucun Mitarbeiter désigné" };
    const tag = wocheVon(datumDes(eingabe, ctx));
    const week = await wocheLesen(tag);
    if (!week) return { monde: `la semaine ${tag} n'existe pas au plan` };
    const { conf, conf2 } = await bestaetigungRepository.list(tag);
    const statusMap = wochenStatus(week, conf, conf2);
    const faellige = faelligeVon(week, ma.name, statusMap, new Date(ctx.geste.uhr));
    const alleSchichten = alleSchichtenVon(week, ma.name);
    if (!faellige.length) return { monde: `aucune Schicht de ${ma.name} à confirmer dans la semaine ${tag} (${alleSchichten.length} au plan)` };
    return { args: [{ tag, name: ma.name, monday: week.monday, faellige, alleSchichten }],
      objekt: { tag, name: ma.name, anzahl: faellige.length } };
  },

  // ⑬ « ICH KOMME MIT » : la confirmation de réception d'un covoiturage.
  //    La porte prend TROIS arguments positionnels, dont le second déstructuré
  //    (`empfangBestaetigen(id, { maId, name }, akteur)`,
  //    fahrgemeinschaft/repository.js:1141). Et le geste ne donne pas d'id :
  //    il DÉCRIT la pièce entre accolades (« {id de la Fahrgemeinschaft
  //    Bestätigt VT2609-B06 Nürnberg du 2026-11-27 (m14 + m07 + m15)} »). Ce
  //    n'est pas de la prose à deviner : la description porte les deux
  //    identifiants que le monde connaît, la DATE et le CHANTIER, et c'est par
  //    eux que l'écran retrouve la pièce. L'adaptateur ne lit QUE ces deux
  //    repères ; si la description n'en porte aucun, le geste retourne à son lot.
  "fahrgemeinschaftenRepository.empfangBestaetigen": async (eingabe, ctx) => {
    const roh = String(eingabe.id || "");
    const beschrieben = /^\{.*\}$/.test(roh.trim());
    const datum = (roh.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || eingabe.datum || ctx.tag;
    const bKurz = (roh.match(/\bB\d{2}\b/) || [])[0] || null;
    const baustelle = eingabe.baustelle || bKurz;
    const beide = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
    let fg = null;
    if (!beschrieben && roh) fg = beide.find((f) => f.id === roh) || null;
    if (!fg) {
      if (!baustelle) return { unspielbar: `Fahrgemeinschaft : le geste ne nomme ni id ni chantier (« ${roh.slice(0, 60)} »)` };
      const bName = baustelleName(baustelle);
      const kandidaten = beide.filter((f) => f.datum === datum && f.baustelle === bName);
      if (!kandidaten.length) return { monde: `aucune Fahrgemeinschaft à ${bName} le ${datum} au monde` };
      fg = kandidaten[kandidaten.length - 1];
    }
    const p = eingabe.person || {};
    const ma = p.maId || p.name ? maVon(p.maId || p.name) : maDes(eingabe, ctx);
    if (!ma) return { monde: "Fahrgemeinschaft : aucun Mitarbeiter désigné pour la réception" };
    return { args: [fg.id, { maId: ma.id, name: ma.name }, eingabe.akteur || ctx.akteur.name],
      objekt: { id: fg.id, maId: ma.id } };
  },

  // ⑭ LE STATUT D'UNE AUFGABE. Le geste la nomme tantôt par son id, tantôt
  //    par son TITRE, comme la carte de l'écran l'affiche. La porte veut l'id
  //    (koordination/repository.js:391, « Aufgabe nicht gefunden »).
  "koordinationRepository.todoStatus": async (eingabe, ctx) => {
    const { todos = [] } = await koordinationRepository.uebersicht({ drole: ctx.akteur.drole });
    const titre = eingabe.aufgabe || eingabe.titel || null;
    const t = eingabe.id ? todos.find((x) => x.id === eingabe.id)
      : titre ? todos.find((x) => String(x.titel || "") === titre)
        || todos.find((x) => String(x.titel || "").includes(String(titre).slice(0, 40)))
      : null;
    if (!t) return { monde: eingabe.id ? `aucune Aufgabe « ${eingabe.id} » au monde (${todos.length} au registre)`
      : titre ? `aucune Aufgabe « ${String(titre).slice(0, 50)} » au monde (${todos.length} au registre)`
        : "le geste ne nomme ni id ni titre d'Aufgabe" };
    return { args: [{ id: t.id, status: eingabe.status, wer: ctx.akteur.name, rolle: ctx.akteur.drole,
      nachbesserung: eingabe.nachbesserung, blockGrund: eingabe.blockGrund, nachweis: eingabe.nachweis }],
      objekt: { id: t.id, status: eingabe.status } };
  },

  "sonstigeAntraegeRepository.antragStellen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Antrag : aucun Mitarbeiter désigné" };
    const a = { typ: eingabe.typ, name: ma.name, mitarbeiterId: ma.id, betrag: eingabe.betrag };
    if (eingabe.id) a.id = eingabe.id;
    if (eingabe.grund !== undefined) a.grund = eingabe.grund;
    return { args: [a], objekt: { maId: ma.id, typ: a.typ } };
  },
  "sonstigeAntraegeRepository.antragBearbeiten": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return { monde: "Antrag : aucun Mitarbeiter désigné" };
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const seine = antraege.filter((a) => a.mitarbeiterId === ma.id && a.typ === eingabe.typ);
    const offen = seine.filter((a) => ["beantragt", "pruefung", "rueckfrage"].includes(a.status));
    // La demande ouverte d'abord ; sinon la dernière (le même clic rejoué sur une demande déjà tranchée).
    const a = offen[offen.length - 1] || seine[seine.length - 1];
    if (!a) return { monde: `aucune demande « ${eingabe.typ} » de ${ma.name}` };
    return {
      args: [{ id: a.id, status: eingabe.status, notiz: eingabe.notiz, bearbeitetVon: ctx.akteur.name, darfEntscheiden: true }],
      objekt: { id: a.id },
    };
  },
};

/**
 * Les arguments d'un appel. Rend { args, modus, nachlauf?, objekt? } ou
 * { monde } quand le monde ne porte pas l'objet du geste.
 */
export async function argumenteBauen(torName, eingabe, ctx) {
  const e = eingabe || {};
  if (Array.isArray(e.aufruf)) return { args: gabaritAufloesen(e.aufruf, ctx), modus: "explizit" };
  const a = AUFRUFER[torName];
  if (a) {
    const r = await a(e, ctx);
    if (r.monde) return { monde: r.monde, modus: "adaptateur" };
    if (r.unspielbar) return { unspielbar: r.unspielbar, modus: "adaptateur" };
    return { ...r, modus: "adaptateur" };
  }
  // La fonction BRUTE, pas l'enveloppe que `torAufloesen` rend : c'est elle
  // qui porte les noms des paramètres.
  const roh = ctx.tor && ctx.tor.objekt ? ctx.tor.objekt[ctx.tor.methode] : null;
  const nachSig = typeof roh === "function" ? argumenteNachSignatur(roh, e, ctx) : null;
  if (nachSig) return { args: nachSig, modus: "signature" };
  return { args: [await mitFahrzeug(mitSitzung(gabaritAufloesen(e, ctx), ctx))], modus: "objet" };
}
