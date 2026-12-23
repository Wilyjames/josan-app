// S1-FRAGEN · Leistungsnachweise : une vraie réponse par question. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";
import { lnBaustellenboxen, boxenBilanz, lnManagementListe, mgmtBilanz } from "../../../../../modules/ln/management.js";
import { lnKey, lnSchichtBeendet } from "../../../../../modules/ln/logic.js"; import { isX } from "../../../../format.js"; import { tagGeplant } from "../../../../tagMarken.js";

const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const kopf = (t, w) => frag(t, w).antwort.kopf;
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Leistungsnachweise", () => {
  it("ln-f1: das Offene der Woche wie in der Lage, mit seinen Teilen", () => {
    const e = frag("Welche Leistungsnachweise fehlen in KW 51?"), w = welt(), L = w.fragen.lnMagazin.wert, W = w.data.weeks[1];
    let lage = 0;   // la règle de la coque (App.jsx, lnOffen), écrite une seconde fois ici pour la comparer : elle est la part « fehlen »
    const tagVon = (i) => { const t = new Date(W.monday); t.setDate(t.getDate() + i); return t; }, jetzt = new Date(w.jetzt);
    W.blocks.forEach((b, bi) => b.days.forEach((d, i) => { const r = (L.lnState || {})[lnKey(W.tag, bi, i)]; if (tagGeplant(d) && d.status !== "Storniert" && !isX(d.ln) && lnSchichtBeendet(d, tagVon(i), jetzt) && (!r || r.st === "abgelehnt")) lage++; }));
    expect(e.antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 9 Leistungsnachweise sind offen, 3 davon fehlen, 1 zu prüfen, 5 kommen noch. Zusammen betrifft das 2 Baustellen.");
    const b = mgmtBilanz(lnManagementListe(W, L.lnState || {}, w.data.stammdaten, L.dokumente, jetzt)); expect([lage, b.fehlen, b.pruefen, b.kommen]).toEqual([3, 3, 1, 5]);   // la Lage, l'écran et Josan
    expect(e.antwort.grenze).toBe("1 geplanter Tag hat noch keine Person und zählt hier nicht mit.");
    expect(e.antwort.kopf).toContain(`das ${boxenBilanz(lnBaustellenboxen(W, L.lnState || {}, w.data.stammdaten, L.dokumente)).ohneLn} Baustellen`);   // le nombre de l'écran, sous „Fehlend“
    expect(text(e)).toContain("Gleis Beispiel, Dienstag, 15.12.2026"); expect(e.antwort.zeilen).toHaveLength(3);
  });
  it("ln-f1: die Teile ergeben immer das Ganze", () => {
    for (const q of ["Welche Leistungsnachweise fehlen in KW 51?", "Fehlende LN KW 50", "Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?"]) {
      const k = kopf(q), m = /: (\d+) Leistungsnachweise? (?:ist|sind) offen, (.+?)\./.exec(k); expect(m, k).toBeTruthy();
      expect([...m[2].replace(/\(.*?\)/g, "").matchAll(/(\d+) /g)].reduce((n, t) => n + Number(t[1]), 0), k).toBe(Number(m[1]));
    }
    expect(kopf("Fehlende LN KW 50")).toContain("(1 abgelehnt)"); expect(frag("Fehlende LN KW 50", welt(), "fuhrpark").refus.code).toBe("kein_recht");
  });
  it("ln-f1: fehlt keiner, sagt Josan das, und was noch kommt", () => { expect(kopf("Welche Leistungsnachweise fehlen in KW 52?")).toBe("KW 52 (21.12.2026 bis 27.12.2026): Kein Leistungsnachweis fehlt, 2 kommen noch. Zusammen betrifft das 1 Baustelle."); });
  it("ln-f2: abgelehnt, mit Grund", () => {
    expect(text(frag("Warum wurde der LN Bahnhof Muster abgelehnt"))).toContain("Dienstag, 08.12.2026: Unterschrift fehlt: Unterschrift vom Kunden (2-mal abgelehnt)");
    expect(kopf("Welche LN sind abgelehnt in KW 51 und warum?")).toContain("Kein Leistungsnachweis ist abgelehnt");
  });
  it("ln-f3: Scans ohne Baustelle, aus dem Postfach", () => { expect(kopf("Welche Scans sind keiner Baustelle zugeordnet?")).toContain("1 Scan ist noch keiner Baustelle"); });
  it("ln-f4: Stand einer Baustelle in der genannten Woche", () => {
    expect(kopf("Wie ist der Stand beim LN Bahnhof Muster KW 50")).toContain("1 von 5 Tagen angenommen, 2 fehlen, 1 abgelehnt");
    expect(frag("Wo steht der Leistungsnachweis einer Baustelle?").antwort.rueckfrage).toBe(true);
  });
  it("ln-f5: was dem Entwurf fehlt", () => {
    expect(kopf("Was fehlt dem Entwurf von Gleis Beispiel?")).toContain("Dem Entwurf fehlt eine Datei an 4 Tagen");
    const w = welt(); for (const d of w.data.weeks[1].blocks[1].days) delete d.kunde;
    expect(kopf("Was fehlt dem Entwurf von Gleis Beispiel?", w)).toMatch(/fehlt der Kunde im Plan.*So geht er nicht hinaus/);
  });
  it("ln-f6: welcher Kunde am häufigsten ablehnt", () => { expect(kopf("Welche Kunden lehnen am häufigsten ab?")).toBe("Im geladenen Plan: Am häufigsten lehnt Muster AG ab (2-mal)."); });
});
