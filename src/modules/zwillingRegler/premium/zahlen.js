// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LES NOMBRES DU LANGAGE PREMIUM (de-DE) : heures, parts, pourcentages, écarts signés.
// ============================================================
export const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const NF0 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
/** « 1.052 Std. » · « 55,6 Std. » · « — » (PORTE-3 13.12 : jamais « h » à l'écran ; einheitText traduit une unité « h » de donnée) */
export const STD = "Std."; export const einheitText = (e) => (e === "h" ? STD : e); export const std = (x) => (x == null || !Number.isFinite(Number(x)) ? "—" : `${NF.format(Number(x))} ${STD}`);
/** une part 0..1 → « 91,7 % » */
export const anteil = (a) => (a == null || !Number.isFinite(Number(a)) ? "—" : `${NF.format(Math.round(Number(a) * 1000) / 10)} %`);
/** un pourcentage 0..100 → « 88,1 % » */
export const prozent = (p) => (p == null || !Number.isFinite(Number(p)) ? "—" : `${NF.format(Math.round(Number(p) * 10) / 10)} %`);
/** un écart signé : « +2,4 » · « −8,4 » (le vrai signe moins) */
export const signiert = (x, einheit = "") => {
  if (x == null || !Number.isFinite(Number(x))) return "—";
  const r = Math.round(Number(x) * 10) / 10;
  return `${r > 0 ? "+" : r < 0 ? "−" : "±"}${NF.format(Math.abs(r))}${einheit ? ` ${einheit}` : ""}`;
};

