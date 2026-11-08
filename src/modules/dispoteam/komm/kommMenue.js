// 08.11.2026 · KOMM-DESIGN-8 — la logique des menus et de la recherche du fil (KommMenue.jsx), sans React.

/** Le placement de showMenu : sous l'ancre, aligné à droite, borné à la fenêtre (8 px), au-dessus s'il n'y a pas la place. */
export function menuPlatz(r, w, h, vw, vh) {
  let x = r.right - w, y = r.bottom + 4;
  if (x < 8) x = Math.min(r.left, vw - w - 8);
  if (y + h > vh - 8) y = Math.max(8, r.top - h - 4);
  return { x: Math.max(8, Math.round(x)), y: Math.round(y) };
}

/** Le texte d'une bulle pour la recherche (preview de la palette). */
export function suchText(m) {
  if (!m) return "";
  return [m.text, m.event && m.event.titel, ...(Array.isArray(m.optionen) ? m.optionen : [])].filter(Boolean).join(" ");
}

/** searchRes de la palette : les bulles du fil qui contiennent la recherche, les plus récentes d'abord. */
export function suchTreffer(eintraege, q) {
  const s = String(q || "").trim().toLowerCase();
  if (!s) return [];
  return eintraege.filter((e) => !e.tag && e.m && !e.m.zurueckgezogen && suchText(e.m).toLowerCase().includes(s)).map((e) => e.m).reverse();
}

/** B12 · une Umfrage partira-t-elle ? (dispo_chat_umfrage_anlegen : question 1–200, 2 à 10 options distinctes, 80 au plus.) */
export function umfrageGueltig(frage, optionen) {
  const f = String(frage || "").trim();
  const o = (Array.isArray(optionen) ? optionen : []).map((x) => String(x || "").trim()).filter(Boolean);
  return f.length > 0 && f.length <= 200 && o.length >= 2 && o.length <= 10 && o.every((x) => x.length <= 80) && new Set(o.map((x) => x.toLowerCase())).size === o.length;
}
