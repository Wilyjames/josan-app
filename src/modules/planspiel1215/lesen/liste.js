// ============================================================
//  FENÊTRE P · H6 AUDIT PLANSPIEL (CV:781, 358-364) — LA VUE « LISTE » DE LA VILLE et LE BANDEAU DE L'ÉTAT DE TRAVAIL.
//  Clé planspiel:liste_1218 (AUS = rien ne se monte, l'onglet Planspiel d'hier à l'octet). Fiche : docs/schalter/planspiel-liste-1218.md.
//  Lecteur PUR (garde H4 ④) : ni React, ni réseau, ni horloge. Entrée = ce que l'hôte a DÉJÀ lu pour la ville :
//   quellen.baustellen  app.baustellen (lesen/baustellen.js) ; `kw` = le lundi de la semaine montrée (sinon `standard`)
//   quellen.ablaeufe    app.lesen.ablaeufe (lesen/ablaeufe.js : eintraege art « ablauf ») — catalogue 1217 si sa clé est AN
//   quellen.signale     app.lesen.signale (lesen/signale.js : eintraege art « signal » / « ereignis »)
//   quellen.elemente    les ids que la ville dessine (Array | Set) ; absent → un Ablauf n'a d'intérieur que par ablaufInnen
//   quellen.ablaufInnen (id d'Ablauf) → id d'élément de la ville | null : l'intérieur d'un Ablauf du catalogue (PLANSPIEL-2) ;
//                       absent ou null → la ligne dit « nur in der Liste », rien n'est inventé
//   quellen.ablaufInnenAn  true si la clé planspiel:ablauf_innen_1218 est AN (l'hôte la lit) : une ligne d'Ablauf qui a un intérieur
//                       (lesen/innen/ablauf.js#ablaufInnen, les 700 du catalogue) porte le bouton « Innen » → innen("ablauf.<id 1217>")
//   quellen.namen       (id d'élément) → le nom que la ville lui donne (PL.info) : pour un signal sans nom propre
//   quellen.dossiers    app._q.dossiers (les dossiers en cours, déjà lus pour lesenAblaeufe) : les Fristen d'un Ablauf dans la KW
//   quellen.ereignisStarts app._q.ereignisStarts (n3_ereignis_starts_lesen, déjà lu : les 50 derniers starts, `am`, `art`)
//   LA KW : quellen.kw = le lundi du curseur de la ville (PL.bauWoche), sinon la semaine de départ des Baustellen ; `heute` dit si
//   elle est passée (ce qui a été lu), courante ou future (le plan). Ce que la ville n'a pas pour cette KW → « nicht gelesen ».
//   Changer de KW ne relit RIEN : tout vient des lectures déjà faites.
//   quellen.mitarbeiter, quellen.selbst : pour namenRegel (bureau : les noms ; Mitarbeiter : « Du » ; sinon aucun nom)
//   quellen.selbstId (C2-PATCH-NURSELBST) : l'id du compte MA ; hors bureau, seules ses Baustellen sortent, et aucun compteur de dossiers
//  Ce qui n'est pas fourni → la catégorie est « nicht gelesen », jamais 0.
// ============================================================
import { namenRegel, nurSelbst, bueroSicht, ablaufTitelVon } from "./innen/_innen.js";   // + C2-PATCH-NURSELBST (SICHT-MA-PLANSPIEL L1a, L1b), sur l'aide commune

import { NICHT_GELESEN } from "../liste/tor.js";
import { kwVon, kwGrenzen, inKw } from "./innen/kw.js";
import { dranLesen } from "./ablaeufe.js";
import { id1217 } from "./katalog1217.js";
import { ablaufInnen as hatAblaufInnen, ablaufInnenId, ABLAUF_INNEN_SCHALTER } from "./innen/ablauf.js";   // PLANSPIEL-2 (clé planspiel:ablauf_innen_1218)
export { LISTE_SCHALTER, NICHT_GELESEN, SIMULATION_SATZ, listeAn, arbeitsStand } from "../liste/tor.js";

export const NUR_LISTE = "nur in der Liste";
export { ABLAUF_INNEN_SCHALTER };
/** L'id d'élément que la ville ouvre (PL_SEITE.innen) pour l'intérieur d'un Ablauf : « ablauf.<id 1217> ». */
export const ablaufInnenZiel = (id) => { const n = ablaufInnenId(id); return n ? `ablauf.${n}` : null; };
export const ARTEN = Object.freeze(["baustelle", "ablauf", "signal"]);
export const ART_WORT = Object.freeze({ baustelle: "Baustelle", ablauf: "Ablauf", signal: "Signal" });
export const SORTIERUNGEN = Object.freeze([
  { id: "art", wort: "Art" },
  { id: "name", wort: "Name" },
  { id: "zustand", wort: "Zustand" },
]);
// l'ordre « Zustand » : ce qui demande un geste d'abord
const RANG = Object.freeze({ offen: 0, fuer_mich: 1, nicht_gemessen: 2, ok: 3, an: 4, katalog: 5, ohne: 6, geschuetzt: 7 });

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v : []);
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

function elementSet(e) {
  if (e instanceof Set) return e;
  if (Array.isArray(e)) return new Set(e.map(txt).filter(Boolean));
  return null;
}

// --- La KW -----------------------------------------------------------------------------------------------------------
const START_GRENZE = 50;   // n3_ereignis_starts_lesen rend les 50 derniers starts (migration 20261213661000)
const versuch = (f, sonst) => { try { return f(); } catch { return sonst; } };
const kwNr = (montag) => { const k = kwVon(montag); return k ? String(Number(k.slice(6))) : null; };
/** Le jour (Berlin) d'un horodatage ISO ; illisible → null. Pur : aucune horloge, seulement la date donnée. */
function berlinTag(ts) {
  if (typeof ts !== "string" || !ts) return null;
  const d = new Date(ts); if (Number.isNaN(d.getTime())) return null;
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); } catch { return null; }
}

/** La KW montrée : { montag, kw, zeit: vergangen | aktuell | zukunft | null, wochen: [{ montag, kw, gelesen }] (le curseur), grenzen }. */
export function kwLage(quellen = {}, heute = null) {
  const q = istObj(quellen) ? quellen : {};
  const b = istObj(q.baustellen) ? q.baustellen : null;
  const g = kwGrenzen(txt(q.kw) || (b ? txt(b.standard) : ""));
  const h = typeof heute === "string" ? kwGrenzen(heute.slice(0, 10)) : null;
  const zeit = g && h ? (g.von < h.von ? "vergangen" : g.von > h.von ? "zukunft" : "aktuell") : null;
  const wochen = b && Array.isArray(b.wochen) ? b.wochen.filter((w) => istObj(w) && kwGrenzen(txt(w.montag)))
    .map((w) => ({ montag: w.montag, kw: txt(w.kw) || kwNr(w.montag), gelesen: w.gelesen === true })) : [];
  return { montag: g ? g.von : null, kw: g ? kwNr(g.von) : null, zeit, wochen, grenzen: g };
}

/** Les dossiers en cours par Ablauf (id du catalogue, 1216 ou 1217) : Map(id → Map(ketteId → pas ouvert)) ; non lu → null. */
function dossiersJeAblauf(dossiers, heute) {
  if (!istObj(dossiers) || !Array.isArray(dossiers.ketten)) return null;
  const D = versuch(() => dranLesen(dossiers.ketten, { heute }), null);
  if (!D) return null;
  const m = new Map();
  for (const x of liste(D && D.dran)) {
    if (!x || !txt(x.ablaufId)) continue;
    const neu = versuch(() => id1217(x.ablaufId), null);
    for (const id of new Set([x.ablaufId, neu].filter(Boolean))) { const e = m.get(id) || new Map(); e.set(x.ketteId, x); m.set(id, e); }
  }
  return m;
}

function ablaufKw(je, id, lage, geschuetzt) {
  if (!lage.grenzen) return { wort: `KW: ${NICHT_GELESEN}`, zahl: null };
  const K = `KW ${lage.kw}`;
  if (geschuetzt) return { wort: `${K}: Lohn: manuell`, zahl: null };
  if (!je) return { wort: `${K}: ${NICHT_GELESEN}`, zahl: null };
  const l = [...(je.get(id) || new Map()).values()];
  const n = l.filter((x) => x.frist && inKw(x.frist, lage.grenzen)).length;
  if (lage.zeit === "vergangen") return { wort: `${K}: ${n ? `${mehr(n, "Frist", "Fristen")} verpasst, noch offen` : "keine offene Frist"} · Erledigtes: ${NICHT_GELESEN}`, zahl: n };
  if (lage.zeit === "zukunft") return { wort: `${K}: ${n ? `${mehr(n, "Frist", "Fristen")} geplant` : "keine Frist geplant"}`, zahl: n };
  if (lage.zeit === "aktuell") return { wort: `${K}: ${n ? mehr(n, "offene Frist", "offene Fristen") : "keine offene Frist"} · ${l.length} ${l.length === 1 ? "läuft" : "laufen"}`, zahl: n };
  return { wort: `${K}: ${n ? mehr(n, "Frist", "Fristen") : "keine Frist"}`, zahl: n };
}

function ereignisKw(starts, fakt, lage) {
  if (!lage.grenzen) return { wort: `KW: ${NICHT_GELESEN}`, zahl: null };
  const K = `KW ${lage.kw}`;
  if (lage.zeit === "zukunft") return { wort: `${K}: noch nicht geschehen`, zahl: null };
  if (!istObj(starts) || !Array.isArray(starts.starts)) return { wort: `${K}: Starts ${NICHT_GELESEN}`, zahl: null };
  const l = starts.starts.filter(istObj).map((x) => ({ art: txt(x.art), tag: berlinTag(x.am) }));
  const tage = l.map((x) => x.tag).filter(Boolean).sort();
  // la lecture s'arrête aux 50 derniers : la KW n'est couverte que si le plus ancien start lu est AVANT son lundi
  if (l.length >= START_GRENZE && tage.length && tage[0] >= lage.grenzen.von) return { wort: `${K}: Starts ${NICHT_GELESEN} (älter als die letzten ${START_GRENZE})`, zahl: null };
  const n = l.filter((x) => x.art === txt(fakt) && x.tag && inKw(x.tag, lage.grenzen)).length;
  return { wort: `${K}: ${n ? mehr(n, "Start", "Starts") : "kein Start"}`, zahl: n };
}

// --- Baustellen ------------------------------------------------------------------------------------------------------
/** C2-PATCH-NURSELBST (L1b) : « cette personne de la ligne est-ce le compte MA ? ». Par id (quellen.selbstId contre maId|id de la
 *  ligne) ; sans id des deux côtés, par le nom, SEULEMENT s'il n'a pas d'homonyme dans quellen.mitarbeiter. Hors MA : jamais.
 *  null (aucun filtre) quand le profil n'est pas « mitarbeiter » ou qu'il n'a aucune identité (ni selbstId ni selbst) : l'hôte
 *  doit la passer avant d'ouvrir la liste à un compte MA (contrat inchangé pour liste.test.js). */
function selbstErkennen(q, p) {
  const n = (s) => txt(s).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
  const sid = txt(q.selbstId), name = n(q.selbst), darf = nurSelbst(p, sid || null);
  if (p !== "mitarbeiter" || (!sid && !name)) return null;
  const homonym = liste(q.mitarbeiter).filter((m) => istObj(m) && n(m.name) === name).length > 1;
  return (l) => {
    if (p !== "mitarbeiter" || !istObj(l)) return false;
    const id = txt(l.maId || l.id);
    if (sid && id) return darf(id);
    return !!name && !homonym && n(l.name) === name;
  };
}

function baustellenZeilen(b, lage, namen, meine = null) {
  if (!istObj(b) || !Array.isArray(b.wochen)) return null;
  const montag = lage.montag;
  const w = montag ? b.wochen.find((x) => istObj(x) && x.montag === montag) || null : null;
  if (!w || w.gelesen !== true) return { kw: (w && txt(w.kw)) || lage.kw, montag, zeilen: null };
  const zeilen = [];
  for (const x of liste(w.mit)) {
    if (!istObj(x) || !txt(x.id)) continue;
    if (meine && !(Array.isArray(x.leute) && x.leute.some(meine))) continue;   // L1b : hors bureau, ses Baustellen seulement
    const z = istObj(x.zustand) ? x.zustand : null;
    const leute = Array.isArray(x.leute) ? x.leute : null;
    const wer = leute && namen ? leute.map((l) => namen(l && l.name)).filter(Boolean) : [];
    zeilen.push({
      id: x.id, ziel: x.id, art: "baustelle", titel: txt(x.name) || (x.id === "bau.ohne-name" ? "Ohne Baustellenname" : NICHT_GELESEN),
      zustand: z && z.art === "offen" ? "offen" : "ok", zeichen: z ? txt(z.zeichen) : "✓", wort: z ? txt(z.wort) : "alle Schichten bestätigt",
      text: `${mehr(x.schichten, "Schicht", "Schichten")} · ${String(x.stunden).replace(".", ",")} Std.${istObj(x.projekt) && txt(x.projekt.text) ? ` · ${txt(x.projekt.text)}` : ""}`,
      ...(wer.length ? { wer } : {}),
    });
  }
  if (!meine && istObj(w.ohneName) && Number.isInteger(w.ohneName.schichten) && w.ohneName.schichten > 0) {
    zeilen.push({ id: "bau.ohne-name", ziel: "bau.ohne-name", art: "baustelle", titel: "Ohne Baustellenname", zustand: "offen", zeichen: "!",
      wort: "Baustelle nicht eingetragen", text: `${mehr(w.ohneName.schichten, "Schicht", "Schichten")} ohne Baustelle` });
  }
  for (const x of liste(meine ? null : w.ohne)) {   // L1b : les chantiers sans Schicht ne sont pas les siens
    if (!istObj(x) || !txt(x.id)) continue;
    const wann = [x.zuletzt ? `zuletzt KW ${x.zuletzt}` : "", x.naechste ? `wieder KW ${x.naechste}` : ""].filter(Boolean).join(" · ");
    zeilen.push({ id: x.id, ziel: x.id, art: "baustelle", titel: txt(x.name) || NICHT_GELESEN, zustand: "ohne", zeichen: "○",
      wort: "keine Schicht in dieser KW", text: [wann, istObj(x.projekt) ? txt(x.projekt.text) : ""].filter(Boolean).join(" · ") || "keine Schicht in dieser KW" });
  }
  return { kw: txt(w.kw) || lage.kw, montag, zeilen };
}

// --- Abläufe ---------------------------------------------------------------------------------------------------------
function ablaufZeilen(a, elemente, ablaufInnen, lage, je, innenAn, ohnePfad = false) {
  if (!istObj(a) || !Array.isArray(a.eintraege)) return null;
  const zeilen = [];
  for (const e of a.eintraege) {
    if (!istObj(e) || e.art !== "ablauf" || !txt(e.id)) continue;
    let ziel = null;
    if (elemente && elemente.has(`abl.${e.id}`)) ziel = `abl.${e.id}`;
    if (!ziel && typeof ablaufInnen === "function") { try { const r = ablaufInnen(e.id); if (txt(r)) ziel = txt(r); } catch { ziel = null; } }
    // l'intérieur de PLANSPIEL-2 (clé AN) : le bouton « Innen » de la ligne
    const innenZiel = innenAn === true ? versuch(() => (hatAblaufInnen(e.id) ? ablaufInnenZiel(e.id) : null), null) : null;
    const n = Number.isInteger(e.von) ? e.von : Array.isArray(e.schritte) ? e.schritte.length : null;
    // tout l'Ablauf protégé (la paie) : « Lohn: manuell » ; seulement certains pas : le dire, sans bloquer l'Ablauf entier
    const geschuetzt = e.geschuetzt === true;
    const teils = !geschuetzt && Array.isArray(e.schritte) && e.schritte.some((s) => s && s.geschuetzt === true);
    const zahlWort = n == null ? `Schritte: ${NICHT_GELESEN}` : mehr(n, "Schritt", "Schritte");
    const kw = ablaufKw(je, e.id, lage, geschuetzt);
    const drang = !geschuetzt && kw.zahl > 0 && lage.zeit !== "zukunft";   // une Frist offene dans cette KW : à voir d'abord
    zeilen.push({
      id: `ablauf:${e.id}`, ziel, art: "ablauf", titel: (ohnePfad ? ablaufTitelVon(e, true) : txt(e.name)) || e.id,   // fix:planspiel_ablauf_ohne_pfad_1220 : AN, pas de nom de fichier
      zustand: geschuetzt ? "geschuetzt" : drang ? "offen" : "katalog", zeichen: geschuetzt ? "🔒" : drang ? "!" : "≡", kwWort: kw.wort, kwZahl: kw.zahl,
      wort: geschuetzt ? "Lohn: manuell" : zahlWort,
      text: [txt(e.text), geschuetzt ? zahlWort : "", teils ? "Geschützte Schritte bleiben manuell" : ""].filter(Boolean).join(" · "),
      ...(innenZiel ? { innenZiel } : {}),
      ...(ziel || innenZiel ? {} : { hinweis: NUR_LISTE }),
    });
  }
  return zeilen;
}

/** Le nom d'un signal : le sien ; s'il n'est que l'id technique, celui que la ville lui donne (PL.info), sinon l'id lisible. */
function signalTitel(e, ziel, namen) {
  const eigen = txt(e.name);
  if (eigen && eigen !== e.id) return eigen;
  if (typeof namen === "function") { try { const n = txt(namen(ziel)); if (n && n !== ziel) return n; } catch { /* l'id lisible */ } }
  const t = String(e.id).replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// --- Signale et événements -------------------------------------------------------------------------------------------
function signalZeilen(s, elemente, namen, lage, starts) {
  if (!istObj(s) || !Array.isArray(s.eintraege)) return null;
  const zeilen = [];
  for (const e of s.eintraege) {
    if (!istObj(e) || !txt(e.id) || (e.art !== "signal" && e.art !== "ereignis")) continue;
    const ziel = e.art === "signal" ? `sig.${e.id}` : `ev.${txt(e.bild) || e.id}`;
    const zustand = e.geschuetzt === true ? "geschuetzt" : e.an === null ? "nicht_gemessen" : e.fuerMich === true ? "fuer_mich" : "an";
    const wort = zustand === "geschuetzt" ? "Lohn: manuell" : zustand === "nicht_gemessen" ? "Wer das bekommt: nicht gemessen"
      : zustand === "fuer_mich" ? "Kommt zu dir" : Number.isInteger(e.anzahl) ? `Geht an ${mehr(e.anzahl, "Profil", "Profile")}` : `Empfänger: ${NICHT_GELESEN}`;
    const offen = !elemente || elemente.has(ziel);
    const kw = !lage.grenzen ? { wort: `KW: ${NICHT_GELESEN}`, zahl: null } : zustand === "geschuetzt" ? { wort: `KW ${lage.kw}: Lohn: manuell`, zahl: null }
      : e.art === "ereignis" ? ereignisKw(starts, e.fakt, lage) : { wort: `KW ${lage.kw}: Auftreten ${NICHT_GELESEN}`, zahl: null };
    zeilen.push({
      kwWort: kw.wort, kwZahl: kw.zahl,
      id: `${e.art}:${e.id}`, ziel: offen ? ziel : null, art: "signal", titel: signalTitel(e, ziel, namen),
      zustand, zeichen: { geschuetzt: "🔒", nicht_gemessen: "?", fuer_mich: "●", an: "→" }[zustand], wort,
      text: e.art === "ereignis" ? "Ereignis" : "Signal",
      ...(offen ? {} : { hinweis: NUR_LISTE }),
    });
  }
  return zeilen;
}

/** Trie une copie des lignes : "name" | "zustand" | "art" (défaut) ; toujours stable par nom ensuite. */
export function sortiere(zeilen, nach = "art") {
  const n = (a, b) => a.titel.localeCompare(b.titel, "de", { sensitivity: "base" }) || a.id.localeCompare(b.id);
  const r = (z) => (z.zustand in RANG ? RANG[z.zustand] : 9);
  const k = {
    name: n,
    zustand: (a, b) => r(a) - r(b) || n(a, b),
    art: (a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || r(a) - r(b) || n(a, b),
  }[nach] || ((a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || r(a) - r(b) || n(a, b));
  return liste(zeilen).slice().sort(k);
}

/** Filtre : `art` ∈ ARTEN (sinon toutes), `suche` dans titre, mot et texte (sans casse). */
export function filtere(zeilen, { art = null, suche = "" } = {}) {
  const q = txt(suche).toLocaleLowerCase("de");
  return liste(zeilen).filter((z) => (!ARTEN.includes(art) || z.art === art)
    && (!q || [z.titel, z.wort, z.text, z.kwWort, ...(z.wer || [])].some((t) => txt(t).toLocaleLowerCase("de").includes(q))));
}

/** Contrat des lecteurs : la liste des éléments de la ville. */
export function lesenListe(quellen = {}, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const p = txt(profil);
  const elemente = elementSet(q.elemente);
  // les noms : namenRegel (bureau : le nom ; Mitarbeiter : « Du » pour lui-même ; sinon aucun). Une ligne de Baustelle ne
  // porte que le nom (lesen/baustellen.js) : il sert de clé à la règle, et `selbst` est le nom de la personne connectée.
  const namen = (n) => {
    const r = namenRegel(p, { selbst: txt(q.selbst) || null, mitarbeiter: q.mitarbeiter });
    r.add(txt(n), txt(n));
    const k = r.karte();
    return k ? k[`mitarbeiter:${txt(n)}`] || null : null;
  };
  const lage = kwLage(q, heute);
  // C2-PATCH-NURSELBST (L1a, L1b) : hors bureau, aucun compteur de dossiers (un Ablauf d'absence dirait le motif et l'équipe : « nicht
  //  gelesen ») et, pour un compte Mitarbeiter, seulement SES Baustellen. Un profil du bureau : inchangé, à l'octet.
  const buero = bueroSicht(p);   // la même décision que namenRegel / nurSelbst (aucune 2e liste de rôles)
  const b = baustellenZeilen(q.baustellen, lage, namen, buero ? null : selbstErkennen(q, p));
  const a = ablaufZeilen(q.ablaeufe, elemente, q.ablaufInnen, lage, buero ? dossiersJeAblauf(q.dossiers, heute) : null, q.ablaufInnenAn, q.ablaufOhnePfadAn === true);
  const s = signalZeilen(q.signale, elemente, q.namen, lage, q.ereignisStarts);
  const teile = { baustelle: b ? b.zeilen : null, ablauf: a, signal: s };
  const zeilen = ARTEN.flatMap((k) => teile[k] || []);
  const zahl = Object.fromEntries(ARTEN.map((k) => [k, Array.isArray(teile[k]) ? teile[k].length : null]));
  const nichtGelesen = ARTEN.filter((k) => !Array.isArray(teile[k]));
  return {
    stand: zeilen.length ? "ok" : nichtGelesen.length === ARTEN.length ? "nicht_gelesen" : "leer",
    kw: b ? b.kw : lage.kw,
    montag: lage.montag,
    zeit: lage.zeit,
    wochen: lage.wochen,
    zeilen: sortiere(zeilen, "art"),
    zahl,
    ohneInnen: zeilen.filter((z) => !z.ziel && !z.innenZiel).length,
    nichtGelesen: nichtGelesen.map((k) => ({ art: k, satz: `${ART_WORT[k]}: ${NICHT_GELESEN}` })),
  };
}
