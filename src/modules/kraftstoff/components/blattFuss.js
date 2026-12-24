// A4 24.12 (Chef) : le dernier bouton d'une feuille reste visible en bas pendant qu'elle défile (téléphone, clavier ouvert). L'ombre couvre la marge du bas de la feuille.
export const BLATT_FUSS = Object.freeze({ position: "sticky", bottom: 0, zIndex: 2, display: "flex", gap: "var(--sp-2)", justifyContent: "flex-end", flexWrap: "nowrap", alignItems: "stretch", marginTop: "var(--sp-3)",
  padding: "var(--sp-2) 0", background: "var(--flaeche)", borderTop: "1px solid var(--linie-weich)", boxShadow: "0 1.5rem 0 var(--flaeche)" });
