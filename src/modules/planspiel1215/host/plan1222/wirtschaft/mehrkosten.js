// ============================================================
//  PLANSPIEL · WIRTSCHAFT P1 (compte 4, C4-PLAN-WIRTSCHAFT, 22.12.2026 ; AU-6.7, AU-8.0) — CE QU'UNE MÖGLICHKEIT DE « Wenn? » COÛTE EN PLUS.
//  Clé planspiel:wirtschaft_1222. PUR : aucune lecture, aucune écriture ; les prix arrivent de ./preise.js.
//  AUCUNE règle neuve : trajet = unterkunft/entscheidung.js#fahrtKosten, nuits = #unterkunftKosten, prix par nuit = #preisProNachtAus
//  (le dernier payé près du chantier), nuit nécessaire = le moteur des lits, ou le seuil kandidatAbKm des réglages.
//  · Un montant absent = un poste NOMMÉ dans `fehlt`, jamais 0 € : le total n'existe que si tous les postes sont connus.
//  · Classement : les coûts ne départagent que des possibilités égales sur tout le reste ; une somme incomplète ne passe jamais devant
//    une somme complète. Les raisons du classement sont rendues en phrase.
//  · PAIE : ni lue, ni montrée, ni simulée ; la phrase OHNE_ARBEIT le dit à l'écran.
// ============================================================
import { fahrtKosten, unterkunftKosten } from "../../../../unterkunft/entscheidung.js";
import { berlinTeile, plusTage } from "../../../../v2/kern/zeit.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { euro } from "../../../../../lib/format.js";
import { FIKTIV, dauerVon, nameVon, tagText } from "../../wennEinsModell1222.js";

export const OHNE_ARBEIT = "Arbeitskosten sind nicht enthalten.";
/** Ce qu'on peut supposer soi-même quand l'app n'a pas le prix : [clé, mot, unité]. Rien n'est enregistré. */
export const ANNAHMEN = Object.freeze({ nacht: "Preis je Nacht und Person in €", km: "Einfache Strecke in km", verstaerkung: "Preis je Stunde und Person in €, alles inbegriffen", fahrzeug: "Preis des Ersatzfahrzeugs in €" });

const liste = (x) => (Array.isArray(x) ? x : []);
const ct = (n) => Math.round(n * 100);
const zahl = (v) => { const n = Number(String(v ?? "").trim().replace(/\./g, "").replace(",", ".")); return String(v ?? "").trim() !== "" && Number.isFinite(n) && n > 0 ? n : null; };
const mal = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const FEHLT_FAHRT = { preisEurL: "Kraftstoffpreis", verbrauchL100: "Verbrauch des Fahrzeugs", kmSatzEuro: "Kilometersatz", fahrtRegel: "Regel für Fahrtkosten" };

/** Les suites de nuits qui se touchent : une seule arrivée et un seul retour par suite. */
function laeufe(tage) {
  const t = [...new Set(tage)].sort(); let n = 0;
  t.forEach((x, i) => { if (!i || plusTage(t[i - 1], 1) !== x) n += 1; });
  return n;
}

/** Le lit d'une personne pour un engagement : [{ iso, art: "nachgewiesen"|"kapazitaet"|"fehlt", haus }] ; null = non jugé. */
function naechteVon(g, eid, rid) {
  const v = g.betten && liste(g.betten.verdikte).find((x) => x.engagementId === eid); if (!v || !Array.isArray(v.naechte)) return null;
  const n = v.naechte.flatMap((z) => { const p = liste(z.personen).find((x) => String(x.person) === String(rid)); return p ? [{ iso: z.iso, art: p.art === "doppelt" ? "fehlt" : p.art, haus: p.haus || null }] : []; });
  return n.length ? n : null;
}

/**
 * → { posten: [{ id, art, was, betrag, formel, quelle, annahme, fehlt }], bekannt, summe, vollstaendig, fehlt: [mots], annahme }
 * @param b       la base de « Wenn? » (wennEinsModell1222.js#basisLesen) ; @param r un résultat calculé (avec `roh`)
 * @param preise  { regeln, km(rid, baustelle) → { km, quelle } | null, nacht(baustelle) → { betrag, quelle } | null }
 * @param annahme { nacht, km, verstaerkung, fahrzeug } — le texte saisi à l'écran, ou rien
 */
export function optionKosten(b, r, preise, annahme = {}) {
  const P = preise || {}, g = r.roh.g, A = Object.fromEntries(Object.keys(ANNAHMEN).map((k) => [k, zahl(annahme[k])]));
  const sicht = new Map([...b.gezeigt, ...r.roh.k.neu].map((x) => [x.engagementId, x]));
  const posten = [], dazu = (p) => posten.push({ betrag: null, formel: null, quelle: null, annahme: false, fehlt: null, ...p });
  // ---- ① chaque personne nouvelle : son trajet et ses nuits, par chantier ----
  const je = new Map();
  for (const [eid, x] of r.roh.je) for (const rid of new Set(liste(x.ersatz))) {
    const e = sicht.get(eid); if (!e) continue;
    const fiktiv = String(rid).startsWith(FIKTIV), k = `${rid}§${e.baustelle}`, z = je.get(k) || { rid, ort: e.baustelle, fiktiv, einsaetze: [] };
    z.einsaetze.push({ eid, tag: berlinTeile(x.segment.von).tag, minuten: dauerVon(b, x.segment), naechte: naechteVon(g, eid, rid) }); je.set(k, z);
  }
  const verstaerkung = new Map();
  for (const z of je.values()) {
    const min = z.einsaetze.reduce((s, x) => s + x.minuten, 0);
    if (z.fiktiv) { const f = String(z.rid).split("|")[1], v = verstaerkung.get(f) || { n: 0, min: 0 }; v.n += 1; v.min += min; verstaerkung.set(f, v); continue; }
    const wer = nameVon(b, z.rid), vor = `${wer} → ${z.ort}`, N = z.einsaetze.flatMap((x) => liste(x.naechte)), da = new Map(N.map((n) => [n.iso, n]));
    const daWohnt = da.size > 0 && [...da.values()].every((n) => n.art === "nachgewiesen");
    if (daWohnt) { dazu({ id: `fahrt:${z.rid}:${z.ort}`, art: "frei", was: vor, betrag: 0, formel: "wohnt schon vor Ort", quelle: "Belegung der Unterkunft" }); continue; }
    const bekannt = P.km ? P.km(z.rid, z.ort) : null, km = bekannt ? bekannt.km : A.km, S = z.einsaetze.length;
    // pas de maison au chantier : le seuil des réglages dit si une nuit est nécessaire ; sans distance, on ne le sait pas
    const weit = !da.size && km != null && P.regeln && km >= Number(P.regeln.kandidatAbKm);
    const suchen = weit ? [...new Set(z.einsaetze.map((x) => x.tag))] : [...da.values()].filter((n) => n.art === "fehlt").map((n) => n.iso);
    const eigene = [...da.values()].filter((n) => n.art === "kapazitaet").length, fahrten = da.size || weit ? laeufe(weit ? suchen : [...da.keys()]) : S;
    const f = fahrtKosten({ distanzKm: km, fahrten, regeln: P.regeln });
    dazu({ id: `fahrt:${z.rid}:${z.ort}`, art: "fahrt", was: `Fahrt ${vor}`, betrag: f.betrag, formel: f.betrag != null ? `${mal(fahrten, "Hin- und Rückfahrt", "Hin- und Rückfahrten")}: ${f.formel}` : null, quelle: bekannt ? bekannt.quelle : km != null ? "deine Annahme" : null, annahme: !bekannt && km != null,
      fehlt: f.betrag != null ? null : f.grund === "entfernung_unbekannt" ? "Strecke" : liste(f.fehlt).map((x) => FEHLT_FAHRT[x] || x).join(" und ") || "Regel für Fahrtkosten", eingabe: f.grund === "entfernung_unbekannt" ? "km" : null });
    if (!da.size && km == null) dazu({ id: `bett:${z.rid}:${z.ort}`, art: "unterkunft", was: `Unterkunft ${vor}`, fehlt: "Übernachtung nötig?", eingabe: "km" });
    if (eigene) dazu({ id: `haus:${z.rid}:${z.ort}`, art: "frei", was: `Unterkunft ${vor}`, betrag: 0, formel: `${mal(eigene, "Nacht", "Nächte")} im eigenen Haus, Miete läuft schon`, quelle: "freies Bett der Unterkunft" });
    if (suchen.length) nacht(`bett:${z.rid}:${z.ort}`, `Unterkunft ${vor}`, z.ort, suchen);
  }
  function nacht(id, was, ort, tage) {
    const n = new Set(tage).size, preis = (P.nacht && P.nacht(ort)) || (A.nacht ? { betrag: A.nacht, quelle: "deine Annahme", annahme: true } : null);
    const u = unterkunftKosten({ naechte: n, preisProNachtEuro: preis ? preis.betrag : null, regeln: P.regeln });
    dazu({ id, art: "unterkunft", was, betrag: u.betrag, formel: u.betrag != null ? `${mal(n, "Nacht", "Nächte")}: ${u.formel}` : null, quelle: preis ? preis.quelle : null, annahme: !!(preis && preis.annahme), fehlt: u.betrag != null ? null : `Preis der Unterkunft (${mal(n, "Nacht", "Nächte")})`, eingabe: u.betrag != null ? null : "nacht" });
  }
  for (const [f, v] of verstaerkung) {
    const std = v.min / 60, betrag = A.verstaerkung ? ct(std * A.verstaerkung) / 100 : null;
    dazu({ id: `verstaerkung:${f}`, art: "verstaerkung", was: `Verstärkung ${v.n} × ${funktionText(f)}`, betrag, formel: betrag != null ? `${String(Math.round(std * 100) / 100).replace(".", ",")} Std. × ${euro(A.verstaerkung)}` : null, quelle: betrag != null ? "deine Annahme" : null, annahme: betrag != null,
      fehlt: betrag != null ? null : "Preis der Verstärkung mit Fahrt und Unterkunft", eingabe: betrag != null ? null : "verstaerkung" });
  }
  // ---- ② ce que la possibilité fait manquer EN PLUS (l'équipe en place) : lits, véhicule, matériel ----
  const vorher = b.l.g;
  for (const e of liste(g.jeEngagement)) {
    const s = sicht.get(e.engagementId); if (!s || r.roh.k.weg.has(e.engagementId)) continue;
    const alt = liste(vorher && vorher.jeEngagement).find((x) => x.engagementId === e.engagementId), hat = (d) => !!alt && liste(alt.luecken).some((l) => l.domaene === d);
    for (const d of ["fahrzeug", "material"]) if (liste(e.luecken).some((l) => l.domaene === d) && !hat(d)) dazu({ id: `${d}:${e.engagementId}`, art: d, was: `${d === "fahrzeug" ? "Ersatzfahrzeug" : "Material"} für ${s.baustelle}, ${tagText(berlinTeile(s.segment.von).tag)}`,
      betrag: d === "fahrzeug" ? A.fahrzeug : null, formel: d === "fahrzeug" && A.fahrzeug ? euro(A.fahrzeug) : null, quelle: d === "fahrzeug" && A.fahrzeug ? "deine Annahme" : null, annahme: d === "fahrzeug" && !!A.fahrzeug, fehlt: d === "fahrzeug" ? (A.fahrzeug ? null : "Preis des Ersatzfahrzeugs") : "Preis des Materials", eingabe: d === "fahrzeug" && !A.fahrzeug ? "fahrzeug" : null });
    const neu = new Set(liste((r.roh.je.get(e.engagementId) || {}).ersatz).map(String)), V = vorher && vorher.betten && liste(vorher.betten.verdikte).find((x) => x.engagementId === e.engagementId), H = g.betten && liste(g.betten.verdikte).find((x) => x.engagementId === e.engagementId);
    const fehltVor = (iso, p) => liste(V && V.naechte).some((z) => z.iso === iso && liste(z.personen).some((x) => String(x.person) === p && (x.art === "fehlt" || x.art === "doppelt")));
    for (const z of liste(H && H.naechte)) for (const p of liste(z.personen)) if ((p.art === "fehlt" || p.art === "doppelt") && !neu.has(String(p.person)) && !String(p.person).startsWith("#") && !fehltVor(z.iso, String(p.person)))
      nacht(`bett2:${p.person}:${z.iso}`, `Unterkunft ${nameVon(b, p.person)} → ${s.baustelle}`, s.baustelle, [z.iso]);
  }
  const einmal = [...new Map(posten.map((p) => [p.id, p])).values()];   // la même personne, la même nuit, deux Schichten : une fois
  const fehlt = [...new Set(einmal.filter((p) => p.fehlt).map((p) => p.fehlt))], bekannt = einmal.reduce((s, p) => s + (p.betrag == null ? 0 : ct(p.betrag)), 0) / 100;
  return { posten: einmal, bekannt, summe: fehlt.length ? null : bekannt, vollstaendig: !fehlt.length, fehlt, annahme: einmal.some((p) => p.annahme), eingaben: [...new Set(einmal.map((p) => p.eingabe).filter(Boolean))] };
}

/** Les mots d'une carte : { zahl, text, stand }. Incomplet se dit ; « 0 € » seulement si chaque poste est connu. */
export function kostenWort(k) {
  if (!k) return { zahl: "unbekannt", text: "Mehrkosten", stand: "unbekannt" };
  if (k.vollstaendig) return k.bekannt || k.posten.length ? { zahl: euro(k.bekannt), text: k.annahme ? "Mehrkosten, mit deiner Annahme" : "Mehrkosten", stand: "voll" } : { zahl: "keine", text: "Mehrkosten", stand: "voll" };
  return { zahl: k.bekannt ? `ab ${euro(k.bekannt)}` : "unbekannt", text: `Mehrkosten unvollständig. Es fehlt: ${k.fehlt.join(", ")}`, stand: "teil" };
}

const gleichauf = (p, q) => p.k.verlust === q.k.verlust && p.k.abgesagt === q.k.abgesagt && p.k.fiktiv === q.k.fiktiv;
/** L'ordre d'hier (heures non couvertes, annulation, aide extérieure), puis les coûts, puis les personnes changées. → { optionen, grund } */
export function empfehlen(optionen, kosten) {
  const L = liste(optionen), alt = L.find((o) => o.empfohlen); if (L.length < 2 || !alt || !kosten) return { optionen: L, grund: null };
  const T = L.filter((o) => gleichauf(o, alt)), k = (o) => kosten.get(o.id) || null, voll = T.filter((o) => k(o) && k(o).vollstaendig);
  if (T.length < 2) return { optionen: L, grund: null };
  if (!voll.length) return { optionen: L, grund: "Beim Preis nicht verglichen: bei jeder gleich guten Möglichkeit fehlt ein Betrag." };
  const beste = voll.reduce((m, o) => { const d = ct(k(o).summe) - ct(k(m).summe); return d < 0 || (d === 0 && (o.k.geaendert < m.k.geaendert || (o.k.geaendert === m.k.geaendert && o === alt))) ? o : m; }, voll[0]);
  const offen = T.length - voll.length, gleich = voll.length > 1 && voll.every((o) => ct(k(o).summe) === ct(k(beste).summe));
  const grund = [voll.length < 2 ? "Bei gleichen Stunden empfohlen, weil nur hier alle Mehrkosten bekannt sind." : gleich ? "Gleiche Stunden, gleiche Mehrkosten." : "Bei gleichen Stunden empfohlen, weil die Mehrkosten am niedrigsten sind.",
    offen ? `${offen === 1 ? "Eine Möglichkeit ist" : `${offen} Möglichkeiten sind`} beim Preis nicht verglichen: dort fehlt ein Betrag.` : ""].filter(Boolean).join(" ");
  return { optionen: L.map((o) => ({ ...o, empfohlen: o === beste })), grund };
}
