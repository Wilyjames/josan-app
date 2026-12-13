// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE MONDE DE LA CAPTURE « REGLER & SIMULATION » (DONNÉES INVENTÉES, aucun nom réel).
//  La chaîne : le monde de la prod reproduit par HF1 (hotfix-kette-1213.welt.js : 1.052 h beauftragt, Geplant 98,1 %,
//  Bestätigt 91,7 %, état de Durchführung vide → « Durchgeführt 0 % · Engpass » dans la vue d'hier).
//  Les Abläufe : 26 modèles comme la capture (« Ablauf eines Nachweises: Erneuerung », « Altfall … », « Arbeitsunfall … »,
//  « Audit-Probe … », « Auslagenerstattung … », « Ausschreibung … ») — 3 avec des étapes, 23 sans étape en 4 semaines.
// ============================================================
export const rj = (n, s) => ({ anzahl: n, spaet: s, quote: n ? Math.round((1000 * (n - s)) / n) / 10 : null, tage: 28 });
const LEER = { anzahl: 0, spaet: 0, quote: null, tage: 28 };

export const RUHIG = [
  "Ablauf eines Nachweises: Erneuerung", "Altfall: Unterlagen nachreichen", "Arbeitsunfall: Meldung und Nachsorge", "Audit-Probe: Stichprobe vorbereiten",
  "Auslagenerstattung: Beleg prüfen", "Ausschreibung: Angebot erstellen", "Austritt einer Person", "Bauzeitverlängerung", "Beschwerde eines Kunden",
  "Dienstwagen-Übergabe", "Einweisung auf neuer Strecke", "Fahrgemeinschaft neu bilden", "Führerscheinkontrolle", "Gerätekalibrierung",
  "Krankmeldung: Ersatz und Plan", "Materialrückgabe", "Nachtrag zum Leistungsverzeichnis", "Projektabschluss", "Schadensmeldung Fahrzeug",
  "Sicherheitsunterweisung", "Unterkunft buchen", "Urlaubsantrag", "Vorschuss beantragen",
];
export const AKTIV = [
  { modell: "abwesenheit_ersatz", name: "Abwesenheit: Ersatz finden", ist: rj(42, 5), soll: null },
  { modell: "tankkontrolle", name: "Monatliche Tankkontrolle", ist: rj(18, 6), soll: 95 },
  { modell: "fahrzeug", name: "Fahrzeug: TÜV, Wartung, Versicherung", ist: rj(11, 1), soll: null },
];
export const ZIELE = [...AKTIV, ...RUHIG.map((name, i) => ({ modell: `ruhig_${i}`, name, ist: LEER, soll: null }))].sort((a, b) => a.name.localeCompare(b.name, "de"));

const QUOTEN = { abwesenheit_ersatz: [78, 84, 91, 88, 95, 82, 90, 93, 86, 89, 92, 88], tankkontrolle: [80, 78, 74, 76, 72, 70, 75, 71, 69, 72, 66, 67], fahrzeug: [85, 88, 90, 86, 92, 89, 91, 90, 93, 92, 91, 91] };
const wochen = (m) => (QUOTEN[m] || []).map((q, i) => { const d = new Date(Date.UTC(2026, 8, 21 + 7 * i)); return { woche: d.toISOString().slice(0, 10), anzahl: 8 + (i % 3), quote: q }; });
export function detail(modell) {
  const z = ZIELE.find((x) => x.modell === modell);
  if (!z) return { fehler: true, code: "" };
  const P = {
    abwesenheit_ersatz: [
      { art: "schritt", element: "abwesenheit_ersatz#1", nr: 1, titel: "Ersatz suchen", frist: { wert: 1, herkunft: "leitung" }, varianten: [{ wert: 2, rejeu: rj(42, 4) }, { wert: 3, rejeu: rj(42, 3) }] },
      { art: "schritt", element: "abwesenheit_ersatz#2", nr: 2, titel: "Ersatz bestätigen und Plan anpassen", frist: { wert: 2, herkunft: "abgeleitet" }, varianten: [{ wert: 1, rejeu: rj(42, 11) }, { wert: 3, rejeu: rj(42, 1) }, { wert: 4, rejeu: rj(42, 0) }] },
      { art: "schritt", element: "abwesenheit_ersatz#3", nr: 3, titel: "Betroffene informieren", frist: { wert: 1, herkunft: "abgeleitet" }, varianten: [{ wert: 2, rejeu: rj(42, 5) }] },
    ],
    tankkontrolle: [
      { art: "schritt", element: "tankkontrolle#2", nr: 2, titel: "Belege abgleichen", frist: { wert: 3, herkunft: "abgeleitet" }, varianten: [{ wert: 2, rejeu: rj(18, 9) }, { wert: 5, rejeu: rj(18, 2) }] },
      { art: "schritt", element: "tankkontrolle#3", nr: 3, titel: "Abweichungen klären", frist: { wert: 2, herkunft: "abgeleitet" }, varianten: [{ wert: 4, rejeu: rj(18, 4) }] },
    ],
    fahrzeug: [{ art: "schritt", element: "fahrzeug#1", nr: 1, titel: "Termin vereinbaren", frist: { wert: 5, herkunft: "abgeleitet" }, varianten: [{ wert: 3, rejeu: rj(11, 3) }, { wert: 7, rejeu: rj(11, 1) }] }],
  }[modell] || [];
  const w = wochen(modell);
  const best = w.length ? [...w].map((x) => x.quote).sort((a, b) => b - a).slice(0, 4) : [];
  return { objektiv: `ablauf_fristgerecht:${modell}`, modell, name: z.name, ist: z.ist, wochen: w, erreichbar: best.length ? Math.round((best.reduce((s, x) => s + x, 0) / 4) * 10) / 10 : null,
    soll: z.soll != null ? { wert: z.soll, herkunft: "leitung" } : w.length ? { wert: 90, herkunft: "ausgangswert" } : { wert: 90, herkunft: "ausgangswert" }, parameter: P };
}

export const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
export const MATRIX = PROFILE.map((p, i) => ({ profil: p, konten: (i % 3) + 1, abwesend: p === "fuhrpark", vertretung: p === "fuhrpark" ? "einsatzleiter" : p === "lohn" ? "verwaltung" : p === "kraftstoff" ? "fuhrpark" : null,
  fristen: i % 4 === 0 ? 2 : 0, zeilen: 40 + i * 13, stufen: { 1: 20 + i * 5, 2: 18 + i * 7, ...(i % 5 === 0 ? { 3: 4 } : {}) } }));
export const SZENARIEN = [
  { id: "s1", titel: "Abwesend: Fuhrpark, Kraftstoff", art: "vertretung", modus: "entwurf", erstellt_am: "2026-12-13T07:30:00Z", meins: true, eingaben: { abwesend: ["fuhrpark", "kraftstoff"], vertretung: {} } },
  { id: "s2", titel: "Abwesend: Fuhrpark — Vertretung Einsatzleitung", art: "vertretung", modus: "training", erstellt_am: "2026-12-12T15:10:00Z", meins: true, eingaben: { abwesend: ["fuhrpark"], vertretung: { fuhrpark: "einsatzleiter" } } },
  { id: "s3", titel: "Abwesenheit: Ersatz finden — Schritt 2 → 3 Werktage", art: "frist", modus: "entwurf", erstellt_am: "2026-12-11T09:00:00Z", angenommen_am: "2026-12-11T09:02:00Z", meins: false, eingaben: { fristen: [{ modell: "abwesenheit_ersatz", nr: 2, wert: 3 }] } },
];
export const VERLAUF = [
  { art: "soll", ziel: "glied:3", vorher: null, nachher: { wert: 0.97, einheit: "anteil" }, grund: null, von_profil: "chefin", am: "2026-12-13T06:40:00Z" },
  { art: "frist", ziel: "schritt:abwesenheit_ersatz#2@firma", vorher: { wert: 2, einheit: "werktage" }, nachher: { wert: 3, einheit: "werktage" }, grund: "Szenario: Ersatz schneller", von_profil: "chefin", am: "2026-12-11T09:02:00Z" },
  { art: "szenario", ziel: "s3", vorher: null, nachher: { titel: "Abwesenheit: Ersatz finden — Schritt 2 → 3 Werktage" }, von_profil: "chefin", am: "2026-12-11T09:02:00Z" },
  { art: "autonomie", ziel: "x", vorher: { stufe: 2 }, nachher: { stufe: 3 }, grund: "30 Läufe ohne Korrektur", von_profil: "chefin", am: "2026-12-10T16:40:00Z" },
  { art: "soll", ziel: "ablauf_fristgerecht:tankkontrolle", vorher: null, nachher: { wert: 95 }, von_profil: "master", am: "2026-12-09T08:15:00Z" },
];
export const lesen = (darf = true, leer = false) => ({
  ziele: leer ? [] : ZIELE, matrix: leer ? [] : MATRIX, fristen: [], szenarien: leer ? [] : SZENARIEN, verlauf: leer ? [] : VERLAUF,
  darf_regeln: darf, darf_autonomie: darf, tag: "2026-12-13",
});
export function vorschau(art, eingaben) {
  if (art === "frist") {
    const f = (eingaben && eingaben.fristen) || [];
    const m = (f[0] && f[0].modell) || "abwesenheit_ersatz";
    const z = ZIELE.find((x) => x.modell === m) || AKTIV[0];
    const v = (detail(m).parameter || []).flatMap((p) => (p.varianten || []).filter((x) => f.some((g) => g.nr === p.nr && g.wert === x.wert)).map((x) => x.rejeu));
    const sp = v.length ? Math.min(...v.map((x) => x.spaet)) : z.ist.spaet;
    return { modelle: [{ modell: m, heute: z.ist, simuliert: rj(z.ist.anzahl, sp) }] };
  }
  const abw = (eingaben && eingaben.abwesend) || [];
  const vt = (eingaben && eingaben.vertretung) || {};
  const heute = Object.fromEntries(PROFILE.map((p, i) => [p, 40 + i * 13]));
  const sim = { ...heute };
  let ohne = 6;
  for (const p of abw) { const ziel = vt[p] || (p === "fuhrpark" ? "einsatzleiter" : p === "kraftstoff" ? "fuhrpark" : null); if (ziel && !abw.includes(ziel)) sim[ziel] += heute[p]; else ohne += Math.round(heute[p] / 10); sim[p] = 0; }
  return { art: "vertretung", heute: { je_profil: heute, ohne_empfaenger: 6 }, simuliert: { je_profil: sim, ohne_empfaenger: abw.length ? Math.max(0, ohne - 6) : 6 } };
}
