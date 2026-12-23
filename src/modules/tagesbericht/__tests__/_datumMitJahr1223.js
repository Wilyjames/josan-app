// 23.12.2026 — UNE DATE DIT SON ANNÉE (TT.MM.JJJJ, voulu) : dans le Cockpit, « … ist überfällig (seit 30.11.) » se lit « (seit 30.11.2026) ».
// Les empreintes « AUS = la base » datent d'avant. Ce seul ajout, dans cette seule phrase, est retiré avant la comparaison ; tout autre écart reste rouge.
export const vorJahr = (h) => (typeof h === "string" ? h.replace(/(“ ist überfällig \(seit \d\d\.\d\d\.)2026\)/g, "$1)") : h);
