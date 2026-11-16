// ============================================================
//  MOD-NAVIGATION 11.11.2026 · N4 — LA FEUILLE DES RACCOURCIS (« ? ») A UN
//  CORPS, AVEC SES MARGES.
//
//  MESURÉ AU NAVIGATEUR (Chromium, feuille construite, 360 et 1280 px) :
//  la liste et la phrase du bas étaient des enfants DIRECTS de `.modal`, qui
//  n'a aucun rembourrage — les touches collaient au bord gauche (0 px) et le
//  coin arrondi de 24 px ROGNAIT le début de la dernière phrase (« m
//  Eingabefeld gelten … »). Les autres dialogues de la maison posent leur
//  contenu dans `.modal-b` (16/18/24 px) : celui-ci aussi, désormais.
//  Après : touches à 18 px du bord, 24 px sous la dernière phrase.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Tastenblatt from "../Tastenblatt.jsx";
import { css } from "../../../styles.js";
import { GEHE_ZU } from "../../../lib/navigation/tasten.js";

const html = renderToStaticMarkup(h(Tastenblatt, { allow: GEHE_ZU.map((g) => g.view), onClose() {} }));
// Le contenu du corps rembourré : de son ouverture à la fin du dialogue.
const corps = html.slice(html.indexOf('<div class="modal-b">'));

describe("N4 — la feuille des raccourcis pose son contenu dans le corps rembourré", () => {
  it("le dialogue a UN corps `.modal-b`, après son en-tête", () => {
    expect(html.split('<div class="modal-b">')).toHaveLength(2);
    expect(html.indexOf('class="modal-h"')).toBeLessThan(html.indexOf('<div class="modal-b">'));
  });
  it("la liste des touches ET la phrase du bas sont DANS ce corps, pas au bord du dialogue", () => {
    expect(corps).toContain('<dl class="tasten-liste">');
    expect(corps).toContain('<p class="tasten-hinweis">');
    expect(html.slice(0, html.indexOf('<div class="modal-b">'))).not.toContain("tasten-liste");
    // Le corps se ferme APRÈS la phrase : </p></div> puis la fin du dialogue.
    expect(html.endsWith("</p></div></div></div>")).toBe(true);
  });
  it("la feuille donne bien à `.modal-b` un rembourrage de côté et de bas, et aucun à `.modal`", () => {
    const regel = /\n\.modal-b\{([^}]*)\}/.exec(css);
    expect(regel, "la règle .modal-b existe").not.toBeNull();
    expect(regel[1]).toMatch(/padding:var\(--modal-b-oben\) 18px 24px/);
    for (const m of css.matchAll(/\n\.modal\{([^}]*)\}/g)) expect(m[1]).not.toMatch(/padding/);
  });
  it("rien d'autre ne bouge : l'ancre, le bouton de fermeture, les onze lignes du profil complet", () => {
    expect(html).toContain('data-anker="nav.tasten"');
    expect(html).toContain('data-anker="nav.tasten-schliessen"');
    expect(html.split('class="tasten-zeile"')).toHaveLength(12);
  });
  it("un profil sans aucun écran « G » garde ses cinq lignes générales", () => {
    const peu = renderToStaticMarkup(h(Tastenblatt, { allow: [], onClose() {} }));
    expect(peu.split('class="tasten-zeile"')).toHaveLength(6);
  });
});
