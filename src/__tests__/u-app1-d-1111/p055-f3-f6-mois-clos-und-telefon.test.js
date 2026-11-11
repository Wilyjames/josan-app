// u-app1-d (11.11) — repris de l'ancienne a/u-app1-1111 @0d6154d056 (non fondu) : P055-F3 et P055-F6. Rouge sur la prod c074bf6fbd.
// (P035-3 / P025-F1 du même commit : fondus autrement en prod — bande d'aide de l'Einsatzleitung, banc u-app1 p025-f1-einsatzleiter-hinweis.)
// P055-F3 — mois clos : la boîte demandait un motif à un profil qui ne peut pas corriger, puis refusait.
//   Attendu : le motif ne se demande qu'à qui peut corriger (korrekturPruefen) ; sinon le refus se dit tout de suite.
// P035-3 / P025-F1 — la bande d'aide de l'Einsatzleitung disait « nur Urlaub … und Krankmeldungen … bearbeitet die
//   Chefin » : faux. Attendu : la répartition vraie, tirée de antragZiel (la source des cartes).
// P055-F6 — « Krankmeldungen gelten sofort » était dit à un profil dont la Krank attend. Attendu : le texte suit darfEntscheiden.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren, klammerAb, jsxAusfuehren } from "../lot-c-app-1111/_app.js";
import { korrekturPruefen } from "../../modules/durchfuehrung/abschluss.js";

describe("u-app1-d · P055-F3 — un motif ne se demande qu'à qui peut corriger un mois clos", () => {
  const z = zeile("await abwesenheitMonatsWache({von:a.von,bis:a.bis||a.von,rolle:drole,grund});");
  const a0 = z.indexOf("catch(e)") + "catch(e)".length;
  const faengt = klammerAb(z, a0);
  async function wache(drole, grund = "") {
    const fragen = [], toasts = [], wieder = [];
    await ausfuehren(`return (async()=>{ const e=new Error("Monat geschlossen"); ${faengt} return "weiter"; })();`, {
      clean: (x) => String(x || "").trim(), grund, drole, korrekturPruefen, tt: (x) => x, id: "a1", status: "genehmigt",
      frage: async (o) => { fragen.push(o); return { ok: true, text: "weil" }; }, setStatus: (...x) => { wieder.push(x); }, toast: (...x) => toasts.push(x),
    });
    return { fragen, toasts, wieder };
  }
  it("Lohnbuchhaltung (ne corrige pas un mois clos) : pas de boîte, le refus tout de suite", async () => {
    expect(korrekturPruefen({ rolle: "lohn", grund: "x" }).erlaubt).toBe(false);
    const { fragen, toasts, wieder } = await wache("lohn");
    expect(fragen).toEqual([]); expect(wieder).toEqual([]);
    expect(toasts).toEqual([["Monat geschlossen", "err"]]);
  });
  it("Einsatzleitung : la boîte avec motif, puis la décision repart avec le motif", async () => {
    const { fragen, wieder, toasts } = await wache("einsatzleiter");
    expect(fragen.length).toBe(1); expect(fragen[0].eingabe.pflicht).toBe(true);
    expect(wieder).toEqual([["a1", "genehmigt", "weil"]]); expect(toasts).toEqual([]);
  });
  it("korrekturPruefen est importé une fois, de la règle du module", () => {
    expect(zeile("import { korrekturPruefen } from")).toContain('import { korrekturPruefen } from "../modules/durchfuehrung/abschluss.js";');
  });
});

describe("u-app1-d · P055-F6 — « gelten sofort » seulement pour qui décide la Krank", () => {
  const z = zeile('sub={tt("Jemand ruft an (krank, verhindert)?');
  const a = z.indexOf("sub={") + 4, ausdruck = klammerAb(z, a).slice(1, -1);
  const text = (darf) => ausfuehren(`return (${ausdruck});`, { tt: (x) => x, darfEntscheiden: (t) => t === "krank" && darf });
  it("un profil qui décide : « Krankmeldungen gelten sofort »", () => {
    expect(text(true)).toMatch(/Krankmeldungen gelten sofort/);
  });
  it("un profil qui ne décide pas : la Krank attend, « gelten sofort » n'est plus dit pour elle", () => {
    expect(text(false)).not.toMatch(/Krankmeldungen gelten sofort/);
    expect(text(false)).toMatch(/Eine Krankmeldung wartet auf die Einsatzleitung oder Geschäftsführung/);
    expect(text(false)).toMatch(/Urlaub gilt sofort bei Geschäftsführung, Verwaltung oder Lohnbuchhaltung/);
  });
});
