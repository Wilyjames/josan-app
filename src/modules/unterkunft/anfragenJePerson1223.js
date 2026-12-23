// ressourcen:info_1223 — « Eingeplant, noch ohne Unterkunft » : une personne sur une Baustelle est UNE ligne, pas une par semaine.
const RANG = { offen: 0, pruefen: 1 };

/** `liste` : neueAnfragen (une entrée par personne et semaine). La première nuit d'abord ; `wochen` : les KW concernées. */
export function anfragenJePerson(liste = []) {
  const je = new Map();
  for (const p of liste) {
    const k = `${p.baustelle}|${p.id || p.name}`, g = je.get(k), kw = String(p.kwLabel || "").split(" · ")[0].replace(/^KW\s*/, "");
    if (!g) { je.set(k, { ...p, wochen: [kw] }); continue; }
    g.wochen.push(kw);
    if ((RANG[p.status] ?? 9) < (RANG[g.status] ?? 9)) { g.status = p.status; g.fehlt = p.fehlt; }
    if (p.von && (!g.von || p.von < g.von)) g.von = p.von;
    if (p.bis && (!g.bis || p.bis > g.bis)) g.bis = p.bis;
  }
  return [...je.values()].sort((a, b) => String(a.von || "9").localeCompare(String(b.von || "9")) || a.baustelle.localeCompare(b.baustelle, "de") || a.name.localeCompare(b.name, "de"));
}
