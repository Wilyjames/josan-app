// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — l'aide PRIVÉE des domaines antraege, finanzen, kommunikation, verwaltung, qm, signale et des profils
//  statistiker, chefin, projektmanager, administrator (CONTRAT-INNEN-1222, clé planspiel:innen_modell_1222).
//  Module PUR : ni React, ni lecture, ni horloge, ni paie. Le jour vient de `heute`.
//  Un objet = la forme du contrat, toujours complète : ce qui n'est pas lu vaut null, et sa source est nommée dans nichtGelesen.
// ============================================================
import { euro as euroApp } from "../../../../../../lib/format.js";   // la monnaie n'est jamais composée à la main (n°91)
import { txt, liste, istObj, istFehler, isoTag, bueroSicht, baustellenIndex } from "../../_innen.js";
import { kwGrenzen, kwVon } from "../../kw.js";
import { mitLeer } from "./_leer.js";
import { arbzgArbeitsMinuten } from "../../../../../../lib/pauseRegel.js";
import { adresseBauen, linkAdresse } from "../../../../../../lib/navigation/adresse.js";

export { txt, liste, istObj, isoTag, kwGrenzen };

const TAG_MS = 86400000;
const ms = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/** « AAAA-MM-JJ » (ou tout ce que isoTag lit) → « TT.MM.JJJJ » ; illisible → null. */
export function deDatum(v) {
  const s = isoTag(v);
  return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : null;
}
/** Le jour n jours après (n négatif : avant). */
export const tagPlus = (iso, n) => new Date(ms(iso) + n * TAG_MS).toISOString().slice(0, 10);
/** Les jours de `heute` à `bis` (négatif = passé) ; null si l'un manque. */
export function tageBis(heute, bis) {
  const a = isoTag(heute), b = isoTag(bis);
  return a && b ? Math.round((ms(b) - ms(a)) / TAG_MS) : null;
}
export const tageWort = (n) => (Math.abs(n) === 1 ? "1 Tag" : `${Math.abs(n)} Tage`);
/** « heute », « seit 3 Tagen vorbei », « in 2 Tagen ». */
export function fristWort(heute, frist) {
  const n = tageBis(heute, frist);
  if (n == null) return null;
  if (n === 0) return "heute";
  const t = Math.abs(n) === 1 ? "1 Tag" : `${Math.abs(n)} Tagen`;
  return n < 0 ? `seit ${t} vorbei` : `in ${t}`;
}

/** Les heures entre deux « HH:MM » (une Schicht de nuit passe minuit) ; null si l'une manque ou si elles sont égales. */
export function stundenZwischen(von, bis) {
  const m = (v) => { const r = /^(\d{1,2}):(\d{2})/.exec(txt(v)); return r && +r[1] < 25 && +r[2] < 60 ? +r[1] * 60 + +r[2] : null; };
  const a = m(von), b = m(bis);
  if (a == null || b == null || a === b) return null;
  return Math.round(((b - a + 1440) % 1440) / 6) / 10;
}
/** Les heures travaillées d'une Schicht : sa durée moins la pause légale (lib/pauseRegel.js), la règle du Wochenplan. */
export const arbeitsStunden = (von, bis) => { const h = stundenZwischen(von, bis); return h == null ? null : Math.round((arbzgArbeitsMinuten(h * 60) / 60) * 100) / 100; };
/** La somme des heures connues ; null si aucune ne l'est (jamais 0 inventé). */
export function stundenSumme(xs) {
  const z = liste(xs).filter((x) => typeof x === "number" && Number.isFinite(x));
  return z.length ? Math.round(z.reduce((a, b) => a + b, 0) * 10) / 10 : null;
}
/** Un montant du registre, écrit comme l'écran ; null si illisible. */
export function euro(v) {
  if (v == null || txt(v) === "" || !Number.isFinite(Number(v))) return null;
  return euroApp(Number(v)).replace(/^-/, "−");
}

/** L'adresse d'un écran de l'app (« /?ort=… »). */
export function ziel(view, mehr = {}) {
  const p = adresseBauen({ view, ...mehr });
  return p === "/" ? null : linkAdresse(p);
}

/** Les mots simples des sources (jamais la clé technique). */
export const WORT = Object.freeze({
  antraege: "Anträge", abwesenheiten: "Abwesenheiten", schichten: "Wochenplan", mitarbeiter: "Mitarbeiter", baustellen: "Baustellen",
  rechnreg: "Rechnungsausgang", ergebnisse: "Kosten und Ergebnis der Baustellen", wirtschaft: "Projekte mit Vertrag und Ergebnis", belege: "Eingegangene Dateien", kostenOffen: "Kosten ohne Zuordnung", befunde: "Befunde",
  post: "Nachrichten", postfach: "Postfach deiner Abteilung", vonMitarbeitern: "Nachrichten der Mitarbeiter", unbestaetigt: "Bestätigungen", rueckzug: "Zurückgezogene Erinnerungen", verwaltung: "Dokumente der Mitarbeiter", personen: "Eintritt und Austritt", schulungen: "Schulungen",
  abweichungen: "Abweichungen", einweisungen: "Einweisungen", auditmappen: "Audit-Mappen", unfaelle: "Unfälle",
  meldungen: "Signale", konten: "Konten", projekte: "Projekte", nachtraege: "Nachträge",
});

/** Une source : ce que l'hôte a lu, ou null (absente, en erreur). `art` : "liste" | "objekt". */
export function quelle(gelesen, name, art = "liste") {
  const v = istObj(gelesen) ? gelesen[name] : null;
  if (v == null || istFehler(v)) return null;
  return art === "liste" ? (Array.isArray(v) ? v.filter(istObj) : null) : istObj(v) ? v : null;
}

/**
 * Le contexte d'un modèle : les sources, le jour, la semaine, les noms (règle de la maison : seul le bureau les lit), les droits.
 * `rechte` = les écrans du profil ; `gelesen.darf` = { domaine: bool } (droit d'écrire, posé par l'hôte ; absent = non vérifié → le geste
 * reste une porte vers l'écran, qui juge lui-même).
 */
export function kontext({ gelesen = null, heute = null, kw = null, rechte = null, profil = null, selbst = null } = {}) {
  const q = istObj(gelesen) ? gelesen : {};
  const tag = isoTag(heute) || null;
  const woche = kwGrenzen(txt(kw)) || (tag ? kwGrenzen(kwVon(tag)) : null);
  const buero = bueroSicht(profil);
  const namen = new Map(liste(quelle(q, "mitarbeiter")).filter((m) => txt(m.id) && txt(m.name)).map((m) => [txt(m.id), txt(m.name)]));
  const nicht = new Set();
  const darf = istObj(q.darf) ? q.darf : {};
  const bauId = baustellenIndex(quelle(q, "baustellen"));
  return {
    q, tag, woche, profil: txt(profil), selbst: txt(selbst), buero,
    /** La source, et son nom dans « nicht gelesen » si elle manque. */
    lies(name, art = "liste") { const v = quelle(q, name, art); if (v == null) nicht.add(WORT[name] || name); return v; },
    fehlt(wort) { nicht.add(wort); },
    nichtGelesen: () => [...nicht],
    /** Le nom d'une personne (bureau), « Du » (soi-même), sinon null. */
    wer(id, name = null) {
      const i = txt(id);
      if (buero) return namen.get(i) || txt(name) || null;
      return i && i === txt(selbst) ? "Du" : null;
    },
    /** La personne se montre-t-elle à celui qui regarde ? */
    sieht: (id) => buero || (!!txt(selbst) && txt(id) === txt(selbst)),
    bau(name) { const id = bauId ? bauId(name) : null; return id ? `baustelle:${id}` : null; },
    /** Un geste, seulement si l'écran est ouvert au profil et si le droit d'écrire n'est pas refusé. */
    geste(id, name, view, { bereich = null, adresse = null } = {}) {
      if (!Array.isArray(rechte) || !rechte.includes(view)) return null;
      if (bereich && darf[bereich] === false) return null;
      const z = adresse || ziel(view);
      return z ? { id, name, ziel: z } : null;
    },
  };
}

const zeile = (v) => (Array.isArray(v) ? v.filter(Boolean).join(" · ") : txt(v)) || null;

/** Un objet du contrat, complet. Un champ inconnu vaut null ; `fuenf.geste` = le premier geste possible. */
export function objekt(o) {
  const gesten = liste(o.gesten).filter(Boolean);
  const f = istObj(o.fuenf) ? o.fuenf : {};
  const bedingungen = liste(o.bedingungen).filter(Boolean).map((b) => ({ id: b.id, name: b.name, zustand: b.zustand }));
  const fehlt = zeile(f.fehlt) || zeile(bedingungen.filter((b) => b.zustand !== "ok").map((b) => b.name));
  return {
    id: o.id, art: o.art, name: txt(o.name) || null, stufe: o.stufe, zustand: o.zustand, grund: zeile(o.grund),
    verantwortlich: txt(o.verantwortlich) || null, frist: deDatum(o.frist), stunden: typeof o.stunden === "number" ? o.stunden : null,
    links: [...new Set(liste(o.links).filter(Boolean))], bedingungen,
    fuenf: { geplant: zeile(f.geplant), getan: zeile(f.getan), beweise: zeile(f.beweise),
      fehlt: fehlt || (o.zustand === "ok" ? "Nichts" : null), geste: gesten.length ? gesten[0].name : o.zustand === "ok" ? "Keine" : null },
    gesten, tuer: null,
  };
}
/** Une condition. `v` : true = remplie, false = manque, "blockiert", null = non lue. */
export const bedingung = (id, name, v) => ({ id, name, zustand: v === true ? "ok" : v === false ? "offen" : v === "blockiert" ? "blockiert" : "ohne" });

const RANG = Object.freeze({ blockiert: 0, offen: 1, ohne: 2, ok: 3 });
const fristIso = (o) => (o.frist ? o.frist.split(".").reverse().join("-") : "9999");
/** Un objet bloqué est arrêté devant la porte de la pièce suivante, avec la raison ; dans la dernière pièce, devant la sortie. */
function mitTuer(o, stufen, ausgang) {
  if (o.zustand !== "blockiert") return { ...o, tuer: null };
  const n = stufen[stufen.findIndex((s) => s.id === o.stufe) + 1] || null;
  return { ...o, tuer: { nach: n ? n.id : null, name: n ? `Tür zu ${n.raum.name}` : `Ausgang zu ${ausgang.name}`, grund: o.grund } };
}

/** Les objets du lecteur d'aujourd'hui qui portent un autre id ici. */
const HIER = [[/^nk:/, "abweichung:"], [/^meldung:/, "signal:"]];
const hierId = (id) => HIER.reduce((s, [re, neu]) => s.replace(re, neu), id);
const wertText = (v) => (typeof v === "number" ? v : null);

/** Tous les contenus du modèle d'aujourd'hui (`alt`), à plat : ses objets, Abläufe, signaux, gestes ; un profil a ses propres formes. */
export function altInhalte(alt) {
  if (!istObj(alt) || alt.verweigert === true) return [];
  const aus = [], g = (l) => liste(l).filter(istObj), dazu = (id, art, name, mehr = {}) => { if (txt(name)) aus.push({ id, art, name: txt(name), stand: null, anzahl: null, links: [], ziel: null, ...mehr }); };
  const link = (v) => (/^\//.test(txt(v)) ? txt(v) : null);
  const obj = (o, vor = "") => dazu(`${vor}${txt(o.id)}`, "objekt", o.titel, { stand: txt(o.zustandText) || null });
  const abl = (a, stand = null) => dazu(`ablauf:${txt(a.ablaufId || a.id || a.ketteId)}`, "ablauf", a.name || a.ablauf, { anzahl: wertText(a.laufend), stand });
  if (Array.isArray(alt.objekte)) {
    g(alt.objekte).forEach((o) => obj(o));
    for (const l of g(alt.links)) { const o = aus.find((x) => x.id === txt(l.von)); if (o) o.links.push(txt(l.nach)); }
    g(alt.ablaeufe).forEach((a) => abl(a));
  } else if (istObj(alt.objekte)) {
    const O = alt.objekte, A = istObj(alt.ablaeufe) ? alt.ablaeufe : {};
    g(O.arbeit).forEach((a, i) => dazu(`arbeit:${txt(a.ketteId) || i}:${i}`, "arbeit", a.ablauf || a.schritt, { stand: txt(a.schritt) || null }));
    g(O.austausch).forEach((a) => dazu(`austausch:${txt(a.mit)}`, "austausch", a.name, { anzahl: [a.gibt, a.bekommt, a.meldet].reduce((s, n) => s + (Number(n) || 0), 0), links: [`profil:${txt(a.mit)}`] }));
    liste(O.schirme).map(txt).filter(Boolean).forEach((v) => dazu(`schirm:${v}`, "schirm", schirmWort(v), { ziel: ziel(v) }));
    if (txt(O.lohn)) dazu("hinweis:geschuetzt", "hinweis", O.lohn);
    for (const [gruppe, wort] of [["eigen", "Eigener Ablauf"], ["beteiligt", "Beteiligt"], ["laufend", "Läuft"], ["kommend", "Kommt"], ["erledigt", "Erledigt"]]) g(A[gruppe]).forEach((a, i) => dazu(`${gruppe}:${txt(a.id || a.ketteId || a.ablaufId)}:${i}`, "ablauf", a.name, { stand: [wort, txt(a.schritt)].filter(Boolean).join(" · "), anzahl: liste(a.meineSchritte).length || null }));
    if (istObj(alt.bild1221)) g(alt.bild1221.objekte).forEach((o) => obj({ ...o, id: txt(o.id).split("|").pop() }));
  }
  g(alt.signale).forEach((s, i) => dazu(`signalart:${txt(s.code || s.id) || i}`, "signal", s.titel || s.name, { anzahl: wertText(s.anzahl) }));
  g(alt.gesten).forEach((x, i) => dazu(`geste:${txt(x.gesteId || x.id)}:${txt(x.ablauf) || i}`, "geste", x.titel, { ziel: link(x.link) }));
  const vu = new Set();
  return aus.filter((x) => !vu.has(x.id) && vu.add(x.id));
}
const SCHIRM_WORT = Object.freeze({ plan: "Wochenplan", quartal: "Wochen-Übersicht", bilanz: "Wochenbilanz", monat: "Monat", ln: "Leistungsnachweise", antr: "Anträge", stamm: "Stammdaten", msgs: "Mitteilungen", fuel: "Kraftstoff", lage: "Lage", rentab: "Rentabilität", defizit: "Defizit", finanzen: "Finanzen",
  statzuord: "Kosten-Zuordnung", statkosten: "Kosten", projekte: "Projekte", dokumente: "Dokumente", schulungen: "Schulungen", abweichungen: "Abweichungen", abwesenheiten: "Abwesenheiten", material: "Material", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", postfach: "Baustellen-Postfach",
  datencenter: "Datencenter", dokumentation: "Dokumentation", assistent: "Assistent", konto: "Konto", todos: "Aufgaben", showroom: "Team", entscheidungen: "Entscheidungen" });
const schirmWort = (v) => SCHIRM_WORT[v] || (/^[a-z]+$/.test(v) ? `Bildschirm ${v[0].toUpperCase()}${v.slice(1)}` : "Bildschirm");

/** Chaque contenu d'aujourd'hui, une fois : soit il EST un objet du modèle, soit il va dans la pièce que sa règle nomme. Rien n'est perdu. */
export function inhalteVerteilen(alt, objekte, orte) {
  const da = new Set(objekte.flatMap((o) => [o.id, ...liste(o.auch)])), alle = altInhalte(alt), rest = alle.filter((x) => !da.has(hierId(x.id)));
  const wo = (x) => { const s = `${x.name} ${x.id} ${x.stand || ""}`; return orte.find(([re]) => re.test(s))[1]; };
  return { vorher: alle.length, alsObjekt: alle.length - rest.length, inhalte: rest.map((x) => ({ id: x.id, art: x.art, name: x.name, stufe: wo(x), stand: x.stand, anzahl: x.anzahl, links: x.links, ziel: x.ziel })) };
}

/** Le bâtiment rendu : les pièces dans l'ordre du travail, chaque objet dans UNE pièce (puis urgence, puis échéance ; stable), la sortie. */
export function modellBauen(k, { frage, stufen, leer = null, ausgang, orte, objekte }) {
  const pos = new Map(stufen.map((s, i) => [s.id, i]));
  const O = liste(objekte).filter((o) => o && pos.has(o.stufe)).sort((a, b) => pos.get(a.stufe) - pos.get(b.stufe) || RANG[a.zustand] - RANG[b.zustand]
    || fristIso(a).localeCompare(fristIso(b)) || a.id.localeCompare(b.id));
  const { inhalte } = inhalteVerteilen(k.q.alt, O, orte);
  return { frage, achse: { art: "fluss", stufen: mitLeer(k, leer, stufen, O) }, objekte: O.map(({ auch, ...o }) => { void auch; return mitTuer(o, stufen, ausgang); }), ausgang, inhalte, nichtGelesen: k.nichtGelesen() };
}
/** Les Schichten d'une personne dans la semaine montrée : [{ …schicht, stunden }] ; null si le plan n'est pas lu. */
export function schichtenVon(k, maId, { ab = null } = {}) {
  const S = quelle(k.q, "schichten");
  if (!S || !k.woche) return null;
  const v = ab && ab > k.woche.von ? ab : k.woche.von;
  return S.filter((s) => txt(s.ma) && txt(s.ma) === txt(maId) && s.datum >= v && s.datum <= k.woche.bis)
    .map((s) => ({ ...s, stunden: typeof s.stunden === "number" ? s.stunden : arbeitsStunden(s.von, s.bis) }));
}
