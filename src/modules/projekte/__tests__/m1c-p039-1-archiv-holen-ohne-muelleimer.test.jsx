// M1.c-projekte (11.11.2026) — P039-1, part projekte (routeur M1.r16a, parcours 039, mineur).
//  « Projekt aus dem Archiv holen? » s'ouvrait avec la pastille 🗑 rouge d'une suppression : la question
//  ne passait pas `gefahr` (FrageHost : `gefahr={aktuelle.gefahr !== false}`). Reprendre un projet de
//  l'archive ne détruit rien → pastille « ? » ; archiver garde l'alerte. Même règle que
//  stammdaten/BaustellenAdressenPanel.jsx (`gefahr: !zurueck`).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../../components/Bestaetigen.jsx";

const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

// La fonction est exécutée telle qu'écrite dans la source (procédé du banc du parcours 039).
function archivierenAusQuelle({ projekt, frage }) {
  const i = src.indexOf("const projektArchivieren = async () => {");
  expect(i, "projektArchivieren introuvable").toBeGreaterThan(0);
  const j = src.indexOf("if (!a) return;", i);
  const koerper = src.slice(i, j) + "return a; };";
  // 23.12.2026 : la question nomme aussi ce qui reste ouvert (projektAbschlussOffen.js) ; les noms du module, fournis ici.
  return new Function("projekt", "frage", "tt", "abschlussOffen", "weeks", "nachtraege", "lvDatenLaden", "berlinTag", `${koerper}\nreturn projektArchivieren;`)(projekt, frage, (x) => x,
    () => ["1 Tag noch geplant"], [], [], async () => null, () => "2026-12-23");
}
const html = (o) => renderToStaticMarkup(<Bestaetigen titel={o.titel} text={o.text} okLabel={o.okLabel}
  gefahr={o.gefahr !== false} onOk={() => {}} onAbbrechen={() => {}} />);

describe("P039-1 · « aus dem Archiv holen » n'est pas une suppression", () => {
  it("projet archivé : la question s'affiche sans la poubelle rouge", async () => {
    const gestellt = [];
    await archivierenAusQuelle({ projekt: { id: "p1", titel: "Probe-Maßnahme", archiviert: true }, frage: async (o) => { gestellt.push(o); return false; } })();
    expect(gestellt).toHaveLength(1);
    expect(gestellt[0].titel).toBe("Projekt aus dem Archiv holen?");
    expect(html(gestellt[0])).not.toContain("🗑");
    expect(gestellt[0].details).not.toContain("Noch offen");
  });
  it("témoin : archiver garde la question d'alerte", async () => {
    const gestellt = [];
    await archivierenAusQuelle({ projekt: { id: "p1", titel: "Probe-Maßnahme" }, frage: async (o) => { gestellt.push(o); return false; } })();
    expect(gestellt[0].titel).toBe("Projekt archivieren?");
    expect(gestellt[0].gefahr).not.toBe(false);
    expect(gestellt[0].details).toContain("Noch offen:\n· 1 Tag noch geplant");
  });
});
