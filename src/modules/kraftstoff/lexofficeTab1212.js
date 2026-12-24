// ============================================================
//  M3 (12.12.2026) — LEXOFFICE, UN ONGLET À PART. Ordre de la propriétaire : dans le module Kraftstoff, tout ce qui
//  touche à l'envoi vers Lexoffice (Lexware Office : Freigabe, suivi gesendet / en route / erreur, reprise, Abgleich,
//  clé API) ne se mêle plus au reste ; on ne doit pas avoir à le chercher. Un onglet « Lexoffice » du Leitstand (Bereich
//  « Belege & Geld ») rassemble : ce qui est prêt à partir, ce qui est en route, ce qui a échoué (motif + reprise), ce
//  qui est déjà chez Lexware, ce qui est parti (date, numéro, id du voucher) et ce qui ne partira plus.
//  Clé CLIENT kraftstoff:lexoffice_tab_1212 (carte app_config.read_from), effective seulement avec
//  kraftstoff:lexoffice_status_1201 (sans suivi, rien à rassembler). AUS : rien de ce fichier n'est rendu, le Leitstand
//  et les cartes Belege d'hier, à l'octet. AN : les cartes Belege ne portent plus qu'un renvoi « Lexoffice · … › »
//  vers l'onglet ; les blocs « Abgleich » et « API-Schlüssel » quittent l'onglet Belege pour celui-ci.
//  AUCUN appel neuf : la lecture (kraftstoff_lexoffice_belege) et les gestes (Freigabe, reprise, correction, Doch
//  senden, erledigt, Abgleich) sont ceux de lexofficeStatus.js, par le composant LexofficeStatus d'hier.
//  Fiche : docs/schalter/kraftstoff-lexoffice-tab-1212.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { KF_BEREICHE, KF_REITER_LABEL } from "./kfBereiche.js";
import { lexofficeStatusAn, lexofficeAnzeige, lexofficeVersandAnzeige, lexofficeVersandAn, lexofficeSchonDaAn,
  lexofficeSchonDaAnzeige, lexofficeName, fehlerKlartext, schonDaText, imBail, erneutFreigebbar, wiederBereitMoeglich, tagBerlin } from "./lexofficeStatus.js";
import { euro } from "../../lib/format.js";

export const LEXOFFICE_TAB_SCHALTER = "kraftstoff:lexoffice_tab_1212";

/** AN seulement si la carte dit « an » ET que le suivi Lexoffice est allumé ; un lecteur en échec = AUS. */
export function lexofficeTabAn() {
  try { return schalterAn(LEXOFFICE_TAB_SCHALTER) === true && lexofficeStatusAn() === true; } catch { return false; }
}

/** Les Bereiche du Leitstand sous AN : « lexoffice » rejoint « Belege & Geld », après « Rückzahlungen ». */
export const KF_BEREICHE_1212 = Object.freeze(KF_BEREICHE.map((b) => (b.id === "belege"
  ? Object.freeze({ ...b, unter: "Tankbelege prüfen, Baustellen zuordnen, Rückzahlungen, Lexoffice.", segs: [...b.segs, "lexoffice"] }) : b)));
export const KF_REITER_LABEL_1212 = Object.freeze({ ...KF_REITER_LABEL, lexoffice: "Lexoffice" });

/** Les six compartiments, dans l'ordre de l'écran. `ton` : la couleur du badge (feuille kf-lexoffice-1212.css). */
export const LX_FAECHER = Object.freeze([
  Object.freeze({ id: "bereit", titel: "Bereit zum Senden", kurz: "Bereit", ton: "gold", unter: "Geprüft, wartet auf die Freigabe an Lexoffice." }),
  Object.freeze({ id: "versand", titel: "Im Versand", kurz: "Im Versand", ton: "blau", unter: "Freigegeben — der Server sendet alle 5 Minuten." }),
  Object.freeze({ id: "fehler", titel: "Fehlgeschlagen", kurz: "Fehler", ton: "rot", unter: "Nicht angekommen — Grund und erneute Freigabe." }),
  Object.freeze({ id: "bereits", titel: "Bereits in Lexoffice", kurz: "Bereits da", ton: "orange", unter: "Dort liegt schon ein passender Beleg — entscheiden." }),
  Object.freeze({ id: "gesendet", titel: "Gesendet", kurz: "Gesendet", ton: "gruen", unter: "In Lexoffice angekommen." }),
  Object.freeze({ id: "abgelegt", titel: "Nicht gesendet", kurz: "Abgelegt", ton: "grau", unter: "Nicht mehr angenommen oder ersetzt — wird nicht gesendet." }),
]);
/** Ce qui demande un geste (le badge de l'onglet) : prêt, en erreur, déjà là à décider. */
export const LX_HANDLUNG = Object.freeze(["bereit", "fehler", "bereits"]);

/** Le compartiment d'une ligne de suivi ; null = statut inconnu (rien affiché). Pure. */
export function lxFach(z) {
  if (!z || typeof z !== "object") return null;
  const s = z.status;
  if (s === "bereits_in_lexoffice") return z.erledigt_am ? "gesendet" : z.zurueckgezogen_am ? "abgelegt" : "bereits";
  if (s === "fehler" || s === "aufgegeben") return "fehler";
  if (s === "gesendet" || z.lexoffice_voucher_id) return "gesendet";
  if (s === "verworfen") return "abgelegt";
  if (s === "wartet_freigabe" || s === "trocken") return z.zurueckgezogen_am ? "abgelegt" : "bereit";
  if (s === "wartet") return "versand";
  return null;
}

/** Le libellé court du badge (allemand). Pure (jetzt injectable). */
export function lxStatusKurz(z, jetzt = Date.now()) {
  if (!z) return "";
  switch (z.status) {
    case "wartet_freigabe": return z.zurueckgezogen_am ? "Zurückgezogen" : "Wartet auf Freigabe";
    case "trocken": return z.zurueckgezogen_am ? "Zurückgezogen" : "Testlauf";
    case "wartet": return imBail(z, jetzt) ? "Wird gesendet …" : z.trocken_am ? "Wartet auf Schlüssel" : "Freigegeben";
    case "fehler": return "Wird wiederholt";
    case "aufgegeben": return "Aufgegeben";
    case "bereits_in_lexoffice": return z.erledigt_am ? "Erledigt" : z.zurueckgezogen_am ? "Zurückgezogen" : "Bereits vorhanden";
    case "gesendet": return z.adoptiert_am ? "Vorgefunden" : "Gesendet";
    case "verworfen": return "Verworfen";
    default: return z.lexoffice_voucher_id ? "Gesendet" : "";
  }
}

const DATUM = /^(\d{4})-(\d{2})-(\d{2})/;
const datumDe = (v) => { const m = DATUM.exec(String(v || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const UHR_BERLIN = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }); } catch { return null; } })();
/** « JJ.MM.AAAA, HH:MM » (Berlin, toujours la date : l'écran se lit comme un registre) ; null si illisible. */
export function zeitpunktBerlin(ts) {
  const t = Date.parse(ts || "");
  if (!Number.isFinite(t) || !UHR_BERLIN) return null;
  const tag = tagBerlin(ts);
  return tag ? tag + ", " + UHR_BERLIN.format(new Date(t)) : null;
}
const zahl = (v) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

/** L'affichage d'hier pour la ligne (mêmes clés que LexofficeStatus : schon-da, Versand) — notes et motifs. */
function anzeigeVon(z, jetzt) {
  const versand = lexofficeVersandAn();
  const basis = versand ? lexofficeVersandAnzeige : lexofficeAnzeige;
  return (lexofficeSchonDaAn() ? lexofficeSchonDaAnzeige(z, basis, jetzt) : basis(z, jetzt)) || null;
}

/** Les détails d'une unité, déjà en mots (allemand) : [{ k, v, art }] — art : "mono" (identifiant), "grund" (motif). */
export function lxDetails(z, fach, jetzt = Date.now()) {
  const d = [];
  if (!z) return d;
  const a = anzeigeVon(z, jetzt);
  if (fach === "gesendet") {
    const am = zeitpunktBerlin(z.gesendet_am);
    if (am) d.push({ k: "Gesendet am", v: am });
    if (z.erledigt_am) d.push({ k: "Erledigt am", v: zeitpunktBerlin(z.erledigt_am) || "—" });
    if (z.voucher_nummer) d.push({ k: "Belegnummer", v: String(z.voucher_nummer), art: "mono" });
    if (z.lexoffice_voucher_id) d.push({ k: "Kennung in Lexoffice", v: String(z.lexoffice_voucher_id), art: "mono" });
    if (z.status === "bereits_in_lexoffice") d.push({ k: "In Lexoffice", v: schonDaText(z) });
  } else if (fach === "fehler") {
    const g = fehlerKlartext(z.letzter_fehler);
    d.push({ k: "Grund", v: g || "Unbekannt — bitte in Lexoffice prüfen", art: "grund", ...(z.letzter_fehler ? { code: String(z.letzter_fehler).slice(0, 120) } : {}) });   // code : infobulle, pour le support
    if (z.status === "fehler") d.push({ k: "Nächster Versuch", v: imBail(z, jetzt) ? "läuft gerade" : (a && /ca\. (.+)$/.exec(a.text || "") || [])[1] || "automatisch" });
    if (z.status === "aufgegeben") d.push({ k: "Nächster Versuch", v: erneutFreigebbar(z) ? "keiner mehr — bitte erneut freigeben" : wiederBereitMoeglich(z) ? "keiner mehr — bitte wieder bereit machen" : "keiner mehr — bitte in Lexoffice prüfen" });   // 24.12 : « erneut freigeben » seulement si le bouton est là
    if (zahl(z.versuche) != null) d.push({ k: "Versuche", v: String(zahl(z.versuche)) });
    if (z.lexoffice_voucher_id) d.push({ k: "Kennung in Lexoffice", v: String(z.lexoffice_voucher_id), art: "mono" });
  } else if (fach === "versand") {
    if (a && a.text) d.push({ k: "Stand", v: a.text });
    const fr = zeitpunktBerlin(z.freigegeben_am);
    if (fr) d.push({ k: "Freigegeben am", v: fr });
  } else if (fach === "bereits") {
    d.push({ k: "In Lexoffice", v: schonDaText(z) });
    if (Number(z.schon_da_anzahl || 0) > 1) d.push({ k: "Treffer", v: Number(z.schon_da_anzahl) + " passende Belege" });
  } else if (fach === "bereit") {
    if (z.status === "trocken") d.push({ k: "Testlauf", v: "nicht gesendet — erneut freigeben, sobald Lexoffice scharf ist" });
  } else if (fach === "abgelegt") {
    if (a && a.text) d.push({ k: "Stand", v: a.text });
  }
  return d;
}

/** Les notes d'attention (orange) de l'affichage d'hier : montant changé, retiré, trouvé, plusieurs, envoyé malgré. */
export function lxHinweise(z, jetzt = Date.now()) {
  const a = anzeigeVon(z, jetzt);
  if (!a) return [];
  return [a.geaendert, a.abweichung, a.zurueckgezogen, a.vorgefunden, a.mehrere, a.hinweis, a.abgleich].filter(Boolean);
}

/**
 * La carte belegId → [lignes] + les Anfragen du Leitstand → les compartiments de l'onglet. Pure.
 * Rend { laedt, faecher: { id: [eintrag] }, zahlen: { id: n }, gesamt, handlung }.
 * eintrag : { key, fach, z, belegId, teilId, teilNr, mehrere, anfrage, beleg, name, betrag, datum, anhaenge, kurz }.
 */
export function lexofficeTabDaten(karte, anfragen = [], { mitarbeiter = [], jetzt = Date.now() } = {}) {
  const faecher = Object.fromEntries(LX_FAECHER.map((f) => [f.id, []]));
  const zahlen = Object.fromEntries(LX_FAECHER.map((f) => [f.id, 0]));
  if (!karte) return { laedt: true, faecher, zahlen, gesamt: 0, handlung: 0 };
  const proBeleg = new Map();
  for (const a of anfragen || []) if (a && a.beleg && a.beleg.id != null) proBeleg.set(String(a.beleg.id), a);
  for (const [belegId, zeilen] of karte.entries()) {
    const liste = (zeilen || []).filter(Boolean);
    const mehrere = liste.length > 1 || liste.some((z) => z.teil_id);
    const a = proBeleg.get(String(belegId)) || null;
    liste.forEach((z, i) => {
      const fach = lxFach(z);
      if (!fach) return;
      const betrag = zahl(z.betrag_manuell) != null ? zahl(z.betrag_manuell) : zahl(z.betrag_aktuell) != null ? zahl(z.betrag_aktuell) : zahl(z.betrag_gesendet);
      faecher[fach].push({
        key: String(z.id != null ? z.id : belegId + "/" + (z.teil_id || "")), fach, z, belegId, teilId: z.teil_id || null,
        teilNr: mehrere ? i + 1 : null, mehrere, anfrage: a, beleg: a ? a.beleg : null,
        name: (a && lexofficeName(a, mitarbeiter)) || (z.bezeichnung ? String(z.bezeichnung) : "") || "Tankbeleg",
        bezeichnung: z.bezeichnung ? String(z.bezeichnung) : "",
        betrag, betragText: betrag == null ? "—" : euro(betrag), datum: datumDe(z.beleg_datum),
        anhaenge: Array.isArray(z.datei_ids) ? z.datei_ids.length : 0, kurz: lxStatusKurz(z, jetzt),
      });
    });
  }
  const spaeter = (x, y) => (x < y ? 1 : x > y ? -1 : 0);
  for (const f of LX_FAECHER) {
    const zeit = (e) => String((f.id === "gesendet" ? e.z.gesendet_am || e.z.erledigt_am : f.id === "versand" ? e.z.freigegeben_am : null) || e.z.beleg_datum || "");
    faecher[f.id].sort((x, y) => spaeter(zeit(x), zeit(y)) || spaeter(String(x.belegId), String(y.belegId)) || (x.teilNr || 0) - (y.teilNr || 0));
    zahlen[f.id] = faecher[f.id].length;
  }
  const gesamt = LX_FAECHER.reduce((s, f) => s + zahlen[f.id], 0);
  const handlung = LX_HANDLUNG.reduce((s, id) => s + zahlen[id], 0);
  return { laedt: false, faecher, zahlen, gesamt, handlung };
}

/** Le renvoi d'une carte Belege : le compartiment le plus pressant de ses unités, et son libellé. null = pas de suivi. */
const VORRANG = ["fehler", "bereits", "bereit", "versand", "gesendet", "abgelegt"];
export function lxVerweis(zeilen, jetzt = Date.now()) {
  const faecher = (zeilen || []).map((z) => ({ z, fach: lxFach(z) })).filter((x) => x.fach);
  if (!faecher.length) return null;
  const fach = VORRANG.find((f) => faecher.some((x) => x.fach === f));
  const f = LX_FAECHER.find((x) => x.id === fach);
  const n = faecher.filter((x) => x.fach === fach).length;
  const text = faecher.length > 1 ? `${f.kurz} · ${n}/${faecher.length} ${faecher.length === 1 ? "Teil" : "Teile"}` : lxStatusKurz(faecher[0].z, jetzt) || f.kurz;
  return { fach, ton: f.ton, text };
}
