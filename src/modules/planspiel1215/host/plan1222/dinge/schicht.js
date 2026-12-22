// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — ZOOM « SCHICHT » (concept §4) : couverte ? confirmée ? ses conditions une par une, et qui peut
//  remplacer TOUT DE SUITE. PUR : tout vient du graphe (graph.js). Rien n'est décidé ici : les candidats sont ceux que le moteur du
//  personnel a déjà jugés ; seule leur disponibilité est revérifiée contre le plan réel de la semaine (une personne inscrite
//  ailleurs le même jour n'est jamais « sofort »).
// ============================================================
import { GLIEDER, BEDINGUNGEN, ZUSTAND, ART, NG, txt, liste, zahl, cmp, did, artVon, minuten, std, datum, wochentag, zustandGueltig, schlechtester, anzahl } from "./_form.js";
import { handPosten } from "./handObjekt.js";
import { schichtLage, postenLage } from "./lage.js";
import { istFrei } from "./antwort.js";
import { nachbarnVon, bedingungVon, personName, schichtMinuten } from "./graph.js";

/** Les mots d'une condition pour UNE Schicht (audit §3) : « Bedarf unbekannt » n'est jamais « kein Bedarf ». Trois conditions valent pour
 *  toute Schicht, le système aussi ; le carburant dès qu'un véhicule roule ; les autres ont un besoin qui doit avoir été lu. */
const IMMER = new Set(["person_regel", "einweisung", "fahrt", "system"]);
export function bedingungWort(s, key, zustand) {
  if (zustand === "ok") return "gesichert";
  if (zustand === "offen") return "wartet";
  if (zustand === "rot") return "blockiert";
  if (zustand === "ohne") return "nicht nötig";
  return IMMER.has(key) || (key === "kraftstoff" && liste(s && s.fahrzeuge).length > 0) ? `nötig, Stand ${NG}` : "Bedarf unbekannt";
}
export function bedingungenVon(d) {
  return BEDINGUNGEN.map((b) => {
    const x = bedingungVon(d, b.key), z = zustandGueltig(x.zustand), wort = bedingungWort(d.roh, b.key, z), t = txt(x.text);
    return { key: b.key, label: b.label, profil: b.profil, zustand: z, zeichen: ZUSTAND[z].zeichen, wort, text: t && t !== NG && t !== ZUSTAND[z].wort ? `${wort}: ${t}` : wort };
  });
}

const schneidet = (a, b) => zahl(a.von) != null && zahl(a.bis) != null && zahl(b.von) != null && zahl(b.bis) != null && a.von < b.bis && b.von < a.bis;

/** Où cette personne est déjà inscrite à la même heure (hors de cette Schicht) ; [] = libre dans le plan. */
export function belegtBei(graph, person, s) {
  return nachbarnVon(graph, did("person", person), "eingeteilt").map((id) => graph.dinge.get(id).roh).filter((x) => x.id !== s.id && schneidet(x, s));
}

const TAGE_VON = new WeakMap();   // une fois par graphe : jour + personne → les Schichten où elle est inscrite (aussi celles qu'elle a refusées)
/** La règle du Wochenplan (`schonEingeplantAmTag`) : une personne, une Schicht par jour ; plus la Schicht de la veille qui déborde. */
export function schonAmTag(graph, person, s) {
  let m = TAGE_VON.get(graph);
  if (!m) { m = new Map(); for (const d of graph.dinge.values()) if (d.art === "schicht") for (const p of liste(d.roh.posten)) { const wer = p.person || p.fehlt; if (wer) { const k = `${d.roh.datum}|${wer}`; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(d.roh.id); } } TAGE_VON.set(graph, m); }
  return [...(m.get(`${s.datum}|${person}`) || [])].some((id) => id !== s.id) || belegtBei(graph, person, s).length > 0;
}

function ersatzFuer(graph, s, posten, k, frei = !posten.person) {
  const fehlt = posten.fehlt || (frei ? posten.person : null);
  const kopf = { hand: handPosten(graph, did("schicht", s.id), posten), nr: k, funktion: txt(posten.funktion) || "Funktion", offen: frei, jetzt: posten.person && !frei ? personName(graph, posten.person) : null, fehlt: fehlt ? personName(graph, fehlt) : null };
  if (!Array.isArray(posten.kandidaten)) return { ...kopf, gelesen: false, sofort: [], klaeren: [], anderswo: 0, text: `Ersatz: ${NG}` };
  const schon = new Set(liste(s.posten).flatMap((p) => [p.person, p.fehlt]).filter(Boolean));
  const sofort = [], klaeren = []; let anderswo = 0;
  for (const c of posten.kandidaten) {
    if (schon.has(c.person)) continue;
    if (schonAmTag(graph, c.person, s) || c.art === "anderswo") { anderswo += 1; continue; }
    const z = { person: c.person, name: personName(graph, c.person), gruende: liste(c.gruende).map(txt).filter(Boolean) };
    if (c.art === "sofort") sofort.push(z); else klaeren.push(z);
  }
  const ordnen = (l) => l.sort((a, b) => a.gruende.length - b.gruende.length || a.name.localeCompare(b.name, "de") || cmp(a.person, b.person));
  ordnen(sofort); ordnen(klaeren);
  const text = sofort.length ? `Sofort möglich: ${anzahl(sofort.length, "Person", "Personen")}` : klaeren.length ? `Möglich nach Klärung: ${anzahl(klaeren.length, "Person", "Personen")}` : anderswo ? `Niemand frei: ${anzahl(anderswo, "Person ist", "Personen sind")} an diesem Tag schon eingeteilt` : "Niemand passt zu dieser Funktion und Zeit";
  return { ...kopf, gelesen: true, sofort, klaeren, anderswo, text };
}

/** Le chemin des heures de la Schicht, maillon par maillon : ja + offen + nein + (nicht erreicht) = ses heures, exactement. */
export function schichtWeg(s) {
  const alle = schichtMinuten(s);
  return GLIEDER.filter((g) => g.nr >= 2).map((g) => {
    const t = { ja: 0, offen: 0, nein: 0, davor: 0 }; let gelesen = 0;
    for (const e of liste(s.einsaetze)) {
      const w = e.stufen ? e.stufen[g.nr] : undefined, m = minuten(e.stunden);
      if (w === "ja" || w === "offen" || w === "nein") { t[w] += m; gelesen += 1; } else if (Object.values(e.stufen || {}).includes("nein")) { t.davor += m; gelesen += 1; }
    }
    const ok = alle != null && gelesen === s.einsaetze.length;
    const zustand = !ok ? "unbekannt" : g.nr === 3 && !t.davor && t.nein && !liste(s.einsaetze).some((e) => e.antwort && istFrei(e.antwort.art)) ? "offen" : t.nein || t.davor ? "rot" : t.offen ? "offen" : "ok";
    return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, gelesen: ok, zustand,
      ...(ok ? { jaStunden: t.ja / 60, offenStunden: t.offen / 60, verlustStunden: t.nein / 60, davorStunden: t.davor / 60, text: `${std(t.ja / 60)} von ${std(alle / 60)}` } : { jaStunden: null, offenStunden: null, verlustStunden: null, davorStunden: null, text: NG }) };
  });
}

export function schichtZoom(graph, id) {
  const d = graph.dinge.get(id);
  if (!d || d.art !== "schicht") return null;
  const s = d.roh, min = schichtMinuten(s), posten = liste(s.posten);
  const frei = new Set(postenLage(s).filter((p) => p.art === "leer" || istFrei(p.art)).map((p) => p.nr)), leer = posten.filter((_, i) => frei.has(i));
  const e = liste(s.einsaetze), fest = e.filter((x) => x.stufen && x.stufen[3] === "ja").length, ngConf = e.filter((x) => !x.stufen || (x.stufen[3] !== "ja" && x.stufen[3] !== "offen" && x.stufen[3] !== "nein" && x.stufen[2] !== "nein")).length;
  const gedeckt = !posten.length ? { zustand: "unbekannt", besetzt: null, soll: null, offen: [], text: `Besetzung: ${NG}` }
    : { zustand: leer.length ? "rot" : "ok", besetzt: posten.length - leer.length, soll: posten.length, offen: leer.map((p) => txt(p.funktion) || "Funktion"),
      text: leer.length ? `${posten.length - leer.length} von ${posten.length} besetzt, es fehlt: ${leer.map((p) => txt(p.funktion) || "Funktion").join(", ")}` : `Voll besetzt: ${posten.length} von ${posten.length}` };
  const bestaetigt = !e.length || ngConf ? { zustand: "unbekannt", bestaetigt: null, gesamt: e.length || null, text: `Bestätigung: ${NG}` }
    : { zustand: fest === e.length ? "ok" : "offen", bestaetigt: fest, gesamt: e.length, text: fest === e.length ? "Alle haben bestätigt" : `${fest} von ${e.length} bestätigt` };
  const bedingungen = bedingungenVon(d), lv = nachbarnVon(graph, id, "lv").map((x) => ({ id: x, name: graph.dinge.get(x).name, zustand: graph.dinge.get(x).zustand }));
  const gr = [...d.gruende].sort((a, b) => ZUSTAND[b.zustand].rang - ZUSTAND[a.zustand].rang);
  const zusammen = (art) => nachbarnVon(graph, id).filter((x) => artVon(x) === art).map((x) => { const r = graph.dinge.get(x); return { id: x, art, name: r.name, zustand: r.zustand, wort: ZUSTAND[r.zustand].wort }; });
  const lnDing = graph.dinge.get(did("ln", s.id));
  return {
    id, art: "schicht", titel: txt(s.baustelle) || "Baustelle ohne Namen", wann: `${wochentag(s.datum)} ${datum(s.datum)}`, zeit: s.zeit || NG,
    projekt: s.projekt != null && graph.dinge.has(did("projekt", s.projekt)) ? { id: did("projekt", s.projekt), name: graph.dinge.get(did("projekt", s.projekt)).name } : null,
    zustand: schlechtester([d.zustand, gedeckt.zustand === "unbekannt" ? "unbekannt" : "ohne"]), stunden: min == null ? null : min / 60,
    // une heure touchée par trois causes reste UNE heure
    stundenImSpiel: min == null ? null : gr.length ? min / 60 : 0,
    lage: schichtLage(s, { jetzt: graph.welt.jetzt ?? null }), lv, weekTag: (e.find((x) => x.zelle) || { zelle: {} }).zelle.weekTag || txt(s.id).split("|")[0] || null,
    gedeckt, bestaetigt, weg: schichtWeg(s), bedingungen,
    bedingungenGruen: bedingungen.filter((b) => b.zustand === "ok").length, bedingungenGelesen: bedingungen.filter((b) => b.zustand !== "unbekannt" && b.zustand !== "ohne").length,
    // les postes vides d'abord ; pour un poste tenu : qui pourrait remplacer si la personne tombe
    ersatz: posten.map((p, i) => ersatzFuer(graph, s, p, i, frei.has(i))).sort((a, b) => (b.offen ? 1 : 0) - (a.offen ? 1 : 0) || a.nr - b.nr),
    leute: posten.filter((p) => p.person).map((p) => ({ id: did("person", p.person), funktion: txt(p.funktion), name: personName(graph, p.person), zustand: graph.dinge.get(did("person", p.person)).zustand })),
    dinge: ["fahrzeug", "unterkunft", "material"].map((a) => ({ art: a, label: ART[a].eins, eintraege: zusammen(a) })),
    ln: lnDing ? { id: lnDing.id, zustand: lnDing.zustand, text: txt(s.ln.text) || ZUSTAND[lnDing.zustand].wort } : { id: null, zustand: "unbekannt", text: `Leistungsnachweis: ${NG}` },
    gruende: gr,
  };
}
