// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — ZOOM « PROJEKT » (concept §4) : la chaîne de l'heure de CE projet, son enveloppe LV, la preuve à
//  temps, le Nachtrag nécessaire ou non. PUR.
//  · La chaîne : celle de l'état commun (stand.projekte[].glieder, fenêtre STUNDE) ; elle n'est jamais recalculée quand elle est là.
//    Sans elle, les maillons 2 à 6 s'additionnent depuis les Einsätze de la semaine (« aus den Schichten »).
//  · L'enveloppe LV : verbraucht (tous les Abrufe) + ce que la semaine va encore prendre = le reste après cette semaine.
//    Un Einsatz déjà prouvé (maillon 5) est déjà dans les Abrufe : il n'est pas compté une deuxième fois.
//  · Aucun montant : des quantités et des heures seulement.
// ============================================================
import { GLIEDER, ZUSTAND, NG, txt, liste, zahl, cmp, did, artVon, minuten, std, menge, tagText, datum, schlechtester, anzahl } from "./_form.js";
import { nachbarnVon, zaehlen, schichtMinuten } from "./graph.js";
import { schichtWeg } from "./schicht.js";

/** Seuil d'alarme d'une position (reste / Soll) quand le projet n'en règle aucun : celui du tracker LV de l'app (25 %). */
export const SCHWELLE_STANDARD = 0.25;
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

function ketteAusSchichten(sch) {
  const wege = sch.map((s) => schichtWeg(s));
  return GLIEDER.map((g) => {
    const kopf = { nr: g.nr, key: g.key, label: g.label, profil: g.profil, soll: null, sollText: null, geschaetzt: false, engpass: false };
    if (g.nr === 1 || g.nr === 7) return { ...kopf, gelesen: false, ist: null, offen: null, verlust: null, quelle: null, zeit: null };
    const l = wege.map((w) => w.find((x) => x.nr === g.nr)), ok = l.length > 0 && l.every((x) => x.gelesen);
    const summe = (k) => l.reduce((n, x) => n + minuten(x[k]), 0) / 60;
    return { ...kopf, gelesen: ok, ist: ok ? summe("jaStunden") : null, offen: ok ? summe("offenStunden") : null, verlust: ok ? summe("verlustStunden") : null, quelle: ok ? "aus den Schichten der Woche" : null, zeit: null };
  });
}
function ketteAusStand(glieder) {
  return GLIEDER.map((g) => {
    const x = liste(glieder).find((y) => y && y.nr === g.nr) || {}, m = x.messung || {}, ist = zahl(m.ist);
    return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, gelesen: ist != null, ist, soll: zahl(m.soll), sollText: m.sollHerkunft ? txt(m.sollHerkunft.text) : null,
      offen: zahl(x.offenStunden), verlust: zahl(x.verlustStunden), geschaetzt: m.geschaetzt === true, engpass: false, quelle: ist != null ? txt(m.istQuelle) || null : txt(m.nichtGelesen) || null, zeit: m.istZeit || null };
  });
}

/** Les positions LV : reste maintenant, prise de la semaine, reste après. */
function lvStand(p, sch) {
  if (!Array.isArray(p.lv)) return { gelesen: false, positionen: [], text: `LV: ${NG}` };
  if (p.ohneProjekt) return { gelesen: true, positionen: [], text: "Kein Projekt zugeordnet: ohne Projekt kein LV" };
  if (!p.lv.length) return { gelesen: true, positionen: [], text: "Kein LV erfasst" };
  const schwelle = zahl(p.schwelle) == null ? SCHWELLE_STANDARD : p.schwelle;
  const positionen = p.lv.map((x) => {
    const codes = liste(x.codes), inStd = txt(x.einheit) === "h" && codes.length > 0;
    let geplant = null;
    if (inStd) {
      let m = 0;
      for (const s of sch) for (const e of liste(s.einsaetze)) if (codes.includes(txt(e.funktion).split(/\s+/)[0]) && !(e.stufen && (e.stufen[5] === "ja" || Object.values(e.stufen).includes("nein")))) m += minuten(e.stunden);
      geplant = m / 60;
    }
    const soll = zahl(x.soll), verbraucht = zahl(x.verbraucht), rest = soll == null || verbraucht == null ? null : soll - verbraucht;
    const danach = rest == null ? null : rest - (geplant || 0);
    const stufe = rest == null ? "unbekannt" : !(soll > 0) ? (verbraucht > 0 || geplant > 0 ? "rot" : "ohne") : danach < 0 || rest <= 0 ? "rot" : danach / soll <= schwelle ? "offen" : "ok";
    const text = stufe === "unbekannt" ? NG : !(soll > 0) ? (stufe === "rot" ? "nicht im LV" : "keine Menge im LV") : rest <= 0 ? "ausgeschöpft" : danach < 0 ? `reicht diese Woche nicht: es fehlen ${menge(-danach, x.einheit)}` : stufe === "offen" ? "fast verbraucht" : "reicht";
    return { id: did("lv", `${p.id}|${x.nr}`), nr: txt(x.nr), text: txt(x.text), einheit: txt(x.einheit), soll, verbraucht, geplant, rest, danach, anteil: soll > 0 && verbraucht != null ? verbraucht / soll : null, zustand: stufe, wort: text };
  });
  const s = schlechtester(positionen.map((x) => x.zustand));
  return { gelesen: true, positionen, zustand: s, text: null, schwelle };
}

function nachtrag(p, lv) {
  const vorhanden = Array.isArray(p.nachtraege) ? p.nachtraege.map((n) => ({ id: n.id, name: txt(n.name) || "Nachtrag", status: txt(n.status) || NG })) : null;
  const laeuft = vorhanden ? vorhanden.filter((n) => !/abgelehnt|storniert|abgerechnet/i.test(n.status)) : [];
  const zusatz = vorhanden ? (laeuft.length ? ` Schon in Arbeit: ${laeuft.map((n) => `${n.name} (${n.status})`).join(", ")}.` : "") : ` Vorhandene Nachträge: ${NG}.`;
  if (!lv.gelesen) return { antwort: "unbekannt", zustand: "unbekannt", text: `Nachtrag: ${NG} (das LV fehlt).${zusatz}`, positionen: [], vorhanden };
  if (!lv.positionen.length) return { antwort: "unbekannt", zustand: "unbekannt", text: `Ohne LV lässt sich kein Nachtrag beurteilen.${zusatz}`, positionen: [], vorhanden };
  const rot = lv.positionen.filter((x) => x.zustand === "rot"), gelb = lv.positionen.filter((x) => x.zustand === "offen"), ng = lv.positionen.filter((x) => x.zustand === "unbekannt");
  const namen = (l) => l.map((x) => `${x.nr} ${x.text}`.trim()).join(", ");
  if (rot.length) return { antwort: "noetig", zustand: "rot", text: `Nachtrag nötig: ${namen(rot)}.${zusatz}`, positionen: rot.map((x) => x.id), vorhanden };
  if (gelb.length) return { antwort: "pruefen", zustand: "offen", text: `Nachtrag vorbereiten: ${namen(gelb)}.${zusatz}`, positionen: gelb.map((x) => x.id), vorhanden };
  if (ng.length) return { antwort: "unbekannt", zustand: "unbekannt", text: `Nicht beurteilbar: ${namen(ng)} ${NG}.${zusatz}`, positionen: ng.map((x) => x.id), vorhanden };
  return { antwort: "nicht_noetig", zustand: "ok", text: `Kein Nachtrag nötig: das LV reicht über diese Woche.${zusatz}`, positionen: [], vorhanden };
}

/** La preuve à temps : chaque Schicht faite, avec ou sans LN, et depuis combien de jours. */
function beleg(sch, heute, frist) {
  const zeilen = [];
  let unklar = 0;
  for (const s of sch) {
    const da = liste(s.einsaetze).filter((e) => e.stufen && e.stufen[4] === "ja");
    if (!da.length) continue;
    if (da.some((e) => e.stufen[5] == null)) { unklar += 1; continue; }
    const fehlt = da.filter((e) => e.stufen[5] !== "ja"), tage = /^\d{4}/.test(txt(heute)) ? Math.max(0, tageZwischen(s.datum, heute)) : null;
    const z = !fehlt.length ? "ok" : frist != null && tage != null && tage > frist ? "rot" : "offen";
    zeilen.push({ id: did("schicht", s.id), name: `${txt(s.baustelle)} · ${tagText(s.datum)}`, zustand: z, tage: fehlt.length ? tage : null, stunden: fehlt.reduce((n, e) => n + minuten(e.stunden), 0) / 60,
      text: !fehlt.length ? "nachgewiesen" : tage == null ? "Nachweis offen" : tage === 0 ? "seit heute offen" : z === "rot" ? `seit ${anzahl(tage, "Tag", "Tagen")} offen, Frist ${anzahl(frist, "Tag", "Tage")}` : `seit ${anzahl(tage, "Tag", "Tagen")} offen` });
  }
  zeilen.sort((a, b) => ZUSTAND[b.zustand].rang - ZUSTAND[a.zustand].rang || (b.tage || 0) - (a.tage || 0) || cmp(a.id, b.id));
  const n = zeilen.length, ok = zeilen.filter((z) => z.zustand === "ok").length, spaet = zeilen.filter((z) => z.zustand === "rot").length;
  const zustand = n ? schlechtester(zeilen.map((z) => z.zustand)) : unklar ? "unbekannt" : "ohne";
  return { zustand, zeilen, durchgefuehrt: n, nachgewiesen: ok, zuSpaet: frist == null ? null : spaet, frist, nichtGelesen: unklar, offenStunden: zeilen.reduce((x, z) => x + minuten(z.stunden), 0) / 60,
    text: n ? `${ok} von ${anzahl(n, "durchgeführten Schicht", "durchgeführten Schichten")} nachgewiesen${frist == null ? ` · Frist: ${NG}` : spaet ? ` · ${spaet} zu spät` : " · alles in der Frist"}` : unklar ? `Leistungsnachweise: ${NG}` : "Diese Woche ist noch keine Schicht durchgeführt" };
}

export function projektZoom(graph, id) {
  const d = graph.dinge.get(id);
  if (!d || d.art !== "projekt") return null;
  const p = d.roh, w = graph.welt;
  const sd = nachbarnVon(graph, id, "projekt").filter((x) => artVon(x) === "schicht").map((x) => graph.dinge.get(x));
  sd.sort((a, b) => cmp(a.roh.datum, b.roh.datum) || (a.roh.von || 0) - (b.roh.von || 0) || cmp(a.id, b.id));
  const sch = sd.map((x) => x.roh), ausStand = liste(p.glieder).length > 0;
  // l'état commun compte jusqu'à un jour (« bis gestern ») ; un maillon qu'il n'a pas lu, mais que chaque Schicht de ces jours connaît, est dit
  const bis = txt(w.istBis), gezaehlt = bis ? sch.filter((s) => txt(s.datum) <= bis) : sch, eigen = ausStand ? ketteAusSchichten(gezaehlt) : null;
  const kette = ausStand ? ketteAusStand(p.glieder).map((g, i) => (!g.gelesen && g.nr > 1 && g.nr < 6 && eigen[i].gelesen ? { ...eigen[i], soll: g.soll, sollText: g.sollText } : g)) : ketteAusSchichten(sch);
  const vertrag = ausStand ? (liste(p.glieder).find((x) => x && x.nr === 1) || {}).messung : null;
  if (vertrag && vertrag.sollHerkunft && vertrag.sollHerkunft.key === "vertrag" && bis && bis < txt(w.bis)) Object.assign(kette[0], { soll: null, sollText: null });   // l'enveloppe vaut pour toute la semaine : jamais en face d'heures « bis gestern »
  // le goulot DE CE PROJET : le maillon qui perd le plus d'heures ; à égalité, le premier de la chaîne
  const verl = kette.filter((g) => g.verlust > 0).sort((a, b) => b.verlust - a.verlust || a.nr - b.nr)[0] || null;
  if (verl) verl.engpass = true;
  const lv = lvStand(p, sch), ln = beleg(sch, w.heute, zahl(w.lnFristTage)), nt = nachtrag(p, lv);
  const min = sch.reduce((n, s) => n + (schichtMinuten(s) || 0), 0);
  const baustellen = nachbarnVon(graph, id, "projekt").filter((x) => artVon(x) === "baustelle").map((x) => { const b = graph.dinge.get(x), eigene = sd.filter((s) => txt(s.roh.baustelle) === b.name); return { id: x, name: b.name, schichten: eigene.length, stunden: eigene.reduce((n, s) => n + minuten(s.stunden), 0) / 60, zustand: schlechtester(eigene.map((s) => s.zustand)) }; });
  return {
    id, art: "projekt", titel: d.name, ohneProjekt: p.ohneProjekt === true, zustand: schlechtester([d.zustand, nt.zustand === "unbekannt" ? "ohne" : nt.zustand, ln.zustand === "unbekannt" ? "ohne" : ln.zustand]),
    stunden: sch.length ? min / 60 : null, zaehler: zaehlen(sd), kw: w.kw || null,
    huelle: p.huelle && zahl(p.huelle.stunden) != null ? { stunden: p.huelle.stunden, quelle: txt(p.huelle.quelle), abstand: (minuten(p.huelle.stunden) - min) / 60 } : null,
    zeitraum: ausStand ? txt(w.istText) || null : "ganze Woche", kette, ketteQuelle: ausStand ? "gemeinsamer Stand" : "aus den Schichten der Woche", engpass: verl ? { nr: verl.nr, label: verl.label, profil: verl.profil, stunden: verl.verlust, text: `„${verl.label}“ verliert hier ${std(verl.verlust)}` } : null,
    lv, nachtrag: nt, beleg: ln, baustellen: baustellen.sort((a, b) => b.stunden - a.stunden || cmp(a.name, b.name)),
    schichten: sd.map((s) => ({ id: s.id, name: txt(s.roh.baustelle), datum: s.roh.datum, wann: tagText(s.roh.datum), tag: datum(s.roh.datum), zeit: s.roh.zeit || NG, stunden: s.stunden, zustand: s.zustand, wort: ZUSTAND[s.zustand].wort, grund: s.gruende.length ? s.gruende.reduce((a, b) => (ZUSTAND[b.zustand].rang > ZUSTAND[a.zustand].rang ? b : a)).text : null })),
  };
}
