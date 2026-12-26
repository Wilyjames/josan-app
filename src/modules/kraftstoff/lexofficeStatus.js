// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — l'état « Lexoffice » d'un Tankbeleg geprüft, pour le Leitstand (Belege).
//  Clé CLIENT kraftstoff:lexoffice_status_1201 (AUS = rien n'est lu, rien n'est rendu : l'écran d'hier à l'octet).
//  Lecture : public.kraftstoff_lexoffice_belege (20261201005100), RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung ;
//  pour tout autre compte la table rend 0 ligne → aucun libellé. RIEN ne part sans la FREIGABE humaine (décision de la
//  propriétaire) : « An Lexoffice freigeben » appelle kraftstoff_lexoffice_freigeben (droit jugé au serveur) ; l'envoi
//  lui-même est le fait du serveur seul.
//  Fiche : docs/schalter/lexoffice-tankbeleg-1201.md
// ============================================================
import { aufTabellen } from "../../data/tabellenKlingel1226.js";
import { schalterAn } from "../../data/backendFlag.js";
import { darfSchreiben } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { euro, tsLabel } from "../../lib/format.js";   // M9 (03.12) n286 ⑬ : le montant passe par le formateur de la maison (cent arrondi, milliers)

export const LEXOFFICE_STATUS_SCHALTER = "kraftstoff:lexoffice_status_1201";
export function lexofficeStatusAn() { try { return schalterAn(LEXOFFICE_STATUS_SCHALTER) === true; } catch { return false; } }
export const LEXOFFICE_TESTLAUF_RUECKZUG_SCHALTER = "kraftstoff:lexoffice_testlauf_rueckzug_1206";   // M10-L 06.12 (B2 T4), fiche docs/schalter/kraftstoff-lexoffice-testlauf-rueckzug-1206.md
export function lexofficeTestlaufRueckzugAn() { try { return schalterAn(LEXOFFICE_TESTLAUF_RUECKZUG_SCHALTER) === true; } catch { return false; } }

/** Le libellé (allemand) et la couleur d'une ligne de suivi ; null = rien à dire. */
export function lexofficeAnzeige(z) {
  if (!z || typeof z !== "object") return null;
  // revue M3 (005140) : un POST a pu partir → jamais « wird nicht gesendet », mais « in Lexoffice prüfen » (D1) ;
  // un trocken re-freigegeben attend la clé (D4)
  // N1 (005150) : un voucher TROUVÉ dans Lexoffice et adopté n'est jamais « gesendet » en vert
  let vorgefunden = null;
  if (z.adoptiert_am) {
    // M9 (03.12) revue : un montant illisible (NaN, « abc ») est « unbekannt », jamais un faux « 0,00 € »
    const dort = z.betrag_lexoffice != null && Number.isFinite(Number(z.betrag_lexoffice)) ? Number(z.betrag_lexoffice) : null;
    const hier = Number(z.betrag_manuell != null ? z.betrag_manuell : z.betrag_gesendet);
    const was = [dort == null ? "Betrag dort unbekannt" : dort !== hier ? "Betrag dort " + euro(dort) : null,
      z.name_abweichend ? "Name dort abweichend" : null].filter(Boolean);
    vorgefunden = "In Lexoffice vorgefunden" + (was.length ? " (" + was.join(", ") + ")" : "") + " — bitte dort prüfen";
    // R5 (3e revue M3) : adoptée puis en erreur (fehler / aufgegeben) → l'ERREUR d'abord, la note « vorgefunden » à côté
    if (z.status !== "fehler" && z.status !== "aufgegeben")
      return { text: vorgefunden, farbe: "orange",
        abweichung: null, geaendert: null, zurueckgezogen: z.zurueckgezogen_am ? "Nicht mehr angenommen — in Lexoffice prüfen" : null };
  }
  if (z.status === "verworfen" && z.post_versucht)
    return { text: "Nicht mehr angenommen — in Lexoffice prüfen", farbe: "orange", abweichung: null, geaendert: null, zurueckgezogen: null };
  // M10-L 06.12 (B2 T4), clé kraftstoff:lexoffice_testlauf_rueckzug_1206 : un Testlauf RETIRÉ (rien n'est parti : ni POST tenté,
  // ni voucher) ne dit plus « in Lexoffice prüfen » — comme une ligne verworfen avant l'envoi. AUS : la ligne d'hier.
  if (z.status === "trocken" && z.zurueckgezogen_am && !z.post_versucht && !z.lexoffice_voucher_id && lexofficeTestlaufRueckzugAn())
    return { text: "Nicht mehr angenommen — wird nicht gesendet", farbe: "grau", abweichung: null, geaendert: null, zurueckgezogen: null };
  if (z.status === "wartet" && z.trocken_am)
    return { text: "Freigegeben — wird gesendet, sobald Lexoffice scharf geschaltet ist", farbe: "grau", abweichung: null, geaendert: null, zurueckgezogen: null };
  const geaendert = z.betrag_aktuell != null && z.betrag_gesendet != null && Number(z.betrag_aktuell) !== Number(z.betrag_gesendet);
  const basis = {
    wartet_freigabe: { text: "Wartet auf Freigabe", farbe: "grau" },
    wartet: { text: "Lexoffice: wird gesendet", farbe: "grau" },
    gesendet: { text: "an Lexoffice gesendet", farbe: "gruen" },
    fehler: { text: "Fehler, wird wiederholt", farbe: "orange" },
    aufgegeben: { text: "Fehler — bitte prüfen", farbe: "rot" },
    trocken: { text: "Testlauf (nicht gesendet)", farbe: "blau" },
    verworfen: { text: "Nicht mehr angenommen — wird nicht gesendet", farbe: "grau" },   // 005130 : Teil abgelehnt / ersetzt avant l'envoi
  }[z.status];
  if (!basis) return null;
  const abweichend = z.betrag_manuell != null && Number(z.betrag_manuell) !== Number(z.status === "wartet_freigabe" ? z.betrag_aktuell : z.betrag_gesendet);
  return { ...basis, abweichung: abweichend
    ? (z.status === "wartet_freigabe" ? "Betrag weicht vom geprüften Betrag ab" : "Betrag weicht vom geprüften Betrag ab — in Lexoffice prüfen") : null,
    geaendert: geaendert && (z.status === "gesendet" || z.status === "aufgegeben" || z.status === "fehler" || z.status === "wartet")
    ? "Betrag geändert — in Lexoffice prüfen" : null,
    // 005130 : l'acceptation a été retirée APRÈS le départ (ou pendant) — rien n'est annulé chez Lexware
    zurueckgezogen: z.zurueckgezogen_am && z.status !== "verworfen" ? "Nicht mehr angenommen — in Lexoffice prüfen" : null,
    ...(vorgefunden ? { vorgefunden } : {}) };
}

const FRISCH_MS = 60_000;
let stand = null;   // { am, karte: Map<belegId, zeile> }
let laufend = null;

/** belegId → [unités] : un Beleg sans Teile a UNE ligne (teil_id null) ; un Beleg à Teile en a une par Teil geprüft,
 *  dans l'ordre de leur entrée (id). */
function karteBauen(zeilen) {
  const k = new Map();
  for (const z of [...(zeilen || [])].sort((a, b) => Number(a.id || 0) - Number(b.id || 0))) {
    if (!z || !z.beleg_id) continue;
    if (!k.has(z.beleg_id)) k.set(z.beleg_id, []);
    k.get(z.beleg_id).push(z);
  }
  return k;
}

/** La carte belegId → [lignes], depuis le cache (synchrone) ; null tant que rien n'a été lu. */
export function lexofficeKarte() { return stand ? stand.karte : null; }

/** Lit les lignes (au plus 2000, les plus récentes) ; une lecture par minute au plus, partagée par toutes les cartes. */
export async function lexofficeZeilenLaden({ jetzt = Date.now() } = {}) {
  if (stand && jetzt - stand.am < FRISCH_MS) return stand.karte;
  if (laufend) return laufend;
  laufend = (async () => {
    try {
      const { supabase } = await import("../../supabase.js");
      const { data, error } = await supabase.from("kraftstoff_lexoffice_belege")
        .select("id,beleg_id,teil_id,status,betrag_gesendet,betrag_aktuell,beleg_datum,datei_ids,bezeichnung,betrag_manuell,lexoffice_voucher_id,zurueckgezogen_am,post_versucht,trocken_am,letzter_fehler,lease_bis,adoptiert_am,betrag_lexoffice,name_abweichend,pruefen_grund"
          + (lexofficeVersandAn() ? VERSAND_SPALTEN : "") + schonDaSpalten() + strengSpalten() + (!lexofficeSchonDaAn() && schalterAn("hotfix:lexoffice_vorschau_1214") === true ? ",voucher_nummer" : "")).order("eingereiht_am", { ascending: false }).limit(2000);   // schonDaSpalten : M3 08.12 (AUS : "")
      if (error) return stand ? stand.karte : new Map();
      stand = { am: jetzt, karte: karteBauen(data) };
      melden(stand.karte);   // M10-L 06.12 (B2 T2) : les cartes abonnées (clé kraftstoff:lexoffice_status_frisch_1206 AN) ; AUS : personne n'est abonné
      return stand.karte;
    } catch { return stand ? stand.karte : new Map(); }
    finally { laufend = null; }
  })();
  return laufend;
}

/** QUI libère : comme la Prüfung et les portes Beleg (ablehnen / teilannahme) — le droit d'écrire « Kraftstoff » ET
 *  kraftstoff.bearbeiten : Kraftstoff-Manager, Geschäftsführung, Administrator. Le serveur juge à nouveau (42501). */
export function darfFreigeben(rolle, schreibRechte = null) {
  return darfSchreiben("kraftstoff", rolle, schreibRechte) && rechtOderStandard("kraftstoff.bearbeiten", rolle, ["master", "chefin", "kraftstoff"]);
}

/** Le texte de la confirmation : montant, date du Beleg, nombre de pièces — jamais un identifiant. */
export function freigabeText(z) {
  const n = Array.isArray(z && z.datei_ids) ? z.datei_ids.length : 0;
  const betrag = z && z.betrag_aktuell != null && Number.isFinite(Number(z.betrag_aktuell)) ? euro(Number(z.betrag_aktuell)) : "—";   // M9 (03.12) : illisible → « — », jamais « 0,00 € »
  const d = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((z && z.beleg_datum) || ""));
  const datum = d ? `${d[3]}.${d[2]}.${d[1]}` : "—";
  return `${betrag} · Belegdatum ${datum} · ${n} ${n === 1 ? "Anhang" : "Anhänge"}`;
}

/** Les champs modifiables (décision de la propriétaire) : ce qui n'alimente QUE le payload Lexoffice. Mêmes règles que
 *  le serveur (22023) : Bezeichnung 1–80 caractères, une ligne ; Betrag > 0, ≤ 5000, 2 décimales. */
export function betragLesen(text) {
  const t = String(text == null ? "" : text).trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const n = Number(t);
  return n > 0 && n <= 5000 ? n : null;
}
export function bezeichnungFehler(text) {
  const t = String(text == null ? "" : text);
  if (/[\r\n]/.test(t) || t.trim().length < 1 || t.trim().length > 80) return "Bezeichnung: 1 bis 80 Zeichen, eine Zeile";
  return null;
}
export function betragFehler(text) {
  return betragLesen(text) == null ? "Betrag: größer als 0, höchstens 5000, höchstens 2 Nachkommastellen" : null;
}
/** Les valeurs par défaut d'une unité : la Bezeichnung posée, sinon le nom de la Tankanfrage (lu côté client) ; le
 *  Betrag posé, sinon le montant geprüft. */
export function vorgaben(z, name = "") {
  const betrag = z && z.betrag_manuell != null ? z.betrag_manuell : z && z.betrag_aktuell;
  return { bezeichnung: (z && z.bezeichnung) || String(name || ""),
    betrag: betrag == null ? "" : Number(betrag).toFixed(2).replace(".", ",") };
}
/** Ce qui part au serveur : seulement ce qui diffère des défauts (null = inchangé). */
export function aenderungFuer(z, name, { bezeichnung, betrag }) {
  const v = vorgaben(z, name);
  const b = betragLesen(betrag);
  return { bezeichnung: String(bezeichnung).trim() !== v.bezeichnung.trim() ? String(bezeichnung).trim() : null,
    betrag: b != null && b !== betragLesen(v.betrag) ? b : null };
}
/** Modifiable : pas encore libérée, ou en erreur AVANT la création du voucher. */
export function bearbeitbar(z) {
  return !!z && !z.zurueckgezogen_am && !imBail(z) && (z.status === "wartet_freigabe" || z.status === "trocken"
    || (z.status === "fehler" && !z.lexoffice_voucher_id)
    || (z.status === "aufgegeben" && !z.lexoffice_voucher_id && korrigierbar(z.letzter_fehler)));
}
/** Le worker tient la ligne (bail) : ni correction ni reprise (le serveur refuse aussi, 55000 — revue M3, D5). */
export function imBail(z, jetzt = Date.now()) { return !!(z && z.lease_bis && Date.parse(z.lease_bis) > jetzt); }
/** La cause d'un abandon se corrige-t-elle par le contenu ? Miroir de kraftstoff_lexoffice_korrigierbar (005140). */
export function korrigierbar(fehler) {
  return /^(daten:(name_fehlt|betrag_ungueltig)$|datei:|voucher:(400|406|422):)/.test(String(fehler || ""));   // N3 : datum_ungueltig retiré (005150)
}
/** N3 (005150) : ce qu'une re-Freigabe reprend — le contenu corrigeable, ou un abandon après des échecs passagers. */
export function erneutMoeglich(fehler) {
  const f = String(fehler || "");
  return korrigierbar(f) || /^(voucher|datei|suche):(zeit$|netz:|401:|403:|408:|429:|5[0-9][0-9]:)/.test(f)
    || f === "lauf:abgebrochen" || f === "ergebnis:unvollstaendig";
}
/** La reprise explicite (D4) : un Testlauf (trocken), ou un abandon dont la cause se corrige. */
export function erneutFreigebbar(z) {
  return !!z && !z.zurueckgezogen_am && !imBail(z) && (z.status === "trocken" || (z.status === "aufgegeben" && erneutMoeglich(z.letzter_fehler)));
}
/** 24.12 (20261224013600) : abandonné pendant le contrôle, pour une cause que la re-Freigabe ne reprend pas. La ligne redevient « bereit »,
 *  rien ne part. Miroir de kraftstoff_lexoffice_wieder_bereit ; « suche:mehrdeutig » (plusieurs Belege là-bas) reste à voir dans Lexoffice. */
export function wiederBereitMoeglich(z) {
  const f = String((z && z.letzter_fehler) || "");
  return !!z && z.status === "aufgegeben" && !z.zurueckgezogen_am && !z.lexoffice_voucher_id && !imBail(z) && !erneutMoeglich(f)
    && /^suche:(umfang$|antwort$|4[0-9][0-9]:)/.test(f);
}
/** Le nom par défaut, dans l'ordre du serveur (kraftstoff_lexoffice_name, D7) : Anfrage.name → fiche Mitarbeiter → maName. */
export function lexofficeName(a, mitarbeiter = []) {
  const s = (x) => (typeof x === "string" ? x.trim() : "");
  if (!a) return "";
  if (s(a.name)) return s(a.name);
  const maId = a.maId || (a.transaktion && a.transaktion.maId) || (a.beleg && a.beleg.maId) || null;
  const m = maId != null ? (mitarbeiter || []).find((x) => x && String(x.id) === String(maId)) : null;
  if (m && typeof m.name === "string" && m.name) return m.name;
  return s(a.maName);
}

/** La Freigabe (avec, facultatives, Bezeichnung et Betrag — une seule porte, atomique), puis le cache prend l'état. */
export async function lexofficeFreigeben(belegId, teilId = null, { bezeichnung = null, betrag = null } = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_freigeben", { p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag });
  if (error) throw new Error(error.message || "Freigabe abgelehnt");
  if (stand && data && data.status) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: data.status } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** La reprise explicite (D4, kraftstoff_lexoffice_erneut_freigeben) : mêmes droits, même clé ; valeurs facultatives. */
export async function lexofficeErneutFreigeben(belegId, teilId = null, { bezeichnung = null, betrag = null } = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_erneut_freigeben", { p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag });
  if (error) throw new Error(error.message || "Freigabe abgelehnt");
  if (stand && data && data.status) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: data.status, letzter_fehler: null } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** « Wieder bereit machen » : la ligne attend de nouveau la Freigabe ; aucun envoi. */
export async function lexofficeWiederBereit(belegId, teilId = null) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_wieder_bereit", { p_beleg_id: belegId, p_teil_id: teilId });
  if (error) throw new Error(error.message || "Nicht möglich");
  if (stand && data && data.status) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: data.status, letzter_fehler: null, versuche: 0 } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** Corriger Bezeichnung / Betrag d'une unité en erreur (pas encore de voucher) ; le cache prend les valeurs. */
export async function lexofficeBearbeiten(belegId, teilId = null, { bezeichnung = null, betrag = null } = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_bearbeiten", { p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag });
  if (error) throw new Error(error.message || "Änderung abgelehnt");
  if (stand && data) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, bezeichnung: data.bezeichnung, betrag_manuell: data.betrag_manuell } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** Banc seulement : oublie le cache. */
export function lexofficeCacheLeeren() { stand = null; laufend = null; }

// ============================================================
//  M10-L (06.12.2026) · mission 21 point 5 (audit des circuits B2, T2) — LE CACHE DE 60 s N'ÉTAIT JAMAIS INVALIDÉ.
//  Clé CLIENT kraftstoff:lexoffice_status_frisch_1206 (AUS = rien de ce qui suit n'est appelé : le cache d'hier, lu au
//  montage, une lecture par minute au plus). AN :
//   · un Beleg qui CHANGE (Prüfung, Teilannahme, réouverture, refus, ersetzen — ici ou chez un autre poste : la carte
//     reçoit le Beleg du KV) rend le cache périmé : une relecture, partagée par toutes les cartes abonnées. La ligne de
//     suivi naît au serveur dans la transaction de l'écriture du KV (trg_95 → trg_96) : elle est là quand le Beleg
//     revient changé. « Wartet auf Freigabe » paraît donc après la Prüfung ;
//   · après Freigabe / reprise / correction : relecture (Betrag et Bezeichnung saisis → « Betrag weicht ab ») ;
//   · tant qu'une unité est EN ROUTE (wartet hors Testlauf, ou tenue par le worker) : relecture au plus une fois par
//     minute, tant que la carte est montée → « wird gesendet » devient « an Lexoffice gesendet » sans remontage.
//  Fiche : docs/schalter/kraftstoff-lexoffice-status-frisch-1206.md
// ============================================================
export const LEXOFFICE_FRISCH_SCHALTER = "kraftstoff:lexoffice_status_frisch_1206";
export const LEXOFFICE_FRISCH_MS = FRISCH_MS;
export function lexofficeFrischAn() { try { return schalterAn(LEXOFFICE_FRISCH_SCHALTER) === true; } catch { return false; } }

const abonnenten = new Set();
aufTabellen(/^(kraftstoff_lexoffice_belege|geld_lexoffice_einspruch)$/, () => { if (stand) lexofficeVeraltet().catch(() => { /* la carte lue reste */ }); });   // 26.12.2026 (echtzeit:tabellen_1226) : une Freigabe faite ailleurs ; rien si rien n'est encore lu
function melden(karte) { for (const fn of [...abonnenten]) { try { fn(karte); } catch { /* une carte démontée ne gêne pas les autres */ } } }
/** S'abonner aux relectures ; rend la fonction de désabonnement. */
export function lexofficeAbonnieren(fn) {
  if (typeof fn !== "function") return () => {};
  abonnenten.add(fn);
  return () => { abonnenten.delete(fn); };
}

/** Le cache est périmé : une relecture (après celle en cours, qui peut précéder l'écriture), les abonnés la reçoivent. */
export function lexofficeVeraltet() {
  const neu = () => { if (stand) stand = { ...stand, am: -Infinity }; return lexofficeZeilenLaden(); };
  return laufend ? laufend.then(neu, neu) : neu();
}

/** Ce qui, dans un Beleg, peut changer sa ligne de suivi au serveur — le Beleg entier, tel que le KV le rend. */
export function lexofficeSignatur(beleg) {
  if (!beleg || typeof beleg !== "object") return "";
  try { return JSON.stringify(beleg); } catch { return ""; }
}
const gesehen = new Map();   // belegId → la dernière signature vue par une carte (survit au remontage : Prüfung = autre phase)
/** Vrai si le Beleg a changé depuis la dernière fois qu'une carte l'a vu (la première vue : faux) ; retient la signature. */
export function lexofficeGesehen(belegId, signatur) {
  if (belegId == null) return false;
  const vorher = gesehen.get(belegId);
  gesehen.set(belegId, signatur);
  return vorher !== undefined && vorher !== signatur;
}

/** Une unité est en route vers Lexoffice : la carte relit tant qu'elle est montée. */
export function lexofficeUnterwegs(zeilen, jetzt = Date.now()) {
  return (zeilen || []).some((z) => !!z && ((z.status === "wartet" && !z.trocken_am) || imBail(z, jetzt)));
}

/** Banc seulement : oublie abonnés et signatures. */
export function lexofficeFrischLeeren() { abonnenten.clear(); gesehen.clear(); }

// ============================================================
//  M3 (08.12.2026, 2e passage) — « l'envoi à Lexoffice écrit "wird gesendet" mais ça ne marche pas ? ». Vérifié en prod :
//  le serveur envoie (cron toutes les 5 min : ligne freigegeben 11:28Z, gesendet 11:30:06Z, voucher créé chez Lexware).
//  C'était l'ÉCRAN : sans kraftstoff:lexoffice_status_frisch_1206 (AUS), la carte lit le cache au montage et ne le relit
//  plus ; après la Freigabe, la pastille garde « wird gesendet » pour toujours.
//  Clé CLIENT kraftstoff:lexoffice_status_frisch_1208 (défaut AUS) — allumée AUSSI par kraftstoff:beleg_zuschneiden_1208
//  (le circuit Zuschnitt → Freigabe → Versand, AN en prod). Les deux AUS : rien de ce qui suit n'est appelé (l'écran
//  d'hier, la lecture d'hier à l'octet). AN :
//   · la lecture prend aussi freigegeben_am, gesendet_am, naechster_versuch, versuche ;
//   · après la Freigabe : « Freigegeben — wartet auf Versand (alle 5 Min.), ca. HH:MM » (le prochain passage du cron) ;
//     tenue par le worker : « Wird gerade an Lexoffice gesendet … » ; puis « an Lexoffice gesendet ✓ (HH:MM) » ;
//   · relecture toutes les 20 s tant qu'une unité est en route (wartet, bail, fehler) — UNE pour toute la page, rien
//     quand l'onglet est caché — et au retour sur l'onglet (focus / visibilitychange), au montage de la carte ;
//   · fehler / aufgegeben : le motif en clair (letzter_fehler traduit, code entre parenthèses), le prochain essai.
//  Fiche : docs/schalter/kraftstoff-lexoffice-status-frisch-1208.md
// ============================================================
export const LEXOFFICE_VERSAND_SCHALTER = "kraftstoff:lexoffice_status_frisch_1208";
const ZUSCHNITT_SCHALTER_1208 = "kraftstoff:beleg_zuschneiden_1208";   // = BELEG_ZUSCHNITT_SCHALTER (belegZuschnitt.js), sans l'importer ici
export function lexofficeVersandAn() {
  try { return schalterAn(LEXOFFICE_VERSAND_SCHALTER) === true || schalterAn(ZUSCHNITT_SCHALTER_1208) === true; } catch { return false; }
}
const VERSAND_SPALTEN = ",freigegeben_am,gesendet_am,naechster_versuch,versuche";
export const VERSAND_TAKT_MS = 20_000;
export const CRON_MINUTEN = 5;
const ABSTAND_MS = 4_000;   // focus + visibilitychange arrivent ensemble : une relecture

const zeit = (v) => { const t = Date.parse(v || ""); return Number.isFinite(t) ? t : null; };
/** Le prochain passage du cron (toutes les CRON_MINUTEN, sur l'horloge) au plus tôt après la Freigabe / le prochain
 *  essai prévu / maintenant. */
export function naechsterLauf(z, jetzt = Date.now()) {
  const takt = CRON_MINUTEN * 60_000;
  const ab = Math.max(jetzt, zeit(z && z.naechster_versuch) || 0, zeit(z && z.freigegeben_am) || 0);
  return Math.ceil(ab / takt) * takt;
}
const uhr = (ms) => tsLabel(new Date(ms).toISOString());

const KLARTEXT = [
  [/^datei:fehlt/, "Beleg-Datei fehlt"],
  [/^datei:nicht_lesbar/, "Beleg-Datei gerade nicht lesbar"],
  [/^datei:nicht_zugeschnitten/, "Beleg ist noch nicht zugeschnitten, nicht gesendet"],
  [/^datei:typ/, "Dateityp wird von Lexoffice nicht angenommen"],
  [/^datei:zu_gross/, "Datei zu groß für Lexoffice (höchstens 5 MB)"],
  [/^daten:name_fehlt/, "Der Name der Person fehlt"],
  [/^daten:betrag_ungueltig/, "Betrag ungültig"],
  [/^daten:/, "Die Angaben zum Beleg sind unvollständig"],
  [/^[a-z]+:(401|403):/, "Lexoffice nimmt den API-Schlüssel nicht an. Ein Administrator hinterlegt ihn im Reiter Lexoffice unter Werkzeuge"],
  // 24.12 : après la création, seule la pièce manque ; pendant la création, la réponse a pu se perdre (le prochain essai cherche le numéro d'abord)
  [/^datei:(netz:|zeit$|408:|429:|5\d\d:)/, "Der Beleg ist in Lexoffice angelegt, der Anhang fehlt noch"],
  [/^datei:\d{3}:/, "Der Beleg ist in Lexoffice angelegt, aber Lexoffice lehnt den Anhang ab"],
  [/^voucher:(netz:|zeit$|408:|5\d\d:)/, "Lexoffice hat nicht geantwortet. Vor dem nächsten Versuch wird geprüft, ob der Beleg schon angekommen ist"],
  [/^[a-z]+:429:/, "Lexoffice: zu viele Anfragen"],
  [/^suche:(zeit$|408:|netz:|5\d\d:)/, "Lexoffice war bei der Prüfung nicht erreichbar, nichts wurde gesendet"],
  [/^suche:mehrdeutig/, "Mehrere passende Belege in Lexoffice gefunden"],
  [/^suche:/, "Die Prüfung, ob der Beleg schon in Lexoffice liegt, ging nicht. Nichts wurde gesendet"],
  [/^voucher:\d{3}:/, "Lexoffice lehnt den Beleg ab. Bitte die Angaben prüfen"],
  [/^lauf:abgebrochen/, "Versand abgebrochen"],
  [/^ergebnis:unvollstaendig/, "Versand unvollständig"],
];
/** letzter_fehler → une phrase du bureau ; null = rien. Le code du serveur n'y est plus (24.12) : il reste sur la ligne, et l'onglet
 *  Lexoffice le porte en infobulle pour le support (lxDetails). */
export function fehlerKlartext(code) {
  const c = String(code == null ? "" : code).trim();
  if (!c) return null;
  const t = KLARTEXT.find(([re]) => re.test(c));
  return t ? t[1] : "Unbekannter Fehler. Bitte in Lexoffice prüfen, ob der Beleg dort liegt";
}

/** lexofficeAnzeige + le temps du Versand et le motif d'une erreur (clé AN seulement). Pure (jetzt injectable). */
export function lexofficeVersandAnzeige(z, jetzt = Date.now()) {
  const a = lexofficeAnzeige(z);
  if (!a) return a;
  if (z.adoptiert_am && z.status !== "fehler" && z.status !== "aufgegeben") return a;   // « In Lexoffice vorgefunden » : tel quel
  if (z.status === "wartet" && !z.trocken_am) {
    if (imBail(z, jetzt)) return { ...a, text: "Wird gerade an Lexoffice gesendet …", versand: "laeuft" };
    return { ...a, text: "Freigegeben — wartet auf Versand (alle 5 Min.), ca. " + uhr(naechsterLauf(z, jetzt)), versand: "wartet" };
  }
  if (z.status === "gesendet") return { ...a, text: "an Lexoffice gesendet ✓" + (zeit(z.gesendet_am) ? " (" + tsLabel(z.gesendet_am) + ")" : ""), versand: "gesendet" };
  if (z.status === "fehler")
    return { ...a, text: "Fehler, wird wiederholt" + (imBail(z, jetzt) ? " — läuft gerade" : " — nächster Versuch ca. " + uhr(naechsterLauf(z, jetzt))),
      grund: fehlerKlartext(z.letzter_fehler), versand: "fehler" };
  if (z.status === "aufgegeben") return { ...a, grund: fehlerKlartext(z.letzter_fehler), versand: "aufgegeben" };
  return a;
}

/** Une unité dont l'état peut encore changer sans geste humain : la page relit. */
export function lexofficeVersandOffen(zeilen, jetzt = Date.now()) {
  return (zeilen || []).some((z) => !!z && ((z.status === "wartet" && !z.trocken_am) || z.status === "fehler" || imBail(z, jetzt)));
}

let erzwungenAm = -Infinity;
/** Relecture forcée, partagée : une en cours sert tout le monde ; au plus une toutes les ABSTAND_MS. */
export function lexofficeVersandAuffrischen({ jetzt = Date.now(), abstand = ABSTAND_MS } = {}) {
  if (laufend) return laufend;
  if (stand && jetzt - erzwungenAm < abstand) return Promise.resolve(stand.karte);
  erzwungenAm = jetzt;
  if (stand) stand = { ...stand, am: -Infinity };
  return lexofficeZeilenLaden({ jetzt });
}

const versandBeobachter = new Set();
let versandUhr = null;
const verborgen = () => typeof document !== "undefined" && !!document.hidden;
/** Une carte dont une unité est en route s'inscrit ; UNE minuterie (VERSAND_TAKT_MS) pour toute la page. */
export function lexofficeVersandBeobachten(wer) {
  const t = wer || {};
  versandBeobachter.add(t);
  if (!versandUhr && typeof setInterval === "function")
    versandUhr = setInterval(() => { if (!verborgen()) lexofficeVersandAuffrischen().catch(() => {}); }, VERSAND_TAKT_MS);
  return () => {
    versandBeobachter.delete(t);
    if (!versandBeobachter.size && versandUhr) { clearInterval(versandUhr); versandUhr = null; }
  };
}
let fokusZahl = 0;
const fokusRuf = () => { if (!verborgen()) lexofficeVersandAuffrischen().catch(() => {}); };
/** Retour sur l'onglet / la fenêtre : une relecture (compteur : un seul écouteur pour toutes les cartes). */
export function lexofficeFokusBeobachten() {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  if (fokusZahl++ === 0) { window.addEventListener("focus", fokusRuf); document.addEventListener("visibilitychange", fokusRuf); }
  let weg = false;
  return () => {
    if (weg) return; weg = true;
    if (--fokusZahl === 0) { window.removeEventListener("focus", fokusRuf); document.removeEventListener("visibilitychange", fokusRuf); }
  };
}
/** Banc seulement. */
export function lexofficeVersandLeeren() {
  erzwungenAm = -Infinity; versandBeobachter.clear();
  if (versandUhr) { clearInterval(versandUhr); versandUhr = null; }
}

// ============================================================
//  M3 (08.12.2026) — « les Tankbeleg qui sont déjà dans Lexoffice doivent être signalés dans l'app ».
//  Clé kraftstoff:lexoffice_schon_da_1208 (CLIENT ET SERVEUR : migration 20261208032000, edge lexoffice-tankbeleg).
//  AUS : rien de ce qui suit n'est appelé — la lecture (schonDaSpalten = "") et l'écran d'hier, à l'octet. AN :
//   · une unité ENVOYÉE (status gesendet, ou un voucher posé) : la pastille verte « In Lexoffice ✓ (TB-…, JJ.MM.AAAA) »
//     (date d'envoi, Berlin ; sinon la date du Beleg) remplace tout bouton de Freigabe ; la reprise explicite (« Erneut »)
//     d'une unité qui a déjà un voucher avertit « bereits in Lexoffice » ;
//   · « bereits_in_lexoffice » (la fonction de bord a trouvé le même montant à ±1 jour, rien créé) : « Bereits in
//     Lexoffice (Nr …) — nicht erneut gesendet », actions « Doch senden » (kraftstoff_lexoffice_doch_senden) et « Als
//     erledigt markieren » (kraftstoff_lexoffice_erledigt) ; erledigt → vert ;
//   · Abgleich à blanc sans résultat : « Mit Lexoffice abgeglichen: nicht vorhanden (HH:MM) ».
//  Fiche : docs/schalter/kraftstoff-lexoffice-schon-da-1208.md
// ============================================================
export const LEXOFFICE_SCHON_DA_SCHALTER = "kraftstoff:lexoffice_schon_da_1208";
export function lexofficeSchonDaAn() { try { return schalterAn(LEXOFFICE_SCHON_DA_SCHALTER) === true; } catch { return false; } }
const SCHON_DA_SPALTEN = ",voucher_nummer,schon_da_voucher_id,schon_da_nummer,schon_da_datum,schon_da_betrag,schon_da_name_gleich,schon_da_anzahl,schon_da_am,doch_senden,erledigt_am,abgleich_am,abgleich_treffer";
/** Les colonnes lues en plus sous la clé (AUS : rien) ; gesendet_am une seule fois (déjà là sous la clé Versand). */
export function schonDaSpalten() {
  if (!lexofficeSchonDaAn()) return "";
  return SCHON_DA_SPALTEN + (lexofficeVersandAn() ? "" : ",gesendet_am");
}

const datumIso = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const TAG_BERLIN = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }); } catch { return null; } })();
/** Un horodatage → le jour de Berlin « JJ.MM.AAAA » ; null si illisible. */
export function tagBerlin(ts) {
  const t = Date.parse(ts || "");
  if (!Number.isFinite(t) || !TAG_BERLIN) return null;
  return TAG_BERLIN.format(new Date(t));
}
/** L'unité est dans Lexoffice par l'app : envoyée, ou un voucher posé (même si une pièce reste à monter). */
export function imLexoffice(z) { return !!z && (z.status === "gesendet" || !!z.lexoffice_voucher_id); }
/** « In Lexoffice ✓ (TB-…, JJ.MM.AAAA) ». */
export function imLexofficeText(z) {
  const teile = [z && z.voucher_nummer ? String(z.voucher_nummer) : null, tagBerlin(z && z.gesendet_am) || datumIso(z && z.beleg_datum)].filter(Boolean);
  return "In Lexoffice ✓" + (teile.length ? " (" + teile.join(", ") + ")" : "");
}
/** « Bereits in Lexoffice (Nr … · JJ.MM.AAAA · 0,00 €) — nicht erneut gesendet » (erledigt : « — als erledigt markiert ✓ »). */
export function schonDaText(z) {
  const betrag = z && z.schon_da_betrag != null && Number.isFinite(Number(z.schon_da_betrag)) ? euro(Number(z.schon_da_betrag)) : null;
  const teile = [z && z.schon_da_nummer ? "Nr " + z.schon_da_nummer : "ohne Nummer", datumIso(z && z.schon_da_datum), betrag].filter(Boolean);
  return "Bereits in Lexoffice (" + teile.join(" · ") + ") — " + (z && z.erledigt_am ? "als erledigt markiert ✓" : "nicht erneut gesendet");
}
/** « Doch senden » / « Als erledigt markieren » possibles (le serveur juge à nouveau, 55000). */
export function schonDaOffen(z) {
  return !!z && z.status === "bereits_in_lexoffice" && !z.erledigt_am && !z.zurueckgezogen_am && !imBail(z);
}
const ABGLEICHBAR = new Set(["wartet_freigabe", "trocken", "wartet", "fehler"]);
/** L'affichage sous la clé : `basis` = lexofficeAnzeige ou lexofficeVersandAnzeige (selon la clé Versand). Pure. */
export function lexofficeSchonDaAnzeige(z, basis = lexofficeAnzeige, jetzt = Date.now()) {
  if (!z || typeof z !== "object") return null;
  if (z.status === "bereits_in_lexoffice") {
    const n = Number(z.schon_da_anzahl || 0);
    return { text: schonDaText(z), farbe: z.erledigt_am ? "gruen" : "orange", abweichung: null, geaendert: null,
      zurueckgezogen: z.zurueckgezogen_am ? "Nicht mehr angenommen — in Lexoffice prüfen" : null, schonDa: true,
      mehrere: n > 1 ? n + " passende Belege in Lexoffice" : null };
  }
  const a = basis(z, jetzt);
  if (!a) return a;
  if (imLexoffice(z)) {
    const hinweis = z.doch_senden ? "Trotz Treffer in Lexoffice gesendet" : null;
    // envoyée par l'app, rien à vérifier : LA pastille verte (le texte d'avant est remplacé)
    if (z.status === "gesendet" && !z.adoptiert_am) return { ...a, text: imLexofficeText(z), farbe: "gruen", imLexoffice: true, hinweis };
    // un voucher existe mais il reste à vérifier ou à finir : l'état d'avant, et la pastille à côté
    return { ...a, imLexofficeChip: imLexofficeText(z), hinweis };
  }
  // 24.12 : après un envoi tenté, « noch nicht in Lexoffice » n'est plus su (la réponse a pu se perdre) — la phrase se tait
  if (z.abgleich_am && z.abgleich_treffer === false && !z.post_versucht && ABGLEICHBAR.has(z.status))
    return { ...a, abgleich: schalterAn("hotfix:lexoffice_vorschau_1214") === true ? "Noch nicht in Lexoffice — wird beim Senden angelegt (geprüft " + tsLabel(z.abgleich_am) + ")" : "Mit Lexoffice abgeglichen: nicht vorhanden (" + tsLabel(z.abgleich_am) + ")" };   /* AUTO-GELD 14.12 HOTFIX : la phrase claire sous la clé (AUS : celle d'hier) */
  return a;
}

async function schonDaRpc(name, belegId, teilId) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, { p_beleg_id: belegId, p_teil_id: teilId });
  if (error) throw new Error(error.message || "Nicht möglich");
  return data;
}
/** « Doch senden » : passer outre le Treffer — la ligne repart (wartet), la fonction de bord ne cherche plus. */
export async function lexofficeDochSenden(belegId, teilId = null) {
  const data = await schonDaRpc("kraftstoff_lexoffice_doch_senden", belegId, teilId);
  if (stand && data && data.status) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: data.status, doch_senden: true } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}
/** « Als erledigt markieren » : le Beleg est déjà chez Lexware ; rien ne partira. */
export async function lexofficeErledigt(belegId, teilId = null) {
  const data = await schonDaRpc("kraftstoff_lexoffice_erledigt", belegId, teilId);
  if (stand && data) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, erledigt_am: data.erledigt_am || new Date().toISOString() } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}
/** « Mit Lexoffice abgleichen » (Büro) : la fonction de bord compare À BLANC ; rend { status, offen }. */
export async function lexofficeAbgleichen() {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_abgleichen");
  if (error) throw new Error(error.message || "Abgleich nicht möglich");
  return data || {};
}
const ABGLEICH_TEXT = {
  aufgerufen: "Abgleich gestartet — das Ergebnis erscheint in etwa einer Minute an den Belegen. Es wird nichts gesendet.",
  nichts: "Keine wartenden Belege zum Abgleichen.",
  laeuft: "Ein Abgleich läuft bereits — bitte in zwei Minuten erneut.",
  url_fehlt: "Abgleich nicht eingerichtet (Adresse der Funktion fehlt).",
  pg_net_fehlt: "Abgleich nicht eingerichtet (pg_net fehlt).",
  schluessel_fehlt: "Abgleich nicht eingerichtet (Schlüssel der Funktion fehlt).",
  uhr_fehlt: "Abgleich nicht eingerichtet.",
};
/** La réponse de kraftstoff_lexoffice_abgleichen → une phrase. */
export function abgleichText(r) {
  const s = r && typeof r === "object" ? String(r.status || "") : "";
  const t = ABGLEICH_TEXT[s] || "Abgleich: " + (s || "unbekannt");
  return s === "aufgerufen" && Number(r.offen) > 0 ? t.replace("Abgleich gestartet", `Abgleich gestartet (${Number(r.offen)} ${Number(r.offen) === 1 ? "Beleg" : "Belege"})`) : t;
}
/** Les nombres du Leitstand : en Lexoffice par l'app, déjà là (à décider / erledigt), en attente. */
export function schonDaZaehlen(karte) {
  const z = { gesendet: 0, bereits: 0, erledigt: 0, wartend: 0 };
  for (const zeilen of karte ? karte.values() : []) for (const x of zeilen || []) {
    if (!x) continue;
    if (x.status === "bereits_in_lexoffice") { if (x.erledigt_am) z.erledigt += 1; else z.bereits += 1; }
    else if (imLexoffice(x)) z.gesendet += 1;
    else if (ABGLEICHBAR.has(x.status) && !x.zurueckgezogen_am) z.wartend += 1;
  }
  return z;
}

// ============================================================
//  M3 (08.12.2026) — « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit
//  refuser ». Clé kraftstoff:lexoffice_streng_1208 (CLIENT ET SERVEUR : migration 20261208033000, edge lexoffice-tankbeleg),
//  effective SEULEMENT avec kraftstoff:lexoffice_schon_da_1208. AUS : rien de ce qui suit n'est appelé (la Freigabe et
//  « Doch senden » d'hier). AN :
//   · « Freigabe bestätigen » (et la reprise d'une unité SANS voucher) demande d'abord, de façon synchrone, à la fonction
//     de bord (action « pruefen », jeton de l'utilisateur) si le même Beleg est déjà chez Lexware ; trouvé → REFUS
//     « Dieser Tankbeleg ist bereits in Lexoffice (Nr …, Datum, Betrag) — nicht gesendet » (la ligne passe
//     bereits_in_lexoffice) ; Lexware injoignable, réponse illisible, délai → REFUS « Prüfung bei Lexoffice nicht möglich —
//     später erneut ». JAMAIS une Freigabe non vérifiée ;
//   · « Doch senden » disparaît (le serveur le refuse aussi, 55000) ; « Als erledigt markieren » reste.
//  Fiche : docs/schalter/kraftstoff-lexoffice-streng-1208.md
// ============================================================
export const LEXOFFICE_STRENG_SCHALTER = "kraftstoff:lexoffice_streng_1208";
export function lexofficeStrengAn() { try { return lexofficeSchonDaAn() && schalterAn(LEXOFFICE_STRENG_SCHALTER) === true; } catch { return false; } }
export const STRENG_FRIST_MS = 30_000;
export const STRENG_NICHT_MOEGLICH = "Prüfung bei Lexoffice nicht möglich — später erneut. Nicht gesendet.";
/** La vérification précède-t-elle cette confirmation ? (une Freigabe, ou une reprise SANS voucher : rien ne sera créé sinon) */
export function strengPruefungNoetig(z) {
  return !!z && !z.lexoffice_voucher_id && (z.status === "wartet_freigabe" || erneutFreigebbar(z));
}
/** « Dieser Tankbeleg ist bereits in Lexoffice (Nr …, JJ.MM.AAAA, 0,00 €) — nicht gesendet ». */
export function strengSchonDaText(t) {
  const betrag = t && t.betrag != null && Number.isFinite(Number(t.betrag)) ? euro(Number(t.betrag)) : null;
  const teile = [t && t.nummer ? "Nr " + t.nummer : "ohne Nummer", datumIso(t && t.datum), betrag].filter(Boolean);
  return "Dieser Tankbeleg ist bereits in Lexoffice (" + teile.join(", ") + ") — nicht gesendet";
}
/** La réponse de la fonction de bord (data, ou le statut HTTP d'un refus) → { ok } ou { ok: false, text, treffer? }. Pure. */
export function strengAntwort(data, status = 200) {
  if (status === 403) return { ok: false, text: "Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) gibt an Lexoffice frei. Nicht gesendet." };
  if (status !== 200 || !data || typeof data !== "object") return { ok: false, text: STRENG_NICHT_MOEGLICH };
  if (data.schon_da === true) return { ok: false, text: strengSchonDaText(data), treffer: data };
  if (data.schon_da === false) return { ok: true };
  return { ok: false, text: STRENG_NICHT_MOEGLICH };
}
//  24.12 : la raison que le SERVEUR donne (corps de sa réponse), en mots simples — jamais une valeur, jamais la clé elle-même.
const STRENG_GRUND = Object.freeze({
  schluessel: "Lexoffice nimmt den API-Schlüssel nicht an (er fehlt, ist abgelaufen oder gesperrt). Ein Administrator hinterlegt ihn im Reiter Lexoffice unter Werkzeuge.",
  lexoffice: "Lexoffice antwortet gerade nicht.", aus: "Die Prüfung ist auf dem Server ausgeschaltet.",
  unbekannt: "Der Server kennt diesen Tankbeleg nicht. Bitte die Seite aktualisieren.",
  jwt_fehlt: "Die Anmeldung ist abgelaufen. Bitte neu anmelden.", jwt_ungueltig: "Die Anmeldung ist abgelaufen. Bitte neu anmelden.",
  zu_viele_anfragen: "Zu viele Prüfungen in kurzer Zeit. Bitte eine Minute warten.",
  lauf: "Auf dem Server ist ein Fehler aufgetreten.", auftrag: "Auf dem Server ist ein Fehler aufgetreten.", "env fehlt": "Auf dem Server ist ein Fehler aufgetreten.",
});
export const STRENG_OHNE_GRUND = "Der Server hat nicht geantwortet oder keinen Grund genannt. Bitte die Verbindung prüfen.";
/** Le corps d'un refus → sa raison, ou undefined si le serveur n'en donne pas (rien d'inventé). Pure. */
export function strengGrund(b) {
  if (!b || typeof b !== "object") return undefined;
  const k = b.fehler === "lexoffice" && b.klasse === "schluessel" ? "schluessel" : b.fehler;
  return typeof k === "string" && Object.hasOwn(STRENG_GRUND, k) ? STRENG_GRUND[k] : undefined;
}
/** L'appel synchrone (une unité) ; ne JETTE jamais : tout échec est un refus. Trouvé → le cache prend « bereits ». */
export async function lexofficeVorabPruefen(belegId, teilId = null, { betrag = null, frist = STRENG_FRIST_MS, vorab = false } = {}) {
  let r;
  try {
    const { supabase } = await import("../../supabase.js");
    let uhr = null;
    const zeit = new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error("zeit")), frist); });
    let res;
    try {
      res = await Promise.race([supabase.functions.invoke("lexoffice-tankbeleg",
        { body: { aktion: "pruefen", beleg_id: belegId, teil_id: teilId || null, ...(betrag != null ? { betrag } : {}), ...(vorab ? { vorab: true } : {}) } }), zeit]);
    } finally { clearTimeout(uhr); }
    const { data, error } = res || {};
    const status = error ? Number((error.context && error.context.status) || 0) : 200;
    r = strengAntwort(error ? null : data, status);
    if (error && !r.ok && status !== 403 && typeof error.context?.json === "function") {   // 24.12 : la raison du serveur, si son corps se lit
      const g = strengGrund(await Promise.race([error.context.json().catch(() => null), new Promise((x) => setTimeout(x, 2000, null))]));
      if (g) r = { ...r, grund: g };
    }
  } catch { r = { ok: false, text: STRENG_NICHT_MOEGLICH }; }
  if (r.treffer && stand) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const t = r.treffer;
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: "bereits_in_lexoffice", schon_da_nummer: t.nummer || null,
        schon_da_datum: t.datum || null, schon_da_betrag: t.betrag || null, schon_da_anzahl: t.anzahl || 1, erledigt_am: null } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return r;
}

// ------------------------------------------------------------
//  M3 08.12 streng, 2e ordre de la propriétaire : « la Prüfung Lexoffice doit se faire EN AMONT, et lorsqu'un Beleg est
//  déjà dans Lexoffice il ne doit plus pouvoir être envoyé ». AN : dès qu'une unité en attente s'affiche (Leitstand,
//  Prüfung, après un Abgleich : chaque relecture), la vérification est faite d'avance — au plus UNE fois par unité tant que
//  rien ne change (client : id + aktualisiert_am ; serveur : abgleich_am ≥ aktualisiert_am, la fonction de bord n'appelle
//  alors pas Lexware), une demande toutes les 500 ms au plus (2 req/s). Trouvé → la pastille « Bereits in Lexoffice »
//  tout de suite, plus aucun bouton d'envoi. AUS : rien (strengSpalten = "", rien n'est planifié).
// ------------------------------------------------------------
export function strengSpalten() { return lexofficeStrengAn() ? ",aktualisiert_am" : ""; }
const VORAB_STATUS = new Set(["wartet_freigabe", "trocken", "wartet", "fehler"]);
/** L'unité attend-elle sa vérification d'avance ? (miroir de kraftstoff_lexoffice_vorab_holen) */
export function vorabNoetig(z, jetzt = Date.now()) {
  if (!z || !VORAB_STATUS.has(z.status) || z.lexoffice_voucher_id || z.post_versucht || z.zurueckgezogen_am || z.doch_senden || imBail(z, jetzt)) return false;
  if (!z.abgleich_am) return true;
  const a = Date.parse(z.abgleich_am); const u = Date.parse(z.aktualisiert_am || "");
  return Number.isFinite(a) && Number.isFinite(u) && a < u;
}
/** Déjà dans Lexoffice : jamais (ré)envoyée sous la clé. */
export function strengGesperrt(z) { return !!z && (z.status === "bereits_in_lexoffice" || z.status === "gesendet"); }
export const VORAB_ABSTAND_MS = 500;
const vorabGesehen = new Set();
let vorabKette = Promise.resolve();
let vorabLetzt = -Infinity;
/** Met en file les unités à vérifier d'avance ; `nachher(r)` après un Treffer (la carte a pris « bereits »). Rend le
 *  nombre mis en file. Une erreur (Lexoffice injoignable) ne marque rien : la Freigabe vérifiera de toute façon. */
export function lexofficeVorabPlanen(zeilen, nachher = null, { warte = (ms) => new Promise((r) => setTimeout(r, ms)), jetzt = () => Date.now() } = {}) {
  if (!lexofficeStrengAn()) return 0;
  let n = 0;
  for (const z of zeilen || []) {
    if (!vorabNoetig(z, jetzt())) continue;
    const k = String(z.id != null ? z.id : z.beleg_id + "/" + (z.teil_id || "")) + "|" + String(z.aktualisiert_am || "");
    if (vorabGesehen.has(k)) continue;
    vorabGesehen.add(k); n += 1;
    vorabKette = vorabKette.then(async () => {
      const w = vorabLetzt + VORAB_ABSTAND_MS - jetzt();
      if (w > 0) await warte(w);
      vorabLetzt = jetzt();
      const r = await lexofficeVorabPruefen(z.beleg_id, z.teil_id || null, { vorab: true });
      if (r.treffer && nachher) nachher(r);
    }).catch(() => {});
  }
  return n;
}
/** Banc : attendre la file / l'oublier. */
export function lexofficeVorabFertig() { return vorabKette; }
export function lexofficeVorabLeeren() { vorabGesehen.clear(); vorabKette = Promise.resolve(); vorabLetzt = -Infinity; }
