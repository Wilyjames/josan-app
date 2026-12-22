// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/module.js — les 73 modules du concept (ch. 9, §9) rangés en 9 domaines.
//  Les 73 = les dossiers src/modules/ relevés par l'inventaire du catalogue (KATALOG-1213) : 58 portent des lignes, 15 sont
//  techniques (aucune décision : dit, pas caché). Les lignes écrites hors d'un module (Regelwerk src/lib, ancien écran central,
//  fonction serveur, Mitarbeiter-Zwilling ajouté après l'inventaire) sont comptées à part : 1535 reste exact, rien n'échappe.
//  « tut » : ce que le Zwilling y fait (ch. 6). `ansicht` : la vue de l'app à ouvrir (null = pas d'écran du bureau, dit).
//  PUR.
// ============================================================
import { liste, txt, nameVon } from "./daten.js";

const f = Object.freeze;
export const DOMAENEN = f([
  ["planung", "Planung"], ["terrain", "Terrain"], ["ablaeufe", "Abläufe & Koordination"], ["leistung", "LN & Projekte"], ["geld", "Geld"],
  ["ressourcen", "Ressourcen"], ["konformitaet", "Verwaltung & Konformität"], ["kommunikation", "Kommunikation & Smart"], ["zentral", "Wochenplan & Zentrale"],
].map(([id, label]) => f({ id, label })));

const m = (id, domaene, label, fach, ansicht, tut) => f({ id, domaene, label, fach: f(fach), ansicht, tut, technisch: false });
const t = (id, domaene, label, tut) => f({ id, domaene, label, fach: f([]), ansicht: null, tut, technisch: true });
export const MODULE = f([
  m("einsatzsteuerung", "planung", "Einsatzsteuerung", ["einsatzleiter"], "plan", "Zeigt die Wirkung jeder Änderung, prüft die Abdeckung der nächsten Wochen und reiht den Ersatz."),
  m("bestaetigung", "planung", "Bestätigung", ["einsatzleiter"], "unbest", "Zeigt Bestätigungen mit Risiko zuerst und erinnert zum richtigen Zeitpunkt."),
  m("durchfuehrung", "planung", "Durchführung", ["einsatzleiter"], "durchfuehrung", "Vergleicht Plan und Ist und zeigt nur die Widersprüche."),
  m("abwesenheit", "planung", "Abwesenheit", ["einsatzleiter"], "abwesenheiten", "Nennt zu jedem Antrag die betroffenen Schichten, die Abdeckung und die Optionen."),
  m("antraege", "planung", "Anträge", ["einsatzleiter"], "antr", "Prüft einen Tausch vor der Entscheidung und bringt einen Vorschuss zum richtigen Profil."),
  m("zeitMeldung", "planung", "Zeitmeldung", ["einsatzleiter"], "durchfuehrung", "Vergleicht die gemeldete Zeit mit dem Plan und zeigt nur Abweichungen."),
  m("zeitbefund", "planung", "Zeitbefund", ["einsatzleiter"], "durchfuehrung", "Gleicht Plan, Anwesenheit und gemeldete Stunden ab und schlägt die Freigabe vor."),
  m("dispoteam", "planung", "Dispo-Team", [], "msgs", "Macht aus einer Nachricht eine Aufgabe an ihrem Objekt."),

  m("ma", "terrain", "Mitarbeiter-App", ["mitarbeiter"], null, "Zeigt dem Mitarbeiter seine eigene Schicht, Fahrt, Unterkunft und den nächsten Schritt."),
  m("maDesign2", "terrain", "Mitarbeiter-App · Heute und Plan", ["mitarbeiter"], null, "Zeigt den Tag und die nächste Aufgabe an einer Stelle."),
  m("ma-einreichen", "terrain", "Einreichen", ["mitarbeiter"], null, "Sagt nach dem Senden, wer es bearbeitet und was dann passiert."),
  m("ma-profil", "terrain", "Mein Profil", ["mitarbeiter"], null, "Warnt vor dem Ablauf eines Nachweises und nennt die Schichten, die daran hängen."),
  m("maB3", "terrain", "Mitarbeiter-App · Tank und Material", ["mitarbeiter"], null, "Schlägt den Betrag aus der geplanten Fahrt vor."),
  m("maHeute", "terrain", "Heute", ["mitarbeiter"], null, "Bündelt Schicht, Checkliste und Unterschriften des Tages."),
  m("ma-design", "terrain", "Mitarbeiter-App · Rahmen", ["mitarbeiter"], null, "Hält Kopf, Karten und Hinweise der Mitarbeiter-App zusammen."),
  m("maTeamB1", "terrain", "Mein Team", ["mitarbeiter"], null, "Hält Nachrichten an ihrer Schicht."),
  m("maTeamB2", "terrain", "Mein Team · Kanäle", ["mitarbeiter"], null, "Hält Kanäle und Lesebestätigungen."),
  m("anforderungen", "terrain", "Anforderungen", [], "msgs", "Verfolgt jede Anforderung, bis sie erledigt ist."),
  m("mitteilungen", "terrain", "Mitteilungen", [], "msgs", "Zeigt, wer eine Mitteilung noch nicht gelesen hat."),
  m("bautagebuch", "terrain", "Bautagebuch", ["sakra", "einsatzleiter"], "berichte", "Bringt eine gemeldete Behinderung zum Projekt."),
  m("arbeitsunfall", "terrain", "Arbeitsunfall", ["fuhrpark", "verwaltung"], "fzereignis", "Meldet einen Unfall ohne Umweg an die Geschäftsführung."),
  t("ma-suche", "terrain", "Suche der Mitarbeiter-App", "Findet Schicht, Dokument und Nachricht."),
  t("maTabbar", "terrain", "Leiste der Mitarbeiter-App", "Führt durch die Mitarbeiter-App."),
  t("maTabbarB2", "terrain", "Leiste der Mitarbeiter-App · Beispieldaten", "Liefert nur Beispieldaten."),
  t("geraet", "terrain", "Gerät und Berechtigungen", "Fragt Standort, Kamera und Mitteilungen des Geräts ab."),

  m("tagesbericht", "ablaeufe", "Tagesberichte und Netz", ["teamleiter", "chefin"], "tagesberichte_team", "Vergleicht jeden Ablauf mit seinem Modell und füllt den Tagesbericht mit dem, was getan wurde."),
  m("ketten", "ablaeufe", "Ketten", ["teamleiter", "chefin"], "koord", "Startet die nächste Aufgabe, wenn die vorige zu Ende ist."),
  m("koordination", "ablaeufe", "Koordination", ["teamleiter"], "koord", "Macht aus einer Abweichung eine Aufgabe und schlägt sie zur Abnahme vor."),
  m("todo", "ablaeufe", "Aufgaben", ["teamleiter"], "todosall", "Reiht offene Aufgaben nach ihrer Wirkung."),

  m("ln", "leistung", "Leistungsnachweise", ["lnb"], "ln", "Bereitet den LN aus Plan und Durchführung vor und prüft ihn vor dem Versand."),
  m("projekte", "leistung", "Projekte", ["projektmanager"], "projekte", "Sagt den Verbrauch des LV voraus und schlägt den Nachtrag rechtzeitig vor."),
  m("projektierung", "leistung", "Projektierung", ["projektmanager", "einsatzleiter"], "projekte", "Liest aus dem Sicherungsplan Personen, Funktionen und Material."),
  m("abschluss", "leistung", "Abschluss", ["lohn"], "lohnmonat", "Nennt, was den Abschluss aufhält, und wer es löst."),
  m("anschlaege", "leistung", "Anschläge", ["projektmanager"], "projekte", "Zeigt, wer den Anschlag noch nicht gelesen hat."),
  m("postfachDomaenen", "leistung", "Postfächer", ["lnb"], "postfach", "Ordnet einen Eingang seinem Objekt zu."),

  m("kraftstoff", "geld", "Kraftstoff", ["kraftstoff"], "fuel", "Gleicht den Tankbeleg mit Fahrt und Fahrzeug ab und bündelt geprüfte Belege."),
  m("lohn", "geld", "Lohn", ["lohn"], "lohnmonat", "Zeigt nur den Fortschritt: was die Freigabe aufhält. Keine Rechnung, kein Betrag."),
  m("statistik", "geld", "Statistik", ["statistiker"], "finanzen", "Misst die Wirtschaftlichkeit je Baustelle und schlägt Zuordnungen vor."),

  m("fuhrpark", "ressourcen", "Fuhrpark", ["fuhrpark"], "fzliste", "Schlägt das Fahrzeug aus dem Plan vor und prüft TÜV und Führerschein gegen künftige Schichten."),
  m("fahrgemeinschaft", "ressourcen", "Fahrgemeinschaft", ["fahrgemeinschaft"], "fahrgemeinschaft", "Bildet die Gruppen bei jeder Planänderung neu."),
  m("material", "ressourcen", "Material", ["material"], "material", "Leitet den Bedarf aus dem Plan ab und löst Rückgaben am Baustellenende aus."),
  m("unterkunft", "ressourcen", "Unterkunft", ["unterkunft"], "unterkunft", "Vergleicht Unterkunft und Tankgeld und meldet bezahlte leere Betten."),

  m("verwaltung", "konformitaet", "Verwaltung", ["verwaltung"], "stamm", "Prüft Nachweise gegen den künftigen Plan."),
  m("stammdaten", "konformitaet", "Stammdaten", ["verwaltung"], "stamm", "Startet beim Eintritt die Aufnahme und nennt beim Austritt die offenen Schichten."),
  m("pflichten", "konformitaet", "Pflichten", ["verwaltung"], "dokumente", "Warnt, bevor ein Nachweis abläuft."),
  m("dateien", "konformitaet", "Dateien", ["verwaltung"], "datencenter", "Hängt ein Dokument an sein Objekt."),
  m("datencenter", "konformitaet", "Datencenter", ["master"], "datencenter", "Ordnet einen Eingang zu und schließt die passende Anfrage."),
  m("dokumentation", "konformitaet", "Dokumentation", ["verwaltung"], "dokumentation", "Hält Nachweise und Leitfäden an ihrem Objekt."),
  m("audit", "konformitaet", "Audit", ["qm"], "abweichungen", "Verbindet eine Abweichung mit ihrer Ursache und misst, ob die Maßnahme wirkt."),
  m("notation", "konformitaet", "Notation", ["einsatzleiter"], "notation", "Schlägt objektive Punkte aus erfassten Fakten vor."),
  m("rechte", "konformitaet", "Rechte", ["master"], "konto", "Findet Träger und Vertretungen ohne das nötige Recht."),
  m("konto", "konformitaet", "Konto", ["master"], "konto", "Findet Konten ohne Personalakte."),
  m("papierkorb", "konformitaet", "Papierkorb", ["master"], "speicher", "Holt Gelöschtes zurück."),
  m("rueckgaengig", "konformitaet", "Rückgängig", ["master"], "verlauf", "Nimmt einen Schritt über seine eigene Tür zurück."),

  m("notifications", "kommunikation", "Benachrichtigungen", [], "lage", "Meldet jedes Ereignis einmal je Profil und löscht die Meldung, wenn es erledigt ist."),
  m("chat", "kommunikation", "Chat", [], "msgs", "Hält eine Nachricht an ihrer Schicht."),
  m("smart", "kommunikation", "Smart", ["teamleiter"], "lage", "Behält Entscheidungen und zeigt sie, wenn dieselbe Lage wiederkommt."),
  m("assistent", "kommunikation", "Josan", ["teamleiter"], "assistent", "Antwortet mit den Daten der App und handelt erst nach deinem Ja."),
  m("erfahrung", "kommunikation", "Erfahrung", ["qm"], "qmcockpit", "Bewahrt Lehren und bringt sie wieder."),
  m("verlauf", "kommunikation", "Verlauf", ["chefin"], "verlauf", "Ist das Gedächtnis: nachsehen und belegen."),

  m("phasec", "zentral", "Akten und Checklisten", ["master", "qm"], "dokumente", "Hält Checklisten und Akten je Auftrag."),
  m("diagnose", "zentral", "Diagnose", ["master"], "diagnose", "Prüft die Gesundheit des Zwillings: Frische, Fehler, Vorhersage gegen Ist."),
  t("cockpitMetier", "zentral", "Cockpit der Fachprofile", "Zeigt jedem Profil seinen Ausschnitt."),
  t("kennzahlenSchirm", "zentral", "Kennzahlen", "Zeigt Zahlen auf einem großen Schirm."),
  t("demo", "zentral", "Übungsdaten", "Liefert Übungsdaten, nie echte."),
  t("gemeinsam", "zentral", "Gemeinsame Bausteine", "Liefert Knöpfe, Listen und leere Zustände."),
  t("navigation", "zentral", "Navigation", "Führt durch die App."),
  t("pwa", "zentral", "App-Aktualisierung", "Bringt eine neue Version auf das Gerät."),
  t("schale", "zentral", "Rahmen der App", "Hält Menü, Kopf und Inhalt zusammen."),
  t("suche", "zentral", "Suche", "Findet ein Objekt und öffnet es."),
  t("tutorial", "zentral", "Einführung", "Führt durch die ersten Schritte."),
  t("tutorial-integriert", "zentral", "Einführung im Bild", "Erklärt eine Seite direkt auf der Seite."),
  t("zwillingRechner", "zentral", "Rechner des Zwillings", "Rechnet Wochen im Hintergrund nach."),
]);
const NACH_ID = new Map(MODULE.map((x) => [x.id, x]));
export const modulVon = (id) => NACH_ID.get(id) || null;

/** Les lieux hors module : comptés, montrés à part. */
export function ausserhalbVon(m0) {
  const s = txt(m0);
  if (NACH_ID.has(s)) return null;
  if (s.startsWith("legacy/")) return { id: "zentrale", label: "Alte Zentrale" };
  if (s.startsWith("lib/")) return { id: "regelwerk", label: "Regelwerk der App" };
  if (s.startsWith("supabase/")) return { id: "server", label: "Server" };
  if (s === "zwillingMa") return { id: "zwillingMa", label: "Mein Zwilling (Mitarbeiter), nach dem Konzept dazugekommen" };
  return { id: "sonst", label: "Ohne Modul" };
}
/** Le profil métier d'une ligne hors module : d'après le nom de l'écran (« legacy/App.jsx (Lohn) »). */
const FACH_ZENTRALE = f({ "PlanEdit · Wochenplan": ["einsatzleiter"], WhatsAppExport: ["einsatzleiter"], "App-Schale": ["einsatzleiter"], Cockpit: ["einsatzleiter"],
  Antraege: ["lohn"], Lohn: ["lohn"], Kraftstoff: ["kraftstoff"], MaterialView: ["material"], FinanzenView: ["statistiker"], KontoView: ["master"], "MA · Mitarbeiter-App": ["mitarbeiter"] });
export function fachprofile(m0) {
  const x = NACH_ID.get(m0);
  if (x) return x.fach;
  const z = /^legacy\/App\.jsx \((.+)\)$/.exec(txt(m0));
  return (z && FACH_ZENTRALE[z[1]]) || [];
}

/**
 * Les 9 domaines avec leurs modules et leurs lignes. zeilen null (catalogue pas lu) → comptes null (« nicht gelesen »), jamais 0.
 * → { domaenen:[{ id, label, zeilen, module:[{ …, zeilen, nachArt, profile }], ausserhalb:[{ id, label, zeilen }] }], anzahl, zeilen }
 * Invariant : Σ domaenen.zeilen = zeilen.length ; Σ modules + ausserhalb d'un domaine = son compte.
 */
export function moduleNachDomaene(zeilen) {
  const gelesen = Array.isArray(zeilen), alle = liste(zeilen);
  const leer = () => ({ aktion: 0, entscheidung: 0, meldung: 0 });
  const domaenen = DOMAENEN.map((d) => {
    const hier = alle.filter((z) => z.d === d.id);
    const module = MODULE.filter((x) => x.domaene === d.id).map((x) => {
      const ihre = alle.filter((z) => z.m === x.id && z.d === d.id), nachArt = leer(), je = new Map();
      for (const z of ihre) { if (nachArt[z.art] !== undefined) nachArt[z.art] += 1; for (const p of z.v || []) je.set(p, (je.get(p) || 0) + 1); } // garde:null-ok compteur
      return { ...x, zeilen: gelesen ? ihre.length : null, nachArt: gelesen ? nachArt : null,
        profile: gelesen ? [...je].sort((a, b) => b[1] - a[1]).map(([p, n]) => ({ profil: p, name: p === "cockpit" ? "Alle Büroprofile" : nameVon(p), zeilen: n })) : null };
    });
    const aus = new Map();
    for (const z of hier) {
      if (NACH_ID.has(z.m) && NACH_ID.get(z.m).domaene === d.id) continue;
      const o = NACH_ID.has(z.m) ? { id: z.m, label: `${NACH_ID.get(z.m).label} (gehört zu ${DOMAENEN.find((y) => y.id === NACH_ID.get(z.m).domaene).label})` } : ausserhalbVon(z.m);
      const e = aus.get(o.id) || { ...o, zeilen: 0 }; e.zeilen += 1; aus.set(o.id, e);
    }
    return { ...d, zeilen: gelesen ? hier.length : null, module, ausserhalb: [...aus.values()] };
  });
  return { domaenen, anzahl: MODULE.length, zeilen: gelesen ? alle.length : null };
}

/** Le lien retour : une vue de l'app → les modules du plan qu'elle porte (le premier est celui à ouvrir). */
export const moduleFuerAnsicht = (ansicht) => MODULE.filter((x) => x.ansicht && x.ansicht === txt(ansicht));
