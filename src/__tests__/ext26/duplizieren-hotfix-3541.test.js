// ============================================================
//  EXT-26 · 28.10.2026 — HOTFIX 3.5.4.1 « DUPLIZIEREN » (Koordinator #20
//  6477538263) : la chaîne entière et le cas de collision.
//   ② dupB → enregistrement fusionné : LN, Durchführung, photos, contrôles,
//     Rechnungszuordnung, Datei-Status, fils de chat et Bestätigungen des
//     Kästen voisins restent à LEUR Kasten (le décalage des magasins et la
//     place de la copie dans la semaine fusionnée disent la même chose) ;
//   ③ un autre poste a inséré un Kasten entre-temps : `dupB` ne décale rien
//     et ne duplique pas — avant la question comme après — et le DIT.
//  Rouge sans le fix (planMerge.js + duplikationFrisch.js + App.jsx).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { emptyBlock, blockMitNeuenSids } from "../../lib/woche.js";
import { ausDerZeile } from "../../lib/schichtSpuren.js";
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER } from "../../lib/baustelleCascade.js";

const TAG = "2026-11-23";
const kasten = (t, n) => { const b = emptyBlock(); b.titles = Array(7).fill(t); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 16:00", sid: `s-${n}-${i}` })); return b; };
const woche = (namen) => ({ tag: TAG, monday: "2026-11-23T00:00:00.000Z", blocks: namen.map((t, n) => kasten(t, n)) });
const kopie = (x) => JSON.parse(JSON.stringify(x));
const dup = (w, bi) => { const m = kopie(w); m.blocks.splice(bi + 1, 0, blockMitNeuenSids(ausDerZeile(kopie(w.blocks[bi])))); return m; };
const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("EXT-26 · 3.5.4.1 · ② la chaîne dupB → enregistrement : chaque magasin reste à son Kasten", () => {
  const B = woche(["Alpha", "Beta", "Gamma", "Delta"]);
  const BI = 1;
  const ergebnis = planZusammenfuehren(B, dup(B, BI), kopie(B)).ergebnis;
  const titelAn = (i) => ergebnis.blocks[i].titles[0];

  for (const name of DUPLIKATION_PIPE_SPEICHER) {
    it(`${name} : l'entrée de Gamma et celle de Delta pendent encore à Gamma et Delta`, () => {
      const vorher = { [`${TAG}|2|1`]: { wer: "gamma" }, [`${TAG}|3|0`]: { wer: "delta" }, [`${TAG}|0|0`]: { wer: "alpha" } };
      const nach = nachDuplikationReindexieren({ weekTag: TAG, speicher: { [name]: vorher } }, BI)[name];
      const wo = Object.fromEntries(Object.entries(nach).map(([k, v]) => [v.wer, titelAn(Number(k.split("|")[1]))]));
      expect(wo).toEqual({ alpha: "Alpha", gamma: "Gamma", delta: "Delta" });
    });
  }

  it("state:durchfuehrung (le Lohn en dépend) : `b<bi>:t<d>` suit son Kasten", () => {
    const df = { [`${TAG}_Muster`]: { schichten: { "b2:t1": { wer: "gamma" }, "b3:t4": { wer: "delta" }, "b1:t0": { wer: "beta" } } } };
    const nach = nachDuplikationReindexieren({ weekTag: TAG, speicher: { "state:durchfuehrung": df } }, BI)["state:durchfuehrung"][`${TAG}_Muster`].schichten;
    const wo = Object.fromEntries(Object.entries(nach).map(([k, v]) => [v.wer, titelAn(Number(k.match(/^b(\d+)/)[1]))]));
    expect(wo).toEqual({ beta: "Beta", gamma: "Gamma", delta: "Delta" });
  });

  it("chat et Bestätigungen : `dupB` décale à partir de bi+1 (+1), exactement la place que la fusion garde", () => {
    // chatRepository / bestaetigungRepository.bloeckeVerschieben(tag, abBi) : bi >= abBi → bi + 1
    const verschieben = (bi, abBi) => (bi >= abBi ? bi + 1 : bi);
    // 28.10.2026 · EXT-26 3.5.5 — la forme change, pas la place : le décalage
    // attend l'écriture confirmée (`dupGespeichert`, banc duplizieren-nach-
    // speichern) ; il part toujours de bi+1, toujours seulement « daneben ».
    expect(APP).toMatch(/if\(!dupEnde\)dupGespeichert\.then\(g=>g==="ok"\?chatRepository\.bloeckeVerschieben\(week\.tag,bi\+1\)/);
    expect(APP).toMatch(/if\(!dupEnde\)dupGespeichert\.then\(g=>g==="ok"\?bestaetigungRepository\.bloeckeVerschieben\(week\.tag,bi\+1\)/);
    for (const [alt, name] of [[0, "Alpha"], [1, "Beta"], [2, "Gamma"], [3, "Delta"]]) expect(titelAn(verschieben(alt, BI + 1))).toBe(name);
    expect(titelAn(BI + 1)).toBe("Beta");   // la copie, là où le dialogue l'a annoncée
  });
});

describe("EXT-26 · 3.5.4.1 · ③ un autre poste a changé la semaine : on ne duplique pas, on le dit", () => {
  it("wocheNochFrisch : même suite de Kästen → oui ; Kasten inséré/supprimé/déplacé ailleurs → non ; rien au magasin → oui ; lecture tombée → non", async () => {
    const { wocheNochFrisch, kastenKennungen } = await import("../../lib/duplikationFrisch.js");
    const W = woche(["Alpha", "Beta", "Gamma"]);
    // 28.10.2026 · EXT-26 3.5.5 — `warten: 0` : ce cas juge la COMPARAISON ;
    // l'attente de la propre écriture a son banc (duplizieren-fehlalarm).
    const lies = (x) => ({ lesen: async () => x, warten: 0 });
    expect(await wocheNochFrisch(W, lies(kopie(W)))).toBe(true);
    const eingefuegt = kopie(W); eingefuegt.blocks.splice(1, 0, kasten("Eilauftrag", 9));
    expect(await wocheNochFrisch(W, lies(eingefuegt))).toBe(false);
    const geloescht = kopie(W); geloescht.blocks.splice(2, 1);
    expect(await wocheNochFrisch(W, lies(geloescht))).toBe(false);
    const getauscht = kopie(W); [getauscht.blocks[0], getauscht.blocks[1]] = [getauscht.blocks[1], getauscht.blocks[0]];
    expect(await wocheNochFrisch(W, lies(getauscht))).toBe(false);
    const nurGeaendert = kopie(W); nurGeaendert.blocks[2].days[3].uhrzeit = "06:00 - 14:00";   // une heure changée ne déplace rien
    expect(await wocheNochFrisch(W, lies(nurGeaendert))).toBe(true);
    expect(await wocheNochFrisch(W, lies(null))).toBe(true);
    expect(await wocheNochFrisch(W, { lesen: async () => { throw new Error("offline"); }, warten: 0 })).toBe(false);
    expect(kastenKennungen(W)).toHaveLength(3);
  });

  it("App.jsx `dupB` : la garde AVANT la question ET APRÈS la réponse, avant toute écriture (mut, décalages), avec le message", () => {
    const a = APP.indexOf("const dupB=async(bi)=>{");
    const e = APP.indexOf("const delB=async(", a);
    const f = APP.slice(a, e);
    const garde = 'if(!await wocheNochFrisch(week)){toast(tt(DUPLIZIEREN_VERALTET),"warn");return;}';
    const erste = f.indexOf(garde), zweite = f.indexOf(garde, erste + 1);
    expect(erste).toBeGreaterThan(-1);
    expect(zweite).toBeGreaterThan(erste);
    expect(erste).toBeLessThan(f.indexOf("if(!await frage({titel:tt(\"Baustellenkasten duplizieren?\")"));
    expect(zweite).toBeGreaterThan(f.indexOf('okLabel:tt("Duplizieren")}))return;'));
    expect(zweite).toBeLessThan(f.indexOf("await duplikatAnlegen("));   // K4-DUPLIKAT 29.10.2026 : la première écriture de dupB est maintenant duplikatAnlegen (avant : mut(w=>{const cp=…))
    // 28.10.2026 · EXT-26 3.5.5 — ancre suivie (même décalage, voir ②)
    expect(zweite).toBeLessThan(f.indexOf("const dupGespeichert="));
    expect(f.indexOf("const dupGespeichert=")).toBeGreaterThan(-1);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
