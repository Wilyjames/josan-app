const F = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** ISO → « 23.12.2026, 15:04 » in Berlin ; unlesbar → « Zeit nicht gelesen ». */
export const zeitBerlin = (iso) => { const d = new Date(iso || NaN); return Number.isNaN(d.getTime()) ? "Zeit nicht gelesen" : F.format(d); };
