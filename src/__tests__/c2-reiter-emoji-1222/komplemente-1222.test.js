// ============================================================
//  C2-CSS-RESSOURCEN P6b (22.12.2026, compte 2) — banc de la LISTE FERMÉE _komplemente.js (css:v2_reiter_ohne_emoji_1222), qui
//  complète une douzaine de gardes d'autres lots (choix (a) de COORD2 07:01Z : compléments nommés, rien retiré, contre-épreuves gardées).
//  ① chaque hôte : ses compléments retirés → le fichier de la prod h88 à l'octet ; hors hôte, ou texte d'hier → inchangé ;
//  ② contre-épreuves ROUGES : un onglet de plus, de moins, un emoji changé, deux échangés, l'import doublé ou absent → l'aide lève ;
//     une autre ligne changée → le texte rendu diffère de la base (la garde qui compare tombe) ;
//  ③ la liste au format K-R8 : l'import, puis chaque appel connu.
// ============================================================
import { vorParcours } from "../c2-parcours-1222/_komplemente.js";   // concept:v2_parcours_1222 : ses compléments nommés
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { REITER_HOTE, reiterHost, ohneReiterEmoji, zeileOhneReiterEmoji, reiterKomplementListe, HAND_APP, ohneHand, ohnePlanLink } from "./_komplemente.js";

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
      expect(ohneReiterEmoji(t, p) === b).toBe(true);
      expect(ohneReiterEmoji(b, p) === b).toBe(true);   // le fichier d'hier passe tel quel
      expect(ohneReiterEmoji(t, `/abs/chemin/${p}`) === b).toBe(true);   // chemin absolu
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
    expect(() => ohneHand(t.replace("updateWeek:props.updateWeek,wocheFertig", "updateWeek:props.updateWeek,geheim:1,wocheFertig"), p)).toThrow(/appel ×0/);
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
    expect(() => ohneHand(t.replace("updateWeek:props.updateWeek,wocheFertig", "updateWeek:props.updateWeek,geheim:1,wocheFertig"), p)).toThrow(/appel ×0/);
  });
});

describe("④ « Im Planspiel zeigen » dans ZwillingModulBand.jsx (PLAN 22.12, T11)", () => {
  const p = "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx";
  it("les trois compléments retirés → le fichier d'avant à l'octet ; un seul touché → lève", () => {
    const t = lies(p), b = basis(p);
    if (b !== null) expect(ohnePlanLink(t, p) === b).toBe(true);
    expect(() => ohnePlanLink(t.replace("\nfunction Band({ view", "\nfunction Bande({ view"), p)).toThrow(/complément inconnu/);
    expect(ohnePlanLink(`${t}// neu\n`, p)).toContain("// neu");
    expect(ohnePlanLink(t, "src/x.jsx")).toBe(t);
  });
});
