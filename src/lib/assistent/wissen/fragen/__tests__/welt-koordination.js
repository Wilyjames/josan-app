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
export const quellen = () => ({ kooListe: kooListe(), gfWartet: [] });   // Z0 24.12 (Recht 8) : die Liste des Servers für den Teamleiter, hier leer
