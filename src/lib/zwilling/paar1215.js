// ============================================================
//  HOTFIX 15.12 (DOK, revue externe « Limites du jumeau », points 1, 3, 6) — clé client `hotfix:machbarkeit_paar_1215`.
//  Fiche : docs/schalter/hotfix-machbarkeit-paar-1215.md. AUS (absente, « aus », carte illisible) : rien n'est appelé.
//
//  ① UNE PERSONNE, UN POSTE PAR CRÉNEAU. « Diese Woche prüfen » appelait `machbarkeit()` Kasten par Kasten : le même
//     agent couvrait A et B aux mêmes heures (« 2 offen · machbar »). La prévision (bedarfsprognose) comptait chaque
//     personne dans la capacité de CHAQUE fonction du jour : un agent SI+SA masquait un déficit. Ici, un couplage COMMUN :
//      · `wocheGemeinsam` — les postes ouverts d'une semaine, groupés en créneaux (chevauchement, nuit après minuit,
//        moins de 11 h de repos entre deux Schichten = la même personne ne tient pas les deux ; le trajet est dans ce
//        repos), puis un couplage par identifiant de personne, toutes fonctions et tous Kästen confondus ; d'abord les
//        personnes sûres, puis celles « à confirmer » ; le conflit nomme les créneaux concernés ;
//      · `tageGemeinsam` — la prévision : par jour, une personne ne compte qu'une fois, toutes fonctions confondues.
//  ③ LE LOGEMENT NUIT PAR NUIT. Une réservation qui touche UNE nuit valait « Unterkunft gebucht ». `unterkunftNaechte`
//     dit chaque nuit : réservations (une par personne), occupants, lits face aux personnes demandées, nuits manquantes,
//     arrivée et départ. Une réservation ne couvre que ses NUITS (`buchungsNaechte`, règle de la maison) : un séjour
//     qui finit le jour de l'arrivée ne compte pas cette nuit-là ; une réservation annulée (zurückgenommen) est exclue.
//  ⑥ LE STOCK PARTAGÉ. Deux lignes « Funkgerät: 2 » étaient comparées chacune au même stock. `materialGruppieren`
//     regroupe par article avant la comparaison (une ligne retransmise, même `id`, compte une fois) ;
//     `doppelteMaterialZeilen` / `materialZusammenfuehren` proposent la fusion à la saisie.
//  PUR : ni React, ni I/O, ni horloge implicite.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { clean, gleicherName } from "../format.js"; import { ruheWochengrenzeAn, fensterBerlin } from "../hotfixRuheWochengrenze1215.js";   // hotfix:ruhe_wochengrenze_1215 (Z-DST-01)
import { aufenthaltDaten } from "../../modules/unterkunft/entscheidung.js";
import { naechteDesDossiers, anreiseVorabendNoetig } from "../../modules/unterkunft/planFreigabe.js";

export const MACHBARKEIT_PAAR_SCHALTER = "hotfix:machbarkeit_paar_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function paarAn() {
  try { return schalterAn(MACHBARKEIT_PAAR_SCHALTER) === true; } catch { return false; }
}

/** Le repos entre deux Schichten (ArbZG § 5) : moins, et la même personne ne peut pas tenir les deux. Le trajet y est. */
export const RUHE_MIN = 11 * 60;

// ------------------------------------------------------------
//  LE COUPLAGE À CAPACITÉS (chemins augmentants). `plaetze` : Map(slot → nombre de places) ;
//  `kandidaten` : Map(personne → [slots]) ; l'ordre des personnes et des slots fait foi (déterministe).
//  → Map(slot → [personnes]).
// ------------------------------------------------------------
export function zuteilen(plaetze, kandidaten) {
  const belegt = new Map([...plaetze.keys()].map((s) => [s, []]));
  const versuch = (p, besucht) => {
    for (const s of kandidaten.get(p) || []) {
      if (besucht.has(s) || !belegt.has(s)) continue;
      besucht.add(s);
      const l = belegt.get(s);
      if (l.length < (plaetze.get(s) || 0)) { l.push(p); return true; }
      for (let i = 0; i < l.length; i += 1) {
        const q = l[i];
        // q cède sa place s'il en trouve une autre ; il ne revient pas sur s (déjà visité).
        if (versuch(q, besucht)) { l[i] = p; return true; }
      }
    }
    return false;
  };
  for (const p of kandidaten.keys()) versuch(p, new Set());
  return belegt;
}

/** Deux étages : les personnes sûres d'abord, puis « à confirmer » sur les places qui restent.
 *  `sicher`, `offen` : Map(personne → [slots]). → { sicher: Map(slot→[p]), offen: Map(slot→[p]) } */
export function zuteilenZweiStufen(plaetze, sicher, offen) {
  const s1 = zuteilen(plaetze, sicher);
  const rest = new Map([...plaetze].map(([s, n]) => [s, Math.max(0, n - (s1.get(s) || []).length)]));
  const schon = new Set([...s1.values()].flat());
  const o = new Map([...offen].filter(([p]) => !schon.has(p)));
  const s2 = zuteilen(rest, o);
  return { sicher: s1, offen: s2 };
}

// ------------------------------------------------------------
//  LE CRÉNEAU D'UNE SCHICHT : [début, fin) en minutes depuis le 01.01.1970 (UTC, jour de l'ISO).
//  « 22:00-06:00 » finit le lendemain ; une heure illisible occupe toute la journée (prudence).
// ------------------------------------------------------------
const ZEIT = /(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|bis)\s*(\d{1,2})(?:[:.](\d{2}))?/;
export function zeitfenster(iso, uhrzeit) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return null;
  const tag = Date.UTC(+m[1], +m[2] - 1, +m[3]) / 60000;
  const z = ZEIT.exec(String(uhrzeit || "")); const berlin = ruheWochengrenzeAn() ? `${m[1]}-${m[2]}-${m[3]}` : null; const bf = !z && berlin ? fensterBerlin(berlin, null, null) : null; if (bf) return bf;
  if (!z) return { von: tag, bis: tag + 1440, gelesen: false };
  const a = (+z[1]) * 60 + (+(z[2] || 0));
  let b = (+z[3]) * 60 + (+(z[4] || 0));
  if (b <= a) b += 1440; const bg = berlin ? fensterBerlin(berlin, a, b) : null; if (bg) return bg;
  return { von: tag + a, bis: tag + b, gelesen: true };
}

/** Deux créneaux que la même personne ne peut pas tenir tous les deux (chevauchement ou repos < 11 h). */
export function kollidiert(a, b) {
  if (!a || !b) return true;
  return a.von < b.bis + RUHE_MIN && b.von < a.bis + RUHE_MIN;
}

/** Les groupes de créneaux liés (union-find) : `fenster` = [créneau] → [[indices]]. */
export function konfliktGruppen(fenster) {
  const vater = fenster.map((_, i) => i);
  const wurzel = (i) => (vater[i] === i ? i : (vater[i] = wurzel(vater[i])));
  for (let i = 0; i < fenster.length; i += 1) {
    for (let j = i + 1; j < fenster.length; j += 1) if (kollidiert(fenster[i], fenster[j])) vater[wurzel(i)] = wurzel(j);
  }
  const g = new Map();
  fenster.forEach((_, i) => { const r = wurzel(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); });
  return [...g.values()];
}

// ------------------------------------------------------------
//  ① « DIESE WOCHE PRÜFEN » — le couplage commun. `zeilen` : les lignes de wochePruefen, chacune portant
//  `_kandidaten` [{ k, sicher, schonHier }] (machbarkeit, sous la clé) et `uhrzeit`. Modifie les lignes EN PLACE :
//  fehlt, status, zugeteilt { sicher, zuBestaetigen }, konflikt [{ baustelle, iso, uhrzeit, label }].
//  `stand` : ZEILEN_STAND (passé par l'appelant). → { fehlen } (les postes qui manquent, toutes lignes).
// ------------------------------------------------------------
export function wocheGemeinsam(zeilen, stand) {
  const fenster = zeilen.map((z) => zeitfenster(z.iso, z.uhrzeit));
  let fehlen = 0;
  for (const gruppe of konfliktGruppen(fenster)) {
    const plaetze = new Map(), sicher = new Map(), offen = new Map(), wer = new Map();
    for (const i of gruppe) {
      const z = zeilen[i];
      plaetze.set(i, Math.max(0, Number(z.offen) || 0));
      for (const c of Array.isArray(z._kandidaten) ? z._kandidaten : []) {
        if (!c || !c.k || c.schonHier) continue;   // déjà posé ici : il tient sa propre place
        const ziel = c.sicher ? sicher : offen;
        if (!ziel.has(c.k)) ziel.set(c.k, []);
        ziel.get(c.k).push(i);
        if (!wer.has(c.k)) wer.set(c.k, new Set());
        wer.get(c.k).add(i);
      }
    }
    // une personne sûre pour une ligne et « à confirmer » pour une autre : elle est candidate des deux étages
    for (const [k, l] of offen) if (sicher.has(k)) sicher.get(k).push(...l.filter((i) => !sicher.get(k).includes(i)));
    const ordnen = (m) => new Map([...m].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, l]) => [k, [...l].sort((x, y) => x - y)]));
    const r = zuteilenZweiStufen(plaetze, ordnen(sicher), ordnen(offen));
    let verloren = false;
    for (const i of gruppe) {
      const z = zeilen[i];
      const s = (r.sicher.get(i) || []).length, o = (r.offen.get(i) || []).length;
      const vorher = Number(z.fehlt) || 0;
      const jetzt = Math.max(vorher, (Number(z.offen) || 0) - s - o);
      if (jetzt > vorher) verloren = true;
      z.zugeteilt = { sicher: s, zuBestaetigen: o };
      z.fehlt = jetzt;
      fehlen += jetzt;
      if (jetzt > 0) z.status = stand.LUECKE;
      else if (o > 0 && z.status === stand.GEDECKT) z.status = stand.ZU_BESTAETIGEN;
    }
    // le conflit : le créneau a perdu des places parce que des lignes visent les mêmes personnes ; chaque ligne
    // concernée nomme les autres créneaux qui les visent aussi
    for (const i of gruppe) {
      const geteilt = new Set();
      for (const [, l] of wer) if (l.has(i)) for (const j of l) if (j !== i) geteilt.add(j);
      zeilen[i].konflikt = verloren && geteilt.size
        ? [...geteilt].sort((a, b) => a - b).map((j) => ({ baustelle: zeilen[j].baustelle, iso: zeilen[j].iso, uhrzeit: zeilen[j].uhrzeit || "", label: zeilen[j].label }))
        : [];
    }
  }
  for (const z of zeilen) delete z._kandidaten;
  return { fehlen };
}

// ------------------------------------------------------------
//  ① LA PRÉVISION — par jour, une personne une fois, toutes fonctions confondues. `rows` : les lignes d'UNE KW
//  (bedarfsprognose), `tage` : les jours de la KW (t.iso, t.bedarf Map code → n), `texte` : BEDARF_TEXT.
//  Recompte EN PLACE kapazitaet, unsicher, defizit, ueberschuss (et les textes qui en dépendent), et pose
//  `detail.geteilt` (Personen-Tage possibles pour plusieurs fonctions le même jour).
// ------------------------------------------------------------
export function tageGemeinsam(rows, tage, texte = {}) {
  if (!Array.isArray(rows) || !rows.length) return rows;
  const neu = new Map(rows.map((z) => [z.funktion, { kap: 0, uns: 0, def: 0, defS: 0, jeTag: [] }]));
  let geteilt = 0;
  const key = (x) => (x && (x.maId || `name:${x.name}`)) || null;
  for (const t of tage || []) {
    const plaetze = new Map(), sicher = new Map(), offen = new Map();
    for (const z of rows) {
      plaetze.set(z.funktion, Number(t.bedarf && t.bedarf.get(z.funktion)) || 0);
      const d = z.detail || {};
      for (const x of d.mobilisierbar || []) if ((x.tage || []).includes(t.iso)) { const k = key(x); if (!sicher.has(k)) sicher.set(k, []); sicher.get(k).push(z.funktion); }
      for (const x of d.unsicher || []) if ((x.tage || []).includes(t.iso)) { const k = key(x); if (!offen.has(k)) offen.set(k, []); if (!offen.get(k).includes(z.funktion)) offen.get(k).push(z.funktion); }
    }
    for (const [, l] of sicher) if (l.length > 1) geteilt += 1;
    const ordnen = (m) => new Map([...m].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, l]) => [k, [...l].sort()]));
    const S = ordnen(sicher);
    const O = ordnen(new Map([...offen].filter(([k]) => !sicher.has(k))));
    const r = zuteilenZweiStufen(plaetze, S, O);
    // le reste (personnes non couplées : leurs fonctions sont pleines) compte pour la première de leurs fonctions
    const gekoppelt1 = new Set([...r.sicher.values()].flat()), gekoppelt2 = new Set([...r.offen.values()].flat());
    const ueber1 = new Map(), ueber2 = new Map();
    for (const [k, l] of S) if (!gekoppelt1.has(k) && l.length) ueber1.set(l[0], (ueber1.get(l[0]) || 0) + 1);
    for (const [k, l] of O) if (!gekoppelt2.has(k) && l.length) ueber2.set(l[0], (ueber2.get(l[0]) || 0) + 1);
    for (const z of rows) {
      const n = neu.get(z.funktion);
      const s = (r.sicher.get(z.funktion) || []).length;
      n.kap += s + (ueber1.get(z.funktion) || 0);
      n.uns += (r.offen.get(z.funktion) || []).length + (ueber2.get(z.funktion) || 0);
      n.def += Math.max(0, (plaetze.get(z.funktion) || 0) - s);
      n.defS += Math.max(0, (plaetze.get(z.funktion) || 0) - s - (r.offen.get(z.funktion) || []).length);
      n.jeTag.push({ iso: t.iso, bedarf: plaetze.get(z.funktion) || 0, kapazitaet: s + (ueber1.get(z.funktion) || 0) });
    }
  }
  for (const z of rows) {
    const n = neu.get(z.funktion);
    z.kapazitaet = n.kap;
    z.unsicher = n.uns;
    z.defizit = n.def;
    z.jeTag = n.jeTag;
    Object.defineProperty(z, "defizitSicher1215", { value: n.defS, enumerable: false, configurable: true });   // le déficit sûr, jour par jour (carte Abdeckung)
    z.ueberschuss = Math.max(0, n.kap - z.bedarf);
    if (z.detail) z.detail.geteilt = geteilt;
    if ("schulungText" in z && z.schulung) z.schulungText = z.defizit > 0 ? (texte.SCHULUNG_HILFT_SPAETER || z.schulungText) : null;
    if ("hinweis" in z) z.hinweis = z.defizit > 0 ? (texte.JETZT_QUALIFIZIERTE || z.hinweis) : null;
  }
  return rows;
}

// ------------------------------------------------------------
//  ③ LE LOGEMENT NUIT PAR NUIT. `zeile` : la ligne Unterkunft de machbarkeit (sa forme d'aujourd'hui) ;
//  `entscheidungen` : les décisions Unterkunft (une par personne : mitarbeiterId/Name, von, bis, schritt) ;
//  `naechte` : les nuits du Auftrag (ISO) ; `benoetigt` : les personnes demandées par nuit. Une réservation couvre
//  les jours de `von` à `bis` inclus (les jours de travail de la personne, `tageInFolge`), et seulement ses NUITS
//  (`buchungsNaechte`) : un séjour qui finit le jour de l'arrivée ne couvre pas cette nuit-là.
//  → la ligne, complétée : naechte1215 [{ iso, betten, benoetigt, belegt[], fehlt }], fehlendeNaechte, anreise, abreise.
// ------------------------------------------------------------
export const UK_TEXT_1215 = Object.freeze({
  TEILWEISE: "Unterkunft nur für einen Teil der Nächte gebucht",
  ALLE_NAECHTE_BETTEN: "Für jede Nacht gebucht — nicht für alle Personen",
  ALLE: "Für jede Nacht und jede Person gebucht",
  KEINE: "Für keine dieser Nächte gebucht",
});

// REPRISE 15.12 (correction 2, R42) — LES NUITS D'UNE RÉSERVATION. La règle de la maison, pas une seconde :
// `naechteDesDossiers` (un `naechte` porté par le dossier gagne ; sinon Nachtschicht = tous les jours, Tagschicht =
// jours − 1 : on dort ENTRE deux journées) et `aufenthaltDaten` (arrivée, départ) de unterkunft/planFreigabe.js et
// entscheidung.js — celles qui préparent la recherche et la Belegung. Une nuit est couverte de l'arrivée au départ,
// le départ EXCLU ; jamais au-delà de la fenêtre `von`–`bis` du dossier (le compte d'avant reste le plafond).
// → { von, bis } (ISO, bis INCLUS), ou null : aucune nuit.
const tagVor = (iso) => { const [j, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(j, m - 1, d - 1)).toISOString().slice(0, 10); };
export function buchungsNaechte(e) {
  const t = (v) => clean(v == null ? "" : String(v)).slice(0, 10);
  const von = e ? t(e.von) : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(von)) return null;
  let bis = t(e.bis) || von;
  const n = naechteDesDossiers(e);
  if (n != null && Number.isFinite(n)) {
    const { abreise } = aufenthaltDaten({ von, naechte: n, anreiseVorabend: e.naechte == null && anreiseVorabendNoetig(e) });
    if (!abreise) return null;
    const letzte = tagVor(abreise);
    if (letzte < bis) bis = letzte;
  }
  return bis >= von ? { von, bis } : null;
}

// REPRISE 15.12 (Reste 1) — UNE SEULE SOURCE. La réservation couvre-t-elle au moins une des nuits demandées ? Lue par
// l'étiquette (« gebucht ») et la Wirtschaft (prix, réserve « à confirmer ») via unterkunftZeile, comme par la ligne nuit
// par nuit : jamais « gebucht » à côté de « Für keine dieser Nächte gebucht ».
export function buchungDeckt(e, naechte) {
  const f = buchungsNaechte(e);
  return !!f && Array.isArray(naechte) && naechte.some((iso) => f.von <= iso && f.bis >= iso);
}

export function unterkunftNaechte({ zeile, entscheidungen, baustelle, naechte, benoetigt, stand }) {
  if (!zeile || !Array.isArray(entscheidungen) || !Array.isArray(naechte) || !naechte.length) return zeile;
  const gebucht = entscheidungen.filter((e) => e && !e.zurueckgenommen && clean(e.wahl) === "unterkunft"
    && clean(e.angebotName) && baustelle && gleicherName(e.baustelle, baustelle) && ["gebucht", "beendet"].includes(clean(e.schritt)));
  if (!gebucht.length) return zeile;
  const fenster = new Map(gebucht.map((e) => [e, buchungsNaechte(e)]));
  const proNacht = naechte.map((iso) => {
    const hier = gebucht.filter((e) => { const f = fenster.get(e); return !!f && f.von <= iso && f.bis >= iso; });
    const bett = new Map();   // R43 : un lit = un dossier (`id`) — deux envois du même dossier ne font jamais deux lits
    for (const e of hier) { const k = clean(e.id) ? "id:" + clean(e.id) : gebucht.indexOf(e); bett.set(k, [...(bett.get(k) || []), e]); }
    const belegt = [], doppelt = [];
    for (const l of bett.values()) {   // affectation PROUVÉE : un lit, un seul nom ; sans nom = capacité seule ; deux noms = à dire (Regel 15), aucun prouvé
      const namen = [...new Set(l.map((e) => clean(e.mitarbeiterName)).filter(Boolean))];
      if (namen.length === 1) belegt.push(namen[0]); else if (namen.length > 1) doppelt.push(namen);
    }
    const betten = bett.size, zugeordnet = belegt.length;
    const n = Number(benoetigt) || 0;
    return { iso, betten, benoetigt: n, belegt: [...new Set(belegt)], fehlt: Math.max(0, n - betten), gedeckt: betten > 0,
      ...(zugeordnet !== betten ? { zugeordnet } : {}), ...(doppelt.length ? { doppelt } : {}) };
  });
  const fehlendeNaechte = proNacht.filter((n) => !n.gedeckt).map((n) => n.iso);
  const zuWenig = proNacht.filter((n) => n.gedeckt && n.fehlt > 0).map((n) => n.iso);
  const erste = proNacht[0], letzte = proNacht[proNacht.length - 1];
  const status = fehlendeNaechte.length ? stand.LUECKE : zuWenig.length ? stand.ZU_BESTAETIGEN : stand.GEDECKT;
  const text = fehlendeNaechte.length === proNacht.length ? UK_TEXT_1215.KEINE   // aucune nuit : pas « un Teil »
    : fehlendeNaechte.length ? UK_TEXT_1215.TEILWEISE : zuWenig.length ? UK_TEXT_1215.ALLE_NAECHTE_BETTEN : UK_TEXT_1215.ALLE;
  return { ...zeile, status, text,
    naechte1215: proNacht, fehlendeNaechte, zuWenigBetten: zuWenig,
    anreise: { iso: erste.iso, gedeckt: erste.gedeckt }, abreise: { iso: letzte.iso, gedeckt: letzte.gedeckt },
    gedeckteNaechte: proNacht.length - fehlendeNaechte.length, naechteGesamt: proNacht.length };
}

// ------------------------------------------------------------
//  ⑥ LE MATÉRIEL PAR ARTICLE. `gefragt` : [{ name, menge, artikelId? }] ; `inventar` : les articles ;
//  `normName`, `mengeZahl` : les fonctions de machbarkeit (passées : aucune copie de la règle).
//  → [{ name, menge, artikelId?, zeilen }] : une entrée par article (ou par nom inconnu), quantités additionnées ;
//  une quantité non dite rend la somme non dite.
// ------------------------------------------------------------
// Le motif de la ligne Material (sous la clé) : la VRAIE cause. Le stock utilisable ne suffit pas → « 4 gebraucht, 2 frei —
// 2 fehlen (je Nacht) » ; il suffirait, mais des sorties ailleurs le prennent → le motif « gebunden » d'aujourd'hui.
const deZahl = (n) => String(Math.round(Number(n) * 100) / 100).replace(".", ",");
export function materialGrund1215(positionen, gebundenText) {
  const teile = [];
  let bindung = false;
  const kurz = (positionen || []).filter((p) => p && p.status === "gebunden" && Array.isArray(p.naechte));
  for (const p of kurz) {
    const fehlend = p.naechte.filter((n) => n && !n.reicht);
    const nutzbar = Math.max(0, (Number(p.bestand) || 0) - (Number(p.defekt) || 0));
    if (!fehlend.length || nutzbar >= p.menge) { bindung = true; continue; }
    const frei = Math.max(0, Math.min(...fehlend.map((n) => n.frei)));
    const fehlt = Math.max(...fehlend.map((n) => Math.max(0, p.menge - n.frei)));
    const satz = `${deZahl(p.menge)} gebraucht, ${deZahl(frei)} frei — ${deZahl(fehlt)} ${fehlt === 1 ? "fehlt" : "fehlen"} (je Nacht)`;
    teile.push(kurz.length > 1 ? `${p.name}: ${satz}` : satz);
  }
  if (bindung) teile.push(gebundenText);
  return teile.join("; ") || gebundenText;
}

// REPRISE 15.12 (correction 3, R48) — une ligne RETRANSMISE (même identifiant de ligne `id`) n'est pas une demande de
// plus : elle compte une fois, à la place de sa première venue, avec ce que la DERNIÈRE transmission dit. Deux lignes
// distinctes (identifiants différents, ou sans identifiant) restent deux demandes et s'additionnent.
const zeilenKennung = (m) => (m && m.id != null ? clean(String(m.id)) : "");
function einmalJeZeile(gefragt) {
  const letzte = new Map();
  for (const m of gefragt || []) { const id = zeilenKennung(m); if (id) letzte.set(id, m); }
  const gesehen = new Set();
  const out = [];
  for (const m of gefragt || []) {
    const id = zeilenKennung(m);
    if (!id) { out.push(m); continue; }
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    out.push(letzte.get(id));
  }
  return out;
}

export function materialGruppieren(gefragt, inventar, normName, mengeZahl) {
  const g = new Map();
  for (const m of einmalJeZeile(gefragt)) {
    if (!m || !clean(m.name)) continue;
    const art = (inventar || []).find((x) => x && ((m.artikelId && x.id === m.artikelId) || normName(x.name) === normName(m.name))) || null;
    const k = art ? `id:${art.id}` : `name:${normName(m.name)}`;
    const roh = mengeZahl(m.menge);
    const menge = roh == null || roh === "" || !Number.isFinite(Number(roh)) ? null : Number(roh);
    const x = g.get(k);
    if (!x) g.set(k, { ...m, ...(art ? { artikelId: art.id } : {}), menge, zeilen: 1, _null: menge == null });
    else { x.zeilen += 1; x._null = x._null || menge == null; x.menge = x._null ? null : Math.round((x.menge + menge) * 100) / 100; }
  }
  return [...g.values()].map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "_null")));
}

/** À la saisie : les noms qui reviennent (même article, écrit pareil à la casse et aux espaces près).
 *  → [{ name, zeilen, mengen[] }] */
export function doppelteMaterialZeilen(liste) {
  const g = new Map();
  for (const m of Array.isArray(liste) ? liste : []) {
    const n = clean(m && m.name);
    if (!n) continue;
    const k = n.toLowerCase().replace(/\s+/g, " ");
    if (!g.has(k)) g.set(k, { name: n, zeilen: 0, mengen: [] });
    const x = g.get(k); x.zeilen += 1; x.mengen.push(m.menge == null || m.menge === "" ? null : m.menge);
  }
  return [...g.values()].filter((x) => x.zeilen > 1);
}

/** La fusion proposée : une ligne par nom, quantités additionnées (une quantité non dite reste non dite). */
export function materialZusammenfuehren(liste, zahl = (v) => (v == null || v === "" ? null : Number(String(v).replace(",", ".")))) {
  const g = new Map();
  for (const m of Array.isArray(liste) ? liste : []) {
    const n = clean(m && m.name);
    if (!n) continue;
    const k = n.toLowerCase().replace(/\s+/g, " ");
    const z = zahl(m.menge);
    const x = g.get(k);
    if (!x) g.set(k, { name: n, menge: Number.isFinite(z) ? z : null, _null: !Number.isFinite(z) });
    else { x._null = x._null || !Number.isFinite(z); x.menge = x._null ? null : Math.round((x.menge + z) * 100) / 100; }
  }
  return [...g.values()].map(({ name, menge }) => ({ name, menge: menge == null ? "" : String(menge).replace(".", ",") }));
}
