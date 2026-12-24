// Die Frage und wer sie beantworten kann (FragWerEsWeiss.jsx).
export const FRAGE_DECKUNG = "Reichen die Leute in den nächsten vier Wochen? Die Nachweise dazu sieht mein Profil nicht.";
/** Qui sait lire les Nachweise ; jamais la personne elle-même. */
export const wissenDe = (profil) => (profil === "einsatzleiter" ? "verwaltung" : "einsatzleiter");
