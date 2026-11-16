// 08.11.2026 · KOMM-DESIGN-4 — le thème sombre de Team (INTEGRATION.md de la palette, point ouvert 3 : « Team est clair ;
// les jetons de la maison basculent ; les --tm-* restent fixes »). La feuille convertie écrit le texte des titres, noms et
// de ma bulle en `var(--tm-nacht)` (navy fixe) ou `var(--grund)` (sur fond navy) : en sombre, du navy sur du sombre.
// Rien n'est recopié à la main : chaque règle de TEAM_CSS dont la propriété `color` vaut l'un de ces deux jetons reçoit
// une jumelle `[data-theme=dark] <sélecteur>{color:var(--tinte)}` (jeton de la maison qui bascule), qui gagne d'un
// attribut sur sa source — jumelles renforcées .teamapp×11 comprises —, dans le même @media. Le clair est inchangé.
import { TEAM_CSS } from "./team.js";

const SOMBRE_TEXTE = /(^|;)\s*color:\s*var\(--(tm-nacht|grund)\)\s*(;|$)/;

/** Les règles de « css » (à plat, @media gardés) : [{ media, sel, decl }]. */
export function regeln(css) {
  const aus = [];
  const ohneKommentar = String(css || "").replace(/\/\*[\s\S]*?\*\//g, "");
  const lauf = (txt, media) => {
    let i = 0;
    while (i < txt.length) {
      const auf = txt.indexOf("{", i);
      if (auf < 0) break;
      const kopf = txt.slice(i, auf).trim();
      let tiefe = 1, j = auf + 1;
      while (j < txt.length && tiefe) { if (txt[j] === "{") tiefe++; else if (txt[j] === "}") tiefe--; j++; }
      const innen = txt.slice(auf + 1, j - 1);
      if (kopf.startsWith("@media")) lauf(innen, kopf);
      else if (!kopf.startsWith("@")) aus.push({ media, sel: kopf, decl: innen });
      i = j;
    }
  };
  lauf(ohneKommentar, null);
  return aus;
}

/** Le CSS sombre dérivé de « css ». */
export function teamSombre(css = TEAM_CSS) {
  const teile = [];
  for (const r of regeln(css)) {
    if (!SOMBRE_TEXTE.test(r.decl)) continue;
    const sel = r.sel.split(",").map((s) => "[data-theme=dark] " + s.trim()).join(",");
    const regel = sel + "{color:var(--tinte)}";
    teile.push(r.media ? r.media + "{" + regel + "}" : regel);
  }
  return teile.join("\n");
}

// Ce qui garde un fond clair FIXE en sombre (or, crème) garde le texte navy de la palette : pastille de rubrique active,
// filtre et type pressés, bandeau des notifications. Poids : .teamapp ×12, au-dessus des jumelles ×11.
const FOND_CLAIR = ['.rail .rb[aria-current="true"]', ".rail .rb[aria-current=\"true\"] .lb", '.rail .rb[aria-current="true"] .rpill', '.chip[aria-pressed="true"]', '.types button[aria-pressed="true"]', ".banner .t"];
const T12 = ".teamapp".repeat(12);
export const TEAM_SOMBRE_CSS = "\n" + teamSombre() + "\n" + FOND_CLAIR.map((s) => "[data-theme=dark] " + T12 + " " + s).join(",") + "{color:var(--tm-nacht)}\n";
