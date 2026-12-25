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

const TEIL = { "Baustellen-Adresse": "die Adresse der Baustelle (Reiter „Baustellen & Adressen“)", "PLZ/Ort der Baustelle": "Postleitzahl oder Ort der Baustelle (Reiter „Baustellen & Adressen“)", Startadresse: "die Startadresse der Person (Personalstamm)", "PLZ/Ort der Startadresse": "Postleitzahl oder Ort der Startadresse (Personalstamm)" };
/** Warum diese Person in der Liste steht, in einem Satz: die Regel ist `maBedarfStufe` (Nähe nach Postleitzahl), hier nur gesagt. */
export function bedarfGrund(p) {
  if (!p) return "";
  if (p.status === "offen") return "Wohnt weit weg von der Baustelle (nach Postleitzahl), und für diese Nächte ist kein Bett gebucht.";
  if (p.status !== "pruefen") return "";
  const f = (p.fehlt || []).map((x) => TEIL[x] || x);
  return f.length ? `Ob ein Bett nötig ist, lässt sich nicht berechnen: Es ${f.length > 1 ? "fehlen" : "fehlt"} ${f.join(" und ")}.` : "Ob ein Bett nötig ist, lässt sich nicht berechnen: In einer der beiden Adressen ist keine Postleitzahl zu erkennen.";
}
/** Ein Grund, der für alle einer Baustelle gilt (auch für die einzige Person), steht einmal, beim Namen der Baustelle. */
export const gemeinsamerGrund = (eintraege = []) => { const g = new Set(eintraege.map(bedarfGrund)); return g.size === 1 ? [...g][0] : ""; };
