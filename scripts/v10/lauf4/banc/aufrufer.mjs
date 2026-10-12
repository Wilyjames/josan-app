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
//       porte pas l'objet (`{ monde: "…" }`, classe M du comparateur) ;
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
//    sonstigeAntraegeRepository.antragStellen  { typ, betrag, grund?, id?, maId? }
//    sonstigeAntraegeRepository.antragBearbeiten { maId, typ, status, notiz? }
//  `datum` vaut par défaut le jour du geste ; `maId` celui de l'acteur quand
//  c'est un Mitarbeiter.
// ============================================================
import { isoDay, weekTagFor, dayDate } from "../../../../src/lib/dates.js";
import { weekEinsaetze, schnappschuss } from "../../../../src/lib/woche.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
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
  const treffer = weekEinsaetze(week).filter((e) => {
    const d = dayDate(week.monday, e.tag);
    return d && isoDay(d) === datum && e.name === ma.name
      && (!bName || e.baustelle === bName) && (!schicht || e.uhrzeit === schicht);
  });
  if (!treffer.length) return { monde: `aucune Schicht de ${ma.name}${bName ? ` à ${bName}` : ""} le ${datum}${schicht ? ` (${schicht})` : ""} au plan` };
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
    return r.monde ? { monde: r.monde, modus: "adaptateur" } : { ...r, modus: "adaptateur" };
  }
  return { args: [gabaritAufloesen(e, ctx)], modus: "objet" };
}
