// 25.12.2026 — ordre du Chef : pendant le démarrage, seulement le logo et « wird geladen » ; aucun message, aucune liste, pour personne.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup as r } from "react-dom/server";
import StartBild from "../../components/StartBild.jsx";
import LadeWache from "../../components/LadeWache.jsx";
import MaSchlank from "../../ma/MaSchlank.jsx";

const worte = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "|").split("|").map((x) => x.trim()).filter(Boolean);
const lies = (p) => readFileSync(p, "utf8"), BILD = ["JOSAN", "COCKPIT", "wird geladen"];

describe("l'écran de démarrage", () => {
  it("l'image ne dit que le logo et « wird geladen », même si l'attente dure", () => {
    expect(worte(r(<StartBild text="Profil wird geladen …"><i>Kein Netz</i></StartBild>))).toEqual(BILD);
    expect(worte(r(<LadeWache><StartBild /></LadeWache>))).toEqual(BILD);
  });
  it("le Mitarbeiter voit la même image, sans onglets ni Schichten, jusqu'à l'app", () => {
    const html = r(<MaSchlank account={{ id: "k", role: "mitarbeiter", name: "Erika Beispiel" }} />);
    expect([...new Set(worte(html))]).toEqual(BILD);
  });
  it("panne établie : la même image et un seul bouton ; la phrase est pour le lecteur d'écran", () => {
    const html = r(<LadeWache sofort><StartBild /></LadeWache>);
    expect(html.match(/<button/g)).toHaveLength(1); expect(worte(html)).toEqual([...BILD, "Server nicht erreichbar", "Erneut versuchen"]);
    expect(html).toMatch(/clip-path:inset\(50%\)[^>]*>Server nicht erreichbar/);
  });
  it("rien d'autre ne revient sur ce chemin", () => {
    for (const f of ["modules/smart/StartLage.jsx", "components/StartLetzterPlan.jsx", "components/PlanSpeicherWartet.jsx", "components/NetzBand.jsx", "ma/startKarte1225.js"]) expect(existsSync("src/" + f), f).toBe(false);
    const a = lies("src/legacy/App.jsx"), g = lies("src/AuthGate.jsx");
    expect(a).toContain("if(!loaded)return bootBild();"); expect(a).toContain('if(account&&!session&&screen!=="profilwahl")return bootBild();');
    expect(g).not.toMatch(/tt\("(Lädt …|Profil wird geladen …|Keine Verbindung zum Server)"\)/);
    expect(lies("index.html")).not.toContain("b0in");   // le logo ne glisse plus à l'ouverture
  });
});
