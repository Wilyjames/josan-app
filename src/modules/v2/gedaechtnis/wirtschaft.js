// ============================================================
//  V2 · L6 GEDÄCHTNIS · wirtschaft.js (V2-RECETTE, 18.12.2026) — FACTURE, AVOIR, ENCAISSEMENT, PAR VACATION.
//  Concept §18.2 R25 : « Une facture couvre plusieurs vacations, puis un avoir intervient → justification des
//  imputations, traitement de l'avoir et absence de double encaissement » ; §15.1 (résultat économique) ; §18.6
//  indicateur « wirtschaft » (part des coûts et recettes rapprochés).
//  RÈGLES : une imputation n'existe que si une LIGNE la porte (jamais de répartition devinée) ; un avoir sans ligne
//  reste « nicht zugeordnet » au niveau de la facture ; une vacation facturée deux fois est signalée ; un paiement
//  retransmis (même id) ne compte qu'une fois ; ce qui dépasse le net d'une facture est une « Überzahlung », jamais
//  une recette. Montants en euros, arrondis au centime ; un montant absent est « nicht gemessen », jamais 0.
//  PUR : aucune I/O, aucun import hors v2 ; clé concept:v2_gedaechtnis_1216 (AUS).
// ============================================================
import { NICHT_GEMESSEN } from "../l0/messung.js";

const cent = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Math.round(Number(x) * 100));
const eur = (c) => (c == null ? null : c / 100);
const txt = (v) => (v == null ? "" : String(v).trim());
const euroText = (c) => (c == null ? NICHT_GEMESSEN : `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);

/**
 * @param o.rechnungen   [{ id, betrag?, positionen: [{ dienstId, betrag }] }]
 * @param o.gutschriften [{ id, rechnungId, betrag, positionen?: [{ dienstId, betrag }] }] (montants positifs = crédit)
 * @param o.zahlungen    [{ id, rechnungId, betrag }]
 * @returns { dienste, rechnungen, hinweise, erloes, text }
 */
export function rechnungenAbgleichen({ rechnungen = [], gutschriften = [], zahlungen = [] } = {}) {
  const hinweise = [];
  const dienste = new Map();   // dienstId → { berechnet, gutgeschrieben, belege: [] }
  const dienst = (id) => dienste.get(id) || dienste.set(id, { dienstId: id, berechnet: 0, gutgeschrieben: 0, belege: [] }).get(id);
  const rech = new Map();
  const gesehenRechnung = new Set();
  for (const r of Array.isArray(rechnungen) ? rechnungen : []) {
    const id = txt(r && r.id);
    if (!id) continue;
    if (gesehenRechnung.has(id)) { hinweise.push({ code: "RECHNUNG_DOPPELT", rechnungId: id, text: `Rechnung ${id} zweimal übertragen: einmal gezählt.` }); continue; }
    gesehenRechnung.add(id);
    let summe = 0, lesbar = true;
    for (const p of Array.isArray(r.positionen) ? r.positionen : []) {
      const c = cent(p && p.betrag), d = txt(p && p.dienstId);
      if (c == null || !d) { lesbar = false; hinweise.push({ code: "POSITION_UNLESBAR", rechnungId: id, text: `Rechnung ${id}: eine Position ohne Betrag oder ohne Einsatz, ${NICHT_GEMESSEN}.` }); continue; }
      const x = dienst(d);
      if (x.belege.some((b) => b.art === "rechnung" && b.rechnungId !== id)) hinweise.push({ code: "DIENST_DOPPELT_BERECHNET", dienstId: d, rechnungId: id, text: `Einsatz ${d} steht schon auf einer anderen Rechnung: zu prüfen, nicht doppelt als Erlös gezählt.` });
      else x.berechnet += c;
      x.belege.push({ art: "rechnung", rechnungId: id, betrag: eur(c) });
      summe += c;
    }
    const kopf = cent(r.betrag);
    if (kopf != null && kopf !== summe) hinweise.push({ code: "SUMME_ABWEICHEND", rechnungId: id, text: `Rechnung ${id}: Kopfbetrag ${euroText(kopf)}, Positionen ${euroText(summe)}; Differenz ${euroText(kopf - summe)} keinem Einsatz zugeordnet.` });
    rech.set(id, { rechnungId: id, brutto: lesbar ? summe : null, gutschrift: 0, gutschriftOhneZuordnung: 0, bezahlt: 0, ueberzahlung: 0 });
  }
  const gesehenGutschrift = new Set();
  for (const g of Array.isArray(gutschriften) ? gutschriften : []) {
    const id = txt(g && g.id), rid = txt(g && g.rechnungId), c = cent(g && g.betrag);
    if (!id || gesehenGutschrift.has(id)) continue;
    gesehenGutschrift.add(id);
    const r = rech.get(rid);
    if (!r) { hinweise.push({ code: "GUTSCHRIFT_OHNE_RECHNUNG", gutschriftId: id, text: `Gutschrift ${id} ohne bekannte Rechnung: nicht verrechnet.` }); continue; }
    if (c == null) { hinweise.push({ code: "GUTSCHRIFT_OHNE_BETRAG", gutschriftId: id, text: `Gutschrift ${id}: Betrag ${NICHT_GEMESSEN}.` }); r.offen = true; continue; }
    r.gutschrift += c;
    const pos = Array.isArray(g.positionen) ? g.positionen : [];
    let zugeordnet = 0;
    for (const p of pos) {
      const pc = cent(p && p.betrag), d = txt(p && p.dienstId);
      if (pc == null || !d || !dienste.has(d)) continue;
      dienste.get(d).gutgeschrieben += pc;
      dienste.get(d).belege.push({ art: "gutschrift", gutschriftId: id, rechnungId: rid, betrag: eur(pc) });
      zugeordnet += pc;
    }
    if (zugeordnet !== c) {
      r.gutschriftOhneZuordnung += c - zugeordnet;
      hinweise.push({ code: "GUTSCHRIFT_NICHT_ZUGEORDNET", gutschriftId: id, rechnungId: rid, text: `Gutschrift ${id}: ${euroText(c - zugeordnet)} keinem Einsatz zugeordnet; nur auf Rechnungsebene verrechnet.` });
    }
  }
  const gesehenZahlung = new Set();
  for (const z of Array.isArray(zahlungen) ? zahlungen : []) {
    const id = txt(z && z.id), r = rech.get(txt(z && z.rechnungId)), c = cent(z && z.betrag);
    if (!id || c == null) continue;
    if (gesehenZahlung.has(id)) { hinweise.push({ code: "ZAHLUNG_DOPPELT", zahlungId: id, text: `Zahlung ${id} zweimal gemeldet: einmal gezählt.` }); continue; }
    gesehenZahlung.add(id);
    if (!r) { hinweise.push({ code: "ZAHLUNG_OHNE_RECHNUNG", zahlungId: id, text: `Zahlung ${id} ohne bekannte Rechnung.` }); continue; }
    r.bezahlt += c;
  }
  let erloes = 0, erloesMessbar = true;
  const rechOut = [...rech.values()].map((r) => {
    const netto = r.brutto == null || r.offen ? null : r.brutto - r.gutschrift;
    const ueber = netto == null ? 0 : Math.max(0, r.bezahlt - netto);
    if (ueber) hinweise.push({ code: "UEBERZAHLUNG", rechnungId: r.rechnungId, text: `Rechnung ${r.rechnungId}: ${euroText(ueber)} mehr bezahlt als geschuldet; kein Erlös, zu erstatten oder zu klären.` });
    if (netto == null) erloesMessbar = false; else erloes += Math.min(r.bezahlt, netto);
    return { rechnungId: r.rechnungId, brutto: eur(r.brutto), gutschrift: eur(r.gutschrift), netto: eur(netto), bezahlt: eur(r.bezahlt), offen: netto == null ? null : eur(Math.max(0, netto - r.bezahlt)),
      ueberzahlung: eur(ueber), gutschriftOhneZuordnung: eur(r.gutschriftOhneZuordnung) };
  });
  const dOut = [...dienste.values()].sort((a, b) => (a.dienstId < b.dienstId ? -1 : 1))
    .map((d) => ({ dienstId: d.dienstId, berechnet: eur(d.berechnet), gutgeschrieben: eur(d.gutgeschrieben), netto: eur(d.berechnet - d.gutgeschrieben), belege: d.belege }));
  const e = erloesMessbar ? erloes : null;
  return { dienste: dOut, rechnungen: rechOut, hinweise, erloes: eur(e),
    text: `Erlös eingegangen: ${euroText(e)} · ${dOut.length} Einsätze zugeordnet · ${hinweise.length} Hinweis${hinweise.length === 1 ? "" : "e"}` };
}

// ------------------------------------------------------------
//  LOT 12 (compte 3, 20.12.2026) · concept §16.2 « Résultat opérationnel et économique : références entre décision, opération
//  réalisée, quantité et preuve économique ». PUR, AUCUN import. Appelé seulement derrière concept:v2_dossier_statistik_1220.
//  Entrée : un dossier stocké (R6) et ses références (`bezuege`, lues par bezuegeLesen du stockage des dossiers ; null = non lues).
//  AUCUN montant : la quantité est une quantité (une unité monétaire est refusée), la preuve économique est un ÉTAT (ligne
//  Statistik : statut et « Ergebnis erfasst » oui/non ; Leistungsnachweis : statut). Aucun nom de personne.
// ------------------------------------------------------------
const KETTE_AUFTRAG = Object.freeze({
  vorschlag: "Vorschlag", wartet_ja: "Wartet auf Ja", einspruch_frist: "Einspruchsfrist läuft", faellig: "Fällig", ausgefuehrt: "Ausgeführt",
  fehler: "Fehler bei der Ausführung", abgelehnt: "Abgelehnt", einspruch: "Einspruch", rueckgaengig: "Rückgängig gemacht", verworfen: "Verworfen",
});
const KETTE_TAG = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }); } catch { return null; } })();
export function ketteZeit(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t) || !KETTE_TAG) return "";
  const p = Object.fromEntries(KETTE_TAG.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`;
}
const GELD_EINHEIT = /€|\beur\b|euro|\bchf\b|\busd\b|\$/i;
const zahl = (n) => String(Math.round(Number(n) * 1000) / 1000).replace(".", ",");
const schritt = (stufe, stand, text) => ({ stufe, stand, text });

/**
 * @returns { schritte: [entscheidung, operation, menge, nachweis] chacun { stufe, stand: "ja"|"offen"|"nicht verknüpft"|"nicht gelesen", text },
 *            vollstaendig, text }
 */
export function entscheidungKette(d, { bezuege = null } = {}) {
  const dd = d && typeof d === "object" ? d : {};
  const entschieden = dd.phase === "entschieden";
  const s1 = entschieden ? schritt("entscheidung", "ja", `Entschieden${ketteZeit(dd.entschieden_am) ? ` am ${ketteZeit(dd.entschieden_am)}` : ""}`)
    : schritt("entscheidung", "offen", dd.phase === "verworfen" ? "Verworfen" : "Noch nicht entschieden");
  const a = dd.auftrag && typeof dd.auftrag === "object" ? dd.auftrag : null;
  const s2 = !a ? schritt("operation", entschieden ? "nicht verknüpft" : "offen", entschieden ? "Kein Auftrag (nur Hinweis oder Stufe 0)" : "Kein Auftrag")
    : schritt("operation", a.status === "ausgefuehrt" ? "ja" : "offen", `${KETTE_AUFTRAG[a.status] || "Auftrag: Stand nicht gelesen"}${a.status === "ausgefuehrt" && ketteZeit(a.ausgefuehrt_am) ? ` am ${ketteZeit(a.ausgefuehrt_am)}` : ""}`);
  let s3, s4;
  if (!Array.isArray(bezuege)) {
    s3 = schritt("menge", "nicht gelesen", "Menge: nicht gelesen");
    s4 = schritt("nachweis", "nicht gelesen", "Wirtschaftlicher Nachweis: nicht gelesen");
  } else {
    const mengen = bezuege.filter((b) => b && b.art === "menge" && Number.isFinite(Number(b.menge)) && txt(b.einheit) && !GELD_EINHEIT.test(txt(b.einheit)));
    s3 = mengen.length ? schritt("menge", "ja", `Menge: ${mengen.map((b) => `${zahl(b.menge)} ${txt(b.einheit)}`).join(" · ")}`)
      : schritt("menge", "nicht verknüpft", "Menge: nicht verknüpft");
    const teile = [];
    for (const b of bezuege) {
      if (!b) continue;
      if (b.art === "statistik") teile.push(`Statistik: ${txt(b.statistik_status) || "Zeile nicht gelesen"} · Ergebnis ${b.statistik_ergebnis === true ? "erfasst" : "nicht erfasst"}`);
      else if (b.art === "ln") teile.push(`Leistungsnachweis: ${txt(b.ln_status) || "nicht gelesen"}`);
    }
    s4 = teile.length ? schritt("nachweis", "ja", teile.join(" · ")) : schritt("nachweis", "nicht verknüpft", "Wirtschaftlicher Nachweis: nicht verknüpft");
  }
  const schritte = [s1, s2, s3, s4];
  const vollstaendig = schritte.every((s) => s.stand === "ja");
  const luecke = schritte.find((s) => s.stand !== "ja");
  return { schritte, vollstaendig, text: vollstaendig ? "Kette vollständig: Entscheidung → Ausführung → Menge → Nachweis" : `Kette offen bei: ${({ entscheidung: "Entscheidung", operation: "Ausführung", menge: "Menge", nachweis: "Nachweis" })[luecke.stufe]}` };
}
