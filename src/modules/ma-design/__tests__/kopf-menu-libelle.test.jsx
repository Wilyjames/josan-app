// ============================================================
//  08.11.2026 · MA-DESIGN (css fxwi, A 13:22Z) — le menu de l'avatar : chaque ligne a un mot lisible.
//  Capture pc0.png de C : « 🎓 0 / 1 » encadré sans libellé (l'amorce du tutoriel) et une pastille « M » dorée sans texte
//  (l'Avatar d'avant). ① l'amorce reçoit « Diese Seite erklären » (et « Kapitel gesehen » sous son compte) ;
//  ② l'Avatar décoratif n'entre pas dans le menu (le nom est le titre du menu, l'avatar rond son bouton) ;
//  ③ aucune ligne du menu n'est sans texte ; ④ la ligne se tait si l'amorce ne rend rien (CSS :has).
//  Mutants tués : la branche istAnstoss retirée (①③) ; le filtre istDekoAvatar retiré (②③).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { KopfGesten } from "../MaKopfTor.jsx";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

// Les deux éléments d'avant, tels qu'App.jsx les pose dans .mahead-r (formes : profil/sicht ; id/name/size).
function TutorialAnstoss() { return <button type="button" className="tut-anstoss" aria-label="Diese Seite erklären">🎓<span className="tut-anstoss-stand">0 / 1</span></button>; }
function Avatar({ name }) { return <span className="avatar-gold">{String(name)[0]}</span>; }
const altEl = (<header className="mahead"><div className="mahead-r">
  <button type="button" data-anker="ma-avatar" title="Profil" aria-label="Profil" onClick={() => {}}>MA</button>
  <button type="button" data-anker="ma-tutorial" title="Tutorial" aria-label="Tutorial" onClick={() => {}}>?</button>
  <TutorialAnstoss profil="mitarbeiter" sicht="heute" onOeffnen={() => {}} />
  <button type="button" title="Suchen" onClick={() => {}}>🔎</button>
  <Avatar id="ma-13" name="MA-13" size={36} />
</div></header>);

describe("menu de l'avatar · aucune ligne sans mot (css fxwi)", () => {
  const h = renderToStaticMarkup(<KopfGesten altEl={altEl} />);
  it("① l'amorce du tutoriel : « Diese Seite erklären » et « Kapitel gesehen » à côté de « 0 / 1 »", () => {
    const z = /<div class="mx-row" data-anker="ma-kopf-tutorial-anstoss">.*?<\/div>/.exec(h);
    expect(z, h).not.toBeNull();
    expect(z[0]).toContain("Diese Seite erklären");
    expect(z[0]).toContain("Kapitel gesehen");
    expect(z[0]).toContain("0 / 1");
  });
  it("② la pastille « M » de l'Avatar n'entre pas dans le menu", () => {
    expect(h).not.toContain("avatar-gold");
  });
  it("③ chaque ligne du menu porte un texte lisible hors de son compte", () => {
    const zeilen = h.split(/(?=<(?:div|button)[^>]*class="mx-row")/).slice(1);
    expect(zeilen.length).toBe(6);   // Profil, Anträge (25.12), Tutorial, Diese Seite erklären, Suchen, Frag Josan
    for (const z of zeilen) expect(z, z).toMatch(/<b>[^<]*[A-Za-zÄÖÜäöüß]{3}/);
  });
  it("④ la ligne se tait si l'amorce ne rend rien ; « Kapitel gesehen » seulement sous un compte", () => {
    expect(MA_APP_CSS).toContain('.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss)){display:none}');
    expect(MA_APP_CSS).toContain('.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss-stand:not(.tut-anstoss-fortsetzen))) .mx-tx small{display:none}');
  });
});
