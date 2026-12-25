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
import { euro, zahlAusDe } from "../../../../../lib/format.js";
import { FIKTIV, dauerVon, nameVon, tagText } from "../../wennEinsModell1222.js";
import { BUCHSTABEN } from "../../wennEinsOptionen1222.js";

export const OHNE_ARBEIT = "Arbeitskosten sind nicht enthalten.";
/** Ce qu'on peut supposer soi-même quand l'app n'a pas le prix : [clé, mot, unité]. Rien n'est enregistré. */
export const ANNAHMEN = Object.freeze({ nacht: "Preis je Nacht und Person in €", km: "Einfache Strecke in km", verstaerkung: "Preis je Stunde und Person in €, alles inbegriffen", fahrzeug: "Preis des Ersatzfahrzeugs in €" });

const liste = (x) => (Array.isArray(x) ? x : []);
const ct = (n) => Math.round(n * 100);
const zahl = (v) => { const n = zahlAusDe(v); return n != null && n > 0 ? n : null; };   // P1 23.12 : « 7.5 » se lisait 75
const mal = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const FEHLT_FAHRT = { preisEurL: "Kraftstoffpreis", verbrauchL100: "Verbrauch des Fahrzeugs", kmSatzEuro: "Kilometersatz", fahrtRegel: "Regel für Fahrtkosten" };

/** Les suites de nuits qui se touchent : une seule arrivée et un seul retour par suite. */
function laeufe(tage) {
  const t = [...new Set(tage)].sort(); let n = 0;
  t.forEach((x, i) => { if (!i || plusTage(t[i - 1], 1) !== x) n += 1; });
  return n;
}

/** Combien de fois on vient : deux Schichten du même chantier qui se touchent (14:00, 14:00), c'est une seule venue. (25.12.2026, épreuve des moteurs : elle payait deux trajets.) */
function ankuenfte(einsaetze) {
  const l = [...einsaetze].sort((a, b) => a.von - b.von); let n = 0, ende = -Infinity;
  for (const x of l) { if (x.von > ende) n += 1; ende = Math.max(ende, x.bis); }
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
  const P = preise || {}, S0 = P.standard || null, g = r.roh.g,   // C2-EINSTELLEN W8 : prix payé, puis l'hypothèse saisie, puis le Standardwert (clé éteinte : null)
    A = Object.fromEntries(Object.keys(ANNAHMEN).map((k) => [k, zahl(annahme[k])]));
  const sicht = new Map([...b.gezeigt, ...r.roh.k.neu].map((x) => [x.engagementId, x]));
  const posten = [], dazu = (p) => posten.push({ betrag: null, formel: null, quelle: null, annahme: false, fehlt: null, ...p });
  // ---- ① chaque personne nouvelle : son trajet et ses nuits, par chantier ----
  const je = new Map();
  for (const [eid, x] of r.roh.je) for (const rid of new Set(liste(x.ersatz))) {
    const e = sicht.get(eid); if (!e) continue;
    const fiktiv = String(rid).startsWith(FIKTIV), k = `${rid}§${e.baustelle}`, z = je.get(k) || { rid, ort: e.baustelle, fiktiv, einsaetze: [] };
    z.einsaetze.push({ eid, von: x.segment.von, bis: x.segment.bis, tag: berlinTeile(x.segment.von).tag, minuten: dauerVon(b, x.segment), naechte: naechteVon(g, eid, rid) }); je.set(k, z);
  }
  const verstaerkung = new Map();
  for (const z of je.values()) {
    const min = z.einsaetze.reduce((s, x) => s + x.minuten, 0);
    if (z.fiktiv) { const f = String(z.rid).split("|")[1], v = verstaerkung.get(f) || { n: 0, min: 0 }; v.n += 1; v.min += min; verstaerkung.set(f, v); continue; }
    const wer = nameVon(b, z.rid), vor = `${wer} → ${z.ort}`, N = z.einsaetze.flatMap((x) => liste(x.naechte)), da = new Map(N.map((n) => [n.iso, n]));
    const daWohnt = da.size > 0 && [...da.values()].every((n) => n.art === "nachgewiesen");
    if (daWohnt) { dazu({ id: `fahrt:${z.rid}:${z.ort}`, art: "frei", was: vor, betrag: 0, formel: "wohnt schon vor Ort", quelle: "Belegung der Unterkunft" }); continue; }
    const bekannt = P.km ? P.km(z.rid, z.ort) : null, km = bekannt ? bekannt.km : A.km, S = ankuenfte(z.einsaetze);
    // pas de maison au chantier : le seuil des réglages dit si une nuit est nécessaire ; sans distance, on ne le sait pas
    const weit = !da.size && km != null && P.regeln && km >= Number(P.regeln.kandidatAbKm);
    const suchen = weit ? [...new Set(z.einsaetze.map((x) => x.tag))] : [...da.values()].filter((n) => n.art === "fehlt").map((n) => n.iso);
    const eigene = [...da.values()].filter((n) => n.art === "kapazitaet").length, fahrten = da.size || weit ? laeufe(weit ? suchen : [...da.keys()]) : S;
    const f = fahrtKosten({ distanzKm: km, fahrten, regeln: P.regeln }), stdKm = !!(S0 && f.betrag != null && P.regeln && P.regeln.regelQuelle === "standard");
    dazu({ id: `fahrt:${z.rid}:${z.ort}`, art: "fahrt", was: `Fahrt ${vor}`, betrag: f.betrag, formel: f.betrag != null ? `${mal(fahrten, "Hin- und Rückfahrt", "Hin- und Rückfahrten")}: ${f.formel}` : null, quelle: [bekannt ? bekannt.quelle : km != null ? "deine Annahme" : null, stdKm ? S0.kilometer.quelle : null].filter(Boolean).join(" · ") || null, annahme: !bekannt && km != null, ...(stdKm ? { standard: true } : null),
      fehlt: f.betrag != null ? null : f.grund === "entfernung_unbekannt" ? "Strecke" : liste(f.fehlt).map((x) => FEHLT_FAHRT[x] || x).join(" und ") || "Regel für Fahrtkosten", eingabe: f.grund === "entfernung_unbekannt" ? "km" : null });
    if (!da.size && km == null) dazu({ id: `bett:${z.rid}:${z.ort}`, art: "unterkunft", was: `Unterkunft ${vor}`, fehlt: "Übernachtung nötig?", eingabe: "km" });
    if (eigene) dazu({ id: `haus:${z.rid}:${z.ort}`, art: "frei", was: `Unterkunft ${vor}`, betrag: 0, formel: `${mal(eigene, "Nacht", "Nächte")} im eigenen Haus, Miete läuft schon`, quelle: "freies Bett der Unterkunft" });
    if (suchen.length) nacht(`bett:${z.rid}:${z.ort}`, `Unterkunft ${vor}`, z.ort, suchen);
  }
  function nacht(id, was, ort, tage) {
    const n = new Set(tage).size, preis = (P.nacht && P.nacht(ort)) || (A.nacht ? { betrag: A.nacht, quelle: "deine Annahme", annahme: true } : S0 ? { betrag: S0.nacht.wert, quelle: S0.nacht.quelle, standard: true } : null);
    const u = unterkunftKosten({ naechte: n, preisProNachtEuro: preis ? preis.betrag : null, regeln: P.regeln });
    dazu({ id, art: "unterkunft", was, betrag: u.betrag, formel: u.betrag != null ? `${mal(n, "Nacht", "Nächte")}: ${u.formel}` : null, quelle: preis ? preis.quelle : null, annahme: !!(preis && preis.annahme), ...(preis && preis.standard ? { standard: true } : null), fehlt: u.betrag != null ? null : `Preis der Unterkunft (${mal(n, "Nacht", "Nächte")})`, eingabe: u.betrag != null && !(preis && preis.standard) ? null : "nacht" });
  }
  for (const [f, v] of verstaerkung) {
    const std = v.min / 60, betrag = A.verstaerkung ? ct(std * A.verstaerkung) / 100 : null;
    dazu({ id: `verstaerkung:${f}`, art: "verstaerkung", was: `Verstärkung ${v.n} × ${funktionText(f)}`, betrag, formel: betrag != null ? `${String(Math.round(std * 100) / 100).replace(".", ",")} Std. × ${euro(A.verstaerkung)}` : null, quelle: betrag != null ? "deine Annahme" : null, annahme: betrag != null,
      fehlt: betrag != null ? null : "Preis der Verstärkung mit Fahrt und Unterkunft", eingabe: betrag != null ? null : "verstaerkung" });
  }
  // ---- ② ce que la possibilité fait manquer EN PLUS à l'équipe en place : véhicule, matériel, lit ----
  //  Seulement les Schichten que l'écran montre comme changées (roh.je) et les personnes du plan : une autre répartition trouvée par le
  //  moteur pour un poste déjà vide n'est pas un effet de cette possibilité.
  const vorher = b.l.g, bett = new Map(), jeVon = (G, eid) => liste(G && G.jeEngagement).find((x) => x.engagementId === eid);
  for (const [eid, x] of r.roh.je) {
    const s = sicht.get(eid), e = jeVon(g, eid); if (!s || !e || r.roh.k.weg.has(eid)) continue;
    const alt = jeVon(vorher, eid), hat = (l, d) => !!l && liste(l.luecken).some((y) => y.domaene === d), wo = `${s.baustelle}, ${tagText(berlinTeile(s.segment.von).tag)}`;
    if (hat(e, "fahrzeug") && !hat(alt, "fahrzeug")) dazu({ id: `fahrzeug:${eid}`, art: "fahrzeug", was: `Ersatzfahrzeug für ${wo}`, ...(A.fahrzeug ? { betrag: A.fahrzeug, formel: euro(A.fahrzeug), quelle: "deine Annahme", annahme: true } : S0 ? { betrag: S0.fahrzeug.wert, formel: euro(S0.fahrzeug.wert), quelle: S0.fahrzeug.quelle, standard: true, eingabe: "fahrzeug" } : { fehlt: "Preis des Ersatzfahrzeugs", eingabe: "fahrzeug" }) });
    if (hat(e, "material") && !hat(alt, "material")) dazu({ id: `material:${eid}`, art: "material", was: `Material für ${wo}`, ...(S0 ? { betrag: S0.material.wert, formel: `1 Stück × ${euro(S0.material.wert)}`, quelle: S0.material.quelle, standard: true } : { fehlt: "Preis des Materials" }) });
    const neu = new Set(liste(x.ersatz).map(String)), plan = new Set(liste(g.personal && g.personal.zuteilungen).filter((z) => z.engagementId === eid && z.fest).map((z) => String(z.ressourceId)));
    const ohne = (G) => new Set(liste(((G && G.betten && liste(G.betten.verdikte).find((y) => y.engagementId === eid)) || {}).naechte).flatMap((z) => liste(z.personen).filter((p) => p.art === "fehlt" || p.art === "doppelt").map((p) => `${p.person}§${z.iso}`)));
    const da = ohne(vorher);
    for (const k of ohne(g)) { const [rid, iso] = k.split("§"); if (da.has(k) || neu.has(rid) || !plan.has(rid)) continue; const o = `${rid}§${s.baustelle}`; bett.set(o, [...(bett.get(o) || []), iso]); }
  }
  for (const [o, tage] of bett) { const [rid, ort] = o.split("§"); nacht(`bett2:${o}`, `Unterkunft ${nameVon(b, rid)} → ${ort}`, ort, tage); }
  const einmal = [...new Map(posten.map((p) => [p.id, p])).values()];   // la même personne, la même nuit, deux Schichten : une fois
  const fehlt = [...new Set(einmal.filter((p) => p.fehlt).map((p) => p.fehlt))], bekannt = einmal.reduce((s, p) => s + (p.betrag == null ? 0 : ct(p.betrag)), 0) / 100;
  return { posten: einmal, bekannt, summe: fehlt.length ? null : bekannt, vollstaendig: !fehlt.length, fehlt, annahme: einmal.some((p) => p.annahme), ...(einmal.some((p) => p.standard) ? { standard: true } : null), eingaben: [...new Set(einmal.map((p) => p.eingabe).filter(Boolean))] };
}

const fest = (n) => euro(n).replace(/ /g, "\u00a0");   // le nombre et son € ne se séparent pas (390)
/** Les mots d'une carte : { zahl, text, stand }. Incomplet se dit ; « 0 € » seulement si chaque poste est connu. */
export function kostenWort(k) {
  if (!k) return { zahl: "unbekannt", text: "Mehrkosten", stand: "unbekannt" };
  if (k.vollstaendig) return k.bekannt || k.posten.length ? { zahl: fest(k.bekannt), text: k.annahme ? "Mehrkosten, mit deiner Annahme" : k.standard ? "Mehrkosten, mit Standardwerten geschätzt" : "Mehrkosten", stand: "voll" } : { zahl: "keine", text: "Mehrkosten", stand: "voll" };
  return { zahl: k.bekannt ? `ab ${fest(k.bekannt)}` : "unbekannt", text: `Mehrkosten unvollständig. Es fehlt: ${k.fehlt.join(", ")}`, stand: "teil" };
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
  const wer = `${BUCHSTABEN[L.indexOf(beste)] || ""}${beste.wer ? ` (${beste.wer})` : ""}`.trim() || beste.name;   // la phrase reste vraie sous l'option touchée
  const grund = [voll.length < 2 ? `Bei gleichen Stunden ist ${wer} empfohlen, weil nur dort alle Mehrkosten bekannt sind.` : gleich ? "Gleiche Stunden, gleiche Mehrkosten." : `Bei gleichen Stunden ist ${wer} empfohlen, weil dort die Mehrkosten am niedrigsten sind.`,
    offen ? `${offen === 1 ? "Eine Möglichkeit ist" : `${offen} Möglichkeiten sind`} beim Preis nicht verglichen: dort fehlt ein Betrag.` : ""].filter(Boolean).join(" ");
  return { optionen: L.map((o) => ({ ...o, empfohlen: o === beste })), grund };
}
