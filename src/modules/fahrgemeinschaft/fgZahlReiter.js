// G4 (T42, forme (b) décidée par M4) : le compte de chaque pastille de Fahrgemeinschaft, par onglet,
// passé à la porte ModulBereiche (zahlReiter = { [bereichId]: [ { seg, n } ] }) sous ui:bereich_pastille_ziel AN seulement.
// Module à part : un fichier de composant n'exporte que des composants (react-refresh/only-export-components).
export const fgZahlReiter = (tagVorschlaege, offeneProbleme) => ({ planen: [{ seg: "vorschlaege", n: +tagVorschlaege || 0 }], probleme: [{ seg: "probleme", n: +offeneProbleme || 0 }] });
