// ============================================================
//  PLANSPIEL 1222 · ville-module-ressourcen/ — LES MODULES de K3 (V1 ch. 6). Chaque règle est celle de l'écran de l'app
//  (zwillingRegler/verhalten/*, avec ses propres entrées : lagerInventar, offeneRueckgaben, planSchichten, flotteTuev1215) : rien n'est
//  recompté ici. Forme d'un module : ville-module/sicht.js. Lecture seule, aucun montant.
// ============================================================
import { vereinen } from "../ville-module/teile.js";
import { notationBefund, kontoBefund, traegerBefund, glockenBefund, chatAufgabenBefund, assistentBefund, erfahrungBefund, nurHierGeprueft } from "./befunde.js";

const V = "Ressourcen";
const WOCHEN = ["wochen", "Wochenplan"];

export const RESSOURCEN = Object.freeze([
  { id: "fuhrpark", viertel: V, name: "Fuhrpark", haus: "prof.fuhrpark", orte: ["bed.fahrzeug", "mod.fzliste", "mod.fzzuord", "mod.fzprotokoll", "mod.fzpostfach", "mod.fzfuehrerschein", "mod.fzadac", "mod.fzwartung", "mod.fzereignis", "mod.fzfahrten", "mod.fzversicherung", "mod.fzkosten"], ansicht: "fzliste", rechte: ["fzliste"], personen: true,
    tut: "Vergleicht die Schichten der nächsten 8 Wochen mit TÜV, Führerschein und Schäden und schlägt freie Fahrzeuge vor.",
    quellen: [WOCHEN, ["fuhrpark", "Fahrzeuge"], ["stammdaten", "Mitarbeiter"]],
    rechne: async ({ wochen, fuhrpark, stammdaten }, { heute }) => {
      const [{ fuhrparkLage, fuhrparkBefund }, { flotteTuev1215 }] = await Promise.all([import("../../../../zwillingRegler/verhalten/fuhrparkZwilling.js"), import("../../../../../lib/hotfixChiffresRessourcen1215.js")]);
      return fuhrparkBefund({ lage: fuhrparkLage({ data: { weeks: wochen }, mitarbeiter: stammdaten.mitarbeiter, fp: fuhrpark, heute }), view: "fzliste", flotte: flotteTuev1215(fuhrpark.fahrzeuge, heute) });
    } },
  { id: "fahrgemeinschaft", viertel: V, name: "Fahrgemeinschaft", haus: "prof.fahrgemeinschaft", orte: ["bed.fahrt", "mod.fahrgemeinschaft"], ansicht: "fahrgemeinschaft", rechte: ["fahrgemeinschaft"], personen: true,
    tut: "Rechnet die Gruppen bei jeder Planänderung neu und sucht die wenigsten Kilometer.",
    quellen: [WOCHEN, ["fahrgemeinschaften", "Gruppen"], ["fgVorschlaege", "Vorschläge"], ["fuhrpark", "Fahrzeuge", "wahl"]],   // C2 O6 : le TÜV de la voiture ; pas lue, la phrase le dit
    rechne: async ({ wochen, fahrgemeinschaften, fgVorschlaege, fuhrpark: fp }, { heute }) => (await import("../../../../zwillingRegler/verhalten/fahrgemeinschaftZwilling.js")).fahrgemeinschaftBefund({ weeks: wochen, fahrgemeinschaften, vorschlaege: fgVorschlaege, heute, fahrzeuge: fp && Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : null }) },
  { id: "material", viertel: V, name: "Material", haus: "prof.material", orte: ["bed.material", "mod.material", "mod.matverfolgung"], ansicht: "material", rechte: ["material"],
    tut: "Leitet den Bedarf aus dem Plan ab, sieht den Mindestbestand voraus und holt Rückgaben am Baustellenende.",
    quellen: [WOCHEN, ["material", "Lager"]],
    rechne: async ({ wochen, material: mat }, { heute, jetzt }) => {
      if (!Array.isArray(mat.inventar)) return null;
      const [{ materialBefund }, { lagerInventar, materialVerlauf, offeneRueckgaben }, { planSchichten }] = await Promise.all([import("../../../../zwillingRegler/verhalten/materialZwilling.js"), import("../../../../material/logic.js"), import("../../../../zwillingRegler/verhalten/UnterkunftZwilling.jsx")]);
      const bewegungen = mat.bewegungen || [], zurueck = mat.rueckgaben || [];
      return materialBefund({ bewegungen, schichten: planSchichten(wochen), heute,
        inventar: lagerInventar(mat.inventar, materialVerlauf(wochen, { inventar: mat.inventar, bewegungen, rueckgaben: zurueck }), { bewegungen, verbrauch: mat.verbrauch || null }),
        rueckgaben: offeneRueckgaben(mat.inventar, bewegungen, wochen, new Date(jetzt), zurueck) });
    } },
  { id: "unterkunft", viertel: V, name: "Unterkunft", haus: "prof.unterkunft", orte: ["bed.unterkunft", "mod.unterkunft"], ansicht: "unterkunft", rechte: ["unterkunft"], personen: true,
    tut: "Lässt Buchungen dem Plan folgen und meldet jedes bezahlte leere Bett.",
    quellen: [WOCHEN, ["unterkuenfte", "Unterkünfte"]],
    rechne: async ({ wochen, unterkuenfte }, { heute }) => {
      const [{ unterkunftBefund }, { planSchichten }] = await Promise.all([import("../../../../zwillingRegler/verhalten/unterkunftZwilling.js"), import("../../../../zwillingRegler/verhalten/UnterkunftZwilling.jsx")]);
      const b = unterkunftBefund({ unterkuenfte, schichten: planSchichten(wochen), heute });
      return { ...b, zeilen: (b.zeilen || []).map((z) => ({ ...z, klein: String(z.klein || "").replace("Nachte", "Nächte") })) };   // le mot de l'écran (« 4 Nachte ») dit juste
    } },
]);

const VK = "Verwaltung und Konformität", ST = ["stammdaten", "Mitarbeiter"], VW = ["verwaltung", "Nachweise und Schulungen"];
const wahl = ([name, wort]) => [name, wort, "wahl"];
const ma = (sd) => sd.mitarbeiter.filter((m) => m && !m.deletedAt);
const verhalten = {
  personal: () => import("../../../../zwillingRegler/verhalten/personalZwilling.js"),
  plan: () => import("../../../../zwillingRegler/verhalten/PersonalZwilling.jsx"),
};

export const VERWALTUNG = Object.freeze([
  { id: "stammdaten", viertel: VK, name: "Stammdaten, Nachweise und Pflichten", haus: "prof.verwaltung", orte: ["bed.person_regel", "mod.stamm", "mod.dokumente", "mod.schulungen", "mod.psakleidung"], ansicht: "stamm", rechte: ["stamm", "dokumente"], personen: true,
    tut: "Hält Nachweise, Unterweisungen und Schutzausrüstung gegen den künftigen Plan. Ein Eintritt startet die Aufnahme, ein Austritt nennt die Schichten, die neu zu besetzen sind.",
    quellen: [WOCHEN, ST, VW, wahl(["qualis", "Qualifikationen"])],
    rechne: async ({ wochen, stammdaten: sd, verwaltung: v, qualis }, { heute }) => {
      const [P, { planEinsaetze }] = await Promise.all([verhalten.personal(), verhalten.plan()]);
      const schichten = planEinsaetze(wochen), mitarbeiter = ma(sd), n = { ...v, einstellungen: sd, schichten, heute, mitarbeiter };
      return vereinen([{ name: "Nachweise, Wechsel", befund: P.stammBefund({ ...n, sd, weeks: wochen, qualis }) },
        { name: "Unterweisungen", befund: P.unterweisungBefund({ mitarbeiter, schulungen: v.schulungen, schichten, heute }) },
        { name: "Schutzausrüstung", befund: P.psaBefund({ ...n, art: "psa" }) }]);
    } },
  { id: "datencenter", viertel: VK, name: "Datencenter und Dateien", haus: "prof.verwaltung", orte: ["mod.datencenter"], ansicht: "datencenter", rechte: ["datencenter"], personen: true, schwer: true,
    tut: "Hängt jedes neue Dokument an sein Objekt und findet die offene Anfrage, die es erfüllt.",
    quellen: [["dokumente", "Dokumente"], VW, ST, wahl(["anfragen", "Offene Anfragen"])],
    rechne: async ({ dokumente, verwaltung: v, stammdaten: sd, anfragen }) => (await import("../../../../zwillingRegler/verhalten/alarmZwilling.js")).datencenterBefund({ dokumente, eintraege: v.maDokumente, typen: v.dokumentTypen, anfragen, mitarbeiter: ma(sd) }) },
  { id: "dokumentation", viertel: VK, name: "Dokumentation", haus: "prof.verwaltung", orte: ["mod.dokumentation"], ansicht: "dokumentation", rechte: ["dokumentation"], personen: true, schwer: true,
    tut: "Hält jede archivierte Dokumentation an ihrem Objekt und nennt die Stücke, deren Objekt nicht erkannt ist.",
    quellen: [["archiv", "Archiv deiner Abteilungen"], ST, wahl(["fuhrpark", "Fahrzeuge"])],
    rechne: async ({ archiv, stammdaten: sd, fuhrpark: fp }) => {
      const b = (await import("../../../../zwillingRegler/verhalten/alarmZwilling.js")).dokumentationBefund({ archiv, mitarbeiter: ma(sd), fahrzeuge: fp && Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : null });
      const alle = (t) => (t ? t.replace("in dieser Abteilung", "in deinen Abteilungen") : t);   // l'écran de l'app en montre une, la ville toutes celles du profil
      return { ...b, titel: alle(b.titel), ruhigText: alle(b.ruhigText) };
    } },
  { id: "audit", viertel: VK, name: "Audit und Kontrollen", haus: "prof.qm", orte: ["bed.einweisung", "mod.abweichungen", "mod.auditmappe", "mod.qmcockpit", "mod.ueberwachung"], ansicht: "abweichungen", rechte: ["abweichungen", "qmcockpit"], personen: true,
    tut: "Misst, ob eine Abweichung nach ihrer Maßnahme wiederkommt, und schickt die Kontrolle dorthin, wo das Risiko am höchsten ist.",
    quellen: [["nks", "Abweichungen"]],
    rechne: async ({ nks }) => { const Q = await import("../../../../zwillingRegler/verhalten/qmZwilling.js"); return vereinen([{ name: "Wirksamkeit", befund: Q.wirksamkeitBefund({ nks }) }, { name: "Kontrollen nach Risiko", befund: Q.kontrollRisikoBefund({ nks }) }]); } },
  { id: "notation", viertel: VK, name: "Notation", haus: "prof.verwaltung", orte: ["mod.notation"], ansicht: "notation", rechte: ["notation"], personen: true,
    tut: "Schlägt Punkte aus erfassten Fakten vor. Entschieden wird von Menschen.",
    quellen: [["notation", "Notation"], ST, wahl(VW), wahl(["kraftstoffAnfragen", "Kraftstoff-Anfragen"])],
    rechne: async ({ notation, stammdaten: sd, verwaltung: v, kraftstoffAnfragen: k }, { heute, jetzt }) => {
      if (!v && !k) return null;
      const { faktVorschlaege } = await import("../../../../zwillingRegler/q2/notationFakten.js"), mitarbeiter = ma(sd);
      return notationBefund(faktVorschlaege({ maDokumente: v ? v.maDokumente : [], dokumentTypen: v ? v.dokumentTypen : [], anfragen: k || [], jetzt: new Date(jetzt), heute, regeln: notation.regeln, notenVorschlaege: notation.notenVorschlaege, ereignisse: notation.bewertungEreignisse, mitarbeiter }), new Map(mitarbeiter.map((m) => [m.id, m.name])));
    } },
  { id: "rechte_konto", viertel: VK, name: "Rechte und Konto", haus: "prof.master", orte: ["mod.konto"], ansicht: "stamm", rechte: ["stamm"], personen: true,
    tut: "Findet Konten ohne Personalakte und Zuständige, denen das nötige Recht fehlt.",
    quellen: [wahl(["konten", "Konten"]), wahl(["traeger", "Zuständigkeiten"])],
    rechne: async ({ konten, traeger }) => vereinen([{ name: "Konto und Personalakte", befund: kontoBefund((await import("../../../../verwaltung/kontoOhneAkte1214.js")).kontoOhneAkteMessen(konten)) }, { name: "Zuständig ohne Recht", befund: traegerBefund(traeger) }]) },
  { id: "verlauf", viertel: VK, name: "Verlauf, Rückgängig, Papierkorb", haus: "org.gedaechtnis", orte: ["mod.verlauf", "mod.speicher"], ansicht: "verlauf", rechte: ["verlauf"], personen: true,
    tut: "Das Gedächtnis: nachspielen, belegen, zurücknehmen. Hier die letzten 7 Tage.",
    quellen: [["verlauf", "Verlauf"], wahl(["papierkorb", "Papierkorb"])],
    rechne: async ({ verlauf, papierkorb }, { profil }) => {
      const [G, R, { darfPapierkorbWiederherstellen }] = await Promise.all([import("../../../../zwillingRegler/verhalten/gedaechtnisZwilling.js"), import("../../../../zwillingRegler/verhalten/rueckwegZwilling.js"), import("../../../../papierkorb/logic.js")]);
      const rueck = R.rueckwegBefund({ eintraege: verlauf, papierkorb, darf: { papierkorb: darfPapierkorbWiederherstellen(profil), entscheidung: false } });
      return vereinen([{ name: "Belege und Löschungen", befund: G.verlaufBefund({ eintraege: verlauf }) }, { name: "Rückweg", befund: papierkorb ? { ...rueck, ruhigText: rueck.titel } : null }]);
    } },
]);

const KO = "Kommunikation und Smart";
export const KOMMUNIKATION = Object.freeze([
  { id: "notifications", viertel: KO, name: "Mitteilungen", haus: "ort.kanal", orte: ["mod.lage"], ansicht: null, rechte: ["lage"], personen: true,
    tut: "Eine Mitteilung je Ereignis und Profil, gleiche zusammengefasst, Dringendes zuerst. Ist die Abweichung erledigt, geht sie von allein aus. Du öffnest sie oben in der App über die Glocke.",
    quellen: [["glocken", "Deine Mitteilungen"]],
    rechne: async ({ glocken }) => { const [{ tagesBuendeln }, { istOffen }] = await Promise.all([import("../../../../notifications/tagesBuendel1213.js"), import("../../../../notifications/logic.js")]); return glockenBefund(glocken, { tagesBuendeln, istOffen }); } },
  { id: "chat", viertel: KO, name: "Chat", haus: "ort.kanal", orte: ["mod.msgs"], ansicht: "msgs", rechte: ["msgs"], personen: true,
    tut: "Hält eine Nachricht an ihrer Schicht. Ein gemeldetes Problem wird zum Ereignis, das eine Antwort braucht.",
    quellen: [WOCHEN, ST, wahl(["msgs", "Nachrichten der Mitarbeiter"]), wahl(["teamPost", "Dein Team-Chat"])],
    rechne: async ({ wochen, stammdaten: sd, msgs, teamPost }, { heute, jetzt, profil }) => {
      const [{ msgsBefund }, { themenVon, msgTopic }, D, { kontoAktuell }] = await Promise.all([import("../../../../zwillingRegler/verhalten/msgsZwilling.js"), import("../../../../../lib/roles.js"), import("../../../../dispoteam/logic.js"), import("../../../../../lib/storage.js")]);
      const themen = themenVon(profil), ich = kontoAktuell(), ken = ich ? D.kennungen(ich) : [];
      const meine = (m) => D.istVon(m, ich) || [...(m.to || []), ...(m.toIds || [])].some((x) => ken.includes(String(x).trim().toLowerCase()));
      const p = msgs && themen.includes("problem") ? msgsBefund({ msgs, mitarbeiter: ma(sd), weeks: wochen, sichtbar: (m) => msgTopic(m) === "problem", heute, jetzt }) : null;
      return vereinen([{ name: "Gemeldete Probleme", befund: p && { ...p, ruhigText: "Kein gemeldetes Problem ohne Antwort" } }, { name: "Aufgaben aus dem Chat", befund: teamPost && ken.length ? chatAufgabenBefund(teamPost, { meine, heute }) : null }]);
    } },
  { id: "assistent", viertel: KO, name: "Josan", haus: "org.stimme", orte: ["mod.assistent"], ansicht: "assistent", rechte: ["assistent"],
    tut: "Die Stimme: du fragst in eigenen Worten, er antwortet mit den Daten der App und führt erst nach deinem Ja aus.",
    quellen: [["vorbereitungen", "Deine Vorbereitungen"]],
    rechne: async ({ vorbereitungen }) => assistentBefund((await import("../../../../assistent/dauerauftragServer.js")).wartendeVorbereitungen(vorbereitungen), vorbereitungen) },
  { id: "erfahrung", viertel: KO, name: "Smart und Erfahrung", haus: "org.gedaechtnis", orte: ["mod.lage"], ansicht: "lage", rechte: ["lage"],
    tut: "Behält Entscheidungen und Lehren und erinnert daran, wenn dieselbe Lage wiederkommt.",
    quellen: [WOCHEN, ["lehren", "Lehren"]],
    rechne: async ({ wochen, lehren }, { heute }) => {
      const [{ baustellenDerWoche, lektionenFuerLage }, { revDate, isoDay }] = await Promise.all([import("../../../../erfahrung/lageQuellen.js"), import("../../../../../lib/dates.js")]);
      const nah = wochen.filter((w) => { const d = revDate(w.monday), iso = d ? isoDay(d) : ""; const abstand = iso ? (Date.parse(heute) - Date.parse(iso)) / 864e5 : NaN; return abstand < 7 && abstand >= -7; });
      return erfahrungBefund(lektionenFuerLage(lehren, { baustellen: nah.flatMap(baustellenDerWoche) }), lehren.length);
    } },
  { id: "diagnose", viertel: KO, name: "Diagnose", haus: "org.sinne", orte: ["mod.diagnose"], ansicht: "diagnose", rechte: ["diagnose"],
    tut: "Die Gesundheit von Josan selbst: frische Messungen, Fehler, Vorhersage gegen Ist.",
    quellen: [WOCHEN, ST, wahl(["fuhrpark", "Fahrzeuge"]), wahl(["vorhersagen", "Vorhersagen"])],
    rechne: async ({ wochen, stammdaten: sd, fuhrpark: fp, vorhersagen }, { heute, jetzt }) => {
      const [{ diagnoseBefund }, { vorhersageIstBefund }, S, { diagnose }, { getFehler }] = await Promise.all([import("../../../../zwillingRegler/verhalten/diagnoseZwilling.js"), import("../../../../zwillingRegler/verhalten/vorhersageZwilling.js"), import("../../../../diagnose/sammler.js"), import("../../../../../lib/diagnose.js"), import("../../../../diagnose/errorLog.js")]);
      const fehler = getFehler(), r = fp ? S.referenzenFuerDiagnose({ fahrzeuge: fp.fahrzeuge, zuordnungen: fp.zuordnungen, mitarbeiter: sd.mitarbeiter }) : null;
      const pruefung = diagnose(S.diagnoseDaten({ weeks: wochen, referenzen: r ? r.referenzen : null, vorhandeneIds: r ? r.vorhandeneIds : null, syncFehler: S.syncFehlerAusJournal(fehler) }));
      return vereinen([{ name: "Messungen und Fehler", befund: nurHierGeprueft(diagnoseBefund({ pruefung, fehler, jetzt }), pruefung.nichtGeprueft) }, { name: "Vorhersage gegen Ist", befund: vorhersageIstBefund({ vorhersagen, weeks: wochen, heute }) }]);
    } },
]);

export const MODULE_K3 = Object.freeze([...RESSOURCEN, ...VERWALTUNG, ...KOMMUNIKATION]);
