// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · LA MACHBARKEIT À QUATRE RÉPONSES (ZWILLING-SMART-2, 25.12.2026 ; docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md).
//  « Bereit » · « Mit Bedingung » (laquelle, et qui la lève) · « Gesperrt » (pourquoi, et le plus petit changement qui aide) · « Nicht geprüft » (quelle source manque, lue quand).
//
//  AUCUNE RÈGLE NEUVE. Le seul juge reste machbarkeit.js ; le partage des personnes entre plusieurs Schichten est celui de paar1215.js. Ici on traduit, et on REJOUE :
//  un changement n'est proposé que si le même juge, avec ce changement, laisse vraiment entrer la personne.
//  Une Schicht bloquée par deux motifs, ou par deux fonctions, compte une fois. Une source muette ne donne jamais « Bereit ».
//  PUR : ni écran, ni lecture, ni horloge. Lu par Smart, la ville et Wily (clé zwilling:dossier_1225, posée par l'appelant).
// ============================================================
import { machbarkeit, QUELLEN } from "./machbarkeit.js";
import { AUSNAHME, UNSICHER } from "../bedarfsprognose.js";
import { ZUORDNUNG_UNKLAR } from "./homonyme1222.js";
import { zeitfenster, konfliktGruppen, kollidiert, zuteilenZweiStufen, RUHE_MIN } from "./paar1215.js";
import { scheinLage } from "../hotfixAbdeckung1214.js";
import { serverGesperrt, serverSperreAn } from "../../modules/v2/anschluss/juges/richter.js";
import { ohneFunktionUndTitel } from "../../modules/verwaltung/sperreFrage1223.js";
import { DIENST } from "./loesen/vertrag.js";
import { weekEinsaetze } from "../woche.js";
import { effektiveZelle } from "../schichtKern.js";
import { funktionsCode } from "../funktionen.js";
import { gleicherName, namensSchluessel, splitUhrzeit, fmtH, parseHM } from "../format.js";
import { dayDate, isoDay } from "../dates.js";
import { ruhePruefen } from "../hotfixRuheWochengrenze1215.js";

export const ANTWORT = Object.freeze({ BEREIT: "bereit", BEDINGUNG: "bedingung", GESPERRT: "gesperrt", UNGEPRUEFT: "ungeprueft" });
export const ANTWORT_WORT = Object.freeze({ bereit: "Bereit", bedingung: "Mit Bedingung", gesperrt: "Gesperrt", ungeprueft: "Nicht geprüft" });
/** Ce qui l'emporte quand plusieurs réponses se rencontrent. */
const RANG = ["gesperrt", "ungeprueft", "bedingung", "bereit"];
export const schlimmste = (l) => RANG.find((a) => l.includes(a)) || ANTWORT.UNGEPRUEFT;

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), RUHE = "arbzg_ruhe";
const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`), einmal = (l) => [...new Set(l)];
const GRUND_KURZ = { [AUSNAHME.ABWESEND]: "abwesend", [AUSNAHME.SCHULUNG]: "in Schulung", [AUSNAHME.NICHT_VERFUEGBAR]: "nicht verfügbar", [AUSNAHME.NACHWEIS]: "ohne gültigen Nachweis",
  [AUSNAHME.SCHEIN_FEHLT]: "ohne diese Funktion", [AUSNAHME.SCHEIN_ABGELAUFEN]: "mit abgelaufenem Schein", [AUSNAHME.ANDERWEITIG_EINGEPLANT]: "schon eingeplant", [RUHE]: "ohne 11 Std. Ruhe" };
const BEDINGUNG = {
  [UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT]: (n) => ({ text: `${n} muss noch zusagen`, dienst: null }),
  [UNSICHER.NACHWEIS_OFFEN]: (n) => ({ text: `Nachweis von ${n} prüfen`, dienst: "verwaltung" }),
  [ZUORDNUNG_UNKLAR]: (n) => ({ text: `Im Plan klären, welche Person mit ${n} gemeint ist`, dienst: "einsatzleiter" }),
};

/** Eingeteilt ist noch nicht zugesagt (`wartet`, 25.12.) : der Platz ist besetzt, « Bereit » wäre ein Versprechen für jemanden, der noch nicht geantwortet hat. Ab drei Personen eine Zahl.
 *  Wessen Platz der Richter schon wieder offen zählt (abwesend, gesperrt), von dem wird keine Zusage mehr erwartet (JUMEAU-2 ; vu à l'écran : « Piet ist abwesend », dessous « Piet muss noch zusagen »). */
function zusageFehlt(s, kommt) {
  const raus = (h) => L(s.posten).some((x) => x.code === h.code && !x.hier.some((n) => gleicherName(n, h.name)));
  const l = L(s.wartet).filter((p) => s.p.da.some((h) => gleicherName(h.name, p.name) && !raus(h)) && !L(s.weg).some((w) => gleicherName(w.name, p.name)) && !kommt.some((c) => gleicherName(c.name, p.name)));
  return l.length > 2 ? [{ text: `${l.length} Personen müssen noch zusagen`, dienst: null, wer: `${l.length} Personen`, name: "", maId: "" }] : l.map((p) => ({ ...BEDINGUNG[UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT](p.name), wer: p.name, name: p.name, maId: txt(p.maId) }));
}
/** Les places posées dans une Schicht du plan. `weg` : qui n'y est plus ; quelqu'un d'inconnu des Stammdaten (une autre firme) tient sa place, le juge ne le connaît pas. */
function plaetzeVon(week, block, tag, leute, weg) {
  const b = L(week && week.blocks)[block]; if (!b) return null;
  const je = new Map(), kennt = (z) => leute.some((m) => (z.maId ? txt(m.id) === z.maId : gleicherName(m.name, z.name))), fort = (z) => weg.some((w) => (w.maId && z.maId ? w.maId === z.maId : gleicherName(w.name, z.name)));
  let ohneFunktion = 0, zeilen = 0; const da = [];
  for (const p of L(b.pers)) { const pd = L(p && p.perDay)[tag]; if (!pd) continue; const z = effektiveZelle(pd), f = txt(pd.funktion); if (!z.name && !f) continue; zeilen += 1; if (z.name && !fort(z) && !kennt(z)) continue; if (!f) { ohneFunktion += 1; continue; } const c = funktionsCode(f) || f; je.set(c, (je.get(c) || 0) + 1); if (z.name && !fort(z)) da.push({ code: c, name: z.name, maId: z.maId }); }
  return { ort: txt(L(b.titles)[tag]) || txt(L(b.titles).find(Boolean)), uhrzeit: txt((L(b.days)[tag] || {}).uhrzeit), iso: isoDay(dayDate(week.monday, tag)) || "", funktionen: [...je].map(([code, anzahl]) => ({ code, anzahl })), ohneFunktion, zeilen, da };
}
const kLesen = (n, fremd) => new Map(L(n && n.kandidaten).map((c) => [c.k, { ...c, grund: c.sicher ? null : (L(n.unsicher).find((u) => (u.maId ? u.maId === c.k : u.name === c.name)) || {}).grund || UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT }]).filter(([k, c]) => c.schonHier || !["sperre", ...(c.sicher ? [] : ["ohne"])].includes(fremd({ maId: k, name: c.name }))));
const drinNach = (r, code, x, fremd) => { const n = (L(r && r.zeilen).find((z) => z.art === "funktion" && z.code === code) || { naechte: [] }).naechte[0]; if (!n) return null; if (fremd(x) === "sperre") return null; if (L(n.mobilisierbar).includes(x.name)) return "sicher"; return !fremd(x) && L(n.unsicher).some((u) => (x.maId && u.maId ? u.maId === x.maId : u.name === x.name)) ? "offen" : null; };

/** Ni la fonction ni un titre : le moteur des solutions n'envoie jamais cette personne (FUNKTION_FEHLT) ; ici non plus, sinon le dossier promettrait en haut ce qu'il refuse en bas.
 *  Le juge, lui, ne nomme que le premier motif (« Verfügbarkeit nicht erklärt ») : on relit donc la même règle (sperreFrage1223.js). « sperre » : la base elle-même refuse cette fonction pour cette personne (plan.sperre_serveur). Qualifikationen pas lues : personne n'est écarté pour un titre. */
export function ohneFunktionLeser(leute, dokumente) {
  const D = dokumente || {}; return (code, iso) => { const merk = new Map(); return (u) => { const m = leute.find((y) => (u.maId ? txt(y.id) === txt(u.maId) : gleicherName(y.name, u.name))), k = m && txt(m.id); if (!m) return "";
    if (!merk.has(k)) merk.set(k, serverSperreAn() && serverGesperrt(m, code) ? "sperre" : Array.isArray(D.qualis) && ohneFunktionUndTitel(scheinLage(D.qualis, m, k, code, new Date(`${iso}T12:00:00`), iso, L(D.maDokumente).filter((d) => d && !d.deletedAt && txt(d.mitarbeiterId) === k), D.dokumentTypen), m, D.maFunktionen || null, code) ? "ohne" : ""); return merk.get(k); }; };
}

/**
 * @param {object} q
 * @param {Array} q.schichten   [{ id, weekTag, block, tag, weg?: [{ name, maId }], wahl?: [{ name, maId }] }] : `wahl` = qui vient avec la solution montrée à côté : c'est elle qu'on juge d'abord, le dossier ne nomme pas deux personnes différentes ; id = « <semaine>|<Kasten>|<jour> » ; `weg` : qui a refusé ou n'y est plus (le plan le porte encore) ; `wartet` : qui n'a pas encore répondu
 * @param {Array|null} q.weeks, {object|null} q.sd, q.verf, {Array|null} q.antraege, {object|null} q.dokumente   comme pour machbarkeit() ; null = pas lu
 * @param {string|Date} q.jetzt  l'heure de la lecture
 * @param {object} [q.mittel]  { [id]: { gruende: [{ grund: 'fahrzeug'|'unterkunft'|'material', text, loesbar }], quellen: [mot] } } : véhicule, lit et matériel, jugés par le moteur de la ville (simkern/lage.js) ; `loesbar` = sa meilleure solution le règle aussi. Absent : pas jugé ici
 * @param {boolean} [q.mitHilfe] false : sans chercher le plus petit changement (longues listes)
 * @returns {{ antwort, wort, zahlen: { bereit, bedingung, gesperrt, ungeprueft }, satz, gelesenAm, neuLesen, je: { [id]: ZEILE } }}
 *   posten : par fonction, ce que « Diese Woche prüfen » montre [{ code, label, benoetigt, offen, fehlt, antwort, frei, zuBestaetigen, konflikt: [{ baustelle, iso, uhrzeit, label }] }]
 *   ZEILE = { antwort, wort, ort, iso, uhrzeit, satz, offen, namen: [qui peut venir], bedingungen: [{ text, dienst|null, wer, name, maId }], gruende: [{ grund, anzahl, text }], hilfe: { art, text, name, … }|null, quellen: [mot], gelesenAm }
 */
export function dossierMachbarkeit({ schichten = [], weeks = null, sd = null, verf = null, antraege = null, dokumente = null, jetzt = null, mittel = null, mitHilfe = true } = {}) {
  const gelesenAm = jetzt ? txt(jetzt instanceof Date ? jetzt.toISOString() : jetzt) : null, je = {}, leute = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.filter(Boolean) : null, POSTEN = [], S = new Map(L(schichten).filter((s) => s && s.id).map((s) => [s.id, s]));
  const fertig = (s, antwort, satz, mehr = {}) => { je[s.id] = { antwort, wort: ANTWORT_WORT[antwort], ort: s.p ? s.p.ort : "", iso: s.p ? s.p.iso : "", uhrzeit: s.p ? s.p.uhrzeit : "", satz, offen: 0, namen: [], bedingungen: [], gruende: [], hilfe: null, quellen: [], gelesenAm, ...mehr }; };
  const nichtGelesen = (q) => `Nicht gelesen: ${und(q)}`;
  // le juge ne regarde que le jour et ses voisins : les semaines d'à côté suffisent, le reste du plan ne coûte rien
  const nah = (l, iso) => l.filter((w) => w && w.monday && Math.abs(new Date(isoDay(dayDate(w.monday, 3))) - new Date(iso)) < 12 * 864e5);
  const richten = (s, mehr = {}, nurCode = null) => machbarkeit({ auftrag: { titel: s.p.ort, baustelle: s.p.ort, naechte: [s.p.iso], uhrzeit: s.p.uhrzeit, funktionen: nurCode ? s.p.funktionen.filter((f) => f.code === nurCode) : s.p.funktionen, ...(mehr.auftrag || {}) },
    weeks: nah(mehr.weeks || weeks, s.p.iso), sd: s.sd, verf: mehr.verf !== undefined ? mehr.verf : verf, antraege, dokumente: mehr.dokumente !== undefined ? mehr.dokumente : dokumente, jetzt });

  const fremdLeser = ohneFunktionLeser(leute, dokumente);

  for (const s0 of S.values()) {
    const s = { ...s0, weg: L(s0.weg) }, week = L(weeks).find((w) => w && txt(w.tag) === txt(s.weekTag));
    if (!Array.isArray(weeks) || !leute) { fertig(s, ANTWORT.UNGEPRUEFT, nichtGelesen([...(Array.isArray(weeks) ? [] : [QUELLEN.weeks]), ...(leute ? [] : [QUELLEN.stammdaten])]), { quellen: [...(Array.isArray(weeks) ? [] : [QUELLEN.weeks]), ...(leute ? [] : [QUELLEN.stammdaten])] }); continue; }
    s.p = week ? plaetzeVon(week, Number(s.block), Number(s.tag), leute, s.weg) : null;
    if (!s.p || !s.p.iso) { s.p = null; fertig(s, ANTWORT.UNGEPRUEFT, "Diese Schicht ist hier nicht geladen.", { quellen: [QUELLEN.weeks] }); continue; }
    if ((s.p.ohneFunktion && !s.p.funktionen.length) || !s.p.zeilen) { fertig(s, ANTWORT.UNGEPRUEFT, "Funktion fehlt. Ohne sie lässt sich niemand prüfen."); continue; }
    if (!s.p.funktionen.length) { fertig(s, ANTWORT.BEREIT, "Alle Plätze sind besetzt."); continue; }   // seulement des personnes d'une autre firme
    s.sd = s.weg.length ? { ...sd, mitarbeiter: leute.filter((m) => !s.weg.some((w) => (w.maId ? w.maId === txt(m.id) : gleicherName(w.name, m.name)))) } : sd;
    s.r = richten(s); s.quellen = L(s.r.stand.fehlendeQuellen); s.posten = [];
    for (const z of L(s.r.zeilen).filter((x) => x.art === "funktion")) {
      const fremd = fremdLeser(z.code, s.p.iso), n = z.naechte[0], K = kLesen(n, fremd), paar = Array.isArray(n.kandidaten);
      // qui tient déjà sa place dans CE Kasten, et que le juge laisse entrer ; absente ou gesperrt, sa place est ouverte
      const hier = s.p.da.filter((h) => h.code === z.code && (paar ? [...K].some(([k, c]) => c.schonHier && (h.maId ? h.maId === k : gleicherName(c.name, h.name))) : L(n.mobilisierbar).some((m) => gleicherName(m, h.name)))).map((h) => h.name), offen = Math.max(0, z.anzahl - hier.length);
      const x = { s, fremd, hier, code: z.code, anzahl: z.anzahl, label: z.label, n, K, paar, offen, kommt: paar ? [] : [...n.sicher.filter((name) => !hier.some((h) => gleicherName(h, name))).map((name) => ({ name, sicher: true })), ...n.zuBestaetigen.filter((u) => !fremd(u)).map((u) => ({ ...u, sicher: false }))], fehlt: n.fehlt + (paar ? 0 : n.zuBestaetigen.filter(fremd).length), konflikt: [] };
      s.posten.push(x); POSTEN.push(x);
    }
    S.set(s.id, s);
  }

  // Une personne ne tient qu'une place : le partage commun de toutes les Schichten du dossier, avec les mêmes 11 heures.
  const fenster = POSTEN.map((x) => zeitfenster(x.s.p.iso, x.s.p.uhrzeit)), da = [];   // da : qui est promis, et quand
  for (const gruppe of konfliktGruppen(fenster)) {
    const plaetze = new Map(), sicher = new Map(), offen = new Map(), dazu = (m, k, i) => { if (!m.has(k)) m.set(k, []); m.get(k).push(i); };
    for (const i of gruppe) { const x = POSTEN[i]; if (!x.paar) continue; plaetze.set(i, x.offen); for (const c of x.K.values()) if (!c.schonHier) dazu(c.sicher ? sicher : offen, c.k, i); }
    for (const [k, l] of offen) if (sicher.has(k)) sicher.get(k).push(...l.filter((i) => !sicher.get(k).includes(i)));
    // la solution montrée d'abord ; qui y est promis ne sert plus ailleurs dans ce créneau
    const fest = new Map(); for (const i of gruppe) { const x = POSTEN[i]; if (!x.paar) continue; for (const w of L(x.s.wahl)) { const c = [...x.K.values()].find((y) => !y.schonHier && (w.maId ? y.k === txt(w.maId) : gleicherName(y.name, w.name))); if (!c || !plaetze.get(i) || !(sicher.has(c.k) || offen.has(c.k))) continue; fest.set(i, [...(fest.get(i) || []), c.k]); plaetze.set(i, plaetze.get(i) - 1); sicher.delete(c.k); offen.delete(c.k); } }
    const r = zuteilenZweiStufen(plaetze, sicher, offen);
    for (const i of gruppe) { const x = POSTEN[i]; if (!x.paar) continue; x.kommt = [...L(fest.get(i)), ...L(r.sicher.get(i)), ...L(r.offen.get(i))].map((k) => x.K.get(k)); x.fehlt = Math.max(0, x.offen - x.kommt.length); for (const c of x.kommt) da.push({ name: c.name, fenster: fenster[i], x });
      if (x.fehlt > 0) x.konflikt = gruppe.filter((j) => POSTEN[j].s !== x.s && POSTEN[j].kommt.some((c) => x.K.has(c.k) && !x.K.get(c.k).schonHier)).map((j) => ({ baustelle: POSTEN[j].s.p.ort, iso: POSTEN[j].s.p.iso, uhrzeit: POSTEN[j].s.p.uhrzeit, label: POSTEN[j].label })); }
  }

  for (const s of S.values()) {
    if (je[s.id] || !s.posten) continue;
    const kommt = s.posten.flatMap((x) => x.kommt), namen = einmal(kommt.map((c) => c.name)), offen = s.posten.reduce((a, x) => a + x.offen, 0), luecke = s.posten.filter((x) => x.fehlt > 0), quellen = s.quellen.map((q) => QUELLEN[q] || q);
    if (luecke.length) {
      const zahl = new Map(), gesehen = new Set(); for (const x of luecke) for (const a of [...x.n.ausgeschlossen, ...x.n.unsicher.filter(x.fremd), ...x.n.mobilisierbar.map((name) => ({ name })).filter((u) => x.fremd(u) === "sperre")].map((u) => ({ ...u, grund: { sperre: AUSNAHME.NACHWEIS, ohne: AUSNAHME.SCHEIN_FEHLT }[x.fremd(u)] || u.grund }))) { const k = `${a.maId || a.name}`; if (gesehen.has(k)) continue; gesehen.add(k); zahl.set(a.grund, (zahl.get(a.grund) || 0) + 1); }
      // qui n'a pas la fonction n'explique rien, sauf quand il n'y a personne d'autre
      const alle = [...zahl].sort((a, b) => b[1] - a[1]), mit = alle.filter(([g]) => g !== AUSNAHME.SCHEIN_FEHLT), gruende = (mit.length ? mit : alle).map(([grund, anzahl]) => ({ grund, anzahl, text: `${anzahl} ${GRUND_KURZ[grund] || "nicht einsetzbar"}` })), orte = einmal(luecke.flatMap((x) => x.konflikt.map((y) => y.baustelle)));
      const fehlt = luecke.reduce((a, x) => a + x.fehlt, 0), was = und(luecke.map((x) => `${x.fehlt} × ${x.label}`)), warum = [...(orte.length ? [`wer frei ist, wird schon gebraucht für ${und(orte)}`] : []), ...gruende.slice(0, 2).map((g) => g.text)];
      let hilfe = null; if (mitHilfe) for (const x of luecke) { hilfe = hilfeSuchen(x, { richten, weeks, verf, dokumente, da }); if (hilfe) break; }
      if (hilfe && fehlt > 1) hilfe = { ...hilfe, bleibt: fehlt - 1, text: `${hilfe.text} Danach fehlt noch ${fehlt - 1}.` };
      fertig(s, ANTWORT.GESPERRT, `Es fehlt ${was}${warum.length ? `: ${warum.join(", ")}` : ""}.`, { offen, namen, gruende, hilfe, quellen, fehlt }); continue;
    }
    if (s.p.ohneFunktion) { fertig(s, ANTWORT.UNGEPRUEFT, "Funktion fehlt. Ohne sie lässt sich niemand prüfen.", { offen, namen }); continue; }
    const verfFehlt = kommt.some((c) => c.grund === UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN), stumm = L(s.posten[0] && s.r.zeilen.find((z) => z.art === "funktion").vorbehalt).map((q) => QUELLEN[q] || q), fehlen = [...stumm, ...(verfFehlt ? [QUELLEN.verf] : [])];
    if (fehlen.length) { fertig(s, ANTWORT.UNGEPRUEFT, `${nichtGelesen(fehlen)}.`, { offen, namen, quellen: fehlen }); continue; }
    if (offen && !splitUhrzeit(s.p.uhrzeit)[0]) { fertig(s, ANTWORT.UNGEPRUEFT, "Uhrzeit fehlt. Ohne sie lässt sich die Ruhezeit nicht prüfen.", { offen, namen }); continue; }
    const bedingungen = kommt.filter((c) => !c.sicher).map((c) => { const b = (BEDINGUNG[c.grund] || BEDINGUNG[UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT])(c.name); return { ...b, wer: b.dienst ? DIENST[b.dienst] : c.name, name: c.name, maId: txt(c.k || c.maId) }; }).concat(zusageFehlt(s, kommt));
    if (bedingungen.length) fertig(s, ANTWORT.BEDINGUNG, `${und(bedingungen.map((b) => b.text))}.`, { offen, namen, bedingungen });
    else fertig(s, ANTWORT.BEREIT, offen ? `${und(namen)} ${namen.length > 1 ? "sind" : "ist"} frei.` : "Alle Plätze sind besetzt.", { offen, namen });
  }

  for (const s of S.values()) if (s.posten && je[s.id]) je[s.id].posten = s.posten.map((x) => ({ code: x.code, label: x.label, benoetigt: x.anzahl, offen: x.offen, fehlt: x.fehlt, antwort: x.fehlt > 0 ? ANTWORT.GESPERRT : je[s.id].antwort === ANTWORT.UNGEPRUEFT ? ANTWORT.UNGEPRUEFT : x.kommt.some((c) => !c.sicher) ? ANTWORT.BEDINGUNG : ANTWORT.BEREIT,
    frei: L(x.n.mobilisierbar).filter((name) => x.fremd({ name }) !== "sperre").length, zuBestaetigen: L(x.n.unsicher).filter((u) => !x.fremd(u)).length, konflikt: x.konflikt }));
  if (mittel) for (const [id, x] of Object.entries(je)) if (mittel[id]) mitMitteln(x, mittel[id]);
  return ergebnis(je, gelesenAm);
}
/** La réponse au-dessus des Schichten. */
function ergebnis(je, gelesenAm) {
  const l = Object.values(je), zahlen = Object.fromEntries(RANG.map((a) => [a, l.filter((x) => x.antwort === a).length])), antwort = schlimmste(l.map((x) => x.antwort));
  return { antwort, wort: ANTWORT_WORT[antwort], zahlen, satz: l.length < 2 ? (l[0] || {}).satz || "Keine Schicht zu prüfen." : ["bereit", "bedingung", "gesperrt", "ungeprueft"].filter((a) => zahlen[a]).map((a) => `${zahlen[a]} ${{ bereit: "bereit", bedingung: "mit Bedingung", gesperrt: "gesperrt", ungeprueft: "nicht geprüft" }[a]}`).join(" · "), gelesenAm, neuLesen: zahlen.ungeprueft > 0, je };
}

// ---------- véhicule, lit, matériel ----------
const MITTEL = { fahrzeug: ["Fahrzeug zuteilen", "fuhrpark", "Ein freies Fahrzeug mit Fahrer finden."], unterkunft: ["Bett buchen", "unterkunft", "Ein freies Bett finden."], material: ["Material bereitstellen", "material", "Das fehlende Material beschaffen."] };
/** Un deuxième motif s'ajoute à la même Schicht : elle reste UNE Schicht, avec ses deux motifs. */
function mitMitteln(x, m) {
  const setzen = (antwort, satz) => Object.assign(x, { antwort, wort: ANTWORT_WORT[antwort], satz }), rot = L(m.gruende).filter((g) => !g.loesbar), gelb = L(m.gruende).filter((g) => g.loesbar && MITTEL[g.grund]), satz = (t) => `${txt(t).replace(/\.$/, "")}.`;
  if (rot.length) { x.gruende = [...x.gruende, ...rot.map((g) => ({ grund: g.grund, anzahl: 1, text: g.text }))]; if (!x.hilfe && MITTEL[rot[0].grund]) { const [, dienst, text] = MITTEL[rot[0].grund]; const n = x.antwort === ANTWORT.GESPERRT ? Number(x.fehlt) || 0 : 0; x.hilfe = { art: rot[0].grund, text: n ? `${text} Danach ${n === 1 ? "fehlt noch 1 Person" : `fehlen noch ${n} Personen`}.` : text, ...(n ? { bleibt: n } : {}), name: "", maId: "", dienst, wer: DIENST[dienst] }; } return setzen(ANTWORT.GESPERRT, x.antwort === ANTWORT.GESPERRT ? `${x.satz} ${rot.map((g) => satz(g.text)).join(" ")}` : rot.map((g) => satz(g.text)).join(" ")); }
  if (x.antwort === ANTWORT.GESPERRT) { if (gelb.length) { x.gruende = [...x.gruende, ...gelb.map((g) => ({ grund: g.grund, anzahl: 1, text: g.text }))]; x.satz = `${x.satz} ${gelb.map((g) => satz(g.text)).join(" ")}`; } return x; }
  const fehlen = einmal([...x.quellen, ...L(m.quellen)]); if (L(m.quellen).length) { x.quellen = fehlen; return setzen(ANTWORT.UNGEPRUEFT, `Nicht gelesen: ${und(fehlen)}.`); }
  if (gelb.length && x.antwort !== ANTWORT.UNGEPRUEFT) { x.bedingungen = [...x.bedingungen, ...gelb.map((g) => ({ text: MITTEL[g.grund][0], dienst: MITTEL[g.grund][1], wer: DIENST[MITTEL[g.grund][1]], name: "", maId: "" }))]; return setzen(ANTWORT.BEDINGUNG, `${und(x.bedingungen.map((b) => b.text))}.`); }
  return x;
}

/** Un lit manque, un véhicule, du matériel : le problème ouvert n'est pas une place vide. */
export const BEREICH_VON = Object.freeze({ bett: ["unterkunft", "Unterkunft"], fahrzeug: ["fahrzeug", "Fahrzeug|Fuhrpark"], material: ["material", "Material"] });
/**
 * JUMEAU-2 (25.12.2026 ; vu à l'écran : sous « kein Haus gebucht », « 2 gesperrt · Material fehlt ») : pour ces causes, seulement ce qui parle d'elles ; le reste a son propre cas.
 * Une Schicht sans rien à en dire se tait. → le même résultat, plus court, ou null : rien à dire ici.
 */
export function nurBereich(r, art, mittel) {
  const b = BEREICH_VON[art]; if (!b || !r) return r; const quelle = new RegExp(b[1], "u"), je = {};
  for (const [id, x] of Object.entries(r.je)) {
    const m = (mittel || {})[id]; if (!m) continue;
    const y = mitMitteln({ ...x, antwort: ANTWORT.BEREIT, wort: ANTWORT_WORT.bereit, satz: "", gruende: [], bedingungen: [], quellen: [], hilfe: null }, { gruende: L(m.gruende).filter((g) => g.grund === b[0]), quellen: L(m.quellen).filter((q) => quelle.test(q)) });
    if (y.antwort !== ANTWORT.BEREIT) je[id] = y;
  }
  return Object.keys(je).length ? ergebnis(je, r.gelesenAm) : null;
}

// ---------- le plus petit changement ----------
/** D'abord ce que le bureau règle seul : une personne déplacée qu'un autre remplace vraiment, puis l'heure ; ensuite un Nachweis à compléter, puis redemander à qui avait dit non. Chaque pas est rejoué par le juge ; le premier qui tient est rendu. */
function hilfeSuchen(x, { richten, weeks, verf, dokumente, da }) {
  const s = x.s, mein = zeitfenster(s.p.iso, s.p.uhrzeit), frei = (n) => !da.some((d) => d.name === n && kollidiert(d.fenster, mein)), aus = (g) => x.n.ausgeschlossen.filter((a) => a.grund === g && frei(a.name));
  const erste = (l, r) => l.find((a) => drinNach(r, x.code, a, x.fremd) === "sicher") || l.find((a) => drinNach(r, x.code, a, x.fremd));
  // le remplaçant d'origine est jugé à l'heure et pour la fonction de là-bas ; seulement quelqu'un de sûr, libre ce jour-là
  const DA = new Map(), dort = (u) => { const k = `${u.code}|${u.von}-${u.bis}`; if (!DA.has(k)) { const z = L(richten(s, { auftrag: { baustelle: "", uhrzeit: `${u.von}-${u.bis}`, funktionen: [{ code: u.code, anzahl: 1 }] } }).zeilen).find((y) => y.art === "funktion"); DA.set(k, z ? L(z.naechte[0].kandidaten).filter((c) => c.sicher && !c.schonHier && frei(c.name)).map((c) => c.name) : []); } return DA.get(k); };
  const wo = []; for (const a of aus(AUSNAHME.ANDERWEITIG_EINGEPLANT).filter((y) => !x.fremd(y))) { const fuer = []; for (const u of L(a.einsaetze)) { const n = dort(u).find((y) => y !== a.name && !fuer.includes(y)); if (!n) break; fuer.push(n); } if (fuer.length && fuer.length === a.einsaetze.length) wo.push({ a, fuer }); }
  // un seul rejeu pour tous : le verdict d'une personne ne dépend que de ses propres cases
  const ohne = wo.length ? richten(s, { weeks: ohneZellen(weeks, wo.flatMap((w) => w.a.einsaetze)) }, x.code) : null, um = wo.find((w) => drinNach(ohne, x.code, w.a, x.fremd) === "sicher");
  if (um) return { art: "umsetzen", text: `${um.a.name} von ${und(einmal(um.a.einsaetze.map((u) => u.baustelle)))} umsetzen, dort kann ${und(um.fuer)} übernehmen.`, name: um.a.name, maId: txt(um.a.maId), von: um.a.einsaetze.map((u) => ({ id: u.einsatzId, ort: u.baustelle })), ersatz: um.fuer };
  // seulement qui exerce la fonction (Qualifikationen lues) : jamais « donnez un Nachweis à n'importe quel collègue »
  const nachweis = () => { const l = aus(AUSNAHME.NACHWEIS); if (!l.length || !dokumente || !Array.isArray(dokumente.qualis)) return null; const a = erste(l, richten(s, { dokumente: { ...dokumente, maDokumente: null } }, x.code)); return a ? { art: "nachweis", text: `Gültigen Nachweis von ${a.name} eintragen, dann passt es.`, name: a.name, maId: txt(a.maId), dienst: "verwaltung", wer: DIENST.verwaltung } : null; };
  const zeit = aus(RUHE).map((a) => anders(x, a, { richten, weeks })).filter(Boolean).sort((a, b) => a.minuten - b.minuten)[0], nein = aus(AUSNAHME.NICHT_VERFUEGBAR);
  const fragen = () => { if (!nein.length || !verf) return null; const v = { ...verf }; for (const a of nein) if (v[a.maId]) { v[a.maId] = { ...v[a.maId] }; delete v[a.maId][s.p.iso]; } const a = erste(nein, richten(s, { verf: v }, x.code)); return a ? { art: "fragen", text: `${a.name} fragen: für diesen Tag steht „nicht verfügbar“.`, name: a.name, maId: txt(a.maId), dienst: null, wer: a.name } : null; };
  return (zeit && zeit.minuten * 2 < zeit.rest ? zeit : null) || nachweis() || fragen() || zeit || null;   // une Schicht coupée de plus de sa moitié n'est plus « le plus petit changement »
}
/** Le plan sans ces cases, sur une copie : rien n'est écrit. */
function ohneZellen(weeks, zellen) {
  const nach = new Map(); for (const z of zellen) { const m = /_(\d+)_(\d+)_(\d+)$/.exec(txt(z.einsatzId)); if (m) nach.set(txt(z.weekTag), [...(nach.get(txt(z.weekTag)) || []), m.slice(1).map(Number)]); }
  return weeks.map((w) => { const l = w && nach.get(txt(w.tag)); return l ? { ...w, blocks: w.blocks.map((b, bi) => (l.some((z) => z[0] === bi) ? { ...b, pers: b.pers.map((p, pi) => (l.some((z) => z[0] === bi && z[2] === pi) ? { ...p, perDay: p.perDay.map((pd, d) => (l.some((z) => z[0] === bi && z[1] === d && z[2] === pi) ? {} : pd)) } : p)) } : b)) } : w; });
}
const uhr = (m) => fmtH(((m % 1440) + 1440) % 1440).padStart(5, "0");
/** L'heure qui rend les onze heures à cette personne : commencer plus tard, ou finir plus tôt. */
function anders(x, a, { richten, weeks }) {
  const s = x.s, [von, bis] = splitUhrzeit(s.p.uhrzeit); if (!von || !bis) return null; const V = parseHM(von), dauer = (parseHM(bis) - V + 1440) % 1440 || 1440, nk = namensSchluessel(a.name), je = new Map();
  for (const w of weeks) if (w && w.monday) for (const e of weekEinsaetze(w)) if (e.von && (a.maId && e.maId ? e.maId === a.maId : namensSchluessel(e.name) === nk)) { const iso = isoDay(dayDate(w.monday, Number(e.tag))); je.set(iso, [...(je.get(iso) || []), e]); }
  const r = ruhePruefen({ nachtIso: s.p.iso, von, bis, schichtenAm: (iso) => je.get(iso) || [] }); if (!r.verletzt || r.kuerzeste.minuten < 0) return null;
  const minuten = RUHE_MIN - r.kuerzeste.minuten, spaeter = zeitfenster(r.kuerzeste.iso, `${r.kuerzeste.von}-${r.kuerzeste.bis}`).von < zeitfenster(s.p.iso, s.p.uhrzeit).von; if (minuten >= dauer) return null;
  const neu = spaeter ? `${uhr(V + minuten)}-${bis}` : `${von}-${uhr(V + dauer - minuten)}`, wort = minuten % 60 ? (minuten < 60 ? `${minuten} Min.` : `${fmtH(minuten)} Std.`) : `${minuten / 60} Std.`;
  return drinNach(richten(s, { auftrag: { uhrzeit: neu } }, x.code), x.code, a, x.fremd) ? { art: "uhrzeit", minuten, rest: dauer, neu, text: spaeter ? `Beginn ${wort} später (${uhr(V + minuten)}), dann passt die Ruhezeit von ${a.name}.` : `Ende ${wort} früher (${uhr(V + dauer - minuten)}), dann passt die Ruhezeit von ${a.name}.`, name: a.name, maId: txt(a.maId) } : null;
}
