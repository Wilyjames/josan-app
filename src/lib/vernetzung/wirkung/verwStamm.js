// ============================================================
//  VERNETZUNG V6.verw.2b + 2c (17.12.2026, B5) — DOMAINE verw : PAPIERKORB, RÜCKGÄNGIG, PFLICHTEN, RECHTE, DEMO (2b) ET
//  STAMMDATEN (2c). Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Fiches de personnes et comptes : AUCUN brouillon ne porte un nom, un e-mail ni une valeur de fiche — l'id de la fiche et
//  le libellé des champs. Aucun geste de ce fichier n'écrit : la fiche, les comptes et les droits restent au geste humain.
//  2b — aucune donnée ne permet une règle sûre (D4 : « décision humaine », « interdit », « aucune proposition ») :
//    D4.papierkorb.zurueckholen          wiederherstellen        → pk.wiederherstellen  ≤ 1 (une erreur de suppression, seul un humain la voit)
//    D4.papierkorb.endgueltig            endgueltigLoeschen      → pk.endgueltig        ≤ 1 (la purge des 30 jours est déjà au serveur)
//    D4.rueckgaengig.archivRueckgaengig  angebotAnnehmen         → rg.annehmen          ≤ 1 (annuler est un choix humain)
//    D4.pflichten.deckung                deckungMelden           → pf.melden            ≤ 1 (la couverture se calcule dans l'Akte ouverte)
//    D4.rechte.rollenRechte              moduleJeProfilSpeichern → re.module            ≤ 1 (un droit ne change que par un humain)
//    D4.rechte.jeKonto                   jeKontoGeben            → re.jeKonto           ≤ 1 (idem)
//    D4.demo.globaleDemo                 einschalten / ausschalten → demo.an / demo.aus ≤ 1 (aucun créneau de démo enregistré)
//    D4.demo.werksReset                  werksReset              → demo.reset           ≤ 1 (mise en service : décision explicite)
//  2c — Stammdaten : trois Vorschläge (≤ 2), le reste ≤ 1 avec sa raison :
//    neueinstellung    mitarbeiterAnlegen ≤ 1 · mitarbeiterFeldAendern ≤ 2 (Funktion, DATEV-PNr., Eintritt manquants : la valeur
//                      n'est connue que de l'humain) · mitarbeiterEinladen ≤ 1 · funktionenBestaetigen ≤ 1
//    kontenPruefen / kontenPflegen  kontoAkteVerknuepfen, kontoUmhaengen ≤ 1 (les comptes ne se lisent qu'avec l'accès Admin)
//    austritt          mitarbeiterEntfernen ≤ 2 (sortie atteinte ; irréversible et touche les mois de paie) ·
//                      austrittPlanLeeren, austrittKaskade ≤ 1 (partie du geste humain « Entfernen ») · austrittLohnMelden ≤ 1 (paie : V11)
//    funktionsKatalog  funktionKatalogPflegen ≤ 1 (les sigles inconnus viennent des imports de plan)
//    arbzgRegelung / parameter / planungNachVertrag.kontingentRegelungSetzen ≤ 1 (réglages humains)
//    baustellenAdressen  adresse, Koordinaten ≤ 1 (le plan et le géocodeur sont à l'écran) · bundeslandSetzen ≤ 1 (paie : V11)
//    baustelleArchivieren ≤ 1 (les Einsätze par Baustelle viennent du plan)
//    planungNachVertrag  wochenkontingentSetzen ≤ 2 (actif sans contrat ni Wochenkontingent) · kontingentFreigeben ≤ 1 (plan)
// ============================================================
import { sGet } from "../../storage.js";
import { ficheLuecken, ficheAktiv } from "../../../modules/stammdaten/ficheLuecken.js";
import { maOhneVertrag } from "../../planung/vertragsKontingent.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { berlinTag } from "../../dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const stamm = (cache) => einmal(cache, "stamm", () => sGet("app:stammdaten", null));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });
const MENSCH = "Diese Einstellung entscheidet ein Mensch";
const PLAN = "Braucht den Wochenplan, der nur im offenen Fenster liegt";
const LOHN = "Lohn: folgt nach der Entscheidung der Chefin (Lohn-Domäne)";
const KONTEN = "Konten liest nur die Konten-Prüfung mit Admin-Zugang";
const S = (x) => `D4.stammdaten.${x}`;

export const VERW_STAMM_GESTEN = Object.freeze([
  // 2b
  nur("pk.wiederherstellen", "D4.papierkorb.zurueckholen", "papierkorb.wiederherstellen", "Gelöschten Eintrag aus dem Papierkorb zurückholen", "Ob ein Löschen ein Irrtum war, erkennt nur ein Mensch"),
  nur("pk.endgueltig", "D4.papierkorb.endgueltig", "papierkorb.endgueltigLoeschen", "Eintrag endgültig löschen", "Nach 30 Tagen räumt schon der tägliche Lauf des Servers"),
  nur("rg.annehmen", "D4.rueckgaengig.archivRueckgaengig", "rueckgaengig.angebotAnnehmen", "Rückgängig-Angebot annehmen", "Rückgängig ist eine menschliche Wahl"),
  nur("pf.melden", "D4.pflichten.deckung", "pflichten.deckungMelden", "Fehlenden Nachweis beim Mitarbeiter anfordern", "Die Deckung rechnet nur die geöffnete Mitarbeiter-Akte"),
  nur("re.module", "D4.rechte.rollenRechte", "rechte.moduleJeProfilSpeichern", "Module je Profil speichern", "Rechte ändert nur ein Mensch"),
  nur("re.jeKonto", "D4.rechte.jeKonto", "rechte.jeKontoGeben", "Recht für die Vertretung geben", "Rechte ändert nur ein Mensch"),
  nur("demo.an", "D4.demo.globaleDemo", "demo.globaleDemoEinschalten", "Vorführmodus einschalten", "Kein Vorführtermin ist gespeichert"),
  nur("demo.aus", "D4.demo.globaleDemo", "demo.globaleDemoAusschalten", "Vorführmodus ausschalten", "Kein Vorführtermin ist gespeichert"),
  nur("demo.reset", "D4.demo.werksReset", "demo.werksReset", "Auf Werkszustand zurücksetzen", "Die Inbetriebnahme entscheidet nur ein Mensch"),
  // 2c
  nur("st.anlegen", S("neueinstellung"), "stammdaten.mitarbeiterAnlegen", "Mitarbeiter anlegen", "Ein Vertrag oder eine Bewerbung ist in der App nicht erfasst"),
  { id: "st.feldAendern", ablauf: S("neueinstellung"), schritt: "stammdaten.mitarbeiterFeldAendern", text: "Fehlende Pflichtangaben einer Mitarbeiter-Akte ergänzen",
    entwurf: (c) => ({ ma: c.ma, felder: c.felder }), deckel: 2, deckelGrund: "Den Wert kennt nur ein Mensch" },
  nur("st.einladen", S("neueinstellung"), "stammdaten.mitarbeiterEinladen", "Mitarbeiter in die App einladen", KONTEN),
  nur("st.funktionen", S("neueinstellung"), "stammdaten.funktionenBestaetigen", "Vorgeschlagene Funktion übernehmen", PLAN),
  nur("st.kontoVerknuepfen", S("kontenPruefen"), "stammdaten.kontoAkteVerknuepfen", "Konto mit der Akte verknüpfen", KONTEN),
  nur("st.kontoUmhaengen", S("kontenPflegen"), "stammdaten.kontoUmhaengen", "Konto an die richtige Akte hängen", KONTEN),
  { id: "st.entfernen", ablauf: S("austritt"), schritt: "stammdaten.mitarbeiterEntfernen", text: "Ausgetretenen Mitarbeiter entfernen",
    entwurf: (c) => ({ ma: c.ma, austritt: c.austritt }), deckel: 2, deckelGrund: "Entfernen ist unwiderruflich und berührt die Lohnmonate" },
  nur("st.planLeeren", S("austritt"), "stammdaten.austrittPlanLeeren", "Schichten nach dem Austritt freigeben", "Teil der menschlichen Geste „Entfernen“"),
  nur("st.kaskade", S("austritt"), "stammdaten.austrittKaskade", "Dokumente nach dem Austritt archivieren", "Teil der menschlichen Geste „Entfernen“"),
  nur("st.lohnMelden", S("austritt"), "stammdaten.austrittLohnMelden", "Austritt an den Lohn melden", LOHN),
  nur("st.funktionKatalog", S("funktionsKatalog"), "stammdaten.funktionKatalogPflegen", "Unbekanntes Funktionskürzel anlegen", PLAN),
  nur("st.arbzg", S("arbzgRegelung"), "stammdaten.arbzgRegelungSchalten", "ArbZG-Prüfung umschalten", MENSCH),
  nur("st.parameter", S("parameter"), "stammdaten.parameterSetzen", "Parameter setzen", MENSCH),
  nur("st.adresse", S("baustellenAdressen"), "stammdaten.baustelleAdresseSchreiben", "Adresse einer Baustelle eintragen", PLAN),
  nur("st.koordinaten", S("baustellenAdressen"), "stammdaten.baustelleKoordinatenPruefen", "Adresse einer Baustelle prüfen (Koordinaten)", "Die Prüfung der Adresse läuft nur aus der Ansicht"),
  nur("st.bundesland", S("baustellenAdressen"), "stammdaten.baustelleBundeslandSetzen", "Bundesland einer Baustelle setzen", LOHN),
  nur("st.baustelleArchiv", S("baustelleArchivieren"), "stammdaten.baustelleArchivieren", "Baustelle ohne künftige Einsätze archivieren", PLAN),
  nur("st.regelung", S("planungNachVertrag"), "stammdaten.kontingentRegelungSetzen", "Regelung „Planung nach Vertrag“ setzen", MENSCH),
  { id: "st.wochenkontingent", ablauf: S("planungNachVertrag"), schritt: "stammdaten.wochenkontingentSetzen", text: "Wochenkontingent für Mitarbeiter ohne Vertrag setzen",
    entwurf: (c) => ({ ma: c.ma }), deckel: 2, deckelGrund: "Den Wert kennt nur ein Mensch" },
  nur("st.freigeben", S("planungNachVertrag"), "stammdaten.kontingentFreigeben", "Überschreitung des Kontingents freigeben", PLAN),
]);

export const VERW_STAMM_AUSLOESER = Object.freeze([
  { id: "st.feldAendern", geste: "st.feldAendern", async finden(cache, jetzt = new Date()) {
    const sd = await stamm(cache);
    if (!sd || !Array.isArray(sd.mitarbeiter)) return [];
    //  Les Funktionen confirmées vivent aussi dans la Verwaltung (maFunktionen) : sans elle lue, « Funktion fehlt » serait faux.
    const vw = await einmal(cache, "verwaltung", () => verwaltungRepository.uebersicht());
    if (!vw || typeof vw !== "object") return [];
    const heute = berlinTag(jetzt);
    return sd.mitarbeiter.filter((m) => m && txt(m.id) && ficheAktiv(m, heute))
      .map((m) => ({ m, fehlt: ficheLuecken(m, vw.maFunktionen || {}) })).filter(({ fehlt }) => fehlt.length)
      .map(({ m, fehlt }) => ({ schluessel: `st.feldAendern:${m.id}:${fehlt.join("+")}`, ctx: { ma: txt(m.id), felder: fehlt.join(", ") } }));
  } },
  { id: "st.entfernen", geste: "st.entfernen", async finden(cache, jetzt = new Date()) {
    const sd = await stamm(cache);
    if (!sd || !Array.isArray(sd.mitarbeiter)) return [];
    const heute = berlinTag(jetzt);
    return sd.mitarbeiter.filter((m) => m && txt(m.id) && ISO.test(txt(m.austritt)) && txt(m.austritt) < heute)
      .map((m) => ({ schluessel: `st.entfernen:${m.id}:${txt(m.austritt)}`, ctx: { ma: txt(m.id), austritt: txt(m.austritt) } }));
  } },
  { id: "st.wochenkontingent", geste: "st.wochenkontingent", async finden(cache, jetzt = new Date()) {
    const sd = await stamm(cache);
    if (!sd || !Array.isArray(sd.mitarbeiter)) return [];
    const heute = berlinTag(jetzt);
    return maOhneVertrag(sd).filter((m) => ficheAktiv(m, heute))
      .map((m) => ({ schluessel: `st.wochenkontingent:${m.id}`, ctx: { ma: txt(m.id) } }));
  } },
]);
