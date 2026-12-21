// ============================================================
//  R3.4 · 27.10.2026 — WAS ALS POST LÄUFT UND DOCH NUR LIEST.
//
//  Der lesende Prod-Rundgang (16 Rollen, Prod 3.3) sperrt jeden Nicht-GET und
//  zählt ihn als Schreibversuch. PostgREST ruft jede RPC per POST, die
//  Edge-Funktionen ebenso: ohne Namen zählen Lesungen mit. Diese Liste ist
//  die EINE Stelle, an der die Maison sagt, welcher POST nur liest. Die
//  Wächter-Bank (scripts/r33/boot-bank/bank.mjs --waechter) liest sie; der
//  Banc r34-lese-aufrufe-pglite.test.js prüft, dass jede genannte RPC im
//  Schema STABLE oder IMMUTABLE ist — eine Schreib-RPC kann hier nicht
//  hineinrutschen.
//
//  Die Hausregel für Namen bleibt: `*_lesen`, `*_lesbar`, `meine_*` sind
//  Lese-RPCs. Aufgeführt wird nur, was dieser Regel nicht folgt.
// ============================================================

/** Lese-RPCs, deren Name die Hausregel nicht trägt. */
export const LESE_RPCS = Object.freeze([
  "app_speicher_statistik",     // Diagnose › Speicher
  "app_state_praefix_marken",   // Plan, Unterkunft (Archiv-Marken, R3.2)
  "verlauf_seite",
  "glocke_meldungen",
  "eigene_mitarbeiter_id",
  "push_kette_bereit",
  "baustelle_lohnmonate_gesperrt",   // Baustelle löschen: abgeschlossene Lohnmonate (R3.4 P2)
  "baustelle_loeschen_vorschau",     // Baustelle löschen: Trockenlauf für den Dialog (R3.4 P4)
  "dokumente_offene_pflicht_zaehlen",   // Perf (integration/r34): Zähler der offenen Pflicht-Dokumente, STABLE INVOKER
]);

/** Lese-Türen, die im Schema VOLATILE sind, weil der Server beim Lesen ein
 *  eigenes Protokoll führt — keine Daten der App ändern sich. Der Banc
 *  verlangt, dass diese Liste genau die volatilen Leser der App nennt. */
export const VOLATILE_LESER = Object.freeze({
  kv_tabellen_lesen: "schreibt nur abgeleitete Lese-Tabellen (kv_lese_wert, kv_lese_teil, kv_lese_abweichungen) (W4, 20261027110600 ; 130100/130400)",
  // R3.5 (Koordinator, EXT-13) : la variante versionnée du même lecteur (20261029160300, VOLATILE comme lui).
  // Elle n'entre PAS dans LESE_RPCS : cette liste exige STABLE/IMMUTABLE (banc ①) ; un lecteur volatil se nomme ICI.
  kv_tabellen_lesen_versioniert: "wie kv_tabellen_lesen, mit Versionsabgleich: schreibt nur abgeleitete Lese-Tabellen (kv_lese_wert, kv_lese_teil, kv_lese_abweichungen) (20261029160300)",
  // EXT-28 D2 (20261031021000) : ein Dokument bzw. seine Versionskette; im Modus dual notiert der Server Abweichungen.
  dokument_lesen: "schreibt nur im Modus dual eine Abweichungsnotiz (kv_lese_abweichungen, ohne Wert) (EXT-28 D2, 20261031021000)",
  dokument_kette_lesen: "wie dokument_lesen, für die Versionskette einer Wurzel (EXT-28 D2, 20261031021000)",
  // rot-g 10.12 : les trois lecteurs du réglage Netz du 04.12. VOLATILE parce que le juge netz_reglage_schutz (VOLATILE) tient
  // son cache dans des réglages LOCAUX à la transaction (set_config(…, true), 20261202000480 / 20261204200300) ; aucune
  // ligne de table écrite. Leur nom suit déjà la Hausregel (_lesen) : rien ne change pour frische.js ni la Wächter-Bank.
  netz_eskalation_lesen: "liest Ketten, Standard und Verlauf der Eskalation; VOLATILE nur wegen des transaktionslokalen Schutz-Caches (set_config) des Richters netz_reglage_schutz — keine Tabellenzeile (20261204100050)",
  netz_schritt_steuerung_lesen: "liest Verlauf, Abläufe und Klassen der Schritt-Steuerung; VOLATILE nur wegen des transaktionslokalen Schutz-Caches (set_config) — keine Tabellenzeile (20261204201000)",
  netz_verantwortung_lesen: "liest Verantwortung je Ablauf und Verlauf; VOLATILE nur wegen des transaktionslokalen Schutz-Caches (set_config) des Richters netz_reglage_schutz — keine Tabellenzeile (20261204201320)",
});

/** Edge-Funktionen: die Aktionen, die nur lesen. */
export const LESE_FUNKTIONEN = Object.freeze({
  "admin-accounts": Object.freeze(["list"]),
});

const HAUSREGEL = /(_lesen|_lesbar)$|^meine_/;

/** Liest diese RPC nur? */
export function istLeseRpc(name) {
  const n = String(name || "");
  return HAUSREGEL.test(n) || LESE_RPCS.includes(n) || Object.prototype.hasOwnProperty.call(VOLATILE_LESER, n);
}

/** Liest dieser Aufruf einer Edge-Funktion nur? `body` = der JSON-Körper. */
export function istLeseFunktion(name, body) {
  const aktionen = LESE_FUNKTIONEN[String(name || "")];
  if (!aktionen) return false;
  let b = body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { return false; } }
  return !!(b && aktionen.includes(b.action));
}

// ============================================================
//  BENANNTE AUSNAHMEN DER WÄCHTER-BANK (Koordinator, 27.10.2026). Kein Lesen,
//  aber auch keine Schreibung ohne Geste im Sinn des Inhabers — und jede mit
//  einer OBERGRENZE je Seitenladung. Alles darüber zählt als Schreibversuch.
//   · (cache_fuellung: gestrichen R3.5.5 — der Geo-Cache wartet auf eine Geste) ;
//   · kaskade_wiederaufnahme: eine offene Baustellen-Löschung, die eine Geste
//     begonnen hat, wird höchstens einmal je Seite fortgesetzt
//     (lib/kaskade-journal.js), und nur vor der ersten Ansicht ;
//   · erststart: Einmal-Nachzüge einer frischen Welt, nur im Vorlauf ;
//   · wochenbild: die Wochen-Momentaufnahme der Lage, je Kalenderwoche ;
//   · lohnkosten_ablage: das Lohn-Aggregat der Periode, nur bei Änderung.
//   · glocken_waechter: die Glocken-Wächter ziehen beim Mounten nur HINFÄLLIGE
//     Glocken zurück, nie eine im Soll (K4-NOTIF-WERKZEUGE, 29.10.2026) ;
//   · glocken_waechter_senden: beim Start sendet je Wächter, was heute fällig
//     wurde — nur dessen Familien, höchstens 2 je Seitenladung (30.10.2026).
//  Das Dispo-Verzeichnis ist KEINE Ausnahme: der Eintrag entsteht serverseitig
//  (Trigger auf profiles, Migration 20261029165000), der Client schreibt ihn nicht.
// ============================================================
export const BENANNTE_AUSNAHMEN = Object.freeze([
  // R3.5.5 (28.10.2026, Koordinator #34 19:36Z, EXT-25) — `cache_fuellung` GESTRICHEN : der Geo-Cache schreibt beim
  // Öffnen nicht mehr (lib/geo.js `geoCacheGeste` : lokal bis zur ersten Geste im Inhalt). Jede geo:/route:/geoadr:-
  // Schreibung ohne Geste zählt wieder als Versuch.
  Object.freeze({ name: "kaskade_wiederaufnahme",
    schluessel: /^(state:kaskade_journal|state:baustelle_delete_audit|rpc\/(baustellen_loeschlauf_oeffnen|baustelle_tabellen_loeschen|baustellen_loeschlauf_schliessen|divergenz_setzen|divergenz_quelle_aufheben)(\[.*\])?)$/,
    jeSchluessel: 1, nurBoot: true }),
  // Koordinator (27.10.2026) : « Erststart » — les rattrapages uniques d'un monde NEUF (Brett →
  // Anschläge, Lesungen, conf, Smart-Bilanz, Unterkunft-Entscheidungen, notifv2, naissance des
  // documents du plan) et leurs traces. Ils ne tournent que si leur marque manque : le banc les
  // lit au SEUL Vorlauf (session master, monde neuf) ; après lui — le monde de Prod, marques
  // posées — chaque rôle doit rester à 0. Hors Vorlauf, cette exception ne couvre rien.
  // R3.4 (28.10.2026) : + `state:verwaltung` (standardTypenSicherstellen, Dubletten, personalakteTrennen —
  // marques de version) et `rpc/glocke_senden` (la PREMIÈRE émission d'un monde neuf : la table n'a pas
  // encore la cloche ; après elle, `serverHatSchon` (glocke_unveraendert_lesen) ne renvoie rien — bank : 8 rôles à 0).
  Object.freeze({ name: "erststart",
    schluessel: /^(state:anschlaege|state:anschlag_lesungen|state:unterkunft_entscheidungen|state:notifv2|state:eventlog|state:eventlog_stand|state:verwaltung|rpc\/dokument_setzen\[state:dokumente\]|rpc\/glocke_senden)$/,
    jeSchluessel: 12, nurVorlauf: true }),
  // R3.4 — Koordinator 28.10.2026 BESTÄTIGT : la photo de la semaine (Wortlaut, App.jsx
  // `bilanzGefragt`) naît à la première ouverture de la Lage dans la SEMAINE CIVILE, seulement
  // pour les quatre profils du bilan qui ont le droit (`sonder.josan_bilanz`), seulement si la
  // semaine n'a pas encore de photo (`wochenbildFaellig`). Un essai par page et semaine.
  Object.freeze({ name: "wochenbild", schluessel: /^state:smart-bilanz$/, jeSchluessel: 1, nurBoot: false }),
  // R3.4 — Koordinator 28.10.2026 (Option A, Inhaber R3.3 « dépôt d'ouverture ») : l'agrégat de
  // paie de la période regardée (statistik/lohnkosten.js `lohnkostenAblegen`). Seulement avec
  // `schreiben.lohnkosten_ablage` (torWache, sinon pas de requête), seulement s'il a CHANGÉ
  // (`gleich`, et le hash `ABLAGE_VERSUCHT` : un essai par période, contenu et page).
  // R3.5.4 (28.10.2026, Koordinator #20 17:43Z, EXT-25) — PRÄZISIERT : die Option A bleibt, idempotent. Zur
  // Ausnahme gehört genau EINE Verlauf-Zeile `lohnkosten_hinterlegt` je echtem Dépôt (`folge` : state:eventlog
  // und state:eventlog_stand, je höchstens so oft wie ein Dépôt dieser Seitenladung gezählt wurde ; ohne Dépôt
  // zählt jede eventlog-Schreibung). Zweimal öffnen ohne Datenänderung : 0, eventlog eingeschlossen.
  Object.freeze({ name: "lohnkosten_ablage", schluessel: /^state:lohnkosten$/, jeSchluessel: 1, nurBoot: false, folge: /^state:eventlog(_stand)?$/ }),
  // R3.5.5 — Koordinator 28.10.2026 (#34, Nachtrag EXT-25) : `planfolger_geburt`. LN und Checkliste
  // ENTSTEHEN beim Laden des Plans, ohne Geste — Inhaber-Wortlaut 507/452/516 (lib/dokument/planFolger.js,
  // App.jsx `planFolgenAufGeraet`). Gedeckt ist NUR die Geburt eines fehlenden Plan-Dokuments :
  // `rpc/dokument_setzen[state:dokumente]` mit einer Fiche in Version 1 ohne Vorgänger (`detail` = ihre
  // Wurzel, je Dokument höchstens einmal), plus ihre eine Verlauf-Zeile `ausgangsdokument_erzeugt`
  // (`folge` : state:eventlog, state:eventlog_stand, je Geburt einmal). Eine neue Version, ein Ganz-Schreiben
  // von state:dokumente, ein zweites Öffnen : nicht gedeckt.
  Object.freeze({ name: "planfolger_geburt", schluessel: /^rpc\/dokument_setzen\[state:dokumente\]$/, jeSchluessel: 1, jeDetail: true, nurBoot: false, folge: /^state:eventlog(_stand)?$/ }),
  // R3.4 — Koordinator 28.10.2026 : la vérification d'actualité des FG confirmées à l'ouverture
  // du reiter FG de la Dispo (FgVorschlaege.jsx, concept §14, Inhaber-Entscheid). Seulement avec
  // `fahrgemeinschaft` en écriture, seulement si un problème est RÉELLEMENT constaté (`geaendert`),
  // idempotente : une seconde ouverture n'écrit rien.
  Object.freeze({ name: "fg_aktualitaet", schluessel: /^(state:fahrgemeinschaften|state:fahrgemeinschaft_probleme)$/, jeSchluessel: 1, nurBoot: false }),
  // K4-NOTIF-WERKZEUGE — Koordinator 29.10.2026 (#43 6500319819 Punkt 2, 6501224852) : `glocken_waechter`. Unter
  // read_from["notifications:kv"] = "aus" lesen die Glocken-Wächter (MaterialWaechter, FuhrparkWaechter) beim Mounten
  // die Tabelle (glocke_meldungen, LESE_RPCS) statt der eingefrorenen Kopie und ziehen zurück, was ihre Regel nicht mehr
  // emittieren würde (repository.raeumeAuf → hinfaelligeMeldungIds ; hinfaelligeUebernommenIds,
  // hinfaelligeMaterialGeplantIds) : `rpc/glocke_zurueckziehen`. Gedeckt ist NUR der Rückzug HINFÄLLIGER Glocken, nie
  // einer im Soll (Bank src/__tests__/k4/glocken-waechter-nur-hinfaellig.test.js, kv und aus) ; höchstens fünf
  // Rückzüge je Seitenladung (Material : Rückgabe fällig, Übernahme, Mindestbestand, Material geplant ; Fuhrpark : TÜV).
  // Ein Senden (glocke_senden) ist hier NICHT gedeckt. Die Bank sieht den Aufrufer nicht : die Obergrenze ist die Grenze.
  Object.freeze({ name: "glocken_waechter", schluessel: /^rpc\/glocke_zurueckziehen$/, jeSchluessel: 5, nurBoot: false }),
  // K4-GLOCKE-AUSNAHME — 30.10.2026 (#43 6511094666, K4-AUDIT-29) : `glocken_waechter_senden`. Beim START senden zehn
  // Stellen der Dispo-Hülle, was HEUTE fällig geworden ist und der Server noch nicht hat (serverHatSchon) — App.jsx
  // ablaufAmBootMelden und die neun `sendeAlle` der Wächter (GLOCKEN_WAECHTER_FAMILIEN). Gedeckt ist NUR ein
  // `rpc/glocke_senden` beim Start (nurBoot), dessen Lot GANZ aus den Familien EINES Wächters besteht (`detail` =
  // glockenWaechterQuelle, von der Boot-Bank gelesen) ; höchstens 2 je Wächter und Seitenladung (der erste Versuch und
  // der eine sofortige Rejeu, den notifications/repository.js `senden` vor der Pause zulässt). Fremde Familien, ein
  // gemischtes Lot, die Kopie state:notifv2 (kv an) und jede Sendung nach dem Start : Versuch. Der Rückzug bleibt oben.
  Object.freeze({ name: "glocken_waechter_senden", schluessel: /^rpc\/glocke_senden$/, jeSchluessel: 2, jeDetail: true, nurBoot: true }),
]);

/** K4-GLOCKE-AUSNAHME — die Id-Familien, die die Start-Wächter senden, und ihr Wächter. */
export const GLOCKEN_WAECHTER_FAMILIEN = Object.freeze({
  "dok-ablauf:": "ablauf", "dok-ablauf-ma:": "ablauf",                          // App.jsx ablaufAmBootMelden → verwaltung/repository.js dokumentAblaufMelden
  "material-rg-faellig:": "material", "material-bestand:": "material",          // MaterialWaechter.jsx
  "fz-tuev:": "fuhrpark",                                                       // FuhrparkWaechter.jsx
  "ks-beleg-mahnung:": "kraftstoff",                                            // KraftstoffWaechter.jsx
  "au-fehlt:": "abwesenheit",                                                   // AbwesenheitWaechter.jsx
  "uk-pruefung:": "unterkunft-pruefung", "uk-leerstand:": "unterkunft-leerstand",
  "uk-bedarf:": "unterkunft-bedarf", "uk-freigabe:": "unterkunft-freigabe",     // UnterkunftWaechter.jsx (vier Tore)
  "aufgabe-eskal:": "koordination",                                             // KoordinationWaechter.jsx
});
/** Der Wächter hinter einem `glocke_senden`-Körper (`{ p_liste }`, roh oder gelesen) — oder `null`, sobald eine
 *  Glocke keiner seiner Familien angehört, zwei Wächter sich mischen oder das Lot leer ist. */
export function glockenWaechterQuelle(body) {
  let b = body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { return null; } }
  const liste = b && Array.isArray(b.p_liste) ? b.p_liste : [];
  let quelle = null;
  for (const n of liste) {
    const id = String((n && n.id) || "");
    const praefix = Object.keys(GLOCKEN_WAECHTER_FAMILIEN).find((p) => id.startsWith(p));
    const q = praefix ? GLOCKEN_WAECHTER_FAMILIEN[praefix] : null;
    if (!q || (quelle && q !== quelle)) return null;
    quelle = q;
  }
  return quelle;
}

/** Die Ausnahme, unter die dieser Versuch fällt — oder `null`. `zaehler` = Map je Seitenladung. */
export function benannteAusnahme(schluessel, { boot = false, vorlauf = false, zaehler = new Map(), detail = null } = {}) {   // R3.5.5 : `detail` = die Identität hinter dem Schlüssel (planfolger_geburt : Wurzel der geborenen Fiche)
  const k = String(schluessel || "");
  for (const a of BENANNTE_AUSNAHMEN) {
    if (a.folge && a.folge.test(k)) {   // R3.5.4 : die Folge-Schreibung eines gezählten Dépôts, nie mehr als Dépôts
      const nf = (zaehler.get(a.name + "|folge|" + k) || 0) + 1;
      if (nf <= (zaehler.get(a.name) || 0)) { zaehler.set(a.name + "|folge|" + k, nf); return a.name; }
    }
    if (!a.schluessel.test(k) || (a.nurBoot && !boot) || (a.nurVorlauf && !vorlauf)) continue;
    if (a.jeDetail && !detail) continue;   // R3.5.5 : ohne Identität (keine Geburt) nicht gedeckt
    const zk = a.name + "|" + k + (a.jeDetail ? "|" + detail : "");
    const n = (zaehler.get(zk) || 0) + 1;
    if (n > a.jeSchluessel) return null;
    zaehler.set(zk, n);
    zaehler.set(a.name, (zaehler.get(a.name) || 0) + 1);
    return a.name;
  }
  return null;
}
