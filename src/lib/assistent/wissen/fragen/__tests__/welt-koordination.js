// S1-FRAGEN · le monde inventé de la Koordination : la forme de koordinationRepository.uebersicht (todos, ziele).
const t = (id, o) => ({ id, status: "offen", prioritaet: "normal", quelle: "zugewiesen", createdAt: "2026-12-10T08:00:00Z", ...o });
export const kooListe = () => ({
  todos: [
    t("t1", { titel: "Monatsbericht prüfen", besitzerRolle: "chefin", deadline: "2026-12-16T16:00:00" }),
    t("t2", { titel: "Angebot freigeben", besitzerRolle: "chefin", deadline: "2026-12-14T10:00:00" }),
    t("t3", { titel: "Ablage ordnen", besitzerRolle: "chefin" }),
    t("t4", { titel: "Fahrzeug abmelden", besitzerRolle: "fuhrpark", besitzerName: "Muster Fuhrpark", deadline: "2026-12-10T10:00:00" }),
    t("t5", { titel: "Reifen bestellen", besitzerRolle: "fuhrpark", besitzerName: "Muster Fuhrpark", deadline: "2026-12-20T10:00:00" }),
    t("t6", { titel: "Stunden prüfen", besitzerRolle: "lohn", deadline: "2026-12-11T10:00:00", status: "erledigt" }),
    t("t7", { titel: "Nachweis ablegen", besitzerRolle: "verwaltung", deadline: "2026-12-18T10:00:00" }),
    t("t8", { titel: "GEHEIM weg", besitzerRolle: "lohn", geloescht: true }),
  ],
  ziele: [
    { id: "z1", titel: "Alle Schichten bestätigt", periode: "woche", datum: "2026-12-14", status: "erreicht", an: "dispo" },
    { id: "z2", titel: "Nachweise vollständig", periode: "woche", datum: "2026-12-16", status: "offen" },
    { id: "z3", titel: "Tagesziel", periode: "tag", datum: "2026-12-16", status: "offen" },
    { id: "z4", titel: "Letzte Woche", periode: "woche", datum: "2026-12-07", status: "verfehlt" },
  ],
});
const tb = (name, offeneTage) => ({ name, offen: offeneTage.length, offeneTage });   // Z1 25.12 : die Form, die koordination.js#tagesberichte aus teamKennzahlen baut
export const tagesberichte = (personen = [tb("Muster Büro", ["2026-12-14", "2026-12-16"]), tb("Beispiel Leitung", ["2026-12-16"]), tb("Probe Lohn", [])], soll = 6) => { const offen = personen.reduce((n, p) => n + p.offen, 0), heuteOffen = personen.filter((p) => p.offeneTage.includes("2026-12-16")).length; return { personen, gesamt: { offen, heuteOffen, soll, erfasst: soll - offen + heuteOffen, quote: soll ? (soll - offen + heuteOffen) / soll : null } }; };
const Z = (art, wer = "") => ({ art, wer }), TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
export const vertretungsplan = (material = {}) => ({ tage: TAGE, funktionen: [{ name: "Einsatzleitung", zellen: Object.fromEntries(TAGE.map((d) => [d, Z("gehalten", "Muster Büro")])) }, { name: "Material", zellen: { ...Object.fromEntries(TAGE.map((d) => [d, Z("gehalten", "Beispiel Leitung")])), "2026-12-16": Z("vertreten", "Probe Lohn"), "2026-12-17": Z("ungedeckt"), ...material } }] });
export const netzAblaeufe = () => ({ laufen: [{ name: "Urlaub", anlass: "Muster", fertig: 1, gesamt: 3, schritt: "Ersatz suchen", bei: "Einsatzleitung" }], wartet: ["Urlaub: „Lohn informieren“ wartet auf die Weitergabe."], selbst: 4, komm: 2, kommWartet: 1 });
export const quellen = () => ({ bautagebuch: [], kooListe: kooListe(), tagesberichte: tagesberichte(), vertretungsplan: vertretungsplan(), netzAblaeufe: netzAblaeufe(), gfWartet: [] });   // Z0 24.12 (Recht 8) : die Liste des Servers für den Teamleiter, hier leer
