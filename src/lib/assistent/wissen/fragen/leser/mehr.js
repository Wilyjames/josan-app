// JOSAN · Zwanzig weitere Fragen je Profil (S1-FRAGEN, 24.12.2026). Jede Regel ist die ihres Bildschirms ; was nicht gelesen ist, heißt « nicht gelesen », nie eine 0.
import { satz, zahlWort, tagWort, zeitraum, wochenIn, schichtenIn, txt, einmal } from "../werkzeug.js";

const PLAN = { view: "plan" };

export const MEHR = {
  "plan-f25": {   // « die größte Baustelle » : die mit den meisten Leuten im Plan
    titel: "Leute je Baustelle", quelle: "Wochenplan", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const wo = /\bwo\b/i.test(x.f.roh || x.f.text || "") && !/meist|wenigst/i.test(x.f.roh || ""), z = wo && !x.f.zeit.genannt ? { von: x.heute, bis: x.heute, wort: tagWort(x.heute) } : zeitraum(x.f); if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      if (wo) { const O = new Map(); for (const e of schichtenIn(x, z)) { const k = txt(e.baustelle) || "ohne Baustelle"; if (!O.has(k)) O.set(k, []); O.get(k).push(txt(e.name)); } const l = [...O].map(([k, n]) => [k, einmal(n)]).sort((a, b) => a[0].localeCompare(b[0])); return satz(l.length ? `${z.wort}: ${zahlWort(einmal(l.flatMap((e) => e[1])).length, "Person arbeitet", "Personen arbeiten")} auf ${zahlWort(l.length, "Baustelle", "Baustellen")}.` : `${z.wort}: Niemand ist eingeplant.`, l.map(([k, n]) => ({ text: `${k}: ${n.join(", ")}`, ziel: PLAN })), { ziel: PLAN, max: 30 }); }   // « Wo sind meine Leute heute? » : die Namen je Baustelle
      const je = new Map(); for (const e of schichtenIn(x, z)) { const k = txt(e.baustelle) || "ohne Baustelle"; if (!je.has(k)) je.set(k, []); je.get(k).push(e.name); }
      const r = [...je].map(([k, l]) => ({ k, n: einmal(l).length, s: l.length })).sort((a, b) => (x.f.wenig ? a.n - b.n || a.s - b.s : b.n - a.n || b.s - a.s) || a.k.localeCompare(b.k));
      if (!r.length) return satz(`${z.wort}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      const oben = r.filter((e) => e.n === r[0].n).map((e) => e.k);
      return satz(`${z.wort}: Die ${x.f.wenig ? "wenigsten" : "meisten"} Leute ${oben.length === r.length && r.length > 1 ? `hat keine Baustelle allein, alle haben je ${r[0].n}` : `${oben.length > 1 ? "haben" : "hat"} ${oben.join(" und ")}, ${oben.length > 1 ? "je " : ""}${zahlWort(r[0].n, "Person", "Personen")}`}.`,
        r.map((e) => ({ text: `${e.k}: ${zahlWort(e.n, "Person", "Personen")}, ${zahlWort(e.s, "Schicht", "Schichten")}`, ziel: PLAN })), { ziel: PLAN, max: 20 });
    },
  },
};
