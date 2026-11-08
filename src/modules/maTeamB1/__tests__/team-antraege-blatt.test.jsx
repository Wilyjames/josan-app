// FIX-TEAM · inventaire n°5 (BLOQUANT) — « Anträge & Belege » de l'en-tête de Team ouvrait l'onglet legacy « antr » :
//  la grille kf-entry en emojis système et l'en-tête « Guten Morgen » (App.jsx:21510-21528). Il ouvre désormais
//  la FEUILLE palette (MaC2EinreichenBlatt / C2Menu, icônes au trait), et chaque entrée mène à son vrai geste.
//  Mutants (chacun ROUGE) : M5-a `antraege` rappelle einreichen({ tab: "antr" }) ; M5-b la feuille n'est plus rendue ;
//  M5-c blattZiel ignore nurLesen ; M5-d blattZiel renvoie { tab: "antr" } pour une entrée sans formulaire.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { EINREICHEN } from "../../chat/einreichen.js";
import { blattZiel } from "../antraegeBlatt.js";
import MaC2EinreichenBlatt from "../../ma-einreichen/MaC2EinreichenBlatt.jsx";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const quelle = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
const e = (id) => EINREICHEN.find((x) => x.id === id);

describe("Team MA · Anträge & Belege ouvre la feuille palette", () => {
  it("le geste de l'en-tête ouvre la feuille, jamais l'onglet antr (M5-a)", () => {
    const m = quelle.match(/const antraege = useCallback\(([\s\S]*?)\);\n/);
    expect(m, "callback antraege").toBeTruthy();
    expect(m[1]).toMatch(/setBlatt\(true\)/);
    expect(m[1]).not.toMatch(/tab: "antr"/);
  });
  it("la feuille est rendue sur chaque vue de l'en-tête : Chats, Für dich, Gesendet (M5-b)", () => {
    expect(quelle).toMatch(/<MaC2EinreichenBlatt nurLesen=\{nurLesen\} onClose=/);
    expect(quelle.match(/\{blattEl\}/g)).toHaveLength(3);
  });
  it("la feuille est la palette : pas d'emoji système, pas de kf-entry, pas de « Guten Morgen »", () => {
    const h = renderToStaticMarkup(<MaC2EinreichenBlatt />);
    expect(h).toContain("ma-einreichen.blatt");
    expect(h).toContain("<svg");
    expect(h).not.toMatch(/kf-entry|Guten Morgen|[⛽⭐🏖🤒💬📝🔄💶📍]/u);
  });
  it("chaque entrée mène à son geste, jamais à { tab: \"antr\" } (M5-d)", () => {
    expect(blattZiel(e("problem"))).toEqual({ art: "dispo", topic: "problem" });
    expect(blattZiel(e("krank"))).toEqual({ art: "formular", formular: { modal: "krank" } });
    expect(blattZiel(e("vorschuss"))).toEqual({ art: "formular", formular: { bereich: "vorschuss" } });
    expect(blattZiel(e("material"))).toMatchObject({ art: "abteilung" });
    for (const x of EINREICHEN) expect(JSON.stringify(blattZiel(x) || {}), x.id).not.toContain('"antr"');
    expect(blattZiel({ id: "unbekannt", label: "?" }), "entrée sans destinataire").toBe(null);
  });
  it("Nur-Ansicht : aucune entrée ne mène nulle part (M5-c)", () => {
    for (const x of EINREICHEN) expect(blattZiel(x, { nurLesen: true }), x.id).toBe(null);
  });
});
