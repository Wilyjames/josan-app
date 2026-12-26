// ============================================================
//  Z1 · ÉTAPE 4 (13.12.2026) — LES 15 PROFILS BRANCHÉS (clé zwilling:profil_regelkreis_1213 ; concept ch. 3 et 11).
//
//  Chaque profil tient un maillon de la chaîne de l'heure ou une condition. Sa boucle : les objectifs de DÉPART du
//  chapitre 11 (valables tant que la propriétaire n'a rien réglé), l'Ist lu dans la file de décisions du profil (le
//  Kompass : aucune saisie), l'écart compté en heures (estimées, marquées « geschätzt ») quand c'est possible, sinon en
//  cas (« Fälle », condition de gestion), et trois actions au plus, triées par heures débloquées.
//  Pur : ni React, ni réseau. Aucune donnée de paie n'est lue : seuls le code de règle et le compte d'un fait comptent.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js"; import { MONAT_REGEL } from "../../zwillingNeu/kern/teilweise.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js"; import { nurSehenRang } from "../../../lib/nurSehen.js"; import { stundenVollstaendig, stundenOderNull } from "../../../lib/hotfixChiffresZwilling1215.js";   /* REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-10 ; AUS : la somme d'hier) */ import { zielMitZeitbefund } from "../../ln/zeitbefundLnRegel1214.js"; export { zielMitZeitbefund };   /* MANQUE n°282 (14.12) : concept:zeitbefund_ln_1214 (AUS : l'objectif d'hier, le même objet) */
const wahrheitSchalterAn = () => { try { return schalterAn("fix:stundenkette_wahrheit_1213") === true; } catch { return false; } };   // ligne 44

export const REGELKREIS_SCHALTER = "zwilling:profil_regelkreis_1213";
export function regelkreisAn() {
  try { return schalterAn(REGELKREIS_SCHALTER) === true; } catch { return false; }
}

/** S5 23.12 (josan:zwilling_eins_1223) : l'événement du serveur « Schicht ohne Besetzung » (ausfall) est aussi une Schicht non occupée. Sans lui, la boucle disait « 0 unbesetzte Schichten · erreicht » à côté de quatre. La ville le compte déjà (plan1222/profile/kreise.js). */
const gleichwie = (regel) => (regel === "ausfall" && zwillingEinsAn() ? "schicht_problem" : regel);
/** La chaîne de l'heure (ch. 3) et les conditions. */
export const GLIEDER = Object.freeze({
  bestellt: { nr: 1, name: "Bestellt" }, geplant: { nr: 2, name: "Geplant" }, bestaetigt: { nr: 3, name: "Bestätigt" },
  durchgefuehrt: { nr: 4, name: "Durchgeführt" }, nachgewiesen: { nr: 5, name: "Nachgewiesen" }, freigegeben: { nr: 6, name: "Freigegeben" },
  bilanz: { nr: 7, name: "Bilanz" },
});
export const BEDINGUNGEN = Object.freeze({
  person: "Person in Ordnung", einweisung: "Person eingewiesen", fahrzeug: "Fahrzeug und Fahrer", fahrt: "Fahrt",
  unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff", system: "System",
});

const z = (id, text, regeln = []) => Object.freeze({ id, text, regeln: Object.freeze(regeln) });
/** Les 15 boucles (valeurs de départ du chapitre 11, en allemand). `regeln` : les règles de la file qui mesurent l'objectif ;
 *  vide = l'app ne le mesure pas encore → « noch nicht messbar », jamais « erreicht ». */
export const PROFIL_REGELKREISE = Object.freeze({
  chefin: { rolle: "Regelt das Gesamtziel und entscheidet, was das Unternehmen bindet.", glied: null, bedingung: null, regler: true, ziele: [
    z("entscheidung_2t", "Keine Entscheidung länger als 2 Werktage offen (Urlaub, Vorschuss, Sonderfälle)", ["abwesenheit_offen", "tausch_offen", "lohn_abrechnung_ungesehen"]),
    z("lv_takt", "LV-Hüllen im Takt des Baufortschritts verbraucht", ["lv_alarm"]),
    z("kreise_gruen", "Alle Regelkreise grün oder mit laufender Aktion", ["aufgabe_ueberfaellig", "aufgabe_blockiert"]) ] },
  teamleiter: { rolle: "Hält die Organisation: Aufgaben, Ziele, Ablaufschritte.", glied: null, bedingung: null, ziele: [
    z("ablauf_frist", "Kein Ablaufschritt verspätet ohne Aktion", ["kette_schritt_wartet"]),
    z("blockiert_2t", "Keine Aufgabe länger als 2 Tage blockiert", ["aufgabe_blockiert", "aufgabe_ueberfaellig"]),
    z("ziele_zu", "Tages- und Wochenziele abgeschlossen (erreicht / verfehlt)") ] },
  master: { rolle: "Hält das System: Rechte, Konten, Daten, Einstellungen.", glied: null, bedingung: "system", ziele: [
    z("konto_akte", "Kein Konto ohne Personalakte, keine Dublette", ["dokument_auffaelligkeit"]),
    z("diagnose", "Keine wiederholten Fehler in der Diagnose"),
    z("schalter_fiche", "Jeder Schalter mit Beschreibung und Rückweg") ] },
  einsatzleiter: { rolle: "Besetzt jede Schicht mit der richtigen Person am richtigen Ort.", glied: "geplant", glieder: ["geplant", "bestaetigt", "durchgefuehrt"], ziele: [
    z("unbesetzt", "0 unbesetzte Schichten", ["schicht_problem", "ma_nicht_planbar"]),
    z("plan_bestaetigt", "Plan zwei Tage vor Wochenbeginn bestätigt", ["schicht_unbestaetigt"]),
    z("abwesenheit_tag", "Jede Abwesenheit am selben Tag qualifiziert", ["abwesenheit_offen"]),
    z("einweisung_nachweis", "Keine Schicht ohne Einweisung oder gültigen Nachweis", ["einweisung_fehlt", "pflicht_vor_einsatz"]) ] },
  lohn: { rolle: "Erhält alles, was Stunden, Abwesenheiten und Geld ändert. Die Lohnberechnung ändert der Zwilling nie.", glied: "freigegeben", ziele: [
    z("monatsabschluss", "Monatsabschluss zum geplanten Datum", ["monat_nicht_abschliessbar"]),
    z("ist_freigabe", "Keine Ist-Zeit am Wochenende ohne Freigabe", ["lohn_ist_abweichung"]),
    z("au_3t", "Keine fehlende AU nach 3 Tagen"),
    z("vorschuss_2t", "Vorschüsse binnen 2 Werktagen entschieden") ] },
  verwaltung: { rolle: "Hält die Akten: Personen, Kunden, Baustellen, Nachweise.", glied: null, bedingung: "person", ziele: [
    z("nachweis_schicht", "Kein Nachweis läuft vor einer geplanten Schicht ab", ["nachweis_laeuft_ab", "pflicht_vor_einsatz"]),
    z("nicht_planbar", "Kein Mitarbeiter „nicht planbar“ wegen unvollständiger Akte", ["ma_nicht_planbar"]),
    z("stammdaten", "Stammdaten vollständig für jede geplante Person", ["dokument_auffaelligkeit"]) ] },
  lnb: { rolle: "Schickt jeden Leistungsnachweis vollständig, unterschrieben und pünktlich.", glied: "nachgewiesen", ziele: [
    z("ln_3t", "LN der Woche spätestens 3 Werktage danach versendet", ["ln_fehlt", "ln_freigabe_ohne_empfaenger"]),
    z("ln_unterschrift", "0 LN ohne Unterschrift oder Dokument", ["ln_unterschrift_fehlt", "ln_scan_ohne_zuordnung", "ln_zuordnung_abweichung"]),
    z("ruecklauf_2t", "Jeder Rücklauf binnen 2 Werktagen geprüft", ["ln_ruecklauf_zu_pruefen", "ln_korrektur_angefordert", "ln_abgelehnt"]) ] },
  projektmanager: { rolle: "Hält jedes Projekt im Vertrag: Soll, Ist, Nachtrag.", glied: "bestellt", glieder: ["bestellt", "bilanz"], ziele: [
    z("lv_verbrauch", "Verbrauch jeder LV-Hülle ≤ Baufortschritt", ["lv_alarm"]),
    z("nachtrag_frueh", "Nachtrag vor Erschöpfung einer Hülle eingereicht"),
    z("ausser_lv", "Keine Stunde außerhalb des LV ohne Nachtrag") ] },
  kraftstoff: { rolle: "Prüft den Kraftstoff und sendet ihn an Lexoffice — die einzige Verbindung der App zu Lexoffice.", glied: null, bedingung: "kraftstoff", ziele: [
    z("beleg_48h", "Jeder Tankbeleg binnen 48 Std. geprüft", ["kraftstoff_offen"]),
    z("lexoffice", "Jeder freigegebene Beleg an Lexoffice gesendet", ["beleg_fehlt"]),
    z("anfrage", "Keine Anfrage beim Büro blockiert", ["anforderung_ueberfaellig_kraftstoff"]) ] },
  fuhrpark: { rolle: "Hält Fahrzeuge und Fahrer in Ordnung; erhält auch die Arbeitsunfälle.", glied: null, bedingung: "fahrzeug", ziele: [
    z("tuev", "0 geplante Fahrzeuge mit abgelaufenem TÜV", ["fahrzeug_tuev_laeuft_ab"]),
    z("fuehrerschein", "0 geplante Fahrer ohne gültigen Führerschein", ["fuehrerschein_laeuft_ab"]),
    z("schaden", "Jeder Schaden und jeder Arbeitsunfall bearbeitet") ] },
  material: { rolle: "Bringt das richtige Material auf die Baustelle und holt es zurück.", glied: null, bedingung: "material", ziele: [
    z("bereit", "Material vor jeder Schicht bereit", ["material_nicht_bereit", "bestand_niedrig"]),
    z("rueckgabe", "Rückgaben nach jedem Baustellenende, kein Mietmaterial verspätet", ["material_rueckgabe_ueberfaellig"]) ] },
  unterkunft: { rolle: "Bringt jede entsandte Person unter, ohne leere Betten zu bezahlen.", glied: null, bedingung: "unterkunft", ziele: [
    z("entscheidung", "Keine entfernte Schicht ohne Entscheidung Unterkunft oder Tankgeld", ["unterkunft_fehlt"]),
    z("anpassung", "Buchungen nach jeder Planänderung angepasst"),
    z("leer", "Keine bezahlte Unterkunft ohne Belegung") ] },
  fahrgemeinschaft: { rolle: "Sorgt nach jeder Änderung dafür, dass jeder eine Fahrt hat.", glied: null, bedingung: "fahrt", ziele: [
    z("fahrt", "Jede geplante Person mit bestätigter Fahrt, keine Gruppe ohne Fahrer", ["fahrt_nach_planaenderung"]) ] },
  qm: { rolle: "Prüft, dass richtig gearbeitet wird und Abweichungen dauerhaft behoben sind.", glied: null, bedingung: "einweisung", ziele: [
    z("nk_5t", "Jede Nichtkonformität binnen 5 Werktagen bewertet", ["nk_bewertung_offen"]),
    z("massnahme", "Keine Maßnahme verspätet", ["nk_frist_ueberschritten"]),
    z("wirksamkeit", "Wirksamkeit jeder abgeschlossenen Maßnahme geprüft", ["nk_wirksamkeit_offen"]),
    z("einweisung", "Keine Schicht ohne Einweisung", ["einweisung_fehlt", "kontrolle_offen"]) ] },
  statistiker: { rolle: "Misst die Wirtschaftlichkeit und bereitet die Zahlen der anderen Kreise vor.", glied: "bilanz", ziele: [
    z("wirtschaft", "Wirtschaftlichkeit jeder aktiven Baustelle aktuell"),
    z("befund", "Jeder Befund mit Ergebnis abgeschlossen") ] },
});

/** Heures bloquées par fait, valeur de départ (ch. 11 : une Schicht ≈ 8 h) — toujours « geschätzt ». null : la condition
 *  ne se traduit pas en heures (Fälle). */
const SCHICHT_H = 8;
export const STUNDEN_JE_FALL = Object.freeze(Object.fromEntries([
  "schicht_problem", "ma_nicht_planbar", "schicht_unbestaetigt", "einweisung_fehlt", "pflicht_vor_einsatz", "nachweis_laeuft_ab",
  "material_nicht_bereit", "unterkunft_fehlt", "fahrt_nach_planaenderung", "fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab",
  "kontrolle_offen", "ln_fehlt", "ln_unterschrift_fehlt", "ln_freigabe_ohne_empfaenger", "ln_ruecklauf_zu_pruefen", "ln_korrektur_angefordert",
  "ln_abgelehnt", "ln_scan_ohne_zuordnung", "ln_zuordnung_abweichung",
].map((r) => [r, SCHICHT_H])));

const zahl = (a) => (Number.isFinite(Number(a && a.anzahl)) && Number(a.anzahl) > 0 ? Math.trunc(Number(a.anzahl)) : 1);
/** Les heures d'un fait : `stunden` porté par le fait (mesuré), sinon l'estimation par cas ; null : pas d'heures. */
export function stundenVon(a) {
  const echt = Number(a && a.stunden);
  if (Number.isFinite(echt) && echt >= 0) return { h: echt, geschaetzt: false };
  // ligne 44 (fix:stundenkette_wahrheit_1213, repris par MESURE) : plus de forfait de 8 h — sans heures portées, inconnues
  if (wahrheitSchalterAn()) return null;
  const je = STUNDEN_JE_FALL[a && a.regel];
  return je == null ? null : { h: je * zahl(a), geschaetzt: true };
}

/**
 * La boucle d'un profil, à partir de SA file (kompassFuerProfil : { gelesen, aufgaben, stumm }).
 * → null (profil inconnu) | { profil, rolle, glied, bedingung, gelesen, ziele:[{id,text,stand,faelle,stunden,geschaetzt}],
 *     stunden, geschaetzt, faelle, aktionen:[≤3], alleWahr }
 * stand : "erreicht" | "abweichung" | "nicht_gemessen" (source muette ou file non lue) | "nicht_messbar" (aucune règle).
 * Les heures du profil : chaque fait UNE fois (un fait qui mesure deux objectifs ne compte pas double).
 *
 * CORRECTIF 13.12 (clé zwilling:profil_regelkreis_1213, allumée ; étape 8) — `lesen` : regelkreisLesen() de
 * src/lib/entscheidungen.js, { [regel]: { gibt, gemessen, faelle, treffer } }. Une règle que la file du profil ne REÇOIT
 * pas (le catalogue ne la lui donne pas) ne dit rien de son objectif : elle se mesure sur la file entière en lecture
 * (`gesamt: true` sur l'objectif), et à défaut l'objectif passe à « nicht gemessen ». Jamais « erreicht » par une file
 * vide qui n'aurait pas pu contenir le fait. Sans `lesen` (aucun hôte ne l'a donné) : la mesure d'hier, mais « Alles
 * erledigt » n'est vrai que si TOUS les objectifs sont « erreicht ».
 */
export function profilRegelkreis(profil, kompass, lesen = null) {
  const def = PROFIL_REGELKREISE[String(profil || "")];
  if (!def) return null;
  const k = kompass && typeof kompass === "object" ? kompass : null;
  const gelesen = !!(k && k.gelesen === true);
  const aufgaben = gelesen && Array.isArray(k.aufgaben) ? k.aufgaben : [];
  const stumm = new Set(gelesen && Array.isArray(k.stumm) ? k.stumm.map((s) => s && s.regel).filter(Boolean) : []);
  const ziele = def.ziele.map((zl0) => { const zl = zielMitZeitbefund(profil, zl0);
    if (!zl.regeln.length) return { id: zl.id, text: zl.text, stand: "nicht_messbar", faelle: null, stunden: null, geschaetzt: false };
    if (!gelesen || zl.regeln.some((r) => stumm.has(r))) return { id: zl.id, text: zl.text, stand: "nicht_gemessen", faelle: null, stunden: null, geschaetzt: false };
    const l = lesen && typeof lesen === "object" ? lesen : null;
    const fremd = l ? zl.regeln.filter((r) => !(l[r] && l[r].gibt === true)) : [];
    if (eigeneUngelesen(zl.regeln, l, aufgaben)) return { id: zl.id, text: zl.text, stand: "nicht_gemessen", faelle: null, stunden: null, geschaetzt: false };
    if (fremd.some((r) => !(l[r] && l[r].gemessen === true && Array.isArray(l[r].treffer)))) {
      return { id: zl.id, text: zl.text, stand: "nicht_gemessen", faelle: null, stunden: null, geschaetzt: false, gesamt: true };
    }
    const treffer = [...aufgaben.filter((a) => zl.regeln.includes(gleichwie(a.regel)) && !fremd.includes(a.regel)), ...fremd.flatMap((r) => l[r].treffer)];
    const faelle = treffer.reduce((s, a) => s + zahl(a), 0);
    let stunden = null; let geschaetzt = false;
    for (const a of treffer) { const h = stundenVon(a); if (h) { stunden = (stunden || 0) + h.h; geschaetzt = geschaetzt || h.geschaetzt; } }
    return { id: zl.id, text: zl.text, stand: faelle ? "abweichung" : "erreicht", faelle, stunden: stundenOderNull(stunden, stundenVollstaendig(treffer, stundenVon, STUNDEN_JE_FALL)), geschaetzt, ...(fremd.length ? { gesamt: true } : null) };
  });
  let stunden = null; let geschaetzt = false; let faelle = 0;
  const mitH = aufgaben.map((a) => ({ a, h: stundenVon(a) }));
  for (const { a, h } of mitH) { faelle += zahl(a); if (h) { stunden = (stunden || 0) + h.h; geschaetzt = geschaetzt || h.geschaetzt; } }
  const aktionen = mitH
    .slice()
    .sort((x, y) => (nurSehenRang(x.a) - nurSehenRang(y.a)) || ((y.h ? y.h.h : -1) - (x.h ? x.h.h : -1)) || ((y.a.rang || 0) - (x.a.rang || 0)) || String(x.a.id).localeCompare(String(y.a.id)))
    .slice(0, 3)
    .map(({ a, h }) => ({ id: a.id, regel: a.regel, text: a.text, anzahl: zahl(a), stunden: h ? h.h : null, geschaetzt: h ? h.geschaetzt : false, aktion: a.aktion || null, ...(a.nurSehen ? { nurSehen: true } : null) }));
  const alleWahr = gelesen && !aufgaben.length && !stumm.size && ziele.every((x) => x.stand === "erreicht");   // correctif 13.12 : « Alles erledigt » seulement si TOUS les objectifs sont « erreicht »
  return { profil, rolle: def.rolle, glied: def.glied || null, glieder: def.glieder || (def.glied ? [def.glied] : []), bedingung: def.bedingung || null,
    regler: def.regler === true, gelesen, ziele, stunden: stundenOderNull(stunden, stundenVollstaendig(aufgaben, stundenVon, STUNDEN_JE_FALL)), geschaetzt, faelle, aktionen, alleWahr };
}

/** Le texte du maillon ou de la condition tenue. */
export function gliedText(r) {
  if (!r) return "";
  if (r.regler) return "Regler des Gesamtziels";
  if (r.glieder && r.glieder.length) return r.glieder.map((g) => `${GLIEDER[g].nr}. ${GLIEDER[g].name}`).join(" · ");
  if (r.bedingung) return `Bedingung: ${BEDINGUNGEN[r.bedingung]}`;
  return "Organisation";
}

/** Les règles qui mesurent les objectifs d'un profil (correctif 13.12 : ce que l'hôte lit sur la file entière). */
export function regelnDesProfils(profil) {
  const def = PROFIL_REGELKREISE[String(profil || "")];
  return def ? [...new Set(def.ziele.flatMap((zl) => zielMitZeitbefund(String(profil || ""), zl).regeln))] : [];
}

/** La Lage dit « Alles erledigt » / « Alles im grünen Bereich » seulement si la boucle du profil est vraie (tous ses
 *  objectifs « erreicht ») ; un profil sans boucle ne retient rien. */
export function regelkreisRuhig(profil, kompass, lesen = null) {
  const r = profilRegelkreis(profil, kompass, lesen);
  return !r || r.alleWahr === true;
}
/** A6 26.12 : une règle de la paie que CE profil mesure seul (le catalogue ne la partage pas) et dont aucune source n'a répondu : « Monatsabschluss … erreicht » le 26, sans que personne n'ait contrôlé le mois. */
const NUR_LOHN = [MONAT_REGEL, "lohn_ist_abweichung"];   // eine Abwesenheit messen auch andere Profile
export const eigeneUngelesen = (regeln, lesen, aufgaben) => !!lesen && regeln.some((r) => NUR_LOHN.includes(r) && lesen[r] && lesen[r].gibt === true && lesen[r].gemessen === false && !aufgaben.some((a) => a && a.regel === r));
