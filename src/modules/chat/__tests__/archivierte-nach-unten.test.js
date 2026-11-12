// ============================================================
//  11.09.2026, 23 h 15 — ORDRE DE LE PROPRIÉTAIRE : « dans Mitteilungen, les chats qui
//  sont archiviert doivent être ganz unten : la plateforme de chat d'abord,
//  ensuite tous les chats archiviert ». Les deux listes de l'écran (les fils
//  de la Disposition, `wochenFaeden` ; les chantiers du Mitarbeiter,
//  `maBaustellen`) rendent les fils vivants d'abord, les archivés après,
//  chacun dans l'ordre qu'il avait.
// ============================================================
import { describe, it, expect } from "vitest";
import { archivierteNachUnten, wochenFaeden } from "../logic.js";

describe("Mitteilungen · les chats archivés vont tout en bas", () => {
  it("les vivants gardent leur ordre, les archivés suivent dans le leur", () => {
    const l = [
      { id: "a", archiviert: true }, { id: "b" }, { id: "c", archiviert: true }, { id: "d", archiviert: false }, { id: "e" },
    ];
    expect(archivierteNachUnten(l).map((x) => x.id)).toEqual(["b", "d", "e", "a", "c"]);
  });

  it("une liste sans archivé ou vide ne change pas", () => {
    expect(archivierteNachUnten([{ id: "x" }, { id: "y" }]).map((x) => x.id)).toEqual(["x", "y"]);
    expect(archivierteNachUnten([])).toEqual([]);
    expect(archivierteNachUnten(null)).toEqual([]);
  });

  it("les fils de la semaine de la Disposition : le chantier fini avant aujourd'hui passe derrière le chantier vivant", () => {
    // Lundi de la semaine : le bloc 0 est fini (lundi seul), le bloc 1 court encore (mercredi).
    const monday = new Date(2026, 8, 21, 0, 0, 0); // 21.09.2026
    const heute = new Date(2026, 8, 23, 0, 0, 0);  // mercredi 23.09
    const tag = () => ({ uhrzeit: "06:00-18:00", kunde: "", anr: "", ln: "", status: "", kritisch: "", tp: "", ap: "" });
    const block = (title, tage, name) => {
      const days = Array.from({ length: 7 }, () => ({ uhrzeit: "" }));
      const titles = Array.from({ length: 7 }, () => "");
      for (const t of tage) { days[t] = tag(t); titles[t] = title; }
      return { titles, days, pers: [{ perDay: Object.fromEntries(tage.map((t) => [t, { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }])) }], mat: [], addr: "" };
    };
    const week = { tag: "21.09-27.09.26", monday: monday.toISOString(), blocks: [block("Alt", [0], "A"), block("Neu", [2], "B")] };
    const faeden = wochenFaeden(week, heute);
    expect(faeden.map((f) => [f.baustelle, f.archiviert])).toEqual([["Neu", false], ["Alt", true]]);
  });
});
