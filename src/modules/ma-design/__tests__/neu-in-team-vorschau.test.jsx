// ============================================================
//  MA-13 · 09.11.2026 — « NEU IN TEAM » (Heute), tâche (a) de A.
//  Avant : le bloc recopiait le texte brut du message. Un plan de semaine de la Dispo y tombait en
//  pavé de dix lignes, les `*étoiles*` restaient à l'écran et l'URL entière poussait la carte.
//  Maintenant : le MÊME rendu que dans un fil de Team, un aperçu de trois lignes au plus, et
//  plusieurs messages du même expéditeur sur une seule ligne.
//  Mutants tués :
//   ① buendeln() qui regrouperait par nom SANS tenir compte du voisinage (un vieux message
//      remonterait au-dessus d'un neuf) ; ② un groupe qui garderait le texte du PREMIER au lieu du
//      plus récent ; ③ vorschau() qui couperait au milieu d'un mot ; ④ le texte rendu brut (les
//      étoiles visibles, l'URL entière) ; ⑤ « Im Team lesen » affiché sans aucun geste derrière.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { NeuInTeamKarte } from "../MaHeute.jsx";
import { buendeln, vorschau } from "../neuInTeamVorschau.js";

const jetzt = new Date("2026-11-09T05:40:00Z");
const D = (id, wer, text, ts, art = "dispo", wo = "") => ({ id, art, wer, wo, text, ts });

describe("Heute · « Neu in Team » : groupage et aperçu court", () => {
  it("① deux messages VOISINS du même expéditeur font une ligne, un autre expéditeur coupe la série", () => {
    const e = [
      D("a", "Disposition", "Erste", "2026-11-09T05:10:00Z"),
      D("b", "Disposition", "Zweite", "2026-11-09T05:20:00Z"),
      D("c", "MA-14", "Fremde", "2026-11-09T05:25:00Z", "baustelle", "BS-014 · Nordring"),
      D("d", "Disposition", "Dritte", "2026-11-09T05:30:00Z"),
    ];
    const g = buendeln(e);
    expect(g.map((x) => x.anzahl)).toEqual([2, 1, 1]);
    expect(g.map((x) => x.id)).toEqual(["a", "c", "d"]);   // l'ordre d'entrée est gardé
    expect(g[2].wer).toBe("Disposition");                   // NON fusionné avec « a » : il y a MA-14 entre les deux
  });

  it("② le groupe porte l'horodatage ET le texte de son message le plus récent", () => {
    const g = buendeln([
      D("a", "Disposition", "Alte Nachricht", "2026-11-09T05:10:00Z"),
      D("b", "Disposition", "Neue Nachricht", "2026-11-09T05:20:00Z"),
    ]);
    expect(g).toHaveLength(1);
    expect(g[0].text).toBe("Neue Nachricht");
    expect(g[0].ts).toBe("2026-11-09T05:20:00Z");
    expect(g[0].eintraege.map((m) => m.id)).toEqual(["a", "b"]);   // rien n'est perdu
  });

  it("③ l'aperçu : titre = première ligne, deux lignes de corps au plus, coupe au mot", () => {
    const v = vorschau("WOCHENPLAN KW 46\nMo 09.11. Bf Bruchsal\nDi 10.11. Bf Landau\nMi 11.11. Bf Homburg\nDo 12.11.");
    expect(v.titel).toBe("WOCHENPLAN KW 46");
    expect(v.rest.split("\n")).toHaveLength(2);
    expect(v.gekuerzt).toBe(true);
    const court = vorschau("Alles klar.");
    expect(court).toEqual({ titel: "Alles klar.", rest: "", gekuerzt: false });
    // une seule ligne très longue : coupée au dernier mot entier, jamais au milieu
    const lang = vorschau("Sperrpause ab sieben Uhr zwanzig bestaetigt und die Warnkleidung liegt bereit im Container", { titel: 40 });
    expect(lang.gekuerzt).toBe(true);
    expect(lang.titel.endsWith("\u2026")).toBe(true);          // on VOIT que c'est coupé
    const nu = lang.titel.slice(0, -1);
    expect(nu.length).toBeLessThanOrEqual(40);
    expect(nu.endsWith(" ")).toBe(false);
    expect("Sperrpause ab sieben Uhr zwanzig bestaetigt und die Warnkleidung liegt bereit im Container")
      .toContain(nu);                                          // aucun mot n'a été coupé en deux
    // plusieurs lignes : le signe se pose en bas, pas sur le titre
    const plus = vorschau("Titel\nZeile zwei\nZeile drei\nZeile vier");
    expect(plus.titel).toBe("Titel");
    expect(plus.rest.endsWith("\u2026")).toBe(true);
  });

  it("④ le texte est rendu comme dans un fil de Team : plus d'étoiles, l'URL devient un lien court", () => {
    const h = renderToStaticMarkup(<NeuInTeamKarte jetzt={jetzt} ungelesen={1} onTeam={() => {}}
      eintraege={[D("a", "Disposition", "*Wochenplan KW 46*\nTreffpunkt https://maps.app.goo.gl/abc123", "2026-11-09T05:10:00Z")]} />);
    expect(h).toContain("<b>Wochenplan KW 46</b>");
    expect(h).not.toContain("*Wochenplan");
    expect(h).toContain("Route öffnen");
    expect(h).not.toContain("goo.gl/abc123<");                 // l'adresse reste dans title=, pas à l'écran
    expect(h).toContain('href="https://maps.app.goo.gl/abc123"');
  });

  it("⑤ « Im Team lesen » et le compte du groupe : présents quand il y a de quoi, absents sinon", () => {
    const zwei = [D("a", "Disposition", "Erste", "2026-11-09T05:10:00Z"), D("b", "Disposition", "Zweite", "2026-11-09T05:20:00Z")];
    const mit = renderToStaticMarkup(<NeuInTeamKarte eintraege={zwei} jetzt={jetzt} onTeam={() => {}} />);
    expect(mit).toContain('data-anker="heute.neu-in-team.lesen"');
    expect(mit).toContain("Im Team lesen");
    expect(mit).toContain("2 Nachrichten");
    expect(mit).toContain('data-anzahl="2"');
    // sans aucun geste, pas de bouton qui ne mène nulle part ; un seul message, pas de compte
    const ohne = renderToStaticMarkup(<NeuInTeamKarte eintraege={[zwei[0]]} jetzt={jetzt} />);
    expect(ohne).not.toContain('data-anker="heute.neu-in-team.lesen"');
    expect(ohne).not.toContain("Nachrichten");
    expect(ohne).not.toContain("data-anzahl");
  });

  it("⑥ la feuille fabriquée porte l'aperçu : titre sur une ligne, corps à deux lignes, cible au pouce", () => {
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(css).toContain('.maapp [data-anker="heute.neu-in-team"] .mx-neu-titel{display:block;');
    expect(css).toMatch(/\.mx-neu-titel\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis\}/);
    expect(css).toMatch(/\.mx-neu-rest\{[^}]*-webkit-line-clamp:2;line-clamp:2;overflow:hidden/);
    expect(css).toMatch(/\.mx-neu-lesen::after\{[^}]*min-width:var\(--mx-ziel\);height:var\(--mx-ziel\)\}/);
  });
});
