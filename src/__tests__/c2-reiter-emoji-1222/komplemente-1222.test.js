// ============================================================
//  C2-CSS-RESSOURCEN P6b (22.12.2026, compte 2) — banc de la LISTE FERMÉE _komplemente.js (css:v2_reiter_ohne_emoji_1222), qui
//  complète une douzaine de gardes d'autres lots (choix (a) de COORD2 07:01Z : compléments nommés, rien retiré, contre-épreuves gardées).
//  ① chaque hôte : ses compléments retirés → le fichier de la prod h88 à l'octet ; hors hôte, ou texte d'hier → inchangé ;
//  ② contre-épreuves ROUGES : un onglet de plus, de moins, un emoji changé, deux échangés, l'import doublé ou absent → l'aide lève ;
//     une autre ligne changée → le texte rendu diffère de la base (la garde qui compare tombe) ;
//  ③ la liste au format K-R8 : l'import, puis chaque appel connu.
//  ④ hotfix h93c (22.12.2026, AU-8.2) — la 2e liste fermée AU82_HOTE : six compléments d'App.jsx, mot pour mot, rien de plus large ;
//     contre-épreuves ROUGES : une 7e ligne changée, un complément en double, cinq sur six, un complément réécrit.
// ============================================================
import { MA_TELEFON_APP } from "../ma-telefon-1223/_komplementeApp.js";   // MA-TELEFON 23.12
import { LESEJOURNAL_APP } from "../c2-konzept-rechte-1222/_komplementeLesejournal.js";
import { vorParcours } from "../c2-parcours-1222/_komplemente.js";   // concept:v2_parcours_1222 : ses compléments nommés
import { ohneVerbunden } from "../smart-verbunden-1223/_komplementeVerbunden.js"; import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { START_APP, MENUE_ZEILE_APP, KETTEN_APP, REITER_HOTE, reiterHost, ohneReiterEmoji, zeileOhneReiterEmoji, reiterKomplementListe, HAND_APP, ohneHand, AU82_HOTE, au82Host, ohneAu82, zeileOhneAu82 } from "./_komplemente.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
const BASIS = "dbfa2a166c2";   // prod h88
const lies = (p) => readFileSync(join(WURZEL, p), "utf8");
const basis = (p) => { try { return execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }); } catch { return null; } };

describe("① les hôtes : compléments retirés = h88", () => {
  for (const [p, h] of Object.entries(REITER_HOTE)) {
    it(`${p} : ${h.reiter.length} onglet(s)`, () => {
      const t = vorParcours(p, lies(p));
      expect([...t.matchAll(/\{reiterEmoji\("([^"]*)"\)\}/g)].map((m) => m[1])).toEqual([...h.reiter]);
      const b = basis(p);
      if (b === null) return;   // clone sans h88
      const o = t;   // les compléments nommés de concept:v2_parcours_1222 sont déjà retirés plus haut (deux lots l'avaient ajouté)
      expect(ohneReiterEmoji(o, p) === b).toBe(true);
      expect(ohneReiterEmoji(b, p) === b).toBe(true);   // le fichier d'hier passe tel quel
      expect(ohneReiterEmoji(o, `/abs/chemin/${p}`) === b).toBe(true);   // chemin absolu
    });
  }
  it("hors hôte : rien n'est retiré, même un appel", () => {
    const s = 'x{reiterEmoji("📥 ")}y';
    expect(reiterHost("src/modules/x/Autre.jsx")).toBeNull();
    expect(ohneReiterEmoji(s, "src/modules/x/Autre.jsx")).toBe(s);
    expect(zeileOhneReiterEmoji(s, "src/modules/x/Autre.jsx")).toBe(s);
  });
});

describe("② contre-épreuves", () => {
  const p = "src/modules/unterkunft/components/UnterkunftBereich.jsx";
  const t = lies(p);
  const erste = '{reiterEmoji("🧭 ")}';
  it("un onglet de plus, de moins, un emoji changé, deux échangés → lève", () => {
    expect(() => ohneReiterEmoji(`${t}\n<b>{reiterEmoji("🧭 ")}x</b>`, p)).toThrow(/complément inconnu/);
    expect(() => ohneReiterEmoji(t.replace(erste, "🧭 "), p)).toThrow(/complément inconnu/);
    expect(() => ohneReiterEmoji(t.replace(erste, '{reiterEmoji("🚀 ")}'), p)).toThrow(/complément inconnu/);
    const zwei = t.replace(erste, "§1").replace('{reiterEmoji("📊 ")}', erste).replace("§1", '{reiterEmoji("📊 ")}');
    expect(() => ohneReiterEmoji(zwei, p)).toThrow(/complément inconnu/);
  });
  it("l'import doublé ou absent → lève", () => {
    const h = REITER_HOTE[p];
    expect(() => ohneReiterEmoji(`${t}\n${h.imp}`, p)).toThrow(/import ×2/);
    expect(() => ohneReiterEmoji(t.replace(h.imp, ""), p)).toThrow(/import ×0/);
  });
  it("une autre ligne changée → le texte rendu n'est plus la base (la garde tombe)", () => {
    const b = basis(p);
    if (b === null) return;
    expect(ohneReiterEmoji(`${t}// neu\n`, p) === b).toBe(false);
    expect(ohneReiterEmoji(t.replace("className=", "className =") , p) === b).toBe(false);
  });
  it("ligne de diff : seuls les emoji de la liste de cet hôte sont défaits", () => {
    expect(zeileOhneReiterEmoji('<button>{reiterEmoji("🧭 ")}{tt("A")}</button>', p)).toBe('<button>🧭 {tt("A")}</button>');
    expect(zeileOhneReiterEmoji('<button>{reiterEmoji("🚀 ")}</button>', p)).toBe('<button>{reiterEmoji("🚀 ")}</button>');
  });
});

describe("③ la liste K-R8", () => {
  it("l'import, puis chaque appel connu (sans doublon)", () => {
    const l = reiterKomplementListe("src/modules/kraftstoff/components/KraftstoffBereich.jsx");
    expect(l).toEqual([[' import { reiterEmoji } from "../../../lib/ohneEmoji1222.js";', ""], ['{reiterEmoji("⛽ ")}', "⛽ "]]);
    expect(reiterKomplementListe("src/x.jsx")).toEqual([]);
  });
});

describe("④ PLAN 22.12 — les deux compléments de « Übernehmen » dans App.jsx, mot pour mot", () => {
  const p = "src/legacy/App.jsx";
  const t = readFileSync(join(process.cwd(), p), "utf8");
  it("les deux y sont, une fois ; retirés, il n'en reste rien ; un autre fichier passe tel quel", () => {
    expect(ohneHand(t, p)).not.toContain("handFensterMelden");
    expect(ohneHand(ohneHand(t, p), p)).toBe(ohneHand(t, p));
    expect(ohneHand(t, "src/x.jsx")).toBe(t);
  });
  it("un seul des deux, un doublé ou un mot changé → lève", () => {
    expect(() => ohneHand(t.replace(HAND_APP.imp, ""), p)).toThrow(/import ×0/);
    expect(() => ohneHand(t + HAND_APP.imp, p)).toThrow(/import ×2/);
    expect(() => ohneHand(t.replace(HAND_APP.auf, HAND_APP.auf.replace("updateWeek:props.updateWeek,", "updateWeek:props.updateWeek,geheim:1,")), p)).toThrow(/appel ×0/);
  });
});

describe("⑤ hotfix h93c (AU-8.2) : la 2e liste fermée, six compléments d'App.jsx", () => {
  const p = "src/legacy/App.jsx";
  const t = ohneVerbunden(lies(p), p);   // S4-VERBUNDEN 23.12 : sa liste fermée se défait d'abord
  const L = AU82_HOTE[p];
  const ZEILEN = [96, 377, 2411, 3062, 6936, 12232];
  it("un seul hôte, six compléments ; chacun est une insertion pure, présente UNE fois dans le fichier d'aujourd'hui", () => {
    expect(Object.keys(AU82_HOTE)).toEqual([p]);
    expect(L).toHaveLength(6);
    for (const [neu, alt] of L) {
      expect(t.split(neu).length - 1, neu.slice(0, 60)).toBe(1);
      expect(neu.length).toBeGreaterThan(alt.length);
      // insertion pure : `avant` se retrouve entier dans `après`, coupé en deux par le texte inséré (rien de retiré, rien de réécrit)
      let k = 0; while (k < alt.length && alt[k] === neu[k]) k += 1;
      expect(neu.endsWith(alt.slice(k)), neu.slice(0, 60)).toBe(true);
    }
    expect(au82Host(`/abs/chemin/${p}`)).toBe(L);
    expect(au82Host("src/modules/x/Autre.jsx")).toBeNull();
  });
  it("les six retirés : six lignes existantes redeviennent celles d'avant, aucune ligne en plus ni en moins", () => {
    const v = ohneAu82(t, p);
    const a = t.split("\n"), b = v.split("\n");
    expect(b.length).toBe(a.length);
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual(ZEILEN);
    expect(ohneAu82(v, p)).toBe(v);   // le fichier d'avant le hotfix (aucun complément) passe tel quel
    expect(ohneAu82(t, `/abs/chemin/${p}`)).toBe(v);
    expect(ohneAu82(t, "src/modules/x/Autre.jsx")).toBe(t);   // hors hôte : rien n'est retiré
    for (const n of ZEILEN) expect(zeileOhneAu82(a[n - 1], p)).toBe(b[n - 1]);
    expect(zeileOhneAu82(a[ZEILEN[0] - 1], "src/modules/x/Autre.jsx")).toBe(a[ZEILEN[0] - 1]);
  });
  it("avec les onglets : les six ET les sept onglets retirés = la prod h88 à l'octet (rien d'autre n'a changé)", () => {
    const b = basis(p);
    if (b === null) return;   // clone sans h88
    const o = vorParcours(p, t);   // h96 : les compléments nommés des autres lots d'abord, chacun par sa liste fermée
    expect(ohneReiterEmoji(o, p) === b).toBe(true);
    expect(ohneReiterEmoji(ohneAu82(o, p), p) === b).toBe(true);   // la prod d'avant le hotfix (onglets seuls) : même base
  });
  it("contre-épreuve : une 7e ligne changée reste dans le texte rendu (la garde qui compare tombe)", () => {
    const v = ohneAu82(t, p);
    const siebte = t.replace("planKonflikte,setPlanKonflikte,wocheNachziehen=null,oeffneZiel=null,", "planKonflikte,setPlanKonflikte,wocheNachziehen=null,oeffneZiel=null,siebte=null,");
    expect(siebte).not.toBe(t);
    expect(() => ohneAu82(siebte, p)).not.toThrow();
    expect(ohneAu82(siebte, p)).not.toBe(v);
    expect(ohneAu82(`${t}// neu\n`, p)).not.toBe(v);
    const b = basis(p);
    if (b === null) return;
    expect(ohneReiterEmoji(vorParcours(p, siebte), p) === b).toBe(false);
    expect(ohneReiterEmoji(vorParcours(p, `${t}// neu\n`), p) === b).toBe(false);
  }, 90_000);   // 24.12. : six passages sur tout App.jsx, 34 s sur une machine chargée
  it("contre-épreuves : un complément en double, cinq sur six, un complément réécrit → lève", () => {
    expect(() => ohneAu82(`${t}\n${L[3][0]}\n`, p)).toThrow(/complément inconnu du hotfix h93c/);
    for (const [neu, alt] of L) expect(() => ohneAu82(t.replace(neu, () => alt), p), neu.slice(0, 40)).toThrow(/complément inconnu du hotfix h93c/);
    const anders = t.replace("wocheNachgezogen(d,tag,gesendet,planBasis(tag)||antwort,saveT.current)", "wocheNachgezogen(d,tag,gesendet,antwort,saveT.current)");
    expect(anders).not.toBe(t);
    expect(() => ohneAu82(anders, p)).toThrow(/complément inconnu du hotfix h93c/);
    expect(() => ohneReiterEmoji(anders, p)).toThrow(/complément inconnu/);
  });
  it("la liste K-R8 d'App.jsx : l'import, les onglets, puis les six compléments AU-8.2, dans cet ordre", () => {
    const l = reiterKomplementListe(p);
    expect(l).toHaveLength(1 + new Set(REITER_HOTE[p].reiter).size + LESEJOURNAL_APP.length + MA_TELEFON_APP.length + START_APP.length + MENUE_ZEILE_APP.length + KETTEN_APP.length + 6);   // Z4 23.12 : les compléments du calcul au démarrage
    expect(l.slice(-6)).toEqual(L.map(([neu, alt]) => [neu, alt]));
    expect(reiterKomplementListe("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx").some(([neu]) => /wocheNach/.test(neu))).toBe(false);
  });
});
