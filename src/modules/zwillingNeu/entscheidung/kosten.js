// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LES MEHRKOSTEN D'UN WEG. PUR. La règle de la page du Planspiel (seite/kosten.js, C4-PLAN-WIRTSCHAFT), sur les mêmes
//  entrées (Teil « kosten », KOSTENWELT) : distance de la personne, sinon mesurée, sinon la médiane des collègues (geschätzt) ; trajet au tarif de l'app ;
//  nuits au dernier prix payé, si la distance ou la durée dépasse le seuil des réglages. Aucun prix neuf, aucune annahme.
//  Ce qui manque se nomme et rend le total « mindestens » : jamais 0 €. Sans le droit aux montants, rien n'est calculé. La paie n'est jamais dedans.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), klein = (x) => String(x ?? "").trim().toLowerCase(), r2 = (v) => Math.round(v * 100) / 100;
const mitte = (l) => { const s = [...l].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const mal = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const euro = (v) => `${v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
export const VERDECKT = "für dein Profil nicht sichtbar";

/** @param welt KOSTENWELT ; @param regel { km, min, fahrMinuten: (km) => minutes } | null (réglages pas lus) → (schichten) => { zahl, dazu, eur, unvoll } | null */
export function rechnerNeu(welt, regel) {
  if (!welt || welt.sicht !== true || !welt.tarif || !regel) return null;
  const T = welt.tarif, satz = T.regel === "km_satz", paar = (l) => new Map(L(l).map(([p, b, km]) => [`${p}|${klein(b)}`, km])), eigen = paar(welt.km), gemessen = paar(welt.kmMatrix), je = new Map(), nacht = new Map(L(welt.nacht).map((n) => [klein(n[0]), n[1]]));
  for (const [, b, km] of L(welt.km)) { const k = klein(b); if (!je.has(k)) je.set(k, []); je.get(k).push(km); }
  const strecke = (p, b) => { const k = `${p}|${klein(b)}`; return eigen.has(k) ? { km: eigen.get(k) } : gemessen.has(k) ? { km: gemessen.get(k) } : je.has(klein(b)) ? { km: mitte(je.get(klein(b))), geschaetzt: true } : { km: null }; };
  const tarifFehlt = !T.regel ? "Regel der Fahrtkosten" : satz ? (T.kmSatz == null ? "Betrag je Kilometer" : "") : T.preis == null ? "Kraftstoffpreis" : T.verbrauch == null ? "Verbrauch" : T.toleranz == null ? "Zuschlag für Umwege" : "";
  const betrag = (km) => (tarifFehlt ? null : satz ? r2(km * T.kmSatz) : r2(km * (1 + T.toleranz / 100) * T.verbrauch / 100 * T.preis));
  const rechne = (schichten) => {
    const G = new Map(), wagen = new Set();
    for (const s of L(schichten)) { for (const p of L(s.personen)) { const k = `${p.id || p.name}|${klein(s.baustelle)}`; if (!G.has(k)) G.set(k, { p: p.id, b: s.baustelle, n: 0 }); G.get(k).n += 1; } if (s.fahrzeug) wagen.add(s.fahrzeug.id || s.fahrzeug.name); }
    let eur = 0, km = 0, fahrten = 0, naechte = 0, ohneKm = 0, ohnePreis = 0, ohneBett = 0, geschaetzt = 0;
    for (const g of G.values()) {
      const w = strecke(g.p, g.b), bett = w.km != null && (w.km >= regel.km || regel.fahrMinuten(w.km) >= regel.min), n = bett ? 1 : g.n; fahrten += n;
      if (w.km == null) ohneKm += n; else { km += w.km * 2 * n; if (w.geschaetzt) geschaetzt += n; const e = betrag(w.km * 2); if (e == null) ohnePreis += n; else eur += r2(e * n); }
      if (bett) { naechte += g.n; const preis = nacht.get(klein(g.b)); if (preis == null) ohneBett += g.n; else eur += g.n * preis; }
    }
    eur = r2(eur);
    const fehlt = [ohneKm && `Entfernung für ${mal(ohneKm, "Fahrt", "Fahrten")}`, ohnePreis && tarifFehlt, ohneBett && `Preis für ${mal(ohneBett, "Nacht", "Nächte")}`, wagen.size && `Preis für ${mal(wagen.size, "Fahrzeugwechsel", "Fahrzeugwechsel")}`].filter(Boolean);
    const teile = [fahrten && `${mal(fahrten, "Fahrt", "Fahrten")}${km ? `, ${(Math.round(km * 10) / 10).toLocaleString("de-DE")} km${geschaetzt ? " geschätzt" : ""}` : ""}`, naechte && mal(naechte, "Nacht", "Nächte")].filter(Boolean);
    if (!fahrten && !wagen.size) return { eur: 0, unvoll: false, zahl: "keine Fahrt, kein Bett", dazu: "" };
    return { eur, unvoll: !!fehlt.length, zahl: fehlt.length ? (eur ? `mindestens ${euro(eur)}` : "nicht gelesen") : euro(eur), dazu: [teile.join(", "), fehlt.length ? `es fehlt: ${fehlt.join(", ")}` : "", "ohne Lohn"].filter(Boolean).join(" · ") };
  };
  /** Le trajet aller, d'après les MÊMES distances que les Mehrkosten : « 35 km, etwa 42 Min. » ; plusieurs personnes : avec leur nom. distances lues mais absentes : dit, jamais 0 km ; "" = personne à amener. */
  rechne.fahrt = (schichten) => {
    const G = new Map(); for (const s of L(schichten)) for (const p of L(s.personen)) G.set(`${p.id || p.name}|${klein(s.baustelle)}`, { name: p.name, ...strecke(p.id, s.baustelle) });
    const l = [...G.values()]; if (!l.length) return ""; if (!l.some((g) => g.km != null)) return "Entfernung nicht bekannt";
    return l.map((g) => { const t = g.km == null ? "Entfernung nicht bekannt" : `${(Math.round(g.km * 10) / 10).toLocaleString("de-DE")} km, etwa ${regel.fahrMinuten(g.km)} Min.${g.geschaetzt ? " (geschätzt nach den Kollegen)" : ""}`; return l.length > 1 ? `${g.name}: ${t}` : t; }).sort().join("; ");
  };
  return rechne;
}
