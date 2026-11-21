// ============================================================
//  21.11.2026 · HOTFIX 1121 — Wochenplan : l'avertissement de couverture
//  (« ⚠ Mo Überlappung … », « ⚠ Di Lücke … ») seulement pour une ligne
//  « rund um die Uhr ».
//
//  Signalé (KW 48) : une Baustelle « Mo–Fr · durchgehend », deux équipes
//  parallèles aux mêmes heures, SANS l'étiquette « ◷ rund um die Uhr »,
//  affichait chaque jour « ⚠ Überlappung 07:00–18:00 ». Faux avertissement :
//  deux équipes parallèles ne sont pas un chevauchement de Schichten.
//
//  Règle : la couverture n'est jugée que quand l'étiquette ◷ s'affiche
//  (même condition, une seule vérité). Le compteur « N unvollständig » ne
//  change pas. Noms fictifs uniquement.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tagesDeckung, zeilenBilden } from "../../lib/schichtSpuren.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

// La condition de la ligne `const deckung=…?[0,1,2,3,4,5,6]…`, lue dans la source.
const DECKUNG = /const deckung=(.+?)\?\[0,1,2,3,4,5,6\]\.map\(d=>\(\{d,befund:tagesDeckung\(week,L\.kaesten,d\)\}\)\)\.filter\(x=>x\.befund\.length\):\[\];/.exec(APP);
// La condition de l'étiquette « ◷ rund um die Uhr ».
const RUND = /const rund=(L\.spurCodes\.includes\("N"\)&&L\.spurCodes\.length>1);/.exec(APP);

const deckungAn = new Function("L", `return !!(${DECKUNG && DECKUNG[1]});`);
const rundAn = new Function("L", `return !!(${RUND && RUND[1]});`);
const linie = (kaesten) => ({ kaesten, spurCodes: kaesten.map((k) => k.spur).filter(Boolean) });

// La même expression que l'écran, sur une semaine construite à la main.
const deckungVon = (week, L) => deckungAn(L)
  ? [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, befund: tagesDeckung(week, L.kaesten, d) })).filter((x) => x.befund.length)
  : [];

const tage = (uhr, aktiv = [0, 1, 2, 3, 4]) =>
  Array.from({ length: 7 }, (_, d) => (aktiv.includes(d) ? { uhrzeit: uhr, kunde: "Kunde Muster" } : {}));
const kasten = (spur, uhr) => ({ zeile: "zl-test-0001", spur, titles: Array(7).fill("Baustelle Beispiel"), days: tage(uhr), pers: [] });

describe("hotfix 1121 · la source porte une seule vérité", () => {
  it("① les deux conditions se lisent dans App.jsx", () => {
    expect(DECKUNG, "ligne `const deckung=` introuvable").not.toBeNull();
    expect(RUND, "ligne `const rund=` introuvable").not.toBeNull();
    // l'ancienne condition (toute ligne de plus d'un Kasten) est partie
    expect(DECKUNG[1]).not.toBe("L.kaesten.length>1");
  });

  it("② la couverture est jugée exactement quand l'étiquette ◷ s'affiche", () => {
    const faelle = [[], ["F"], ["N"], ["F", "F"], ["F", "S"], ["F", "S", "N"], ["T", "N"], ["N", "N"], ["F", ""], ["N", ""], ["", ""], ["S", "N"]];
    for (const codes of faelle) {
      const L = linie(codes.map((spur, bi) => ({ bi, spur })));
      expect(deckungAn(L), `Spuren ${JSON.stringify(codes)}`).toBe(rundAn(L));
    }
  });
});

describe("hotfix 1121 · le cas signalé et le cas qui doit rester", () => {
  it("③ deux Spuren Früh 07:00–18:00, sans Nacht : aucun avertissement", () => {
    const week = { blocks: [kasten("F", "07:00-18:00"), kasten("F", "07:00-18:00")] };
    const L = linie(zeilenBilden(week)[0].kaesten);
    expect(rundAn(L)).toBe(false);
    expect(deckungVon(week, L)).toEqual([]);
    // reproduction : l'ancienne règle aurait crié « Überlappung » cinq fois
    const alt = [0, 1, 2, 3, 4, 5, 6].map((d) => tagesDeckung(week, L.kaesten, d)).filter((x) => x.length);
    expect(alt.length, "sans cette reproduction, le banc ne mesurerait rien").toBe(5);
    expect(alt[0]).toEqual([{ art: "ueberlappung", von: "07:00", bis: "18:00", minuten: 660 }]);
  });

  it("④ Früh + Spät + Nacht avec un trou : « Lücke » reste", () => {
    const week = { blocks: [kasten("F", "06:00-14:00"), kasten("S", "14:30-22:00"), kasten("N", "22:00-06:00")] };
    const L = linie(zeilenBilden(week)[0].kaesten);
    expect(rundAn(L)).toBe(true);
    const befund = deckungVon(week, L);
    expect(befund.map((x) => x.d)).toEqual([0, 1, 2, 3, 4]);
    for (const x of befund) expect(x.befund).toEqual([{ art: "luecke", von: "14:00", bis: "14:30", minuten: 30 }]);
  });

  it("⑤ le compteur « unvollständig » ne dépend pas de la couverture", () => {
    expect(APP).toContain("offen:spuren.reduce((n,z)=>n+z.offen,0),");
    expect(APP).toContain('{L.offen>0&&<span className="wm-band-tag wm-zl-luecken">{L.offen} {tt("unvollständig")}</span>}');
  });
});
