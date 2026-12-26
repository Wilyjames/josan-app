// ============================================================
//  23.12.2026 — UNE LIGNE DE LA FILE RÉPOND : depuis quand, et que se passe-t-il si personne ne fait rien ?
//
//  Pur : ni React, ni réseau, ni horloge cachée (`jetzt` est donné). Aucune règle, aucune échéance n'est décidée ici :
//  la date vient de l'entrée, la gravité et le responsable viennent de la règle.
// ============================================================
import { berlinTag, berlinTageDiff } from "./dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le temps jusqu'à l'échéance, en mots. Sans date lisible : `null` — jamais « heute » par défaut. */
export function fristWorte(frist, jetzt = new Date()) {
  const roh = txt(frist);
  if (!/^\d{4}-\d{2}-\d{2}/.test(roh)) return null;
  const tag = roh.length === 10 ? roh : berlinTag(roh);
  const heute = berlinTag(jetzt);
  const n = tag && heute ? berlinTageDiff(heute, tag) : null;
  if (!Number.isFinite(n)) return null;
  const worte = n === 0 ? "heute" : n === 1 ? "morgen" : n === -1 ? "seit gestern"
    : n > 0 ? `in ${n} Tagen` : `seit ${-n} Tagen`;
  return { tage: n, vorbei: n < 0, worte };
}

/** Ce qui se passe si personne n'agit — une phrase par règle. « kann » là où l'app ne le sait pas avec certitude. */
export const FOLGE = Object.freeze({
  schicht_problem: "Die Schicht kann ausfallen oder ohne volle Besetzung laufen",
  schicht_unbestaetigt: "Niemand weiß, ob die Person kommt",
  ma_nicht_planbar: "Solange die Sperre gilt, lässt sich die Person nicht einplanen",
  einweisung_fehlt: "Die Person beginnt die Schicht ohne Einweisung",
  pflicht_vor_einsatz: "Am Einsatztag fehlt ein gültiger Nachweis; gesperrt ist die Person nur mit eingeschalteter Sperre",
  nachweis_laeuft_ab: "Der Nachweis gilt an diesen Schichten nicht mehr; gesperrt ist die Person nur mit eingeschalteter Sperre",
  fahrzeug_tuev_laeuft_ab: "Ohne gültigen TÜV darf das Fahrzeug nicht fahren",
  fuehrerschein_laeuft_ab: "Ohne gültigen Führerschein darf die Person nicht fahren",
  fahrzeug_bedarf: "Das Team kommt nicht zur Baustelle",
  fahrt_nach_planaenderung: "Die Fahrt passt nicht mehr zum Plan",
  unterkunft_fehlt: "Die Person hat keine Übernachtung",
  material_nicht_bereit: "Der Schicht kann Material fehlen",
  material_rueckgabe_ueberfaellig: "Das Material fehlt für die nächste Baustelle",
  bestand_niedrig: "Das Material kann ausgehen",
  abwesenheit_offen: "Der Plan rechnet weiter mit der Person",
  tausch_offen: "Der Plan bleibt, wie er ist",
  ln_fehlt: "Ohne Leistungsnachweis kann keine Rechnung raus",
  ln_abgelehnt: "Ohne angenommenen Leistungsnachweis kann keine Rechnung raus",
  ln_unterschrift_fehlt: "Ohne Unterschrift kann keine Rechnung raus",
  ln_korrektur_angefordert: "Ohne Korrektur kann keine Rechnung raus",
  ln_ruecklauf_zu_pruefen: "Ohne Freigabe kann keine Rechnung raus",
  ln_zuordnung_abweichung: "Die Stunden können bei der falschen Baustelle landen",
  ln_scan_ohne_zuordnung: "Der Leistungsnachweis zählt bei keiner Baustelle",
  ln_freigabe_ohne_empfaenger: "Der Kunde bekommt den Leistungsnachweis nicht",
  rechnung_fehlt: "Die Leistung bleibt unbezahlt",
  rechnung_ueberfaellig: "Das Geld fehlt weiter",
  stunden_ohne_lv: "Diese Stunden kann niemand abrechnen",
  nachtrag_wartet: "Die Mehrarbeit bleibt unbezahlt",
  lv_alarm: "Mehrstunden bleiben ohne Nachtrag unbezahlt",
  kraftstoff_offen: "Die Person wartet auf Antwort zum Tanken",
  beleg_fehlt: "Die Tankkosten bleiben ohne Beleg",
  lohn_ist_abweichung: "Der Lohn kann falsch werden",
  monat_nicht_abschliessbar: "Der Lohnmonat bleibt offen",
  aufgabe_ueberfaellig: "Die Aufgabe bleibt liegen",
  aufgabe_blockiert: "Die Aufgabe bleibt liegen",
  nk_frist_ueberschritten: "Der Mangel bleibt bestehen",
  nk_massnahme_fehlt: "Der Mangel bleibt bestehen",
  nk_wirksamkeit_offen: "Niemand weiß, ob die Korrektur gewirkt hat",
});
export const folgeVon = (e) => FOLGE[regelFuerKarte(e)] || "";

/** Un fait du serveur arrive avec un titre fixe : « läuft ab » est faux une fois l'échéance passée ; et l'événement
 *  « TÜV läuft ab — … » ne porte aucune date, donc « ist fällig » : vrai avant comme après. */
export function titelJetzt(e, jetzt = new Date()) {
  const t = txt(e && e.text);
  // C2 O5 (24.12.) : dans le fait du serveur, le nombre compte des Zusagen (une par personne et Schicht), pas des Schichten ; le titre le dit
  if (t === "Schicht nicht bestätigt" && e.zustandQuelle && e.anzahl > 1) return "Offene Zusagen";
  const f = fristWorte(e && e.frist, jetzt);
  if (f && f.vorbei) return t.replace("läuft ab", "ist abgelaufen");
  return !f && e && e.zustandQuelle === "ereignis" ? t.replace(/^TÜV läuft ab/, "TÜV ist fällig") : t;
}

/** La règle qui explique l'entrée. Un ÉVÉNEMENT du serveur n'en nomme pas : ses titres sont fixes, on les reconnaît.
 *  Une étape d'une chaîne (« netz ») appartient à sa chaîne : aucune règle ne parle pour elle. */
const EREIGNIS_REGEL = Object.freeze([[/^TÜV /, "fahrzeug_tuev_laeuft_ab"], [/^Führerschein/, "fuehrerschein_laeuft_ab"], [/^Nachweis /, "nachweis_laeuft_ab"]]);
export function regelFuerKarte(e) {
  const q = txt(e && e.zustandQuelle);
  if (!q || q === "kompass") return txt(e && e.regel);
  if (q === "assistent") return e.regel === "lv_waechter" ? "lv_alarm" : txt(e.regel);
  if (q !== "ereignis") return "";
  if (e.quelleRegel) return e.quelleRegel === "kette_schritt_wartet" ? "" : txt(e.quelleRegel);
  const m = EREIGNIS_REGEL.find(([re]) => re.test(txt(e.text)));
  return m ? m[1] : "";
}

/** Les noms d'une ligne courte : l'objet, la personne, le chantier — chacun une fois — puis le temps. */
export function namenMitZeit(e, jetzt = new Date()) {
  const x = e || {};
  const aus = [];
  for (const v of [...(Array.isArray(x.objekte) ? x.objekte : []), x.person, x.baustelle]) { const s = txt(v); if (s && !aus.includes(s)) aus.push(s); }
  const f = fristWorte(x.frist, jetzt);
  if (f) aus.push(f.worte);
  return aus;
}

/** D'où l'app le sait, quand l'entrée n'a pas sa pièce : l'origine d'un fait servi par le serveur, et depuis quand il est connu. */
const QUELLE_WORT = Object.freeze({ kompass: "Vom Zwilling gemessen", netz: "Schritt eines Ablaufs", ereignis: "Ereignis im Zwilling", assistent: "Vom Assistenten gefunden" });
export function woherWorte(e) {
  const wort = QUELLE_WORT[txt(e && e.zustandQuelle)];
  return wort ? { wort, zeit: (e.beleg && e.beleg.zeit) || null } : null;
}
