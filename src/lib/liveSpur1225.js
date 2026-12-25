// LIVE · 25.12.2026 (ZWILLING-SMART-2) — ces gestes écrivaient au serveur sans laisser de ligne lisible au Verlauf (relevé : scripts/live-1225/luecken.mjs). Clé zwilling:live_1225 ; éteinte : rien ne change.
//  Un seul endroit : la porte (nom de la fonction serveur) → sa ligne. Écrite seulement APRÈS un oui du serveur ; une ligne qui tombe n'arrête jamais le geste.
//  Ne passent que le numéro de la chose et un état choisi dans une liste : jamais un texte libre, un motif, un nom, un montant ni un contenu de santé.
//  Sans ligne, exprès : ce qui ne regarde que la personne (Hinweis gelesen, « Nicht stören », chat rangé), les lectures, les données de démonstration.
export const LIVE_SPUR = "zwilling:live_1225";
const K = "koordination", S = "system", id = (...k) => (a) => { for (const x of k) if (a[x] != null && a[x] !== "") return String(a[x]).slice(0, 80); return null; }, aus = (feld, worte) => (a) => (Object.hasOwn(worte, a[feld]) ? worte[a[feld]] : null);
const P = "einsatzsteuerung", C = "chat", AN_AUS = { true: "an", false: "aus" }, STATUS = { unterwegs: "unterwegs", vor_ort: "auf der Baustelle", feierabend: "Feierabend" }, stufe = (a) => (Number.isInteger(a.p_stufe) ? `Stufe ${a.p_stufe}` : null);
const regler = (aktion) => [S, aktion, () => null], zurueck = (aktion) => [S, aktion, id("p_version")];
/** Porte → [Bereich, Aktion, Bezug, nachher?] */
export const SPUREN = Object.freeze({
  kraftstoff_lexoffice_freigeben: ["kraftstoff", "lexoffice_freigegeben", id("p_beleg_id")], kraftstoff_lexoffice_erneut_freigeben: ["kraftstoff", "lexoffice_erneut_freigegeben", id("p_beleg_id")],
  kraftstoff_lexoffice_wieder_bereit: ["kraftstoff", "lexoffice_wieder_bereit", id("p_beleg_id")], kraftstoff_lexoffice_bearbeiten: ["kraftstoff", "lexoffice_bearbeitet", id("p_beleg_id")],
  kraftstoff_lexoffice_vorschau_senden: ["kraftstoff", "lexoffice_vorschau_gesendet", id("p_beleg_id")], dispo_chat_termin_anlegen: [K, "termin_vorgeschlagen", id("p_id")],
  ln_mail_eingang_erledigen: ["ln", "ln_mail_eingang_erledigt", id("p_id")],
  tagesbericht_ablauf_schreiben: [S, "ablauf_gespeichert", (a) => (a.p_ablauf && a.p_ablauf.id ? String(a.p_ablauf.id).slice(0, 80) : null)], tagesbericht_anhang_archivieren: [K, "bericht_anhang_archiviert", id("p_id")],
  tagesbericht_frist_erledigen: [K, "frist_erledigt", id("p_frist_id"), aus("p_zurueck", { true: "wieder offen", false: "erledigt" })], tagesbericht_frist_schreiben: [K, "frist_gespeichert", (a) => (a.p_frist && a.p_frist.id ? String(a.p_frist.id).slice(0, 80) : null)],
  tagesbericht_netz_vorschlag_entscheiden: [K, "netz_vorschlag_entschieden", id("p_id"), aus("p_stand", { angenommen: "angenommen", abgelehnt: "abgelehnt" })], netz_leitung_entscheiden: [K, "leitung_entschieden", id("p_ref")],
  tagesbericht_auftrag_abteilung_setzen: [K, "auftrag_abteilung_gesetzt", id("p_funktion")], tagesbericht_auftrag_anlegen: [K, "auftrag_angelegt_leitung", id("p_id")], tagesbericht_auftrag_uebernehmen: [K, "auftrag_uebernommen_bericht", id("p_id")],
  tagesbericht_lernen_annehmen: [K, "erfahrung_vorschlag_angenommen", id("p_schluessel")], tagesbericht_lernen_ablehnen: [K, "erfahrung_vorschlag_abgelehnt", id("p_schluessel")], tagesbericht_kann_nicht: [K, "funktion_vertretung_gemeldet", id("p_funktion_id"), aus("p_zurueck", { true: "zurückgenommen" })],
  tagesbericht_uebergabe_schreiben: [K, "uebergabe_geschrieben", (a) => (a.p_notiz && a.p_notiz.funktion_id ? String(a.p_notiz.funktion_id).slice(0, 80) : null)], tagesbericht_uebergabe_quittieren: [K, "uebergabe_quittiert", id("p_uebergabe_id")], tagesbericht_rueckgabe_schreiben: [K, "rueckgabe_geschrieben", () => null],
  netz_steuerung_anwenden: regler("netz_steuerung_geaendert"), netz_steuerung_zurueck: zurueck("netz_steuerung_zurueck"), netz_schutz_einstufen: [S, "netz_schutz_eingestuft", id("p_element")],
  netz_reglage_anwenden: regler("netz_reglage_geaendert"), netz_reglage_zurueck: zurueck("netz_reglage_zurueck"), netz_schritt_steuerung_anwenden: regler("schritt_steuerung_geaendert"), netz_schritt_steuerung_ende: regler("schritt_ende_geaendert"), netz_schritt_steuerung_zurueck: zurueck("schritt_steuerung_zurueck"),
  netz_stufe3_vorschlag_uebernehmen: regler("stufe3_uebernommen"), netz_stufe3_vorschlag_zuruecksetzen: zurueck("stufe3_zurueckgesetzt"), netz_eskalation_anwenden: regler("eskalation_geaendert"), netz_eskalation_zurueck: zurueck("eskalation_zurueck"),
  netz_verantwortung_anwenden: regler("verantwortung_geaendert"), netz_verantwortung_zurueck: zurueck("verantwortung_zurueck"), netz_funktion_last_anwenden: regler("funktion_last_geaendert"), netz_funktion_last_zurueck: zurueck("funktion_last_zurueck"),
  netz_signal_kanal_anwenden: regler("signal_kanal_geaendert"), netz_signal_kanal_zurueck: zurueck("signal_kanal_zurueck"), netz_signal_regler_anwenden: regler("signal_regler_geaendert"), netz_signal_regler_zurueck: zurueck("signal_regler_zurueck"),
  netz_signal_schwelle_anwenden: regler("signal_schwelle_geaendert"), netz_signal_schwelle_zurueck: zurueck("signal_schwelle_zurueck"),
  rechte_je_konto_geben: [S, "recht_je_konto_gegeben", id("p_recht")], rechte_je_konto_beenden: [S, "recht_je_konto_beendet", id("p_recht")], papierkorb_wiederherstellen: [S, "papierkorb_wiederhergestellt", id("p_id")], team_alle_entfernen: ["chat", "team_nachricht_fuer_alle_entfernt", id("p_id", "p_nachricht_id")],
  // 25.12.2026 abends, Gegenprobe vom Server her (scripts/live-1225/tueren.mjs) : diese Türen stehen in einer einzigen Zeile und fehlten im ersten Abgleich.
  // Mitarbeiter : Status, Anfragen, Tausch
  ma_status_melden: [P, "ma_status_gemeldet", id("p_ref"), aus("p_status", STATUS)], ma_status_nachmelden: [P, "ma_status_nachgemeldet", id("p_ref"), aus("p_status", STATUS)],
  team_anforderung_stellen: [K, "anfrage_gestellt", id("p_id")], team_anforderung_erinnern: [K, "anfrage_erinnert", () => null], team_anforderung_zurueckziehen: [K, "anfrage_zurueckgezogen", id("p_id")], team_anforderung_antworten: [K, "anfrage_beantwortet", id("p_id")],
  team_tausch_vorschlagen: [P, "tausch_vorgeschlagen", id("p_id")], team_tausch_antworten: [P, "tausch_beantwortet", id("p_id"), aus("p_ja", { true: "ja", false: "nein" })], team_tausch_zurueckziehen: [P, "tausch_zurueckgezogen", id("p_id")], team_tausch_entscheiden: [P, "tausch_entschieden", id("p_id"), aus("p_genehmigt", { true: "genehmigt", false: "abgelehnt" })],
  // Nachrichten : dass, nie was
  team_gruppe_anlegen: [C, "gruppe_angelegt", () => null], team_gruppe_anlegen_einmal: [C, "gruppe_angelegt", () => null], team_gruppe_umbenennen: [C, "gruppe_umbenannt", id("p_gruppe")], team_gruppe_bild_setzen: [C, "gruppe_bild_geaendert", id("p_gruppe")], team_gruppe_mitglieder_setzen: [C, "gruppe_mitglieder_geaendert", id("p_gruppe")], team_gruppe_verlassen: [C, "gruppe_verlassen", id("p_gruppe")],
  team_gruppe_senden: [C, "gruppe_nachricht", id("p_gruppe")], team_gruppe_zitat_senden: [C, "gruppe_nachricht", id("p_gruppe")], team_gruppe_dringend_senden: [C, "gruppe_dringend", id("p_gruppe")], team_gruppe_zurueckziehen: [C, "gruppe_nachricht_zurueckgezogen", id("p_id")], team_gruppe_bestaetigen: [C, "gruppe_nachricht_bestaetigt", id("p_nachricht")],
  team_alle_senden: [C, "alle_nachricht", id("p_id")], team_alle_zitat_senden: [C, "alle_nachricht", id("p_id")], team_alle_zurueckziehen: [C, "alle_nachricht_zurueckgezogen", id("p_id")], alle_kanal_profil_setzen: [C, "alle_kanal_geaendert", () => null],
  ma_chat_termin_anlegen: [C, "chat_termin_angelegt", id("p_id")], ma_chat_termin_zusagen: [C, "chat_termin_beantwortet", id("p_id"), aus("p_ja", { true: "zugesagt", false: "abgesagt" })], ma_chat_termin_absagen: [C, "chat_termin_abgesagt", id("p_id")],
  ma_chat_umfrage_anlegen: [C, "chat_umfrage_angelegt", id("p_id")], ma_chat_umfrage_abstimmen: [C, "chat_umfrage_abgestimmt", id("p_id")], ma_chat_umfrage_schliessen: [C, "chat_umfrage_geschlossen", id("p_id")],
  dispo_gruppe_senden: [C, "team_nachricht", id("p_id")], dispo_gruppe_zurueckziehen: [C, "team_nachricht_zurueckgezogen", id("p_id")], dispo_gruppe_profil_setzen: [C, "team_gruppe_geaendert", () => null], team_nachricht_bearbeiten: [C, "team_nachricht_bearbeitet", id("p_id")],
  dispo_gruppe_anheften: [C, "team_nachricht_angeheftet", id("p_id"), aus("p_an", { true: "angeheftet", false: "gelöst" })], dispo_nachricht_anheften: [C, "team_nachricht_angeheftet", id("p_id"), aus("p_an", { true: "angeheftet", false: "gelöst" })],
  dispo_chat_umfrage_anlegen: [C, "chat_umfrage_angelegt", id("p_id")], dispo_chat_umfrage_abstimmen: [C, "chat_umfrage_abgestimmt", id("p_id")], dispo_chat_umfrage_schliessen: [C, "chat_umfrage_geschlossen", id("p_id")], dispo_chat_termin_zusagen: [C, "chat_termin_beantwortet", id("p_id"), aus("p_ja", { true: "zugesagt", false: "abgesagt" })],
  josan_relais_beantworten: [K, "weitergabe_beantwortet", id("p_id")], josan_relais_zurueckziehen: [K, "weitergabe_zurueckgezogen", id("p_id")],
  // Tagesbericht
  tagesbericht_tag_schreiben: [K, "tagesbericht_gespeichert", id("p_datum")], tagesbericht_erinnern: [K, "tagesbericht_erinnert", () => null],
  tagesbericht_rueckmeldung_schreiben: [K, "rueckmeldung_geschrieben", id("p_datum")], tagesbericht_rueckmeldung_korrigieren: [K, "rueckmeldung_korrigiert", id("p_id")], tagesbericht_rueckmeldung_zuruecknehmen: [K, "rueckmeldung_zurueckgenommen", id("p_id")],
  tagesbericht_gf_punkt_setzen: [K, "punkt_leitung_gesetzt", id("p_datum")], tagesbericht_gf_punkt_zurueckziehen: [K, "punkt_leitung_zurueckgezogen", id("p_id")], tagesbericht_gf_punkt_erledigen: [K, "punkt_leitung_erledigt", id("p_id")],
  tagesbericht_weitergabe_anbieten: [K, "aufgabe_angeboten", id("p_datum")], tagesbericht_weitergabe_entscheiden: [K, "aufgabe_angebot_entschieden", id("p_id"), aus("p_ja", { true: "angenommen", false: "abgelehnt" })], tagesbericht_weitergabe_zurueckziehen: [K, "aufgabe_angebot_zurueckgezogen", id("p_id")],
  tagesbericht_messpunkt_schreiben: [K, "messpunkt_geschrieben", id("p_datum")], tagesbericht_fenster_schreiben: regler("berichtsfenster_geaendert"), tagesbericht_draht_entscheiden: [S, "verbindung_entschieden", id("p_draht_id")],
  tagesbericht_anhang_bestaetigen: [K, "bericht_anhang_angefuegt", id("p_id")], zwilling_erinnern_zurueck_1224: [K, "erinnerung_zurueckgenommen", () => null], team_reaktion_setzen: [C, "reaktion_gesetzt", id("p_nachricht")], dispo_gruppe_reagieren: [C, "reaktion_gesetzt", id("p_id")],
  // Kraftstoff, LN, Projekte, Verwaltung
  geld_lexoffice_einspruch_setzen: ["kraftstoff", "lexoffice_einspruch", id("p_beleg_id"), aus("p_aufheben", { true: "aufgehoben", false: "gesetzt" })], kraftstoff_lexoffice_doch_senden: ["kraftstoff", "lexoffice_doch_gesendet", id("p_beleg_id")], kraftstoff_lexoffice_erledigt: ["kraftstoff", "lexoffice_erledigt", id("p_beleg_id")],
  ln_nummer_zuordnen: ["ln", "ln_nummer_zugeordnet", id("p_ln_id")], projekt_doku_speichern: ["projekte", "projekt_doku_gespeichert", id("p_projekt")], projekt_doku_unterschreiben: ["projekte", "projekt_doku_unterschrieben", id("p_id")],
  psa_ausgabe_anlegen: ["verwaltung", "psa_ausgegeben", () => null], psa_ausgabe_unterschreiben: ["verwaltung", "psa_unterschrieben", id("p_id")], ist_person_zuordnen: ["zeitbefund", "ist_person_zugeordnet", () => null], plansperre_haupt_setzen: [S, "plansperre_haupt", () => null, aus("p_an", AN_AUS)],
  v2_baustelle_rechte_setzen_1222: [S, "baustellen_rechte_geaendert", () => null], smart_ki_setzen: [S, "wily_ki_geschaltet", () => null, aus("p_an", AN_AUS)], betriebswert_setzen: [S, "betriebswert_geaendert", id("p_schluessel")],
  bautagebuch_schreiben_stand: ["projekte", "bautagebuch_gespeichert", id("p_id")], bautagebuch_freigeben: ["projekte", "bautagebuch_freigabe", id("p_id"), aus("p_frei", { true: "freigegeben", false: "Freigabe zurück" })],
  standardwert_setzen: [S, "standardwert_geaendert", id("p_schluessel")], geldwert_setzen: [S, "standardwert_geaendert", id("p_schluessel")], geldwert_zurueck: [S, "standardwert_zurueck", id("p_id")], planspiel_freigabe_setzen: [S, "zwilling_freigabe_geaendert", id("p_profil")],
  tagesbericht_ziele_schreiben: [K, "ziele_geaendert", () => null], tagesbericht_zielgespraech_schreiben: [K, "zielgespraech_eingetragen", () => null], netz_schritt_erledigt: [K, "schritt_erledigt_gemeldet", id("p_vorgang")], zwilling_fakt_schliessen: [K, "zwilling_hinweis_geschlossen", id("p_id")],
  // Digitaler Zwilling : Entscheidungen und Regler
  zwilling_auftrag_ja: [K, "zwilling_vorschlag_angenommen", id("p_id")], zwilling_auftrag_vorschlag_ja: [K, "zwilling_vorschlag_angenommen", id("p_id")], zwilling_auftrag_nein: [K, "zwilling_vorschlag_abgelehnt", id("p_id")], zwilling_auftrag_rueckgaengig: [K, "zwilling_auftrag_zurueckgenommen", id("p_id")], zwilling_auftrag_hebung_halt: [K, "zwilling_auftrag_angehalten", id("p_id")], zwilling_auftrag_unklar_klaeren: [K, "zwilling_auftrag_geklaert", id("p_id")],
  zwilling_schwelle_setzen: [S, "zwilling_schwelle_geaendert", id("p_schluessel")], zwilling_selbststaendigkeit_setzen: [S, "zwilling_stufe_geaendert", id("p_domaene"), stufe], zwilling_selbststaendigkeit_zuruecknehmen: [S, "zwilling_stufe_zurueckgenommen", id("p_domaene"), stufe], zwilling_autonomie_setzen: [S, "zwilling_stufe_geaendert", id("p_id"), stufe],
  zwilling_stufe_loesen: [S, "zwilling_stufe_geloest", id("p_ziel")], zwilling_kette_stufe_setzen: [S, "zwilling_stufe_geaendert", id("p_kette"), stufe], zwilling_ablauf_stufe_setzen: [S, "zwilling_stufe_geaendert", id("p_ablauf"), stufe], zwilling_schutz_regler_setzen: [S, "zwilling_schutz_geaendert", id("p_id")],
  zwilling_bereich_stopp_setzen: [S, "zwilling_bereich_gestoppt", id("p_domaene")], zwilling_bereich_stopp_aufheben: [S, "zwilling_bereich_laeuft_wieder", id("p_domaene")],
  netz_echt_fortsetzen: regler("netz_fortgesetzt"), netz_pause_fragt_setzen: regler("netz_pause_gesetzt"), netz_pause_fragt_fortsetzen: regler("netz_pause_beendet"), netz_profil_verteilung_uebernehmen: regler("profil_verteilung_geaendert"), netz_profil_verteilung_zurueck: zurueck("profil_verteilung_zurueck"), netz_verteilung_uebernehmen: regler("verteilung_geaendert"), netz_verteilung_zurueck: zurueck("verteilung_zurueck"),
});
/** Der Server sagt nein, oder « schon da », ohne Fehler : dann keine Zeile. PUR. */
export const serverJa = (d) => d !== false && !(d && typeof d === "object" && !Array.isArray(d) && (d.ok === false || d.neu === false || d.veraltet === true || d.schon === true || d.pausiert === false || d.fortgesetzt === false || d.bereits_verarbeitet === true || d.fehler));
/** Speichern beim Tippen : derselbe Tag höchstens einmal in zehn Minuten. */
const SELTEN = new Set(["tagesbericht_gespeichert"]), zuletzt = new Map(), zuOft = (z) => { if (!SELTEN.has(z.aktion)) return false; const k = `${z.aktion}|${z.ref || ""}`, t = Date.now(); if (t - (zuletzt.get(k) ?? -Infinity) < 600000) return true; zuletzt.set(k, t); return false; };
/** La ligne d'une porte, ou null. PUR. */
export function spurVon(porte, args) {
  if (!Object.hasOwn(SPUREN, porte)) return null; const [domaene, aktion, bezug, danach] = SPUREN[porte], a = args && typeof args === "object" ? args : {};
  let ref = null, nachher = null; try { ref = bezug(a); nachher = danach ? danach(a) : null; } catch { /* la ligne sans son détail */ } return { domaene, aktion, ...(ref ? { ref } : {}), ...(nachher ? { nachher } : {}) };
}
/** Le journal se présente ici quand l'app le charge (lib/verlauf.js) : ce module n'importe rien, sinon la page V2 traînerait toute l'app derrière supabase.js. D'ici là, les lignes attendent. */
let journal = null; const warteschlange = [];
const schreibe = (z) => { if (!journal) { if (warteschlange.length < 50) warteschlange.push(z); return; } Promise.resolve().then(() => journal(z)).catch((e) => console.warn("[live-spur]", z.aktion, e && e.message)); };
export function liveSpurJournal(schreiben) { journal = schreiben; if (journal) for (const z of warteschlange.splice(0)) schreibe(z); }
/** Pour une écriture directe dans une table : sa ligne, sous la même clé. */
export const liveZeile = (z) => { import("./schalterKarte.js").then((m) => { if (m.schalterAn(LIVE_SPUR) === true) return schreibe(z); }).catch(() => { /* jamais contre le geste */ }); };
/** Pose l'écoute sur le client de l'app, une fois. La requête, sa réponse et ses erreurs passent telles quelles. */
export function liveSpurAnlegen(client, { an, schreiben = schreibe, speicher = null } = {}) {
  if (!client || typeof client.rpc !== "function" || client._liveSpur) return; const roh = client.rpc; client._liveSpur = true;
  client.rpc = function rpc(name, args, ...rest) {
    const b = roh.call(this, name, args, ...rest); let z = null; try { if (Object.hasOwn(SPUREN, name) && b && typeof b.then === "function" && an()) z = spurVon(name, args); } catch { z = null; } if (!z) return b;
    const dann = b.then; b.then = function then(ja, nein) { return dann.call(b, (r) => { if (z && r && !r.error) { const x = z; z = null; try { if (serverJa(r.data) && !zuOft(x)) schreiben(x); } catch { /* jamais contre le geste */ } } return ja ? ja(r) : r; }, nein); }; return b;
  };
  const gut = (z) => { try { if (an()) schreiben(z); } catch { /* jamais contre le geste */ } };
  // Das eigene Passwort : dass, nie welches. Nur nach dem Ja des Servers.
  const auth = client.auth; if (auth && typeof auth.updateUser === "function") { const alt = auth.updateUser; auth.updateUser = async function updateUser(was, ...rest) { const r = await alt.call(this, was, ...rest); if (was && was.password && r && !r.error) gut({ domaene: S, aktion: "passwort_geaendert" }); return r; }; }
  // Das Profilfoto (Schlüssel « foto:… ») : nach dem Speichern, höchstens eine Zeile in fünf Sekunden (eine Wiederherstellung schreibt viele auf einmal). Später gesetzt : supabase.js tauscht `set` noch beim Laden.
  if (speicher) Promise.resolve().then(() => { const alt = speicher.set; if (typeof alt !== "function") return; let zuletztFoto = -Infinity; speicher.set = async function set(key, wert, ...rest) { const r = await alt.call(this, key, wert, ...rest);
    if (/^foto:/.test(String(key)) && serverJa(r) && Date.now() - zuletztFoto > 5000) { zuletztFoto = Date.now(); gut({ domaene: "verwaltung", aktion: wert == null || wert === "null" ? "profilfoto_entfernt" : "profilfoto_gespeichert", ref: String(key).slice(5, 85) }); } return r; }; });
}
