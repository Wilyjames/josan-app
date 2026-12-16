// ============================================================
//  V2 · L6 GEDÄCHTNIS · beweis.js (T-D, 16.12.2026) — DÉCISION ↔ ACTE ↔ RÉSULTAT, PAR NIVEAU DE PREUVE.
//  Concept §15.1 (six niveaux), §3.2 E (démarrer ≠ résultat), §14.7 (action ≠ résultat ; tentatives ≠ dossiers),
//  recettes R21 (Hebel starten sans exécution), R56 (deux relances, un dossier, zéro clôture).
//  RÈGLE : un clic sans exécution ne reçoit aucun gain. Une réponse observée après une exécution attestée est décrite
//  comme une CHRONOLOGIE ; aucune attribution causale sans méthode d'estimation documentée (niveau « effet estimé »).
//  Réutilise (sans l'importer : regelschleife.js lit localStorage) l'état de la boucle q1Konzept/regelschleife.js:52
//  `schleifeSchritt` / :85 `schleifeStarten` — `stand`, `gestartet`, `start_luecke`, `luecke`.
//  PUR : importe seulement ./vertrag.local.js et v2/kern.
// ============================================================
import { stundenText } from "../kern/zeit.js";
import { normEntscheidung, normOperation, normBeobachtung, istBelegt } from "./vertrag.local.js";

export const STUFEN = Object.freeze([
  { code: "vorschlag_offen", text: "Vorschlag angesehen" },
  { code: "ausfuehrung_belegt", text: "Ausführung belegt" },
  { code: "antwort_beobachtet", text: "Antwort beobachtet" },
  { code: "nebenbei_veraendert", text: "Gleichzeitige Veränderung" },
  { code: "effekt_geschaetzt", text: "Wirkung geschätzt" },
  { code: "wirtschaftlich", text: "Wirtschaftliches Ergebnis" },
]);
const RANG = Object.fromEntries(STUFEN.map((s, i) => [s.code, i]));

/** Une opération par identité de requête : une retransmission ne compte pas deux fois (concept §16.3, R18). */
export function einmalJeAnfrage(ops = []) {
  const m = new Map();
  for (const o of (Array.isArray(ops) ? ops : []).map(normOperation)) {
    const k = o.anfrageId || o.id;
    const alt = m.get(k);
    if (!alt || (istBelegt(o) && !istBelegt(alt))) m.set(k, o);
  }
  return [...m.values()];
}

/**
 * Les preuves d'UNE décision.
 * Entrées : entscheidung (vertrag.local), operationen, beobachtungen (réponses sur des Schichten, après coup),
 *           effekt (facultatif : { minuten, methode, zeitraum, grenzen } — sinon « nicht gemessen »),
 *           wirtschaft (facultatif : une ligne de statistik/entscheidungen.js avec `erreicht` mesuré).
 * → { stufe, stufen: { [code]: … }, zugeschriebenMinuten: number|null, text, gruende }
 */
export function beweisLesen({ entscheidung, operationen = [], beobachtungen = [], effekt = null, wirtschaft = null } = {}) {
  const e = normEntscheidung(entscheidung || {});
  const ops = einmalJeAnfrage(operationen).filter((o) => !o.entscheidungId || o.entscheidungId === e.id);
  const belegt = ops.filter(istBelegt);
  const ersteAusfuehrung = belegt.map((o) => o.belegtAm).sort()[0] || null;
  const ziel = new Set(e.ziel.schichten);
  const obs = (Array.isArray(beobachtungen) ? beobachtungen : []).map(normBeobachtung).filter((b) => b.minuten != null && b.am && (!e.am || b.am >= e.am));
  // une réponse n'est « ciblée » que sur une Schicht visée ET après une exécution attestée ; tout le reste est concomitant
  const gezielt = ersteAusfuehrung ? obs.filter((b) => ziel.has(b.schicht) && b.am >= ersteAusfuehrung) : [];
  const nebenbei = obs.filter((b) => !gezielt.includes(b));
  const summe = (l) => l.reduce((s, b) => s + b.minuten, 0);
  const gruende = [];
  const stufen = {
    vorschlag_offen: { erreicht: !!e.id },
    ausfuehrung_belegt: { erreicht: belegt.length > 0, anzahl: belegt.length, versuche: ops.length },
    antwort_beobachtet: { erreicht: gezielt.length > 0, minuten: summe(gezielt), schichten: [...new Set(gezielt.map((b) => b.schicht))] },
    nebenbei_veraendert: { erreicht: nebenbei.length > 0, minuten: summe(nebenbei), schichten: [...new Set(nebenbei.map((b) => b.schicht))] },
    effekt_geschaetzt: { erreicht: false, minuten: null },
    wirtschaftlich: { erreicht: false, betrag: null },
  };
  if (!belegt.length) gruende.push({ code: "keine_ausfuehrung", text: ops.length ? "Gesendet, aber kein Modul hat die Ausführung bestätigt" : "Kein Schritt ausgeführt — nur angesehen oder gestartet" });
  // effet estimé : seulement avec une exécution attestée ET une méthode documentée
  if (belegt.length && effekt && Number.isFinite(effekt.minuten) && String(effekt.methode || "").trim() && String(effekt.zeitraum || "").trim()) {
    stufen.effekt_geschaetzt = { erreicht: true, minuten: effekt.minuten, methode: String(effekt.methode), zeitraum: String(effekt.zeitraum), grenzen: String(effekt.grenzen || "") };
  } else if (effekt) gruende.push({ code: "effekt_ohne_methode", text: belegt.length ? "Schätzung ohne Methode oder Zeitraum — nicht übernommen" : "Schätzung ohne belegte Ausführung — nicht übernommen" });
  // résultat économique : la mesure du registre (statistik/entscheidungen.js:312 wirkungMessen) avec un chiffre mesuré
  if (belegt.length && wirtschaft && wirtschaft.erreicht != null && Number.isFinite(Number(wirtschaft.erreicht))) {
    stufen.wirtschaftlich = { erreicht: true, betrag: Number(wirtschaft.erreicht), urteil: (wirtschaft.wirkung && wirtschaft.wirkung.urteil) || wirtschaft.status || null };
  } else if (wirtschaft && wirtschaft.erreicht != null && !belegt.length) gruende.push({ code: "wirtschaft_ohne_ausfuehrung", text: "Ergebnis erfasst, aber keine belegte Ausführung dieser Entscheidung" });
  const stufe = STUFEN.map((s) => s.code).filter((c) => stufen[c].erreicht).sort((a, b) => RANG[b] - RANG[a])[0] || null;
  const zugeschriebenMinuten = stufen.effekt_geschaetzt.erreicht ? stufen.effekt_geschaetzt.minuten : null;   // JAMAIS les réponses observées
  return { id: e.id, dossierId: e.dossierId, stufe, stufen, zugeschriebenMinuten, gruende, text: beweisText(stufen, zugeschriebenMinuten) };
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
  const belegt = einmalJeAnfrage(operationen).filter(istBelegt);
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
 * §14.7 · relances : TENTATIVES ≠ DOSSIERS. `operationen` (relances, une par requête), `dossiers` [{ id, antwortAm?, geschlossenAm?, beleg? }].
 * Une relance supplémentaire sur le même dossier augmente les tentatives et laisse les dossiers inchangés ; un dossier
 * n'est clos qu'avec une preuve (beleg) — jamais par le nombre de relances.
 * → { versuche, belegt, dossiers (avec ≥ 1 relance), dossiersGesamt, mitAntwort, geschlossen, jeDossier: [{ id, versuche, belegt, letzte, antwort, geschlossen }], text }
 */
export function nachfassZaehlen(operationen = [], dossiers = []) {
  const ops = einmalJeAnfrage(operationen);
  const ds = new Map((Array.isArray(dossiers) ? dossiers : []).map((d) => [String(d.id), d]));
  for (const o of ops) if (o.dossierId && !ds.has(o.dossierId)) ds.set(o.dossierId, { id: o.dossierId });
  const jeDossier = [...ds.values()].map((d) => {
    const mine = ops.filter((o) => o.dossierId === String(d.id));
    const bel = mine.filter(istBelegt);
    return { id: String(d.id), versuche: mine.length, belegt: bel.length, letzte: bel.map((o) => o.belegtAm).sort().pop() || null,
      antwort: !!d.antwortAm, geschlossen: !!(d.geschlossenAm && d.beleg) };
  });
  const r = {
    versuche: ops.length, belegt: ops.filter(istBelegt).length, dossiers: jeDossier.filter((d) => d.versuche > 0).length, dossiersGesamt: jeDossier.length,
    mitAntwort: jeDossier.filter((d) => d.antwort).length, geschlossen: jeDossier.filter((d) => d.geschlossen).length, jeDossier,
  };
  r.text = `${r.belegt} ${r.belegt === 1 ? "Erinnerung" : "Erinnerungen"} belegt · ${r.dossiers} ${r.dossiers === 1 ? "Fall" : "Fälle"} · ${r.mitAntwort} mit Antwort · ${r.geschlossen} mit Beleg geschlossen`;
  return r;
}
