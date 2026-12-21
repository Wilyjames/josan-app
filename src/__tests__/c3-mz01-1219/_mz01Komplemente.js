// ============================================================
//  C3 · X1 (c3/croisement-r48-mz01-1219, réserve R2 d'A9 sur mz01, ordre COORD3 14:49Z) — les LISTES FERMÉES des lignes que mz01
//  (fix:v2_mz_rechte_ungelesen_1219) change dans ses deux autres hôtes, format de l'outil K-R8 (_komplemente.js) : [aujourd'hui, avant].
//  Le double rendu de mz01-aus-octet ne remplace QUE mitRechten / mitKopf : un écart AUTOUR de l'appel ne s'y voit pas. Ces listes,
//  contrôlées contre le diff depuis le point de départ commun avec l'essai, le voient (aucun sha ; réf absente → NON PROUVÉ).
//  EchtAnsicht.jsx : anschluss/__tests__/_echtKomplemente.js (liste partagée avec r48 / dossier-warum).
// ============================================================
export const MZ_DATEI = "src/modules/v2/ansicht/mz/modell.js";
export const MZ_KOMPLEMENTE = Object.freeze([
  [" import { mitKopf } from \"../mzRechte/rechteUngelesen.js\";   // c3 mz01 (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : l'en-tête quand la lecture est incomplète (§10.2)", ""],
  ["return mitKopf({", "return {"],
  ["  });", "  };"],   // la fin du même objet (voir MZ_BLOCK : ce « }); » est celui du return mitKopf, une seule fois)
  // compléments du lot K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219, AUS : à l'octet) dans le même fichier ; origine prouvée par git log -S
  // (commits K-OHNE-ID-NULL : import + ligne n0, puis import étendu à kennungText + les 2 lignes `kurz`). Chacun trouvé exactement 1 fois.
  ["import { ohneIdNullAn, eigeneOhneProfil, kennungText } from \"../ohneIdNull.js\"; import { v2Audit104An } from \"../../audit104/schalter.js\"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ ", ""],
  ["verdiktId: v.id, kurz: kennungText(v.kurz), zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", team:", "verdiktId: v.id, kurz: v.kurz, zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", team:"],
  ["verdiktId: v.id, kurz: kennungText(v.kurz), zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", was:", "verdiktId: v.id, kurz: v.kurz, zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || \"\", was:"],
  ["eigeneOhneProfil(nullStatt0({ gelesen, meine, geteilt: imBlick.length }, () => v2Audit104An() || ohneIdNullAn()), { meine, aufgaben: alleAufgaben.length })", "nullStatt0({ gelesen, meine, geteilt: imBlick.length })"],
].map((p) => Object.freeze(p)));
// le bloc entier, une seule fois : « return mitKopf({ … }); » à la fin de mzModell
export const MZ_BLOCK = /\n  return mitKopf\(\{\n[\s\S]*?\n  \}\);\n\}/g;
export const HZ_DATEI = "src/modules/v2/audit104/HeuteZuerst.jsx";
export const HZ_KOMPLEMENTE = Object.freeze([
  [" import { useMitRechten } from \"../ansicht/mzRechte/useRechte.js\";   // I161g (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : droits non lus → « nicht gelesen », jamais « keine … offen » ·", "   //"],
  ["useMitRechten(useVerdikte(kopieVerdikte, suite ? { heute, runde, voll: true, heuteWoche: warumAn() } : { heute, runde, voll: true }))",
    "useVerdikte(kopieVerdikte, suite ? { heute, runde, voll: true, heuteWoche: warumAn() } : { heute, runde, voll: true })"],
  // compléments du lot fix:v2_mz_pflicht_alarm_1220 (compte 3, 20.12.2026, AUS : `mitPflichtAlarm` rend l'objet reçu) : import,
  // les 2 calculs du schirm (bloc d'hier, bloc SUITE) et la ligne « Pflicht-Alarme » du bloc SUITE. Chacun trouvé exactement 1 fois.
  ["import { mitPflichtAlarm } from \"./pflichtAlarm.js\";   /* fix:v2_mz_pflicht_alarm_1220 (AUS : même objet) */ ", ""],
  ["mitPflichtAlarm(ersterSchirm({ mz, daten, heute, gemeinsam }), daten, heute)", "ersterSchirm({ mz, daten, heute, gemeinsam })"],
  ["mitPflichtAlarm(ersterSchirm({ mz: mitFristTag(mz), daten, heute, gemeinsam: null }), daten, heute)", "ersterSchirm({ mz: mitFristTag(mz), daten, heute, gemeinsam: null })"],
  ["{s.pflichtText ? <p className=\"v2hz-leise\" data-v2hz=\"pflicht\">{tt(s.pflichtText)}</p> : null}", ""],
  // compléments du lot css:v2_mz_heute_1221 (compte 3, 21.12.2026, K-MZ-CSS ; AUS : le bloc SUITE rend comme hier) : import (après
  // la JSDoc du bloc SUITE) et un retour en tête de HeuteZuerstSuiteBlock. Chacun trouvé exactement 1 fois.
  [" import { heute1221An, HeuteZuerst1221 } from \"./heute1221.jsx\";   /* css:v2_mz_heute_1221 (AUS : rendu d'hier) */", ""],
  [" if (heute1221An()) return <HeuteZuerst1221 suite ziel={ziel} schirm={schirm} />;", ""],
].map((p) => Object.freeze(p)));
