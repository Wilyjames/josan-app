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
//    baustelleArchivieren ≤ 1 dans l'app (la question vient du serveur, clé zwilling:fenster_server_1223)
//    planungNachVertrag  wochenkontingentSetzen ≤ 2 (actif sans contrat ni Wochenkontingent) · kontingentFreigeben ≤ 1 (plan)
// ============================================================
import { sGet } from "../../storage.js";
import { ficheLuecken, ficheAktiv } from "../../../modules/stammdaten/ficheLuecken.js";
import { maOhneVertrag } from "../../planung/vertragsKontingent.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { berlinTag } from "../../dates.js";
import { kontingentEinmalAn, kontingentFall, kontingentAlleSetzen, kontingentAlleZurueck, maText } from "../../../modules/stammdaten/kontingentAlle1223.js";   // S2 23.12.
import { rechteSetzen, jeKontoGeben, jeKontoBeenden } from "../../rechte.js";   // V6.reprise
import { fensterZurueck, baustellenArchivieren } from "../fensterServer1223.js";   // C2-PLAFONDS lot 4
import { frischLesen as pnvLesen, regelungSetzen as pnvSetzen } from "../../../modules/stammdaten/planungNachVertragQuellen.js";   // V6.reprise

const txt = (v) => (v == null ? "" : String(v).trim());
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const stamm = (cache) => einmal(cache, "stamm", () => sGet("app:stammdaten", null));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });
const PLAN = "Braucht den Wochenplan, der nur im offenen Fenster liegt";
const KONTEN = "Konten liest nur die Konten-Prüfung mit Admin-Zugang";
const S = (x) => `D4.stammdaten.${x}`;

// ------------------------------------------------------------
//  V6.reprise (17.12, recadrage : le plafond d'un pas = ce que le code permet ; la prudence = le niveau réglé).
//    re.module   rechte_setzen (rechte.js#rechteSetzen), UNE case { profil, droit, an } ; Rückgängig = la case inverse → ≤ 4
//    re.jeKonto  rechte_je_konto_geben ; Rückgängig = rechte_je_konto_beenden → ≤ 4
//    st.arbzg    arbzg_regelung_setzen(p_an) (relu juste avant, comme l'écran) ; Rückgängig = l'état d'avant → ≤ 4
//    st.regelung vertrag_kontingent_regelung_setzen (UNE clé : sperre « an »/« aus », toleranz, basis) ; Rückgängig = la valeur
//                d'avant, relue juste avant → ≤ 4
//  Restent à 1, raison TECHNIQUE dite : ce que la fiche Stammdaten tient (paramètres, Bundesland, Entfernen et ses
//  suites, Lohn-Meldung) s'écrit par l'état de la fenêtre (setStammdaten, App.jsx) — aucun chemin d'écriture hors d'elle.
// ------------------------------------------------------------
async function sb() { const { supabase } = await import("../../../supabase.js"); return supabase; }
async function arbzgLesen() { const { leseReadFrom } = await import("../../../data/backendFlag.js"); const k = await leseReadFrom(); return !!(k && k["planung:arbzg_streng"] === "an"); }
async function arbzgSetzen(an) {
  const { data, error } = await (await sb()).rpc("arbzg_regelung_setzen", { p_an: !!an });
  if (error) throw new Error(error.message || String(error));
  return !!(data && data.nachher === "an");
}
const FENSTER = "Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb";
const PNV_FELDER = Object.freeze(["sperre", "toleranz", "basis"]);
const pnvWert = (feld, v) => (feld === "sperre" ? (v === true || v === "an" ? "an" : "aus") : v == null ? null : String(v));
const REGELUNG = { id: "st.regelung", ablauf: S("planungNachVertrag"), schritt: "stammdaten.kontingentRegelungSetzen", text: "Regelung „Planung nach Vertrag“ setzen",
  entwurf: (c) => ({ feld: PNV_FELDER.includes(c.feld) ? c.feld : "", wert: c.wert == null ? null : String(c.wert) }),
  ausfuehren: async (e) => {
    if (!PNV_FELDER.includes(e.feld)) throw new Error("Unbekannte Einstellung");
    const vorher = pnvWert(e.feld, ((await pnvLesen()) || {})[e.feld]);
    await pnvSetzen(e.feld, pnvWert(e.feld, e.wert));
    return { feld: e.feld, vorher };
  },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { if (PNV_FELDER.includes(ergebnis.feld)) await pnvSetzen(ergebnis.feld, ergebnis.vorher); } };
const RECHTE_MODUL = { id: "re.module", ablauf: "D4.rechte.rollenRechte", schritt: "rechte.moduleJeProfilSpeichern", text: "Module je Profil speichern",
  entwurf: (c) => ({ drole: txt(c.drole), recht: txt(c.recht), an: c.an === true }),
  ausfuehren: async (e) => { await rechteSetzen(await sb(), [{ drole: e.drole, recht: e.recht, an: e.an === true }]); return { drole: e.drole, recht: e.recht, an: e.an === true }; },
  rueckgaengig: async (e) => { await rechteSetzen(await sb(), [{ drole: e.drole, recht: e.recht, an: e.an !== true }]); } };
const RECHTE_KONTO = { id: "re.jeKonto", ablauf: "D4.rechte.jeKonto", schritt: "rechte.jeKontoGeben", text: "Recht für die Vertretung geben",
  entwurf: (c) => ({ konto: txt(c.konto), recht: txt(c.recht), bis: txt(c.bis) || null }),
  ausfuehren: async (e) => { await jeKontoGeben(await sb(), { konto: e.konto, recht: e.recht, bis: e.bis || null, grund: "Vertretung (Vorschlag des Zwillings)" }); return { konto: e.konto, recht: e.recht }; },
  rueckgaengig: async (e) => { await jeKontoBeenden(await sb(), { konto: e.konto, recht: e.recht }); } };
const ARBZG = { id: "st.arbzg", ablauf: S("arbzgRegelung"), schritt: "stammdaten.arbzgRegelungSchalten", text: "ArbZG-Prüfung umschalten",
  entwurf: (c) => ({ an: c.an === true }),
  ausfuehren: async (e) => { const vorher = await arbzgLesen(); const nachher = vorher === (e.an === true) ? vorher : await arbzgSetzen(e.an === true); return { vorher, nachher }; },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { if (typeof ergebnis.vorher === "boolean" && ergebnis.vorher !== ergebnis.nachher) await arbzgSetzen(ergebnis.vorher); } };

export const VERW_STAMM_GESTEN = Object.freeze([
  // 2b
  nur("pk.wiederherstellen", "D4.papierkorb.zurueckholen", "papierkorb.wiederherstellen", "Gelöschten Eintrag aus dem Papierkorb zurückholen", "Ob ein Löschen ein Irrtum war, erkennt nur ein Mensch"),
  nur("pk.endgueltig", "D4.papierkorb.endgueltig", "papierkorb.endgueltigLoeschen", "Eintrag endgültig löschen", "Nach 30 Tagen räumt schon der tägliche Lauf des Servers"),
  nur("rg.annehmen", "D4.rueckgaengig.archivRueckgaengig", "rueckgaengig.angebotAnnehmen", "Rückgängig-Angebot annehmen", "Rückgängig ist eine menschliche Wahl"),
  nur("pf.melden", "D4.pflichten.deckung", "pflichten.deckungMelden", "Fehlenden Nachweis beim Mitarbeiter anfordern", "Die Deckung rechnet nur die geöffnete Mitarbeiter-Akte"),
  RECHTE_MODUL,
  RECHTE_KONTO,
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
    entwurf: (c) => ({ ma: c.ma, austritt: c.austritt }), deckel: 2, deckelGrund: "Entfernen läuft in der Stammdaten-Fiche des offenen Fensters (App.jsx): ein Vorschlag, kein Schreibweg außerhalb" },
  nur("st.planLeeren", S("austritt"), "stammdaten.austrittPlanLeeren", "Schichten nach dem Austritt freigeben", "Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx)"),
  nur("st.kaskade", S("austritt"), "stammdaten.austrittKaskade", "Dokumente nach dem Austritt archivieren", "Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx)"),
  nur("st.lohnMelden", S("austritt"), "stammdaten.austrittLohnMelden", "Austritt an den Lohn melden", "Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx); kein eigener Lohn-Schreibweg"),
  nur("st.funktionKatalog", S("funktionsKatalog"), "stammdaten.funktionKatalogPflegen", "Unbekanntes Funktionskürzel anlegen", PLAN),
  ARBZG,
  nur("st.parameter", S("parameter"), "stammdaten.parameterSetzen", "Parameter setzen", FENSTER),
  nur("st.adresse", S("baustellenAdressen"), "stammdaten.baustelleAdresseSchreiben", "Adresse einer Baustelle eintragen", PLAN),
  nur("st.koordinaten", S("baustellenAdressen"), "stammdaten.baustelleKoordinatenPruefen", "Adresse einer Baustelle prüfen (Koordinaten)", "Die Prüfung der Adresse läuft nur aus der Ansicht"),
  nur("st.bundesland", S("baustellenAdressen"), "stammdaten.baustelleBundeslandSetzen", "Bundesland einer Baustelle setzen", FENSTER),
  { id: "st.baustelleArchiv", ablauf: S("baustelleArchivieren"), schritt: "stammdaten.baustelleArchivieren", text: "Baustellen ohne Einsatz seit 60 Tagen archivieren",   // C2-PLAFONDS lot 4 : la question vient du serveur, l'app exécute après le Ja
    entwurf: (c) => ({ anzahl: c.anzahl }), deckel: 1, deckelGrund: "Die Frage stellt der Server, sobald 60 Tage lang nichts geplant ist",
    ausfuehren: baustellenArchivieren, rueckgaengig: async (e, ctx, ergebnis) => { await fensterZurueck(ergebnis && ergebnis.auftrag); } },
  REGELUNG,
  { id: "st.wochenkontingent", ablauf: S("planungNachVertrag"), schritt: "stammdaten.wochenkontingentSetzen", text: "Wochenkontingent für Mitarbeiter ohne Vertrag setzen",
    entwurf: (c) => ({ ma: c.ma }), deckel: 2, deckelGrund: "Den Wert kennt nur ein Mensch" },
  // S2 (23.12.2026, clé zwilling:kontingent_einmal_1223) : 79 fiches sans contrat = UNE question, avec la valeur que l'app suppose déjà. Seul un Ja écrit.
  { id: "st.wochenkontingentAlle", ablauf: S("planungNachVertrag"), schritt: "stammdaten.wochenkontingentSetzen", text: "Wochenkontingent für alle ohne Vertrag setzen",
    entwurf: (c) => ({ Personen: c.ma.length, "Stunden je Woche": c.stunden, maId: maText(c.ma) }), deckel: 3, deckelGrund: "Den Wert bestätigt ein Mensch, für alle zusammen",
    ausfuehren: (e) => kontingentAlleSetzen(e), rueckgaengig: (e, ctx, ergebnis) => kontingentAlleZurueck(ergebnis) },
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
    if (kontingentEinmalAn()) return [];   // une seule question : st.wochenkontingentAlle
    const heute = berlinTag(jetzt);
    return maOhneVertrag(sd).filter((m) => ficheAktiv(m, heute))
      .map((m) => ({ schluessel: `st.wochenkontingent:${m.id}`, ctx: { ma: txt(m.id) } }));
  } },
  { id: "st.wochenkontingentAlle", geste: "st.wochenkontingentAlle", async finden(cache, jetzt = new Date()) {
    if (!kontingentEinmalAn()) return [];
    const f = kontingentFall(await stamm(cache), berlinTag(jetzt));
    return f ? [f] : [];
  } },
]);
