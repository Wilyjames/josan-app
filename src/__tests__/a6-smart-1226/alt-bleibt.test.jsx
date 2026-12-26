// A6 · 26.12.2026 — « Die sieben Dimensionen » (22.12., alte Lage) gegen « So denkt Wily mit » : Zeile für Zeile, alles, was der alte Block zeigte, steht im neuen, ohne Klick.
// Die Klicke (« Öffnen », « Warum? ») sind im gebauten Schirm gespielt, nicht hier : das Haus hat keinen Klick-Schirm für Vitest.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";
import { lageFuer } from "../../lib/smart/lage.js";
import { herkunftVon } from "../../lib/smart/herkunft.js";
import { ansichtenVon } from "../../lib/roles.js";
import { DROLE_LABEL } from "../../lib/profilWort.js";
import LageNeu from "../../modules/smart/components/LageNeu.jsx";
import Lage from "../../modules/smart/components/Lage.jsx";
import { LageNeuDa } from "../../modules/smart/lageBestand1224.js";
import { KURZ, zweiteZahl, grundVon, herkunftLage } from "../../modules/smart/dimensionAlt1226.js";

const JETZT = "2026-12-26T09:00:00.000Z";
const VOLL = { auftraege: [{ id: "a1", titel: "x", stand: "offen" }], lektionen: [{ id: "l1", stand: "treffen", text: "x" }, { id: "l2", stand: "unklar", text: "y" }], ketten: [{ id: "k1", stand: "laeuft", schritte: [] }], varianten: [{ id: "v1" }, { id: "v2" }] };
const STUMM = { auftraege: null, lektionen: undefined, ketten: null, varianten: undefined };
const lageVon = (p, quellen) => lageFuer(p, {}, { jetzt: JETZT, erlaubt: ansichtenVon(p), quellen });
const listeVon = (p) => ({ ...wasLiegtBei({ profil: p, jetzt: Date.parse(JETZT), teile: { FILES: { [p]: { faelle: [], ungelesen: [], abgeglichen: true } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } }), profil: p, gelesen: true });
const PROFILE = Object.keys(DROLE_LABEL).filter((p) => ansichtenVon(p).includes("lage"));
const text = (h) => h.replace(/<[^>]*>/g, "").replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'");
/** Je Dimension, was ohne Klick da steht : ohne das Innere der geschlossenen <details>. */
const neu = (p, lage, q) => { const h = renderToStaticMarkup(<LageNeu liste={listeVon(p)} jetzt={Date.parse(JETZT)} auftraege={q.auftraege} lektionen={q.lektionen} lage={lage} oeffnen={() => {}} offen />), aus = {}; for (const st of h.split('<li><details data-dimension="').slice(1)) aus[st.slice(0, st.indexOf('"'))] = st.replace(/<\/summary>[\s\S]*?<\/details>/, "</summary>").split("</ul>")[0]; return aus; };
/** Alles, auch was erst nach dem Aufklappen da steht. */
const ganz = (p, lage, q) => text(renderToStaticMarkup(<LageNeu liste={listeVon(p)} jetzt={Date.parse(JETZT)} auftraege={q.auftraege} lektionen={q.lektionen} lage={lage} oeffnen={() => {}} offen />));
const zahlWort = { zwilling: ["Variante", "Varianten"], kette: ["im Betrieb", "im Betrieb"] };

describe("der alte Block verschwindet erst, wenn der neue alles zeigt", () => {
  it("die Lage gibt es bei mindestens fünfzehn Profilen", () => { expect(PROFILE.length).toBeGreaterThanOrEqual(15); });
  for (const [name, q] of [["alles gelesen", VOLL], ["nichts gelesen", STUMM]]) it(`${name} : Zeichen, Name, kurze Wortgruppe, Zahl oder Grund, « Warum? » und « Öffnen », bei jedem Profil`, () => {
    for (const p of PROFILE) {
      const lage = lageVon(p, q), n = neu(p, lage, q), alles = ganz(p, lage, q); expect(lage.dimensionen).toHaveLength(7);
      for (const d of lage.dimensionen) {
        const li = n[d.id], t = text(li), wo = `${p}/${d.id}`;
        for (const x of [d.wort, KURZ[d.id]]) expect(t, wo).toContain(x); expect(li, wo).toContain("linien-icon"); expect(alles, wo).toContain(d.satz);   // CSS-BUERO 26.12 (COORD) : zwei Zeilen, Zeichen gezeichnet ; der ganze Satz nach dem Aufklappen
        expect(li.split('data-anker="herkunft.knopf"').length - 1, wo).toBe(1);
        expect(li.includes('data-anker="lage.dimension.oeffnen"'), wo).toBe(!!d.ziel || d.id === "kompass");
        if (d.zahl === null) { if (!["kompass", "vorschau", "radar"].includes(d.id)) expect(t, wo).toContain(d.grund); }   // diese drei liest die neue Liste selbst (dimensionen.test.jsx)
        else if (zahlWort[d.id]) expect(t, wo).toContain(d.zahl ? `${d.zahl} ${zahlWort[d.id][d.zahl === 1 ? 0 : 1]}` : "0");
      }
    }
  });
  it("« Warum? » nennt die Zahl, neben der es steht", () => {
    const lage = lageVon("chefin", VOLL), h = (id, zahl) => herkunftVon("lage-dimension", { dimension: id, lage: herkunftLage({ id, zahl, ungelesen: [] }, lage, true) });
    expect(h("kompass", 108)).toMatchObject({ wert: 108, stand: "gemessen" });
    expect(h("zwilling", 5)).toMatchObject({ wert: 2 }); expect(h("zwilling", 5).quellen[0].name).toBe("Gespeicherte Varianten");
    expect(h("kompass", null).grund).toBeTruthy();
  });
  it("die alte Lage behält ihren Block, solange die neue ihn nicht ersetzt", () => {
    const lage = lageVon("chefin", VOLL), da = (an) => renderToStaticMarkup(<LageNeuDa.Provider value={an}><Lage drole="chefin" lage={lage} jetzt={JETZT} teil="rest" /></LageNeuDa.Provider>).includes('data-anker="lage.dimensionen"');
    expect(da(false)).toBe(true); expect(da(true)).toBe(false);
    expect(readFileSync("src/modules/smart/components/LageNeu.jsx", "utf8")).toContain("<LageNeuDa.Provider value={!!(l && lage)}>");
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain("<LageNeu liste={lageL} lage={lageDaten()}");
  });
});

describe("zwei Zahlen, jede mit ihrem Wort", () => {
  it("die eigene Quelle steht immer da, dieselbe Liste nur bei Unterschied", () => {
    expect(zweiteZahl({ id: "kompass", zahl: 108 }, { zahl: 171 })).toMatchObject({ wort: "Fälle", zahl: 171 });
    expect(zweiteZahl({ id: "kompass", zahl: 7 }, { zahl: 7 })).toBeNull();
    expect(zweiteZahl({ id: "radar", zahl: 3 }, { zahl: 1 })).toBeNull();
    expect(zweiteZahl({ id: "kette", zahl: 3 }, { zahl: 3 })).toMatchObject({ zahl: 3 });
    expect(zweiteZahl({ id: "vorschau", zahl: null }, { zahl: 0 })).toBeNull();
    expect(zweiteZahl({ id: "assistent", zahl: 1 }, { zahl: 2 })).toBeNull();
  });
  it("eine ungelesene Regel nennt sich selbst, sonst steht der Grund da", () => {
    expect(grundVon({ id: "vorschau", zahl: null, ungelesen: [{}] }, null, true)).toBeNull();
    expect(grundVon({ id: "vorschau", zahl: null, ungelesen: [] }, null, false)).toBe("Die Warteschlange wurde nicht gelesen.");
    expect(grundVon({ id: "vorschau", zahl: 0, ungelesen: [] }, null, true)).toBeNull();
  });
});
