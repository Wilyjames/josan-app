// ============================================================
//  SMART · ENTSCHEID Q5 DU PROPRIÉTAIRE (12.11.2026, option A) —
//  « Heute zuerst » TOUT EN HAUT de la Lage des quinze profils de bureau,
//  juste sous le bonjour, SANS le signe Josan.
//
//  Ce banc verrouille la décision sur le code de CH11 (smart.morgen_abend) :
//   ① EIN : la section « Heute zuerst » est le premier bloc après l'en-tête
//     du bonjour — avant le raster (Heute / Erledigen) et avant les tâches ;
//   ② EIN : dans la section, aucun signe Josan (ni la marque `jd-marke`,
//     ni le mot « Josan ») ;
//   ③ EIN : le signe Josan de la Lage reste plus bas (lage.beruf), après
//     « Heute zuerst » — l'accueil dit là ce que Josan fait pour le profil ;
//   ④ AUS : aucune section — la décision ne change rien tant que A n'a pas
//     posé l'interrupteur.
//  Monde inventé (src/__tests__/smart-mass/_welt.js). Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../components/Lage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js";
import { setSmartSchalterLeser } from "../schalter.js";
import { WELT, QUELLEN } from "../../../__tests__/smart-mass/_welt.js";

const PROFILE = Object.keys(DROLE_LABEL);
const MORGENS = new Date(2026, 8, 21, 8, 0).toISOString();
const lage = (p) => lageFuer(p, WELT, { jetzt: MORGENS, erlaubt: ansichtenVon(p), quellen: QUELLEN });
const rendu = (p) => renderToStaticMarkup(createElement(Lage, { lage: lage(p), drole: p, name: "", jetzt: MORGENS, onGehZu: () => {} }));
const EIN = () => setSmartSchalterLeser(() => ({ "smart.morgen_abend": "ein" }));
const AUS = () => setSmartSchalterLeser(() => ({}));
const SECTION = /<section class="sx-karte sx-zuerst"[\s\S]*?<\/section>/;

afterEach(() => setSmartSchalterLeser(null));

describe("ENTSCHEID Q5 (A) — « Heute zuerst » en haut, sans signe Josan", () => {
  it("quinze profils de bureau", () => {
    expect(PROFILE).toHaveLength(15);
  });

  it.each(PROFILE)("① EIN : chez « %s », « Heute zuerst » est le premier bloc sous le bonjour", (p) => {
    EIN();
    const html = rendu(p);
    const ende = html.indexOf("</header>");
    expect(ende, "l'en-tête du bonjour").toBeGreaterThan(-1);
    expect(html.indexOf('data-anker="start.gruss"')).toBeLessThan(ende);
    const nach = html.slice(ende + "</header>".length);
    expect(nach.startsWith('<section class="sx-karte sx-zuerst"'), "rien entre le bonjour et « Heute zuerst »").toBe(true);
    const zuerst = html.indexOf('data-anker="lage.heute-zuerst"');
    expect(zuerst).toBeLessThan(html.indexOf('data-anker="start.aufgaben"'));
    const raster = html.indexOf('class="sx-raster');
    if (raster > -1) expect(zuerst).toBeLessThan(raster);
  });

  it.each(PROFILE)("② EIN : chez « %s », aucun signe Josan dans « Heute zuerst »", (p) => {
    EIN();
    const sektion = (rendu(p).match(SECTION) || [""])[0];
    expect(sektion).toContain('data-anker="lage.heute-zuerst"');
    expect(sektion).not.toContain("jd-marke");
    expect(sektion).not.toMatch(/josan/i);
  });

  it.each(PROFILE)("③ EIN : chez « %s », le signe Josan de la Lage reste plus bas", (p) => {
    EIN();
    const html = rendu(p);
    const marke = html.indexOf("jd-marke");
    if (marke > -1) expect(marke).toBeGreaterThan(html.indexOf('data-anker="lage.heute-zuerst"'));
  });

  it.each(PROFILE)("④ AUS : chez « %s », pas de « Heute zuerst »", (p) => {
    AUS();
    expect(rendu(p)).not.toContain('data-anker="lage.heute-zuerst"');
  });
});
