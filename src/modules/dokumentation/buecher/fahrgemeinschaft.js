// ============================================================
//  LE FAHRTENBUCH — la journée et le chantier (12.09.2026). Pur.
//
//  Concept §4.6 : Soll = les Fahrgemeinschaften bestätigt ; Ist = Fahrten
//  durchgeführt, Fahrer, Fahrzeug, Mitfahrer, Treffpunkt, Uhrzeit ; Probleme
//  gemeldet et geklärt. Par Fahrer, le nombre de trajets conduits.
//  Le dossier validé ne transporte aucune adresse privée (§12 du concept
//  Fahrgemeinschaft) : ce livre non plus.
// ============================================================
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, clean, summe,
  korrekturenAus, monatLabelDe, tagMitWochentag, istDetail, schwelle,
 tagen } from "./_gemeinsam.js";

export const FG_DOMAENEN = ["fahrgemeinschaft"];

const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };
const fahrerName = (f) => clean((f && (f.fahrerName || (f.fahrer && (f.fahrer.name || f.fahrer)) || f.fahrerId)) || "");
const mitfahrerNamen = (f) => ((f && f.mitfahrer) || []).map((m) => clean(m && typeof m === "object" ? (m.name || m.maId) : m)).filter(Boolean);

/**
 *  @param welt  { fahrten, fahrgemeinschaften, vorschlaege, probleme, verlauf }
 */
export function fahrtenbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "fahrgemeinschaft", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const problemTage = schwelle(schwellen.problemTage, 7);
  const fahrten = (welt.fahrten || []).filter((f) => f && imZeitraum(f.datum, spanne) && fokusPasst(fokus, f.baustelle, fahrerName(f), f.kennzeichen, ...mitfahrerNamen(f)));
  const fgs = (welt.fahrgemeinschaften || []).filter((f) => f && imZeitraum(f.datum, spanne) && fokusPasst(fokus, f.baustelle, fahrerName(f), ...mitfahrerNamen(f)));
  const vorschlaege = (welt.vorschlaege || []).filter((v) => v && imZeitraum(v.datum, spanne) && fokusPasst(fokus, v.baustelle, fahrerName(v)));
  const probleme = (welt.probleme || []).filter((p) => p && imZeitraum(dat(p, "ts", "datum"), spanne) && fokusPasst(fokus, p.baustelle, p.von));
  const detail = istDetail(spanne);

  const fahrtSpalten = [["Datum", "datum", "datum"], ["Baustelle", "baustelle"], ["Fahrer", "_fahrer"], ["Fahrzeug", "kennzeichen"], ["Plätze", "plaetze", "zahl"], ["Mitfahrer", "_mitfahrer"], ["Treffpunkt", "treffpunkt"], ["Uhrzeit", "uhrzeit"], ["Status", "status"]];
  const fgSpalten = [["Datum", "datum", "datum"], ["Baustelle", "baustelle"], ["Fahrer", "_fahrer"], ["Mitfahrer", "_mitfahrer"], ["Status", "status"], ["Bestätigt von", "bestaetigtVon"], ["Durchgeführt", "_durch"], ["Grund", "_grund"]];
  const zeileF = (f) => ({ ...f, _fahrer: fahrerName(f), _mitfahrer: mitfahrerNamen(f).join(", ") || "—" });
  const zeileFg = (f) => ({ ...f, _fahrer: fahrerName(f), _mitfahrer: mitfahrerNamen(f).join(", ") || "—", _durch: f.durchgefuehrt ? "ja" : f.status === "Bestätigt" ? "offen" : "—", _grund: clean(f.ablehnGrund || f.grund || (f.absagen ? Object.values(f.absagen).map((a) => a && a.grund).filter(Boolean).join("; ") : "")) });

  const objekte = [];
  const auff = [];
  const offen = [];

  // ---- par jour (Tag/Woche) ou par chantier (Monat), par mois (Jahr) ----
  const gruppe = new Map();
  const schluessel = (f) => (detail ? f.datum : spanne.art === "jahr" ? f.datum.slice(0, 7) : clean(f.baustelle) || "—");
  for (const f of fahrten) { const k = schluessel(f); if (!gruppe.has(k)) gruppe.set(k, { fahrten: [], fgs: [], probleme: [] }); gruppe.get(k).fahrten.push(f); }
  for (const f of fgs) { const k = schluessel(f); if (!gruppe.has(k)) gruppe.set(k, { fahrten: [], fgs: [], probleme: [] }); gruppe.get(k).fgs.push(f); }
  for (const p of probleme) { const k = detail ? dat(p, "ts", "datum") : spanne.art === "jahr" ? dat(p, "ts", "datum").slice(0, 7) : clean(p.baustelle) || "—"; if (!gruppe.has(k)) gruppe.set(k, { fahrten: [], fgs: [], probleme: [] }); gruppe.get(k).probleme.push(p); }
  for (const [k, g] of [...gruppe.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const titel = detail ? tagMitWochentag(k) : spanne.art === "jahr" ? monatLabelDe(k) : k;
    const bloecke = [];
    if (g.fgs.length) bloecke.push(tabelle(buch, { titel: "Fahrgemeinschaften", spalten: fgSpalten, objekte: g.fgs.map(zeileFg) }));
    if (g.fahrten.length) bloecke.push(tabelle(buch, { titel: "Fahrten", spalten: fahrtSpalten, objekte: g.fahrten.map(zeileF) }));
    if (g.probleme.length) bloecke.push(tabelle(buch, { titel: "Gemeldete Probleme", spalten: [["Datum", "_datum", "datum"], ["Baustelle", "baustelle"], ["Gemeldet von", "von"], ["Beschreibung", "text"], ["Status", "status"], ["Geklärt von", "geklaertVon"]], objekte: g.probleme.map((p) => ({ ...p, _datum: dat(p, "ts", "datum") })) }));
    bloecke.push(postenTabelle(`Zusammenfassung ${titel}`, [
      ["Fahrgemeinschaften bestätigt", g.fgs.filter((f) => f.status === "Bestätigt" || f.durchgefuehrt).length], ["Abgelehnt", g.fgs.filter((f) => f.status === "Abgelehnt").length],
      ["Mit Problem", g.fgs.filter((f) => f.status === "Problem").length], ["Fahrten", g.fahrten.length], ["Mitfahrer gesamt", summe(g.fgs, (f) => mitfahrerNamen(f).length) + summe(g.fahrten, (f) => mitfahrerNamen(f).length)],
      ["Probleme gemeldet", g.probleme.length], ["Probleme geklärt", g.probleme.filter((p) => /geklaert|erledigt/i.test(String(p.status))).length],
    ]));
    objekte.push(objekt({ art: detail ? "tag" : spanne.art === "jahr" ? "monat" : "baustelle", id: k, titel, bloecke }));
  }
  // ---- par Fahrer ----
  const jeFahrer = new Map();
  for (const f of [...fgs.filter((x) => x.status === "Bestätigt" || x.durchgefuehrt), ...fahrten]) { const n = fahrerName(f); if (!n) continue; if (!jeFahrer.has(n)) jeFahrer.set(n, { n: 0, mitfahrer: 0 }); jeFahrer.get(n).n += 1; jeFahrer.get(n).mitfahrer += mitfahrerNamen(f).length; }
  if (jeFahrer.size) objekte.push(objekt({ art: "fahrer", id: "fahrer", titel: "Je Fahrer", bloecke: [tabelle(buch, { titel: "", spalten: [["Fahrer", "name"], ["Fahrten", "n", "zahl"], ["Mitfahrer befördert", "mitfahrer", "zahl"]],
    objekte: [...jeFahrer.entries()].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0])).map(([name, x]) => ({ name, ...x })) })] }));

  // ---- règles ----
  for (const f of fahrten) if (!fahrerName(f)) auff.push(auffaelligkeit({ regel: "Fahrt ohne Fahrer", objekt: `${f.baustelle || "—"} · ${tagLabel(f.datum)}`, tag: f.datum, seit: f.datum, text: "Eine Fahrt ohne Fahrer." }));
  for (const f of fgs) if (f.status === "Abgelehnt" && !clean(f.ablehnGrund || f.grund)) auff.push(auffaelligkeit({ regel: "Fahrgemeinschaft ohne Grund abgelehnt", objekt: `${f.baustelle || "—"} · ${tagLabel(f.datum)}`, tag: f.datum, seit: f.datum, text: "Abgelehnt ohne Grund." }));
  for (const f of fgs) if (f.status === "Problem" || f.status === "Änderung erforderlich") offen.push({ was: `Fahrgemeinschaft: ${f.status}`, objekt: `${f.baustelle || "—"} · ${tagLabel(f.datum)}`, seit: f.datum, wer: "Fahrgemeinschaft" });
  for (const p of probleme) {
    if (/geklaert|erledigt/i.test(String(p.status))) continue;
    const seit = dat(p, "ts", "datum"); const t = tageZwischen(seit, stichtag);
    if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Problem offen", objekt: `${p.baustelle || "—"} · ${clean(p.von)}`, tag: seit, seit, text: `${clean(p.text).slice(0, 80)} — seit ${tagen(t)} (Schwelle ${problemTage}).` }));
    offen.push({ was: "Problem offen", objekt: `${p.baustelle || "—"} · ${clean(p.von)}`, seit, wer: "Fahrgemeinschaft" });
  }
  for (const v of vorschlaege) if (v.status === "Vorschlag") offen.push({ was: "Vorschlag offen", objekt: `${v.baustelle || "—"} · ${tagLabel(v.datum)}`, seit: v.datum, wer: "Fahrgemeinschaft" });

  buch.objekte = objekte;
  buch.leer = !fahrten.length && !fgs.length && !probleme.length;
  buch.kennzahlen = [
    { label: "Fahrgemeinschaften bestätigt", wert: fgs.filter((f) => f.status === "Bestätigt" || f.durchgefuehrt).length },
    { label: "Fahrten", wert: fahrten.length },
    { label: "Mitfahrer befördert", wert: summe(fgs.filter((f) => f.status === "Bestätigt" || f.durchgefuehrt), (f) => mitfahrerNamen(f).length) + summe(fahrten, (f) => mitfahrerNamen(f).length) },
    { label: "Fahrer", wert: jeFahrer.size },
    { label: "Vorschläge offen", wert: vorschlaege.filter((v) => v.status === "Vorschlag").length },
    { label: "Abgelehnt", wert: fgs.filter((f) => f.status === "Abgelehnt").length },
    { label: "Probleme offen", wert: probleme.filter((p) => !/geklaert|erledigt/i.test(String(p.status))).length },
  ];
  // 16.10.2026 · BUGS-947 S111-5 et S111-6 (un seul defaut, cite deux fois) —
  // L'OUVERTURE SE JUGEAIT SUR L'ETAT D'AUJOURD'HUI. `problemeOffenAm` testait
  // le statut COURANT du probleme : un probleme ouvert le 1er et clarifie le
  // 15 ne comptait donc PAS a l'ouverture de ce mois-la, alors qu'il etait
  // bien ouvert ce jour-la. L'ouverture sortait trop basse, et l'ecart avec la
  // cloture racontait l'inverse de ce qui s'etait passe : un mois ou l'on a
  // clarifie des problemes se lisait comme un mois ou l'on en a ouvert.
  // Un probleme est ouvert AU JOUR D : signale au plus tard ce jour-la, et pas
  // encore clarifie a cette date (`geklaertAm`, pose par
  // `fahrgemeinschaft/repository.js#geklaert`).
  // Et une date MANQUANTE ne vaut plus « depuis toujours » : `dat` rend "" et
  // `"" <= tag` est vrai, donc un probleme sans date comptait comme ouvert a
  // TOUTES les dates, l'ouverture comme la cloture.
  const problemeOffenAm = (tag) => (welt.probleme || []).filter((p) => {
    if (!p) return false;
    const auf = dat(p, "ts", "datum");
    if (!auf || auf > tag) return false;           // pas (encore) signale
    const zu = dat(p, "geklaertAm", "erledigtAm");
    if (zu) return zu > tag;                       // clarifie : ouvert jusqu'a ce jour-la
    // Sans date de clarification, le statut courant est tout ce qu'on a.
    return !/geklaert|erledigt/i.test(String(p.status));
  }).length;
  buch.eroeffnung = [{ posten: "Probleme offen", anfang: problemeOffenAm(spanne.von), ende: problemeOffenAm(spanne.bis <= stichtag ? spanne.bis : stichtag) }];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: FG_DOMAENEN, aktionName });
  buch.anlagen = [];
  return { buch, maskieren: [] };
}
