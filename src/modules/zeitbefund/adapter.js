// ============================================================
//  L'ADAPTATEUR — QUATRE MAGASINS D'UN CÔTÉ, UN ZEITBEFUND DE L'AUTRE.
//  29.09.2026 · update 17, clause 226 : « pendant la transition, un adaptateur
//  pur recompose le Zeitbefund depuis les quatre magasins […], les écritures
//  passent par les commandes du repository et sont miroitées vers les anciennes
//  clés tant qu'un lecteur les lit encore ».
//
//  POURQUOI UN ADAPTATEUR PLUTÔT QU'UN DÉVERSEMENT. Un déversement immédiat
//  ferait vivre la même journée à DEUX endroits, et [[zwei-welten-duerfen-nicht-
//  auseinanderlaufen]] a déjà coûté 399 verdicts joués contre un paquet périmé.
//  Tant qu'un seul lecteur lit les anciennes clés, elles restent la vérité ;
//  ce fichier ne fait que la RELIRE sous la forme que l'update 17 exige.
//
//  DEUX SENS, ET ILS DOIVENT SE REFERMER :
//    · `zeitbefundAus({…})`            — les quatre magasins → les Zeitbefunde
//    · `zurueckInAlteSchluessel(zb)`   → les écritures miroir, case par case
//  L'aller-retour est mesuré par le banc : ce qui entre ressort à l'identique.
//  C'est la seule preuve qui vaille qu'aucun champ ne se perd en route —
//  [[import-excel-ecrase-le-blob]] a montré ce que coûte un champ tombé en
//  silence.
//
//  CE FICHIER EST PUR : il ne lit aucun magasin, n'écrit nulle part, ne
//  connaît ni React ni le réseau. Tout ce qu'il sait, on le lui donne.
//
//  UNE SEULE DÉPENDANCE MÉRITE SON AVERTISSEMENT. `weekEinsaetze`
//  (lib/woche.js) est la SEULE autorité qui sache déplier une semaine
//  compactée en Einsätze — la recopier ici en ferait une seconde, qui
//  divergerait au premier champ ajouté (doctrine S-072). Elle enrichit
//  cependant chaque Einsatz de `wirk` et `durchgefuehrt` en consultant un état
//  de module posé par `setDurchfuehrung`. CE FICHIER NE LIT NI L'UN NI L'AUTRE :
//  le constat vient du magasin qu'on lui passe, et de lui seul. Sans cela, la
//  pureté serait une façade et le banc mesurerait un décor.
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dwKey, dsKey } from "../durchfuehrung/logic.js";
import { wKey, sKey } from "../bestaetigung/logic.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { leererZeitbefund, zeitbefundId, quelleVon } from "./logic.js";

/** La clé de `state:anwesen` ET de `state:ist` — la MÊME, et c'est `e.id`
 *  (lib/woche.js l. 620). Une seule forme, écrite une seule fois : le n°323 a
 *  déjà montré ce que coûtent deux clés pour un seul fait. */
export const eKey = (weekTag, bi, d, pi) => `${weekTag}_${bi}_${d}_${pi}`;

/** L'entrée de `state:anwesen` arrive sous DEUX formes — un objet depuis S05,
 *  une chaîne nue dans les entrées anciennes (App.jsx l. 13595). Les deux
 *  passent ici, et aucune ne doit faire tomber la porte. Rend `null` quand le
 *  magasin est MUET : `null` n'est pas `{}` et ne se lit pas « anwesend ». */
function anwesenLesen(roh) {
  if (roh == null) return null;
  if (typeof roh === "object") {
    return { st: clean(roh.st), grund: clean(roh.grund), ts: clean(roh.ts),
      name: clean(roh.name), alsText: false };
  }
  const s = clean(roh);
  return s ? { st: s, grund: "", ts: "", name: "", alsText: true } : null;
}

/** Le jour ISO d'un Einsatz dans sa semaine — "" quand la semaine n'a pas de
 *  lundi exploitable (on ne fabrique pas une date sur du vide). */
function tagVon(week, e) {
  const d = week && week.monday ? dayDate(week.monday, e.tag) : null;
  return d ? isoDay(d) : "";
}

/** Le `sid` de la Schicht (identité F1) tel que le plan le porte — `null`
 *  quand la cellule n'en a pas encore (semaines écrites avant F1). On ne le
 *  fabrique pas : un identifiant inventé se rangerait et ne retrouverait rien. */
function sidVon(week, bi, d) {
  const b = (week && week.blocks && week.blocks[bi]) || null;
  const jour = (b && b.days && b.days[d]) || null;
  return (jour && clean(jour.sid)) || "";
}

// ------------------------------------------------------------
//  LE SENS DE LA LECTURE.
// ------------------------------------------------------------
/**
 *  Recompose les Zeitbefunde d'une semaine depuis les magasins d'aujourd'hui.
 *
 *  @param anwesen        `state:anwesen`       — { [eKey]: {st,grund,ts,name} | "st" }
 *  @param ist            `state:ist`           — { [eKey]: {von,bis,st,ts,plan,pause?} }
 *  @param durchfuehrung  `state:durchfuehrung` — { [dwKey]: { ts, schichten: { [dsKey]: {…} } } }
 *  @param antraege       `state:antraege`      — [ { id, name, typ, von, bis, status } ]
 *  @param conf           `state:conf2`         — { [wKey]: { ts, schichten: { [sKey]: {…} } } }
 *  @param week           la semaine dépliée (lib/woche.js)
 *  @param zusatz         `state:zeitbefunde` — ce que les quatre magasins ne
 *      savent PAS porter : la provenance par valeur et les corrections. Il
 *      n'ajoute aucun fait, il dit d'où viennent ceux qui sont déjà là. Absent,
 *      les provenances restent `null` — et `null` se lit « pas mesuré »,
 *      jamais « personne ».
 *  @returns {object[]} un Zeitbefund par personne et par Schicht, plus un par
 *      JOUR pour les absences approuvées qui ne tombent sur aucune Schicht.
 */
export function zeitbefundAus({ anwesen = null, ist = null, durchfuehrung = null,
  antraege = null, conf = null, week = null, zusatz = null } = {}) {
  if (!week) return [];
  const A = anwesen && typeof anwesen === "object" ? anwesen : {};
  const I = ist && typeof ist === "object" ? ist : {};
  const D = durchfuehrung && typeof durchfuehrung === "object" ? durchfuehrung : {};
  const C = conf && typeof conf === "object" ? conf : {};
  const Z = zusatz && typeof zusatz === "object" ? zusatz : {};
  const listeAntraege = Array.isArray(antraege) ? antraege : [];

  const out = [];
  const gesehen = new Set();          // `${tag}|${namensSchluessel}` déjà couverts

  for (const e of weekEinsaetze(week)) {
    if (!e || !e.name) continue;
    const tag = tagVon(week, e);
    const zb = leererZeitbefund({
      sid: sidVon(week, e.block, e.tag),
      tag,
      person: { name: e.name, maId: null },
      ort: { weekTag: week.tag, bi: e.block, d: e.tag, pi: e.pi },
    });

    // ① LE PLAN — copie de lecture, jamais réécrite (règle ① de logic.js).
    zb.plan = { von: clean(e.von) || null, bis: clean(e.bis) || null,
      netto: Number(e.net) || 0, funktion: clean(e.funktion) || null,
      baustelle: clean(e.baustelle) || null, kunde: clean(e.kunde) || null,
      status: clean(e.status) || null };

    // ② LA PROMESSE — `state:conf2`. Elle n'est NI une présence NI un constat :
    //    un homme peut avoir promis et n'être pas venu (durchfuehrung/logic.js,
    //    en-tête). Elle voyage à part, sous son propre nom.
    const cw = C[wKey(week.tag, e.name)];
    const cs = cw && cw.schichten ? cw.schichten[sKey(e)] : null;
    zb.versprechen = cs
      ? { st: clean(cs.st) || null, ts: clean(cs.ts) || null,
        quelle: clean(cs.quelle) || null, grund: clean(cs.grund) || null }
      : null;

    // ③ LA PRÉSENCE — `state:anwesen`. Muet ⇒ `offen`. JAMAIS `anwesend`.
    const k = eKey(week.tag, e.block, e.tag, e.pi);
    const aw = anwesenLesen(A[k]);
    if (aw && aw.st) {
      zb.praesenz = { status: aw.st, grund: aw.grund || null, quelle: null,
        ts: aw.ts || null, name: aw.name || null, alsText: aw.alsText };
    } else {
      zb.praesenz = { status: "offen", grund: null, quelle: null,
        ts: null, name: null, alsText: false };
    }

    // ④ LES HEURES RÉELLES — `state:ist`. `abgleich` (le `st` du magasin) et
    //    `planNetto` (son `plan`) voyagent avec, pour que le miroir puisse
    //    reposer la case SANS rien perdre : ce sont eux que `istEinsatz`
    //    (lib/lohn.js l. 586) relit pour décider si la paie prend le réel.
    const ir = I[k];
    zb.ist = (ir && typeof ir === "object")
      ? { von: clean(ir.von) || null, bis: clean(ir.bis) || null,
        pause: ir.pause == null ? null : ir.pause,
        abgleich: clean(ir.st) || null, planNetto: ir.plan == null ? null : ir.plan,
        ts: clean(ir.ts) || null, quelle: null }
      : null;

    // ⑤ LE CONSTAT — `state:durchfuehrung`, la seule des quatre clés qui ait
    //    sa propre forme (`dwKey` → `schichten[dsKey]`).
    const dw = D[dwKey(week.tag, e.name)];
    const ds = dw && dw.schichten ? dw.schichten[dsKey(e)] : null;
    zb.durchfuehrung = ds
      ? { status: clean(ds.st) || "offen", grundId: clean(ds.grundId) || null,
        notiz: clean(ds.notiz) || null, akteur: clean(ds.akteur) || null,
        ts: clean(ds.ts) || null, maId: ds.maId || null, quelle: null }
      : { status: "offen", grundId: null, notiz: null, akteur: null,
        ts: null, maId: null, quelle: null };
    if (zb.durchfuehrung.maId && !zb.person.maId) zb.person.maId = zb.durchfuehrung.maId;

    // ⑥ L'ABSENCE APPROUVÉE qui recouvre ce jour — elle vient des Anträge et
    //    n'est PAS une présence : elle explique pourquoi l'homme n'est pas là.
    const ab = antragFuer(listeAntraege, e.name, tag);
    zb.abwesenheit = ab;

    mitZusatz(zb, Z);
    out.push(zb);
    if (tag) gesehen.add(`${tag}|${namensSchluessel(e.name)}`);
  }

  // ------------------------------------------------------------
  //  ET LES ABSENCES SANS SCHICHT. Clause 226 : « par jour pour une absence
  //  sans Schicht ». Un homme en Urlaub n'est pas planifié : aucune des
  //  quatre clés ne porte sa journée, et pourtant elle existe — c'est elle
  //  que la paie compte et que le Nachweis imprime. Sans cette moitié, le
  //  Zeitbefund ne serait qu'une relecture du plan.
  // ------------------------------------------------------------
  for (const t of wochenTage(week)) {
    for (const a of listeAntraege) {
      if (!a || a.status !== "genehmigt" || !a.name) continue;
      if (!deckt(a, t)) continue;
      const marke = `${t}|${namensSchluessel(a.name)}`;
      if (gesehen.has(marke)) continue;
      gesehen.add(marke);
      const zb = leererZeitbefund({ tag: t, person: { name: a.name, maId: a.maId || null } });
      zb.abwesenheit = antragEintrag(a, t);
      // Une absence APPROUVÉE est un fait, pas un défaut : la présence vaut
      // `abwesend` et porte le motif que l'Antrag nomme. C'est la seule
      // circonstance où ce fichier pose autre chose que `offen`, et elle
      // repose sur une décision humaine déjà prise.
      zb.praesenz = { status: "abwesend", grund: zb.abwesenheit.art,
        quelle: null, ts: null, name: null, alsText: false };
      mitZusatz(zb, Z);
      out.push(zb);
    }
  }
  return out;
}

/** Les sept jours ISO d'une semaine — [] si elle n'a pas de lundi. */
function wochenTage(week) {
  if (!week || !week.monday) return [];
  const out = [];
  for (let d = 0; d < 7; d++) {
    const x = dayDate(week.monday, d);
    if (x) out.push(isoDay(x));
  }
  return out;
}

const tagVonAntrag = (x) => String(x || "").slice(0, 10);
const deckt = (a, t) => {
  const v = tagVonAntrag(a.von), b = tagVonAntrag(a.bis || a.von);
  return !!(v && t && v <= t && t <= b);
};

/** Le libellé de la catégorie d'absence — `typ` de l'Antrag, tel quel. Les
 *  deux valeurs possibles sont celles de `ABWESENHEIT_TYPEN`
 *  (abwesenheit/logic.js) : on ne les recopie pas, on les rend. */
function antragEintrag(a, t) {
  return { art: clean(a.typ) || null, von: tagVonAntrag(a.von),
    bis: tagVonAntrag(a.bis || a.von), antragId: a.id || null,
    status: clean(a.status) || null, tag: t };
}

function antragFuer(antraege, name, tag) {
  if (!tag) return null;
  const schl = namensSchluessel(name);
  for (const a of antraege) {
    if (!a || a.status !== "genehmigt") continue;
    if (namensSchluessel(a.name) !== schl) continue;
    if (!deckt(a, tag)) continue;
    return antragEintrag(a, tag);
  }
  return null;
}

/** Ce que le sidecar `state:zeitbefunde` ajoute — et RIEN d'autre : les
 *  provenances par valeur, les corrections, la référence au fil de Klärung.
 *  Aucun FAIT ne vient d'ici : si le sidecar prétendait qu'un homme est
 *  présent alors que `state:anwesen` se tait, ce serait deux vérités pour une
 *  journée, exactement ce que l'update 17 supprime. */
function mitZusatz(zb, Z) {
  const z = zb.id ? Z[zb.id] : null;
  if (!z || typeof z !== "object") return zb;
  const q = z.quellen && typeof z.quellen === "object" ? z.quellen : null;
  if (q) {
    if (q.praesenz) zb.praesenz.quelle = quelleVon(q.praesenz);
    if (q.ist && zb.ist) zb.ist.quelle = quelleVon(q.ist);
    if (q.durchfuehrung) zb.durchfuehrung.quelle = quelleVon(q.durchfuehrung);
    if (q.abwesenheit && zb.abwesenheit) zb.abwesenheit.quelle = quelleVon(q.abwesenheit);
  }
  zb.korrekturen = Array.isArray(z.korrekturen) ? z.korrekturen : [];
  zb.klaerungRef = z.klaerungRef || null;
  if (z.person && z.person.maId && !zb.person.maId) zb.person.maId = z.person.maId;
  return zb;
}

// ------------------------------------------------------------
//  LE SENS DE L'ÉCRITURE — LE MIROIR.
// ------------------------------------------------------------
/**
 *  Les écritures miroir d'UN Zeitbefund, case par case.
 *
 *  Chaque branche vaut `null` quand le magasin correspondant n'a RIEN à dire
 *  de ce Befund — et `null` n'est pas `{}` : le repository sait donc qu'il ne
 *  doit pas toucher la case, au lieu d'y écrire un objet vide qui effacerait
 *  ce qu'un autre écran vient d'y mettre.
 *
 *  Un Zeitbefund de JOUR (absence sans Schicht) n'a pas d'`ort` : aucune des
 *  trois clés ne sait où le ranger, et les trois branches valent `null`. C'est
 *  exact et c'est dit — sa place est le sidecar et les Anträge, pas ici.
 *
 *  @returns {{anwesen:?object, ist:?object, durchfuehrung:?object}}
 */
export function zurueckInAlteSchluessel(zb) {
  const leer = { anwesen: null, ist: null, durchfuehrung: null };
  if (!zb || !zb.ort || zb.ort.weekTag == null || zb.ort.bi == null
    || zb.ort.d == null || zb.ort.pi == null) return leer;
  const k = eKey(zb.ort.weekTag, zb.ort.bi, zb.ort.d, zb.ort.pi);
  const name = clean(zb.person && zb.person.name);

  // ① LA PRÉSENCE. `offen` n'est pas une valeur du magasin : c'est son
  //    SILENCE. On rend donc `wert: null`, qui veut dire « retire la case » —
  //    et surtout pas la chaîne « offen », que `praesenzVergleich` lirait
  //    comme un statut inconnu.
  const p = zb.praesenz || null;
  const anwesen = !p || p.status === "offen"
    ? { schluessel: k, wert: null }
    : { schluessel: k, wert: p.alsText
      ? p.status
      : { st: p.status, ...(p.grund ? { grund: p.grund } : {}),
        ...(p.ts ? { ts: p.ts } : {}), ...(p.name || name ? { name: p.name || name } : {}) } };

  // ② LES HEURES RÉELLES. `abgleich` et `planNetto` repartent tels qu'ils sont
  //    venus : ce sont eux que la paie relit (`istEinsatz`, lib/lohn.js).
  const i = zb.ist || null;
  const ist = !i || (!i.von && !i.bis)
    ? { schluessel: k, wert: null }
    : { schluessel: k, wert: {
      ...(i.von ? { von: i.von } : {}), ...(i.bis ? { bis: i.bis } : {}),
      ...(i.abgleich ? { st: i.abgleich } : {}),
      ...(i.ts ? { ts: i.ts } : {}),
      ...(i.planNetto == null ? {} : { plan: i.planNetto }),
      ...(i.pause == null ? {} : { pause: i.pause }) } };

  // ③ LE CONSTAT. Sa clé a sa propre forme, et le magasin ne range RIEN pour
  //    un `offen` (durchfuehrung/repository.js l. 263 : `delete schichten[…]`).
  const d = zb.durchfuehrung || null;
  const ort = { block: zb.ort.bi, tag: zb.ort.d, pi: zb.ort.pi };
  const durchfuehrung = {
    schluessel: dwKey(zb.ort.weekTag, name),
    schichtSchluessel: dsKey(ort),
    wert: !d || d.status === "offen" ? null : {
      st: d.status,
      ...(d.ts ? { ts: d.ts } : {}),
      ...(d.akteur ? { akteur: d.akteur } : {}),
      grundId: d.grundId || "",
      notiz: d.notiz || "",
      maId: d.maId || null,
    },
  };
  return { anwesen, ist, durchfuehrung };
}

/** Le Zeitbefund d'une personne et d'une Schicht dans une liste — par son
 *  identité (F1), jamais par position. */
export function zeitbefundFinden(liste, { sid = "", tag = "", person = null } = {}) {
  const id = zeitbefundId({ sid, tag, person });
  if (!id) return null;
  return (liste || []).find((z) => z && z.id === id) || null;
}
