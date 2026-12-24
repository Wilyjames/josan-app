// MODULE « MEIN DIGITALER ZWILLING » (Chef, 24.12.2026, 00:05 : une ligne à trois onglets, « comme les autres modules » ; clé nav:zwilling_modul_1224).
// LISTE FERMÉE : les seuls endroits que ce module (et les noms du même ordre) a changés dans deux fichiers que d'autres gardes tiennent à l'octet.
// `vorModul1224(p, texte)` les retire, chacun trouvé une seule fois, et rend le fichier de la production d'avant (a969fa5e268) ; tout autre écart reste rouge.
// Contre-épreuve : zwilling-modul-1224.test.jsx (le résultat = a969fa5e268, à l'octet).
export const VOR_MODUL = "a969fa5e268";
export const MODUL_1224 = Object.freeze({
  "src/modules/planspiel1215/host/PlanspielTor.jsx": [
    [", fassungZeigen } from \"./fassungKnopf1223.jsx\";   /* FASSUNG 1223 (planspiel:fassung_1223 ; AUS : null, rien) */ import { zwillingModulAn, STADT, UEBERBLICK, seiteHalten, teilHoeren, teilLesen, teilSetzen } from \"../../../lib/zwillingModul1224.js\";   /* nav:zwilling_modul_1224 : les onglets sont sur la ligne du Ressort (AUS : ici, comme hier",
      " } from \"./fassungKnopf1223.jsx\";   /* FASSUNG 1223 (planspiel:fassung_1223 ; AUS : null, rien"],
    [", WEG = { display: \"none\" }",
      ""],
    ["{ setReiter(\"zwilling\"); if (zwillingModulAn()) teilSetzen(UEBERBLICK); }",
      "setReiter(\"zwilling\")"],
    ["  // Les trois onglets sont sur la ligne du Ressort (gemeinsam/ZentraleBand.jsx) : cette page suit l'état commun. La nouvelle ville s'ouvre par einstieg/Direkt.jsx ; l'ancienne, ici.\n  const modul = buero && zwillingModulAn(), neueStadt = modul && fassungZeigen(profil);\n  useEffect(() => {\n    if (!modul) return undefined;\n    const folgen = () => { if (teilLesen() === UEBERBLICK) setReiter(\"zwilling\"); else if (!neueStadt) setReiter(\"planspiel\"); };\n    if (planZielDa()) teilSetzen(STADT);\n    const los = seiteHalten(); folgen(); const ab = teilHoeren(folgen);\n    return () => { ab(); los(); };\n  }, [modul, neueStadt]);\n  const waehlen = (r) => { setReiter(r); if (modul) teilSetzen(r === \"planspiel\" ? STADT : UEBERBLICK); };\n",
      ""],
    ["      <div role=\"tablist\" aria-label={tt(\"Ansicht\")} className=\"seg2\" style={modul ? WEG : REIHE}>\n        <button type=\"button\" role=\"tab\" aria-selected={reiter === \"zwilling\"} className={reiter === \"zwilling\" ? \"on\" : \"\"} data-geste=\"planspiel-reiter-zwilling\" onClick={() => waehlen(\"zwilling\")}>{tt(\"Mein Überblick\")}</button>\n        <button type=\"button\" role=\"tab\" aria-selected={reiter === \"planspiel\"} className={reiter === \"planspiel\" ? \"on\" : \"\"} data-geste=\"planspiel-reiter-planspiel\" onClick={() => waehlen(\"planspiel\")}>{tt(\"Digitaler Zwilling\")}</button>\n      </div>{modul ? null : <FassungKnopf profil={profil} />}{/* FASSUNG 1223 */}",
      "      <div role=\"tablist\" aria-label={tt(\"Ansicht\")} className=\"seg2\" style={REIHE}>\n        <button type=\"button\" role=\"tab\" aria-selected={reiter === \"zwilling\"} className={reiter === \"zwilling\" ? \"on\" : \"\"} data-geste=\"planspiel-reiter-zwilling\" onClick={() => setReiter(\"zwilling\")}>{tt(\"Mein Zwilling\")}</button>\n        <button type=\"button\" role=\"tab\" aria-selected={reiter === \"planspiel\"} className={reiter === \"planspiel\" ? \"on\" : \"\"} data-geste=\"planspiel-reiter-planspiel\" onClick={() => setReiter(\"planspiel\")}>{tt(\"Leitwerk\")}</button>\n      </div><FassungKnopf profil={profil} />{/* FASSUNG 1223 */}"],
    ["      {modul ? <FassungKnopf profil={profil} /> : null}{/* avec la ligne aux trois onglets : tout en bas, une petite porte vers l'ancienne ville */}\n",
      ""],
  ],
  "src/modules/gemeinsam/ZentraleBand.jsx": [
    ["import { zwillingModulAn, ZWILLING_MODUL, useTeil, modulGlieder } from \"../../lib/zwillingModul1224.js\"; import { durch } from \"../../lib/appRuht.js\"; const ZWILLING_VUEN = ZWILLING_MODUL.glieder.map((g) => g.view); function ZentraleBandZwilling(p) { return ZentraleBand({ ...p, mb: null, teil: useTeil() }); }   // nav:zwilling_modul_1224 : la ligne aux trois onglets (AUS : rien) ;",
      "  //"],
    [", zwilling: \"DZ\"",
      ""],
    [", teil = null",
      ""],
    ["  if (mb === undefined && !konto && ZWILLING_VUEN.includes(view) && zwillingModulAn()) return <ZentraleBandZwilling view={view} nav={nav} go={go} />;\n",
      ""],
    ["teil ? { ...z0, glieder: modulGlieder(z0.glieder, teil, go, durch) } : z0 && ",
      ""],
    ["          <button key={g.schluessel || g.view} type=\"button\" className={\"zentrale-glied\" + (g.an ? \" an\" : \"\")} aria-current={g.an ? \"page\" : undefined} ref={g.an ? zeigeAktiv : undefined} title={g.unter ? tt(g.unter) : undefined}\n            data-anker={`zentrale.${z.id}.${g.schluessel || g.view}`} onClick={(ev) => { if (konto) { zumAbschnitt(ev.currentTarget, g.titel); return; } if (g.waehle) { g.waehle(); return; } if (!g.an && typeof go === \"function\") go(g.view); }}>",
      "          <button key={g.view} type=\"button\" className={\"zentrale-glied\" + (g.an ? \" an\" : \"\")} aria-current={g.an ? \"page\" : undefined} ref={g.an ? zeigeAktiv : undefined} title={g.unter ? tt(g.unter) : undefined}\n            data-anker={`zentrale.${z.id}.${g.view}`} onClick={(ev) => { if (konto) { zumAbschnitt(ev.currentTarget, g.titel); return; } if (g.waehle) { g.waehle(); return; } if (!g.an && typeof go === \"function\") go(g.view); }}>"],
  ],
});
export function vorModul1224(p, texte) {
  const f = Object.keys(MODUL_1224).find((k) => p === k || p.endsWith(`/${k}`)); if (!f) return texte;
  return MODUL_1224[f].reduce((t, [neu, alt]) => { if (t.split(neu).length !== 2) throw new Error(`MODUL_1224 : ${t.split(neu).length - 1} × dans ${f} : ${neu.slice(0, 90)}`); return t.replace(neu, () => alt); }, texte);
}
