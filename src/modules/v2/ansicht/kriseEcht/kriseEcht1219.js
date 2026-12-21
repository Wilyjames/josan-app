// ============================================================
//  V2 · KRISE ECHT · kriseEcht1219.js (K-KRISE-ECHT, compte 3, 19.12.2026) — BRIQUE PURE.
//  Concept §9.4 (épreuve de résistance), §9.5 (chronologie d'une décision), §9.6 (l'écran de 16:40 : déjà obtenu / à traiter /
//  repli maintenant ; coût depuis la première décision ET coût encore évitable), §14.4 (reprise d'une opération partielle).
//  Sur UN dossier RÉEL stocké (zwilling_entscheidungen_lesen, R6 — dossier/speicher.js dossierLesen), jamais sur kriseWelt :
//    · ce qui est obtenu / à traiter / le repli viennent de la phase du dossier, de son option choisie, de l'ORDRE de la
//      Vernetzung lu par jointure (statut, horaires) et du `verlauf` du dossier ;
//    · l'épreuve : chaque hypothèse enregistrée d'une option → « fällt sie weg, gilt die Option nicht mehr » ;
//    · la chronologie : les horaires du dossier et de l'ordre, TT.MM.JJJJ HH:MM (heure de Berlin) ;
//    · les montants : la décision « prix » (D3) n'est pas prise — chaque montant est « Preis nicht festgelegt », jamais un
//      prix inventé, jamais un prix d'exemple, jamais « 0 € ».
//  Aucun id technique (ni id de dossier, ni id d'option, ni compte « wer ») : une option sans nom lisible = « Option n ».
//  Clé concept:v2_krise_echt_1219 (AUS par défaut). Les clés d'exercice (concept:v2_krise_voll_1218…) restent indépendantes.
//  PUR : aucune horloge (l'heure « jetzt » est passée), aucune écriture.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { zeitBerlin } from "../ausfuehrung/stand.js";

export const V2_KRISE_ECHT_SCHALTER = "concept:v2_krise_echt_1219";
export const kriseEchtAn = () => { try { return schalterAn(V2_KRISE_ECHT_SCHALTER) === true; } catch { return false; } };

export const PREIS_TEXT = "Preis nicht festgelegt";
export const PREIS_SATZ = "Die App hat keine Preise für Verstärkung, Mietwagen oder Bett (Preisentscheidung offen): kein Betrag wird geschätzt.";
export const NICHT_GELESEN = "nicht gelesen";

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeit = (iso) => zeitBerlin(iso, true);   // TT.MM.JJJJ HH:MM, Berlin ; "" si illisible
const ID_ARTIG = /\bent-[0-9a-f]{6,}|\b[0-9a-f]{8}-[0-9a-f]{4}-|v2·|^[A-Za-z0-9_:.-]*\d[A-Za-z0-9_:.-]*$/;
/** Un texte lisible par une personne (sinon null) : jamais un id technique, jamais un code sans espace. */
export function lesbar(v) {
  const t = txt(v);
  if (!t || t.length > 160 || ID_ARTIG.test(t)) return null;
  return t;
}
const hypText = (h) => lesbar(h && typeof h === "object" ? h.text || h.name : h);

const WIRKUNG = Object.freeze({ nichts: "ohne Wirkung auf den Plan", signal: "nur als Hinweis", vorschlag: "als Vorschlag",
  wartet_ja: "wartet auf ein Ja", einspruch_frist: "mit Einspruchsfrist" });
const AUFTRAG = Object.freeze({
  vorschlag: "Vorschlag, noch nichts geschrieben", wartet_ja: "wartet auf ein Ja", einspruch_frist: "Einspruchsfrist läuft",
  faellig: "Ausführung fällig", ausgefuehrt: "ausgeführt", fehler: "Ausführung gescheitert", abgelehnt: "abgelehnt",
  einspruch: "Einspruch erhoben", verworfen: "Auftrag verworfen", rueckgaengig: "rückgängig gemacht",
});
const WARTET = new Set(["vorschlag", "wartet_ja", "einspruch_frist", "faellig"]);

/** Les options du dossier, nommées sans id. */
export function optionenLesbar(row) {
  const l = Array.isArray(row && row.optionen) ? row.optionen : [];
  return l.filter((o) => o && typeof o === "object").map((o, i) => ({
    id: txt(o.id), name: lesbar(o.name) || `Option ${i + 1}`,
    hypothesen: (Array.isArray(o.hypothesen) ? o.hypothesen : []).map(hypText).filter(Boolean),
  }));
}

/** La chronologie (§9.5) : les horaires RÉELS du dossier et de son ordre, du plus ancien au plus récent. */
export function chronikEcht(row, { jetzt = null } = {}) {
  if (!row || typeof row !== "object") return [];
  const opt = optionenLesbar(row);
  const name = (id) => (opt.find((o) => o.id === txt(id)) || {}).name || "eine Option";
  const e = [];
  const dazu = (iso, text, art) => { const z = zeit(iso); if (z) e.push({ iso: new Date(iso).toISOString(), zeit: z, text, art }); };
  dazu(row.erstellt_am, `Dossier angelegt: ${opt.length} ${opt.length === 1 ? "Option" : "Optionen"}`, "angelegt");
  const verlauf = Array.isArray(row.verlauf) ? row.verlauf : [];
  let entschiedenImVerlauf = false;
  for (const v of verlauf) {
    if (!v || typeof v !== "object") continue;
    if (v.nach === "entschieden") { entschiedenImVerlauf = true; dazu(v.zeit, `Entschieden: ${name(v.option)}${WIRKUNG[v.wirkung] ? `, ${WIRKUNG[v.wirkung]}` : ""}`, "entschieden"); }
    else if (v.nach === "verworfen") dazu(v.zeit, "Dossier verworfen: nichts ausgeführt", "verworfen");
    else if ("vorher" in v || "nachher" in v) dazu(v.zeit, "Zweite Verantwortung geändert", "zweiter");
  }
  if (!entschiedenImVerlauf && row.entschieden_am) dazu(row.entschieden_am, `Entschieden: ${name(row.gewaehlt)}`, "entschieden");
  const a = row.auftrag && typeof row.auftrag === "object" ? row.auftrag : null;
  if (a) {
    dazu(a.entschieden_am, `Auftrag: ${AUFTRAG[a.status] || NICHT_GELESEN}`, "auftrag");
    if (a.einspruch_bis) {
      const laeuft = jetzt != null && new Date(a.einspruch_bis).getTime() > new Date(jetzt).getTime();
      dazu(a.einspruch_bis, laeuft ? "Einspruchsfrist endet" : "Einspruchsfrist beendet", "frist");
    }
    dazu(a.ausgefuehrt_am, "Ausgeführt", "ausgefuehrt");
    dazu(a.rueckgaengig_am, "Rückgängig gemacht (neue Operation)", "rueckgaengig");
  }
  return e.sort((x, y) => x.iso.localeCompare(y.iso));
}

/** L'épreuve de résistance (§9.4) sur les hypothèses ENREGISTRÉES : chaque hypothèse qui tombe → l'option ne vaut plus. */
export function belastungEcht(row) {
  const gew = txt(row && row.gewaehlt);
  const zeilen = [];
  for (const o of optionenLesbar(row)) {
    for (const h of o.hypothesen) {
      const gewaehlt = !!gew && o.id === gew;
      zeilen.push({ option: o.name, gewaehlt, wenn: `Fällt weg: ${h}`,
        folge: gewaehlt ? `Die gewählte Option „${o.name}“ gilt nicht mehr: Rückzug prüfen oder neu entscheiden.` : `„${o.name}“ gilt nicht mehr: neu prüfen.` });
    }
  }
  return { zeilen, text: zeilen.length ? null : "Keine Annahmen im Dossier gespeichert: Belastungsprobe nicht möglich." };
}

/**
 * L'écran de 16:40 (§9.6) sur un dossier réel stocké. → null si la ligne est illisible.
 * { kopf, unter, erreicht: [text], offen: [text], rueckzug: text, kosten: { seitErster, vermeidbar, satz }, chronik, belastung, datenstand }
 */
export function bild1640Echt(row, { jetzt = null } = {}) {
  if (!row || typeof row !== "object" || !Array.isArray(row.optionen)) return null;
  const opt = optionenLesbar(row);
  const gew = opt.find((o) => o.id === txt(row.gewaehlt)) || null;
  const a = row.auftrag && typeof row.auftrag === "object" ? row.auftrag : null;
  const st = a ? txt(a.status) : "";
  const phase = txt(row.phase);
  const erreicht = [];
  const offen = [];
  let kopf, rueckzug;
  const z = zeit(row.erstellt_am);
  erreicht.push(z ? `Dossier gespeichert am ${z}` : "Dossier gespeichert");
  if (phase === "verworfen") {
    kopf = "Verworfen: nichts wurde ausgeführt.";
    rueckzug = "Schon verworfen: nichts zurückzunehmen.";
  } else if (phase !== "entschieden") {
    kopf = `Entscheidung offen: ${opt.length} ${opt.length === 1 ? "Option" : "Optionen"} im Dossier, noch nichts ausgeführt.`;
    offen.push(`Entscheiden: ${opt.length === 1 ? "die Option prüfen" : `eine von ${opt.length} Optionen wählen`}`);
    rueckzug = "Verwerfen: nichts wurde ausgeführt, also nichts zurückzunehmen.";
  } else {
    const n = gew ? gew.name : "eine Option";
    erreicht.push(`Entschieden: ${n}`);
    if (row.effekt === "nichts" || row.effekt === "signal") {
      kopf = `Entschieden: ${n} — ${WIRKUNG[row.effekt]}.`;
      rueckzug = "Nichts zurückzunehmen: die Entscheidung hat den Plan nicht geändert.";
    } else if (!a || !AUFTRAG[st]) {
      kopf = `Entschieden: ${n} — Stand des Auftrags ${NICHT_GELESEN}.`;
      offen.push(`Stand des Auftrags: ${NICHT_GELESEN}`);
      rueckzug = `Rückzug: Stand des Auftrags ${NICHT_GELESEN} — erst im Dossier nachsehen.`;
    } else {
      kopf = `Entschieden: ${n} — Auftrag: ${AUFTRAG[st]}.`;
      if (st === "ausgefuehrt") {
        erreicht.push(zeit(a.ausgefuehrt_am) ? `Ausgeführt am ${zeit(a.ausgefuehrt_am)}` : "Ausgeführt");
        rueckzug = `Rückzug: nur als neue Operation (Rückgängig, wenn der Schritt es erlaubt). Kosten: ${PREIS_TEXT}.`;
      } else if (st === "rueckgaengig") {
        rueckzug = "Schon rückgängig gemacht: die Wirkung, die bleibt, steht im Dossier.";
      } else if (WARTET.has(st)) {
        if (st === "wartet_ja") offen.push("Ja geben oder ablehnen");
        else if (st === "einspruch_frist") offen.push(zeit(a.einspruch_bis) ? `Einspruchsfrist läuft bis ${zeit(a.einspruch_bis)}` : "Einspruchsfrist läuft");
        else if (st === "faellig") offen.push("Ausführung fällig");
        else offen.push("Vorschlag übernehmen oder verwerfen");
        rueckzug = "Rückzug vor der Ausführung: Nein oder Einspruch — nichts wurde ausgeführt.";
      } else {
        if (st === "fehler") offen.push("Ausführung gescheitert: neu entscheiden (ein neues Dossier, kein zweiter Versuch desselben Auftrags)");
        rueckzug = "Nichts ausgeführt: nichts zurückzunehmen.";
      }
    }
  }
  if (phase !== "verworfen") {
    const quelle = gew ? [gew] : phase === "entschieden" ? [] : opt;
    for (const o of quelle) for (const h of o.hypothesen) offen.push(quelle.length > 1 ? `Bestätigen (${o.name}): ${h}` : `Bestätigen: ${h}`);
  }
  const d = row.diagnose && typeof row.diagnose === "object" ? row.diagnose : {};
  const fehlt = Array.isArray(d.fehlendeLesung) ? d.fehlendeLesung.length : 0;
  if (fehlt) offen.push(`${fehlt} ${fehlt === 1 ? "Quelle" : "Quellen"} beim Anlegen ${NICHT_GELESEN}`);
  if (!offen.length) offen.push("Nichts offen.");
  const tag = /^\d{4}-\d{2}-\d{2}/.test(txt(d.stichtag)) ? txt(d.stichtag).slice(0, 10).split("-").reverse().join(".") : null;
  return {
    kopf,
    unter: `Kosten seit der ersten Entscheidung: ${PREIS_TEXT} · jetzt noch vermeidbar: ${PREIS_TEXT}.`,
    erreicht, offen, rueckzug,
    kosten: { seitErster: PREIS_TEXT, vermeidbar: PREIS_TEXT, satz: PREIS_SATZ },
    chronik: chronikEcht(row, { jetzt }),
    belastung: belastungEcht(row),
    datenstand: tag ? `Datenstand ${tag}` : `Datenstand ${NICHT_GELESEN}`,
  };
}

/** Le titre d'un dossier dans la liste (jamais son id) : « Dossier vom TT.MM.JJJJ HH:MM ». */
export const dossierTitel = (row, i = 0) => (zeit(row && row.erstellt_am) ? `Dossier vom ${zeit(row.erstellt_am)}` : `Dossier ${i + 1}`);

/** La lecture → ce que l'écran dit quand il n'y a pas de dossier à montrer. */
export function leseSatz(r) {
  if (r == null) return "Dossiers werden gelesen …";
  if (r.lief && Array.isArray(r.dossiers)) return r.dossiers.length ? null : (r.grund === "nicht_buero" ? "nicht freigegeben" : "Kein Entscheidungsdossier gespeichert.");
  if (r.grund === "kein_recht") return "nicht freigegeben";
  if (r.grund === "aus") return `Entscheidungsdossiers sind aus: ${NICHT_GELESEN}`;
  return `Dossiers ${NICHT_GELESEN}`;
}
