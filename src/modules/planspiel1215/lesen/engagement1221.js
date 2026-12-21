// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P1 (clé planspiel:konzept_engagement_1221, AUS par défaut) — concept V2 ch. 1.1, 5 et 6.
//  Ordre du Chef (21.12.2026) : le Planspiel est LA fenêtre où se trouve tout le concept.
//   · ENGAGEMENT DE SERVICE (ch. 1.1, 5.1) : un résultat attendu sur un chantier, un jour, une plage horaire, avec ses fonctions
//     indispensables. L'équipe entière compte : trois postes sur quatre pourvus = l'équipe ne peut PAS assurer le service.
//     Jamais « 75 % de postes pourvus ». États (ch. 1.2) : bereit · wackelt · verhindert.
//   · « WARUM? » (ch. 5.2) : l'arbre des conditions d'un engagement — vérifiée, ouverte ou inconnue, avec qui la lève.
//   · TROIS ÉTATS DE TRAVAIL (ch. 5.5) : Real · Probe auf Kopie · Entscheidung zum Umsetzen ; toute vue dit le sien.
//   · LES 7 MAILLONS MESURÉS (ch. 6.1, 6.2, 6.4, 6.5) : valeur, numérateur ÷ dénominateur (le maillon d'avant, même ensemble),
//     nature (gemessen · aus den Schichten gezählt · noch nicht fällig · unbekannt), couleur selon l'échéance (rouge = fällig
//     et manquant, jaune = attendu, vert = tenu, gris = source non lue) — « nicht gemessen » seulement si AUCUNE donnée n'existe.
//   · HEURES DISTINCTES (ch. 6.7) : union des segments menacés par poste, chaque heure comptée une fois, causes gardées à part.
//  MODULE PUR : ni React, ni réseau, ni horloge, aucun import. L'hôte (host/engagement1221.js) lui passe les Schichten du
//  Wochenplan et la chaîne du Leitstand déjà lues. Aucune écriture. Aucun montant, aucun nom de personne.
// ============================================================

export const ENGAGEMENT_SCHALTER = "planspiel:konzept_engagement_1221";
export const NICHT_GEMESSEN = "nicht gemessen";

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const R1 = (x) => Math.round(x * 10) / 10;

/** Un nombre en allemand (virgule, une décimale au plus). */
export function zahlDe(n) {
  const v = zahl(n); if (v == null) return "–";
  const r = R1(v); const [g, d] = Math.abs(r).toFixed(1).split(".");
  return `${r < 0 ? "−" : ""}${g.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${d !== "0" ? `,${d}` : ""}`;
}
const std = (n) => `${zahlDe(n)} Std.`;
/** TT.MM.JJJJ */
export function datumDe(iso) { const s = txt(iso); return TAG.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; }
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// ------------------------------------------------------------
//  1 · LES TROIS ÉTATS DE TRAVAIL (ch. 5.5)
// ------------------------------------------------------------
export const ARBEITSSTAENDE = Object.freeze([
  { id: "real", wort: "Real", satz: "Was die App gelesen hat: Fakten mit Quelle und Datum." },
  { id: "probe", wort: "Probe auf Kopie", satz: "Annahmen auf einer Kopie. Nichts wird gesendet, gebucht oder in den Plan geschrieben." },
  { id: "entscheidung", wort: "Entscheidung zum Umsetzen", satz: "Ein freigegebener Plan. Vor dem Umsetzen prüft die App Rechte und echte Verfügbarkeit noch einmal." },
]);
export function arbeitsstand(id = "real") {
  const a = ARBEITSSTAENDE.find((x) => x.id === id) || ARBEITSSTAENDE[0];
  return { id: a.id, wort: a.wort, satz: a.satz, alle: ARBEITSSTAENDE.map((x) => ({ id: x.id, wort: x.wort, aktiv: x.id === a.id })) };
}

// ------------------------------------------------------------
//  2 · HEURES DISTINCTES (ch. 6.7)
// ------------------------------------------------------------
/**
 * segmente : [{ posten, von, bis, ursache }] — von/bis en minutes depuis le début du jour de la Schicht (bis peut dépasser 1440).
 * → { stunden (heures distinctes, chaque minute d'un poste une fois), jeUrsache: { [ursache]: Std. }, ueberschneidung: Std. }
 * Les heures de deux postes distincts restent deux contributions, même aux mêmes heures.
 */
export function distinkteStunden(segmente) {
  const jePosten = new Map();
  for (const s of liste(segmente)) {
    const von = zahl(s.von), bis = zahl(s.bis); if (von == null || bis == null || bis <= von) continue;
    const p = txt(s.posten) || "?"; if (!jePosten.has(p)) jePosten.set(p, []);
    jePosten.get(p).push({ von, bis, ursache: txt(s.ursache) || "?" });
  }
  let gesamt = 0; const jeUrsache = {};
  for (const segs of jePosten.values()) {
    // l'union par poste (exposition commune) …
    const s = [...segs].sort((a, b) => a.von - b.von); let a = null, b = null;
    for (const x of s) { if (a == null) { a = x.von; b = x.bis; } else if (x.von <= b) b = Math.max(b, x.bis); else { gesamt += b - a; a = x.von; b = x.bis; } }
    if (a != null) gesamt += b - a;
    // … et, pour chaque cause, l'union de SES segments (le travail de chaque service reste visible)
    const ursachen = [...new Set(segs.map((x) => x.ursache))];
    for (const u of ursachen) {
      const t = segs.filter((x) => x.ursache === u).sort((p, q) => p.von - q.von); let c = null, d = null, m = 0;
      for (const x of t) { if (c == null) { c = x.von; d = x.bis; } else if (x.von <= d) d = Math.max(d, x.bis); else { m += d - c; c = x.von; d = x.bis; } }
      if (c != null) m += d - c;
      jeUrsache[u] = (jeUrsache[u] || 0) + m;
    }
  }
  const summe = Object.values(jeUrsache).reduce((s, x) => s + x, 0);
  const out = { stunden: R1(gesamt / 60), jeUrsache: {}, ueberschneidung: R1((summe - gesamt) / 60) };
  for (const [k, v] of Object.entries(jeUrsache)) out.jeUrsache[k] = R1(v / 60);
  return out;
}

// ------------------------------------------------------------
//  3 · LES ENGAGEMENTS DE SERVICE (ch. 1.1, 1.2, 5.1, 5.2)
// ------------------------------------------------------------
const minuten = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(hhmm)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export const URSACHE_WORT = Object.freeze({ unbesetzt: "Funktion nicht besetzt", unbestaetigt: "nicht bestätigt", nicht_durchgefuehrt: "nicht durchgeführt" });
const TEAM = Object.freeze({
  bereit: { art: "bereit", wort: "Team bereit", zeichen: "✓" },
  wackelt: { art: "wackelt", wort: "Team wackelt", zeichen: "!" },
  verhindert: { art: "verhindert", wort: "Team verhindert", zeichen: "✕" },
});

/**
 * schichten : [{ id, iso, baustelle, block, von, bis, stunden, funktion, besetzt, bestaetigt, durchgefuehrt, ln, fahrer }]
 * → engagements groupés par Baustelle × Tag × Block (la plage horaire du bloc du Wochenplan).
 */
export function engagementsAus(schichten, { heute = "" } = {}) {
  const gruppen = new Map();
  for (const s of liste(schichten)) {
    const iso = txt(s.iso); if (!TAG.test(iso)) continue;
    const bau = txt(s.baustelle) || "—";
    const k = `${bau}|${iso}|${s.block == null ? "" : s.block}`;
    if (!gruppen.has(k)) gruppen.set(k, { id: `eng.${k}`, baustelle: bau, iso, block: s.block == null ? null : s.block, posten: [] });
    gruppen.get(k).posten.push(s);
  }
  const out = [];
  for (const g of gruppen.values()) {
    const P = g.posten.map((s, i) => ({ nr: i + 1, funktion: txt(s.funktion) || "Funktion", besetzt: s.besetzt === true, bestaetigt: s.bestaetigt === true,
      durchgefuehrt: s.durchgefuehrt === true ? true : s.durchgefuehrt === false ? false : null, stunden: zahl(s.stunden) || 0, von: txt(s.von), bis: txt(s.bis),
      ln: s.ln === true, fahrer: s.fahrer === true, id: txt(s.id) }));
    const vonMin = P.map((p) => minuten(p.von)).filter((x) => x != null), bisMin = P.map((p) => minuten(p.bis)).filter((x) => x != null);
    const von = vonMin.length ? Math.min(...vonMin) : null; let bis = bisMin.length ? Math.max(...bisMin) : null;
    if (von != null && bis != null && bis <= von) bis += 1440;
    const plage = von != null && bis != null ? `${String(Math.floor(von / 60) % 24).padStart(2, "0")}:${String(von % 60).padStart(2, "0")}–${String(Math.floor(bis / 60) % 24).padStart(2, "0")}:${String(bis % 60).padStart(2, "0")}` : "Uhrzeit nicht im Plan";
    const besetzt = P.filter((p) => p.besetzt).length, bestaetigt = P.filter((p) => p.besetzt && p.bestaetigt).length;
    const nichtDurch = P.filter((p) => p.durchgefuehrt === false).length;
    const team = besetzt < P.length || nichtDurch ? TEAM.verhindert : bestaetigt < P.length ? TEAM.wackelt : TEAM.bereit;
    // heures menacées (ch. 6.7) : chaque cause couvre le poste entier (la donnée du plan n'est pas plus fine) ; l'équipe est indivisible
    const seg = [];
    for (const p of P) {
      const a = minuten(p.von), b0 = minuten(p.bis), b = a != null && b0 != null ? (b0 <= a ? b0 + 1440 : b0) : null;
      const [x, y] = a != null && b != null ? [a, b] : [0, Math.round(p.stunden * 60)];
      if (!p.besetzt) seg.push({ posten: p.nr, von: x, bis: y, ursache: "unbesetzt" });
      else if (!p.bestaetigt) seg.push({ posten: p.nr, von: x, bis: y, ursache: "unbestaetigt" });
      if (p.durchgefuehrt === false) seg.push({ posten: p.nr, von: x, bis: y, ursache: "nicht_durchgefuehrt" });
    }
    const d = distinkteStunden(seg);
    const teamStd = R1(P.reduce((s, p) => s + p.stunden, 0));
    const ursachen = Object.keys(d.jeUrsache);
    const bedroht = { direkt: d.stunden, erweitert: seg.length ? teamStd : 0, ursachen: ursachen.map((u) => ({ art: u, wort: URSACHE_WORT[u] || u, stunden: d.jeUrsache[u] })),
      nachEiner: ursachen.length === 1 ? teamStd : 0, nachAllen: seg.length ? teamStd : 0 };
    const vorbei = heute && g.iso < heute;
    out.push({ id: g.id, baustelle: g.baustelle, iso: g.iso, datum: datumDe(g.iso), plage, block: g.block, posten: P, teamStd, team: { ...team },
      besetzt, bestaetigt, anzahl: P.length, vorbei: !!vorbei, bedroht, satz: engagementSatz({ besetzt, bestaetigt, anzahl: P.length, team, nichtDurch }),
      bedrohtSatz: bedrohtSatz(bedroht), warum: warumBaum({ ...g, posten: P, vorbei }) });
  }
  return out.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.baustelle.localeCompare(b.baustelle, "de") || String(a.block).localeCompare(String(b.block))));
}
function engagementSatz({ besetzt, bestaetigt, anzahl, team, nichtDurch }) {
  if (team.art === "verhindert" && nichtDurch) return `${nichtDurch} von ${anzahl} ${anzahl === 1 ? "Funktion" : "Funktionen"} nicht durchgeführt: der Dienst ist nicht erbracht.`;
  if (team.art === "verhindert") return `${besetzt} von ${anzahl} Funktionen besetzt: das Team kann den Dienst so nicht leisten. Es zählt das ganze Team.`;
  if (team.art === "wackelt") return `Alle ${anzahl} Funktionen besetzt, ${bestaetigt} bestätigt: der Dienst wackelt, bis alle bestätigt haben.`;
  return `Alle ${anzahl} Funktionen besetzt und bestätigt.`;
}
function bedrohtSatz(b) {
  if (!b.ursachen.length) return "Keine Stunde bedroht.";
  const n = b.ursachen.length;
  return `${std(b.direkt)} bedroht · ${n} ${n === 1 ? "Ursache" : "Ursachen"} · ${std(b.nachEiner)} zurück, wenn nur eine gelöst wird · ${std(b.nachAllen)}, wenn alle gelöst sind (das Team zählt nur ganz).`;
}

/** « Warum? » (ch. 5.2) : les conditions de l'engagement — geprüft · offen · unbekannt, avec qui la lève. */
export function warumBaum(g) {
  const P = liste(g.posten), Z = [];
  const k = (knoten, zustand, text, wer) => Z.push({ knoten, zustand, text, wer: wer || null });
  k("Engagement", "geprüft", `Baustelle ${g.baustelle} · ${datumDe(g.iso)}`, null);
  const offenBes = P.filter((p) => !p.besetzt);
  k("Funktionen", offenBes.length ? "offen" : "geprüft", offenBes.length ? `Nicht besetzt: ${offenBes.map((p) => p.funktion).join(", ")}` : `Alle ${P.length} besetzt: ${[...new Set(P.map((p) => p.funktion))].join(", ")}`, "Einsatzleitung");
  const offenBest = P.filter((p) => p.besetzt && !p.bestaetigt);
  k("Bestätigungen", offenBest.length ? "offen" : "geprüft", offenBest.length ? `${offenBest.length} von ${P.length} nicht bestätigt` : "Alle bestätigt", "Einsatzleitung");
  const fahrer = P.some((p) => p.fahrer);
  k("Fahrer und Fahrzeug", fahrer ? "geprüft" : "unbekannt", fahrer ? "Ein Fahrer ist im Plan eingetragen" : "Im Wochenplan steht kein Fahrer. Fahrzeug und Plätze prüft der Fuhrpark.", "Fuhrpark");
  k("Material", "unbekannt", "Im Wochenplan nicht erfasst. Prüft das Material-Büro.", "Material");
  k("Unterkunft", "unbekannt", "Im Wochenplan nicht erfasst. Prüft die Unterkunft.", "Unterkunft");
  if (g.vorbei) {
    const nd = P.filter((p) => p.durchgefuehrt === false).length, jd = P.filter((p) => p.durchgefuehrt === true).length;
    k("Durchführung", nd ? "offen" : jd === P.length ? "geprüft" : "unbekannt", nd ? `${nd} nicht durchgeführt` : jd === P.length ? "Durchgeführt" : "Noch kein Befund", "Einsatzleitung");
    const ln = P.filter((p) => p.ln).length;
    k("Nachweis (LN)", ln === P.length ? "geprüft" : ln ? "offen" : "unbekannt", ln === P.length ? "LN vorhanden" : ln ? `${ln} von ${P.length} mit LN` : "Noch kein LN gelesen", "LN-Büro");
  } else k("Durchführung und Nachweis", "unbekannt", "Noch nicht fällig: erst nach dem Dienst.", null);
  return Z;
}

// ------------------------------------------------------------
//  4 · LES 7 MAILLONS (ch. 6.1, 6.2, 6.4, 6.5)
// ------------------------------------------------------------
export const GLIEDER_1221 = Object.freeze([
  { nr: 1, name: "Beauftragt", frage: "Was hat der Kunde für diese Zeit verlangt?", wer: "Projekte" },
  { nr: 2, name: "Geplant", frage: "Ist der Bedarf eingeplant?", wer: "Einsatzleitung" },
  { nr: 3, name: "Bestätigt", frage: "Wer hat wirklich bestätigt?", wer: "Einsatzleitung" },
  { nr: 4, name: "Durchgeführt", frage: "Welche Leistung hat stattgefunden?", wer: "Einsatzleitung" },
  { nr: 5, name: "Nachgewiesen", frage: "Welche Leistung hat einen gültigen Nachweis?", wer: "LN-Büro" },
  { nr: 6, name: "Freigegeben", frage: "Welche Stunden sind freigegeben? (nur der Status, nie die Abrechnung)", wer: "Lohnbüro (nur Status)" },
  { nr: 7, name: "Bilanz", frage: "Welche Menge ist im Projekt anerkannt?", wer: "Projekte" },
]);
const QUELLE = { 2: "durch", 3: "plan", 4: "durch", 5: "ln", 6: "ist" };
// la Schicht est due pour le maillon : confirmer avant le jour (3), constater / prouver / libérer après le jour (4–6)
const faellig = (nr, iso, heute) => (nr === 3 ? iso <= heute : nr >= 4 ? iso < heute : true);
const fristTag = (nr, iso) => (nr === 3 ? iso : plusTag(iso, 1));

/**
 * kette : { glieder: [{ nr, gemessen, wirksam, ist, offen, verlust, stunden, quelle }], engpass } — la chaîne du Leitstand.
 * schichten : [{ id, iso, stunden, stufen: { 2..6: bool } }] — les Schichten comptées par le Leitstand (même ensemble).
 * gelesen : { plan, durch, ln, ist, lv } — quelle source l'app a lue.
 */
export function gliederAus({ kette = null, schichten = [], gelesen = {}, heute = "" } = {}) {
  const G = istObj(kette) && Array.isArray(kette.glieder) ? kette.glieder : [];
  const S = liste(schichten).filter((s) => TAG.test(txt(s.iso)));
  const planStd = R1(S.reduce((s, x) => s + (zahl(x.stunden) || 0), 0));
  const out = [];
  let vorher = null;   // la valeur du maillon d'avant (le dénominateur)
  for (const d of GLIEDER_1221) {
    const g = G.find((x) => Number(x.nr) === d.nr) || null;
    const e = { nr: d.nr, name: d.name, frage: d.frage, wer: d.wer, wert: null, zaehler: null, nenner: vorher, art: "unbekannt", farbe: "grau", offen: 0, ueberfaellig: 0, frist: null, quelle: null, satz: "" };
    // les Schichten de ce maillon : dues (comptées) et pas encore dues (attendues)
    const basis = d.nr === 1 ? S : S.filter((s) => istObj(s.stufen) && (d.nr === 2 ? true : s.stufen[d.nr - 1] === true));
    const due = basis.filter((s) => faellig(d.nr, s.iso, heute)), nochNicht = basis.filter((s) => !faellig(d.nr, s.iso, heute));
    const sum = (L, f) => R1(L.filter(f).reduce((a, s) => a + (zahl(s.stunden) || 0), 0));
    const quelleGelesen = d.nr === 1 ? true : d.nr === 7 ? gelesen.lv === true : QUELLE[d.nr] === "plan" ? true : gelesen[QUELLE[d.nr]] === true;
    if (g && g.gemessen === true) {
      const offen = zahl(g.offen) > 0 ? zahl(g.offen) : 0;
      e.wert = offen ? zahl(g.ist) : zahl(g.wirksam) != null ? zahl(g.wirksam) : zahl(g.stunden);
      e.offen = R1(offen); e.art = "gemessen"; e.quelle = txt(g.quelle) || "Leitstand";
    } else if (d.nr === 1 && S.length) {
      e.wert = planStd; e.art = "gezaehlt"; e.quelle = "Basis Wochenplan (keine eigene Auftragsquelle gelesen)";
    } else if (d.nr >= 2 && d.nr <= 6 && quelleGelesen && S.length) {
      e.wert = sum(due, (s) => s.stufen && s.stufen[d.nr] === true); e.offen = sum(nochNicht, () => true);
      e.art = due.length ? "gezaehlt" : "wartet"; e.quelle = "aus den Schichten der App gezählt";
    }
    if (e.wert != null) {
      e.zaehler = e.wert;
      e.ueberfaellig = d.nr >= 3 && d.nr <= 6 ? sum(due, (s) => s.stufen && s.stufen[d.nr] !== true) : 0;
      const erste = nochNicht.map((s) => fristTag(d.nr, s.iso)).sort()[0] || null;
      e.frist = erste ? datumDe(erste) : null;
      const verlust = zahl(g && g.verlust) || 0;
      e.farbe = e.ueberfaellig > 0 || (d.nr <= 2 && verlust > 0) ? "rot" : e.offen > 0 || e.art === "wartet" ? "gelb" : "gruen";
      if (e.art === "wartet") e.farbe = "gelb";
    }
    if (!S.length && !(g && g.gemessen)) { e.art = "ohne"; e.satz = `${d.name}: ohne Gegenstand — in diesem Zeitraum gibt es keine Schicht.`; }
    else if (e.wert == null) e.satz = `${d.name}: unbekannt — Quelle nicht gelesen. Zuständig: ${d.wer}. Nächste Prüfung beim nächsten Lesen.`;
    else {
      const anteil = zahl(vorher) && vorher > 0 && d.nr > 1 ? ` · ${zahlDe((e.wert / vorher) * 100)} % von ${std(vorher)} (${GLIEDER_1221[d.nr - 2].name})` : "";
      const teile = [`${d.name}: ${std(e.wert)}${anteil}`];
      if (e.art === "wartet") teile.push(`noch nicht fällig${e.frist ? ` — fällig ab ${e.frist}` : ""}`);
      if (e.offen > 0 && e.art !== "wartet") teile.push(`${std(e.offen)} warten noch${e.frist ? ` (fällig ab ${e.frist})` : ""}`);
      if (e.ueberfaellig > 0) teile.push(`${std(e.ueberfaellig)} überfällig · zuständig: ${d.wer}`);
      teile.push(e.art === "gemessen" ? "gemessen" : e.art === "gezaehlt" ? "aus den Schichten gezählt" : "erwartet");
      e.satz = `${teile.join(" · ")}.`;
    }
    e.anteil = e.wert != null && zahl(vorher) && vorher > 0 && d.nr > 1 ? R1((e.wert / vorher) * 100) : null;
    out.push(e);
    if (e.wert != null) vorher = e.wert;
  }
  return out;
}

/** ch. 6.6 : quelle part du plan est déjà mesurable pour la Durchführung (la base affichée à côté du pourcentage). */
export function messbarkeitSatz(glieder, schichten, heute) {
  const S = liste(schichten).filter((s) => TAG.test(txt(s.iso)));
  const plan = R1(S.reduce((a, s) => a + (zahl(s.stunden) || 0), 0));
  if (!plan) return null;
  const faelligStd = R1(S.filter((s) => s.iso < heute).reduce((a, s) => a + (zahl(s.stunden) || 0), 0));
  const g4 = liste(glieder).find((g) => g.nr === 4);
  const satz = `${std(faelligStd)} von ${std(plan)} des Plans sind schon fällig (Messung möglich für ${zahlDe((faelligStd / plan) * 100)} % des Plans).${g4 && g4.wert != null ? ` Davon durchgeführt: ${std(g4.wert)}.` : ""} ${std(R1(plan - faelligStd))} sind noch nicht fällig.`;
  return { plan, faellig: faelligStd, satz };
}

// ------------------------------------------------------------
//  5 · LE LECTEUR
// ------------------------------------------------------------
/**
 * quellen : { schichten (engagements), ketteSchichten (Leitstand), kette, gelesen, kw, stand }
 * → { arbeitsstand, engagements, zaehlung, glieder, messbar, kw } ; quellen absentes → null (« nicht gelesen »).
 */
export function lesenEngagement1221(quellen, { heute = "" } = {}) {
  if (!istObj(quellen)) return null;
  const eng = engagementsAus(quellen.schichten, { heute });
  const zaehlung = { bereit: 0, wackelt: 0, verhindert: 0 };
  for (const e of eng) zaehlung[e.team.art] += 1;
  const glieder = gliederAus({ kette: quellen.kette, schichten: quellen.ketteSchichten, gelesen: quellen.gelesen || {}, heute });
  return { arbeitsstand: arbeitsstand(quellen.stand || "real"), engagements: eng, zaehlung, glieder, messbar: messbarkeitSatz(glieder, quellen.ketteSchichten, heute), kw: txt(quellen.kw) || null };
}
