// MA-13 · 09.11.2026 — LE RENDU DES MESSAGES DE TEAM MA (le propriétaire : « ça a l'air vraiment très très touffu »).
// Le plan de semaine que la Disposition envoie en texte brut arrivait tel quel : astérisques visibles, URL de
// 140 signes, quarante lignes d'un bloc. Ce banc VERROUILLE le rendu voulu :
//  ① *gras* _italique_ ~barré~ `code` → <b>/<i>/<s>/<code>, les bornes disparaissent ;
//  ② une multiplication (« 5 * 3 ») et une liste (« * Punkt ») ne sont PAS du gras ;
//  ③ une URL devient un lien court : « Route öffnen » pour une carte, sinon le domaine ; l'adresse entière
//     reste dans title=, target=_blank + rel=noreferrer ;
//  ④ un long message est replié, « Mehr anzeigen » le déplie, « Weniger anzeigen » le replie ;
//  ⑤ AUCUN HTML injecté : le texte d'un autre utilisateur reste une donnée (pas de dangerouslySetInnerHTML).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import NachrichtText from "../NachrichtText.jsx";
import { teile, kurzFassung, linkWort, nurText, PLI_ZEILEN } from "../nachrichtText.js";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
// Pas d'environnement DOM dans cette maison (vite.config.js : aucun jsdom) : on lit le MARQUAGE.
// Le vrai geste — « Mehr anzeigen » qui déplie, Échap qui sort du plein écran — a sa sonde Playwright :
// src/modules/maTeamB1/werkzeug/vollbild-team.cjs.
const m = (el) => renderToStaticMarkup(el);
const texte = (h) => h.replace(/<br\/?>/g, "\n").replace(/<[^>]+>/g, "");

describe("Team MA · le texte d'un message", () => {
  it("① les marques deviennent des balises, les bornes disparaissent", () => {
    const h = m(<NachrichtText text={"*Woche 46* und _Dispo_ und ~weg~ und `kasten 7`"} />);
    expect(h).toContain("<b>Woche 46</b>");
    expect(h).toContain("<i>Dispo</i>");
    expect(h).toContain("<s>weg</s>");
    expect(h).toContain("<code>kasten 7</code>");
    expect(texte(h)).not.toMatch(/[*_~`]/);
  });
  it("② une multiplication ou une puce n'est pas du gras", () => {
    for (const t of ["Sicherungsposten: 5 * 3 Mann", "* Kasten 7 mitbringen"]) {
      const j = teile(t);
      expect(j.every((x) => !(x.stil || []).length), t).toBe(true);
      expect(j.map((x) => x.wert || "").join(""), t).toBe(t);
    }
  });
  it("③ une URL devient un lien court ; une carte dit « Route öffnen »", () => {
    expect(linkWort("https://maps.google.de/maps?q=49,8").wort).toBe("Route öffnen");
    expect(linkWort("https://maps.app.goo.gl/x").karte).toBe(true);
    expect(linkWort("https://www.openstreetmap.org/#map=17/49/8").karte).toBe(true);
    expect(linkWort("https://www.beispiel.de/a/b").wort).toBe("beispiel.de");
    const h = m(<NachrichtText text={"Treffpunkt — https://maps.google.de/maps?q=49.1,8.5 um 6:00"} />);
    expect(h).toContain(">Route öffnen</a>");
    expect(h).toContain('href="https://maps.google.de/maps?q=49.1,8.5"');
    expect(h).toContain('title="https://maps.google.de/maps?q=49.1,8.5"');
    expect(h).toContain('target="_blank"');
    expect(h).toMatch(/rel="[^"]*noreferrer/);
    expect(h).toContain('class="mx-team-link" data-karte=""');
    expect(texte(h)).toContain("um 6:00");
    // www. sans schéma : le lien reste joignable
    expect(m(<NachrichtText text={"www.beispiel.de"} />)).toContain('href="https://www.beispiel.de"');
  });
  it("④ un long message est replié, « Mehr anzeigen » le déplie", () => {
    const plan = Array.from({ length: 30 }, (_, i) => "Zeile " + (i + 1)).join("\n");
    const k = kurzFassung(plan);
    expect(k.lang).toBe(true);
    expect(k.anfang.split("\n")).toHaveLength(PLI_ZEILEN);
    const h = m(<NachrichtText text={plan} />);
    expect(texte(h)).not.toContain("Zeile 30");
    expect(texte(h)).toContain("Zeile 1");
    expect(h).toContain('class="mx-team-mehr"');
    expect(h).toContain('aria-expanded="false"');
    expect(h).toContain(">Mehr anzeigen<");
    // pli=false (un aperçu, une liste) : le texte entier, aucun bouton
    const plein = m(<NachrichtText text={plan} pli={false} />);
    expect(texte(plein)).toContain("Zeile 30");
    expect(plein).not.toContain("mx-team-mehr");
    // court : aucun bouton, aucun pli
    expect(m(<NachrichtText text={"Alles klar."} />)).not.toContain("mx-team-mehr");
  });
  it("⑤ aucun HTML injecté, nulle part dans les fils de Team MA", () => {
    const h = m(<NachrichtText text={'<img src=x onerror="1"> & <b>roh</b>'} />);
    expect(h).not.toMatch(/<img/);
    expect(h).toContain("&lt;img src=x");
    expect(h).toContain("&amp;");
    const dateien = ["NachrichtText.jsx", "nachrichtText.js", "TeamFil.jsx", "DispoFaden.jsx"].map((f) => readFileSync(join(M, f), "utf8"))
      .concat(readFileSync(join(M, "../chat/components/AlleMitarbeiterKanal.jsx"), "utf8"), readFileSync(join(M, "../maTeamB2/TeamSakra.jsx"), "utf8"));
    // hors commentaires : le mot est cité dans l'en-tête de NachrichtText.jsx, justement pour dire qu'il n'y est pas
    const ohneKommentar = (x) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const t of dateien) expect(ohneKommentar(t)).not.toMatch(/dangerouslySetInnerHTML/);
  });
  it("⑥ le MÊME rendu dans TOUS les fils de Team MA (TeamFil, DispoFaden, Alle Mitarbeiter, Sakra)", () => {
    const quellen = { "TeamFil.jsx": M, "DispoFaden.jsx": M, "../chat/components/AlleMitarbeiterKanal.jsx": M, "../maTeamB2/TeamSakra.jsx": M };
    for (const f of Object.keys(quellen)) {
      const t = readFileSync(join(M, f), "utf8");
      expect(t, f).toMatch(/<NachrichtText text=\{/);
      expect(t, f).toMatch(/import NachrichtText from/);
    }
    // et nulle part un texte de message rendu nu dans ces fils
    expect(readFileSync(join(M, "TeamFil.jsx"), "utf8")).not.toMatch(/mx-txt">\{m\.zurueckgezogen \? tt\("Gelöscht"\) : m\.text\}/);
  });
  it("⑦ les lignes blanches en série se resserrent, le texte nu sert à mesurer", () => {
    expect(nurText("*a*\n\n\n\nb")).toBe("a\n\nb");
    expect(teile("a\nb").filter((x) => x.art === "umbruch")).toHaveLength(1);
    expect(kurzFassung("").lang).toBe(false);
    expect(kurzFassung(null).anfang).toBe("");
  });
  it("⑧ le module de découpe n'importe RIEN (fonction pure, testable sans React)", () => {
    expect(readFileSync(join(M, "nachrichtText.js"), "utf8")).not.toMatch(/^import /m);
    expect(readdirSync(M)).toContain("NachrichtText.jsx");
  });
});
