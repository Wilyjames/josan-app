// MA-3 · 24.12.2026 (ronde COORD2, D) — « … (Ergänzung zur Kette) » : la marque interne d'un modèle d'Ablauf. Elle reste en base ; à l'écran, le nom seul.
export const ohneZusatz = (t) => (typeof t === "string" ? t.replace(/ \(Ergänzung zur Kette\)/g, "") : t);
