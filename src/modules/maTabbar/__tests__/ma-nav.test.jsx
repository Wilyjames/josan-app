// 08.11.2026 · LAUF 4 · B2 — la navigation MA de la palette (maTabbar/MaNav.jsx).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaNav from "../MaNav.jsx";
import { MA_NAV_TABS, MA_NAV_NEU, pastilleKlasse, profilKuerzel } from "../maNavLogik.js";
import { Pastille } from "../../maHeute/components/TabBadges.jsx";

const ZAHLEN = { plan: 5, chat: 7, tank: 2, material: 4 };
const mitPastillen = (aufrufe) => (id, klasse) => {
  aufrufe.push(id);
  return <Pastille n={ZAHLEN[id] || 0} anker={"ma-tab-" + id + "-badge"} klasse={klasse} />;
};

describe("MaNav · téléphone (< 1024 px) : la barre du bas .mx-tabbar", () => {
  it("six onglets dans l'ordre de la maquette, l'onglet courant en aria-current, l'ancre du tutoriel gardée", () => {
    const html = renderToStaticMarkup(<MaNav tab="heute" setTab={() => {}} breit={false} />);
    expect(html).toMatch(/^<nav class="mx-tabbar" data-anker="ma-tabbar">/);
    expect(html).not.toContain("mx-side");
    const ids = [...html.matchAll(/data-anker="ma-tab-([a-z]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(MA_NAV_TABS.map(([id]) => id));
    expect((html.match(/aria-current="page"/g) || []).length).toBe(1);
    expect(html).toContain('aria-current="page" data-anker="ma-tab-heute"');
    expect(html).toContain("<span>Team</span>");
    expect(html).not.toMatch(/class="(on|tabbar|tab-badge)"/);
  });

  it("pastilles : rouge pour Plan et Team, or (« g ») pour Tank et Material ; zéro = aucune pastille", () => {
    const aufrufe = [];
    const html = renderToStaticMarkup(<MaNav tab="plan" setTab={() => {}} breit={false} pastille={mitPastillen(aufrufe)} />);
    expect(html).toContain('<i class="mx-bdg" data-anker="ma-tab-plan-badge">5</i>');
    expect(html).toContain('<i class="mx-bdg" data-anker="ma-tab-chat-badge">7</i>');
    expect(html).toContain('<i class="mx-bdg g" data-anker="ma-tab-tank-badge">2</i>');
    expect(html).toContain('<i class="mx-bdg g" data-anker="ma-tab-material-badge">4</i>');
    expect(html).not.toContain("ma-tab-heute-badge");
    expect(aufrufe).toEqual(MA_NAV_TABS.map(([id]) => id));   // une fois chacun : une seule forme montée
  });
});

describe("MaNav · bureau (≥ 1024 px) : le menu de gauche .mx-side", () => {
  it("logo JOSAN, six onglets, bloc profil ; pas de barre du bas ; pastilles une seule fois", () => {
    const aufrufe = [];
    const html = renderToStaticMarkup(<MaNav tab="chat" setTab={() => {}} breit pastille={mitPastillen(aufrufe)} name="MA-13" rolle="Sakra" />);
    // 08.11 2c (le propriétaire) : le logo au trait blanc et or et « JOSAN COCKPIT » remplacent la pastille « J JOSAN »
    expect(html).toMatch(/^<aside class="mx-side" data-anker="ma-tabbar"><div class="mx-brand"><span class="linien-logo"[^>]*><svg [^>]*aria-label="Josan-Bahnbetrieb"[\s\S]*?<\/svg><span class="linien-schrift"[^>]*><b>JOSAN<\/b><i>COCKPIT<\/i><\/span><\/span><\/div><nav>/);
    expect(html).not.toContain("mx-tabbar");
    expect(html).toContain('aria-current="page" data-anker="ma-tab-chat"');
    expect(html).toContain('<span class="mx-av">13</span><span><b>MA-13</b><small>Profil · Sakra</small></span>');
    expect(html).not.toContain("<span>Team</span>");          // au bureau, le libellé est nu, comme la maquette
    expect(aufrufe).toEqual(MA_NAV_TABS.map(([id]) => id));
  });
});

describe("MaNav · la classe des pastilles passe par le contexte (texte d'App.jsx inchangé)", () => {
  it("une Pastille sans `klasse` placée par MaNav prend mx-bdg / mx-bdg g ; hors de MaNav, tab-badge", () => {
    const html = renderToStaticMarkup(<MaNav tab="heute" setTab={() => {}} breit={false}
      pastille={(id) => <Pastille n={ZAHLEN[id] || 0} anker={"p-" + id} />} />);
    expect(html).toContain('<i class="mx-bdg" data-anker="p-chat">7</i>');
    expect(html).toContain('<i class="mx-bdg g" data-anker="p-tank">2</i>');
    expect(renderToStaticMarkup(<Pastille n={2} anker="p" />)).toBe('<i class="tab-badge" data-anker="p">2</i>');
  });
});

describe("bascule", () => {
  it("MA_NAV_NEU est un booléen (true : la palette ; false : repli sur l'ancienne barre)", () => {
    expect(typeof MA_NAV_NEU).toBe("boolean");
  });
});

describe("helpers", () => {
  it("pastilleKlasse et profilKuerzel", () => {
    expect(pastilleKlasse("tank")).toBe("mx-bdg g");
    expect(pastilleKlasse("chat")).toBe("mx-bdg");
    expect(profilKuerzel("MA-13")).toBe("13");
    expect(profilKuerzel("Ayse Kaya")).toBe("AK");
    expect(profilKuerzel("")).toBe("?");
  });

  it("Pastille garde sa classe d'avant sans `klasse` (l'ancienne barre ne change pas)", () => {
    expect(renderToStaticMarkup(<Pastille n={3} anker="x" />)).toBe('<i class="tab-badge" data-anker="x">3</i>');
    expect(renderToStaticMarkup(<Pastille n={120} anker="x" klasse="mx-bdg" />)).toBe('<i class="mx-bdg" data-anker="x">99+</i>');
  });
});
