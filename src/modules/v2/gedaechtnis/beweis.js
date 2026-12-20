// ============================================================
//  V2 · L6 GEDÄCHTNIS · beweis.js (T-D, 16.12.2026) — DÉCISION ↔ ACTE ↔ RÉSULTAT, PAR NIVEAU DE PREUVE.
//  Concept §15.1 (six niveaux), §3.2 E (démarrer ≠ résultat), §14.7 (action ≠ résultat ; tentatives ≠ dossiers),
//  recettes R21 (Hebel starten sans exécution), R56 (deux relances, un dossier, zéro clôture).
//  RÈGLE : un clic sans exécution ne reçoit aucun gain. Une réponse observée après une exécution attestée est décrite
//  comme une CHRONOLOGIE ; aucune attribution causale sans méthode d'estimation documentée (niveau « effet estimé »).
//  Réutilise (sans l'importer : regelschleife.js lit localStorage) l'état de la boucle q1Konzept/regelschleife.js:52
//  `schleifeSchritt` / :85 `schleifeStarten` — `stand`, `gestartet`, `start_luecke`, `luecke`.
//  Décisions et opérations : la forme de T-A (v2/dossier/entscheidung.js), via ./dossierBezug.js.
//  PUR : importe ./dossierBezug.js (→ v2/dossier) et v2/kern.
// ============================================================
import { stundenText } from "../kern/zeit.js";
import { normBeobachtung, istBelegt, belegtZeit, gehoertZu, istVersuch, zielSchichten } from "./dossierBezug.js";

export const STUFEN = Object.freeze([
  { code: "vorschlag_offen", text: "Vorschlag angesehen" },
  { code: "ausfuehrung_belegt", text: "Ausführung belegt" },
  { code: "antwort_beobachtet", text: "Antwort beobachtet" },
  { code: "nebenbei_veraendert", text: "Gleichzeitige Veränderung" },
  { code: "effekt_geschaetzt", text: "Wirkung geschätzt" },
  { code: "wirtschaftlich", text: "Wirtschaftliches Ergebnis" },
]);
const RANG = Object.fromEntries(STUFEN.map((s, i) => [s.code, i]));

/** Une opération par clé de requête (`schluessel` de T-A) : une retransmission ne compte pas deux fois (§16.3, R18). */
export function einmalJeSchluessel(ops = []) {
  const m = new Map();
  for (const o of Array.isArray(ops) ? ops : []) {
    if (!o) continue;
    const k = String(o.schluessel || o.id || "");
    const alt = m.get(k);
    if (!alt || (istBelegt(o) && !istBelegt(alt))) m.set(k, o);
  }
  return [...m.values()];
}

/**
 * Les preuves d'UNE décision.
 * Entrées : dossier (T-A dossierOeffnen…, avec ses operationen), beobachtungen (réponses sur des Schichten, après coup),
 *           ziel (Schichten visées en plus des `ziel` des opérations), effekt (facultatif : { minuten, methode, zeitraum, grenzen }),
 *           wirtschaft (facultatif : une ligne de statistik/entscheidungen.js avec `erreicht` mesuré),
 *           offenVorher (facultatif, R9.4 : minutes ouvertes au départ, ex. 75 Std.) → `bilanz` : amélioration mesurée
 *           (ciblée + concomitante, SANS attribution) et reste ouvert ; absent → aucune `bilanz`, sortie d'avant.
 * → { id, stufe, stufen: { [code]: … }, zugeschriebenMinuten: number|null, gruende, text, bilanz? }
 */
export function beweisLesen({ dossier, beobachtungen = [], ziel = [], effekt = null, wirtschaft = null, offenVorher = null } = {}) {
  const d = dossier && typeof dossier === "object" ? dossier : { id: "", operationen: [] };
  const ops = einmalJeSchluessel((d.operationen || []).filter((o) => gehoertZu(d, o)));
  const versuche = ops.filter(istVersuch);
  const belegt = ops.filter(istBelegt);
  const ersteAusfuehrung = belegt.length ? Math.min(...belegt.map(belegtZeit)) : null;
  const stichtag = d.ausgang && Number.isInteger(d.ausgang.stichtag) ? d.ausgang.stichtag : null;
  const zielSet = new Set(zielSchichten(d, ziel));
  const obs = (Array.isArray(beobachtungen) ? beobachtungen : []).map(normBeobachtung).filter((x) => x.minuten != null && x.zeit != null && (stichtag == null || x.zeit >= stichtag));
  // une réponse n'est « ciblée » que sur une Schicht visée ET après une exécution attestée ; tout le reste est concomitant
  const gezielt = ersteAusfuehrung != null ? obs.filter((x) => zielSet.has(x.schicht) && x.zeit >= ersteAusfuehrung) : [];
  const nebenbei = obs.filter((x) => !gezielt.includes(x));
  const summe = (l) => l.reduce((t, x) => t + x.minuten, 0);
  const gruende = [];
  const stufen = {
    vorschlag_offen: { erreicht: !!d.id },
    ausfuehrung_belegt: { erreicht: belegt.length > 0, anzahl: belegt.length, versuche: versuche.length },
    antwort_beobachtet: { erreicht: gezielt.length > 0, minuten: summe(gezielt), schichten: [...new Set(gezielt.map((x) => x.schicht))] },
    nebenbei_veraendert: { erreicht: nebenbei.length > 0, minuten: summe(nebenbei), schichten: [...new Set(nebenbei.map((x) => x.schicht))] },
    effekt_geschaetzt: { erreicht: false, minuten: null },
    wirtschaftlich: { erreicht: false, betrag: null },
  };
  if (!belegt.length) gruende.push({ code: "keine_ausfuehrung", text: versuche.length ? "Gesendet, aber kein Modul hat die Ausführung bestätigt" : "Kein Schritt ausgeführt — nur angesehen oder gestartet" });
  if (belegt.length && effekt && Number.isFinite(effekt.minuten) && String(effekt.methode || "").trim() && String(effekt.zeitraum || "").trim()) {
    stufen.effekt_geschaetzt = { erreicht: true, minuten: effekt.minuten, methode: String(effekt.methode), zeitraum: String(effekt.zeitraum), grenzen: String(effekt.grenzen || "") };
  } else if (effekt) gruende.push({ code: "effekt_ohne_methode", text: belegt.length ? "Schätzung ohne Methode oder Zeitraum — nicht übernommen" : "Schätzung ohne belegte Ausführung — nicht übernommen" });
  if (belegt.length && wirtschaft && wirtschaft.erreicht != null && Number.isFinite(Number(wirtschaft.erreicht))) {
    stufen.wirtschaftlich = { erreicht: true, betrag: Number(wirtschaft.erreicht), urteil: (wirtschaft.wirkung && wirtschaft.wirkung.urteil) || wirtschaft.status || null };
  } else if (wirtschaft && wirtschaft.erreicht != null && !belegt.length) gruende.push({ code: "wirtschaft_ohne_ausfuehrung", text: "Ergebnis erfasst, aber keine belegte Ausführung dieser Entscheidung" });
  const stufe = STUFEN.map((x) => x.code).filter((c) => stufen[c].erreicht).sort((x, y) => RANG[y] - RANG[x])[0] || null;
  const zugeschriebenMinuten = stufen.effekt_geschaetzt.erreicht ? stufen.effekt_geschaetzt.minuten : null;   // JAMAIS les réponses observées
  const r = { id: d.id || "", phase: d.phase || null, stufe, stufen, zugeschriebenMinuten, gruende, text: beweisText(stufen, zugeschriebenMinuten) };
  if (!(Number.isFinite(offenVorher) && offenVorher >= 0)) return r;
  const verbessert = stufen.antwort_beobachtet.minuten + stufen.nebenbei_veraendert.minuten;
  const rest = Math.max(0, offenVorher - verbessert);
  return { ...r, bilanz: { offenVorher, verbessert, rest, text: `${stundenText(verbessert)} Verbesserung gemessen (ohne Zuschreibung) · ${stundenText(rest)} weiter offen` } };
}

function beweisText(st, zug) {
  const t = [];
  if (st.ausfuehrung_belegt.erreicht) t.push(`${st.ausfuehrung_belegt.anzahl} ${st.ausfuehrung_belegt.anzahl === 1 ? "Schritt" : "Schritte"} ausgeführt`);
  else t.push("ohne belegte Ausführung");
  if (st.antwort_beobachtet.erreicht) t.push(`${stundenText(st.antwort_beobachtet.minuten)} danach bestätigt`);
  if (st.nebenbei_veraendert.erreicht) t.push(`${stundenText(st.nebenbei_veraendert.minuten)} ${st.ausfuehrung_belegt.erreicht ? "außerhalb des Eingriffs" : "von selbst"} bestätigt`);
  t.push(zug != null ? `geschätzte Wirkung ${stundenText(zug)} (${st.effekt_geschaetzt.methode})` : "kein Gewinn zugeschrieben");
  return t.join(" · ");
}

/**
 * R21 · Hebel starten : l'état de la boucle (q1Konzept/regelschleife.js) + les opérations attestées du levier.
 * L'écart peut diminuer (« wirkt ») ; sans exécution attestée, la boucle reste au niveau « vorschlag_offen » et
 * AUCUN gain n'est attribué. → { stand, gestartet, abstandVorher, abstandJetzt, rueckgang, ausgefuehrt, stufe, gewinn: null|…, text }
 */
export function hebelBewerten(schleife, operationen = []) {
  const s = schleife && typeof schleife === "object" ? schleife : {};
  const belegt = einmalJeSchluessel(operationen).filter(istBelegt);
  const vor = Number.isFinite(s.start_luecke) ? s.start_luecke : null;
  const jetzt = Number.isFinite(s.luecke) ? s.luecke : null;
  const rueckgang = vor != null && jetzt != null ? Math.round((vor - jetzt) * 10) / 10 : null;
  const ausgefuehrt = belegt.length > 0;
  const teile = [];
  if (rueckgang != null && rueckgang > 0) teile.push(`Abstand um ${String(rueckgang).replace(".", ",")} Std. kleiner`);
  else if (rueckgang != null) teile.push("Abstand nicht kleiner");
  else teile.push("Abstand nicht gemessen");
  teile.push(ausgefuehrt ? `${belegt.length} ${belegt.length === 1 ? "Schritt" : "Schritte"} ausgeführt` : (s.gestartet ? "gestartet, aber nichts ausgeführt" : "nicht gestartet"));
  teile.push("kein Gewinn zugeschrieben");
  return { stand: s.stand || null, gestartet: s.gestartet || null, abstandVorher: vor, abstandJetzt: jetzt, rueckgang, ausgefuehrt,
    stufe: ausgefuehrt ? "ausfuehrung_belegt" : (s.hebel ? "vorschlag_offen" : null), gewinn: null, text: teile.join(" · ") };
}

/**
 * §14.7 · relances : TENTATIVES ≠ DOSSIERS. `dossiers` : dossiers de T-A (avec leurs operationen de relance).
 * Une relance = une opération envoyée (status ≠ « geplant ») ; une seconde relance sur le même dossier augmente les
 * tentatives et laisse les dossiers inchangés ; la même requête (même `schluessel`) compte une fois. Un dossier n'est
 * « clos » qu'en phase « abgeschlossen » (T-A : après « ergebnis_geprueft ») — jamais par le nombre de relances.
 * « mit Antwort » : `pruefung.beobachtet` mesuré (T-A pruefungSetzen ; « nicht gemessen » sinon).
 * → { versuche, belegt, dossiers (avec ≥ 1 relance), dossiersGesamt, mitAntwort, geschlossen, jeDossier, text }
 */
export function nachfassZaehlen(dossiers = []) {
  const jeDossier = (Array.isArray(dossiers) ? dossiers : []).filter((d) => d && d.id).map((d) => {
    const ops = einmalJeSchluessel((d.operationen || []).filter((o) => gehoertZu(d, o))).filter(istVersuch);
    const bel = ops.filter(istBelegt);
    const beob = d.pruefung && d.pruefung.beobachtet;
    return { id: d.id, versuche: ops.length, belegt: bel.length, letzte: bel.length ? Math.max(...bel.map(belegtZeit)) : null,
      antwort: beob != null && beob !== "nicht gemessen", geschlossen: d.phase === "abgeschlossen" };
  });
  const r = {
    versuche: jeDossier.reduce((t, x) => t + x.versuche, 0), belegt: jeDossier.reduce((t, x) => t + x.belegt, 0),
    dossiers: jeDossier.filter((x) => x.versuche > 0).length, dossiersGesamt: jeDossier.length,
    mitAntwort: jeDossier.filter((x) => x.antwort).length, geschlossen: jeDossier.filter((x) => x.geschlossen).length, jeDossier,
  };
  r.text = `${r.belegt} ${r.belegt === 1 ? "Erinnerung" : "Erinnerungen"} belegt · ${r.dossiers} ${r.dossiers === 1 ? "Fall" : "Fälle"} · ${r.mitAntwort} mit Antwort · ${r.geschlossen} mit Beleg geschlossen`;
  return r;
}
