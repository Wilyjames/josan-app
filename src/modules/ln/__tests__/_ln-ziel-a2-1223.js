// A2-TERRAIN · 23.12.2026, lot 20 (ordre de COORD4 d'après ABNAHME-3 et MA-TELEFON) — ce que le lot change dans la vue LN et dans EintragKarte.jsx,
//  au caractère près, [aujourd'hui, avant] : la Baustelle visée sous les yeux, et « lu » seulement après l'ouverture réussie.
//  Même règle que _ln-gros3-1208.js : la couche la plus récente se défait en premier ; toutes les paires, une fois chacune, sinon cela lève.
export const PAARE_VUE = Object.freeze([
 // A3 (23.12) : « Keine Woche vorhanden. » nur, wenn der Plan gelesen ist.
 ["import { keineWocheText } from \"../../../lib/planUngelesen.js\"; import SucheKopf", "import SucheKopf"],
 ["{tt(keineWocheText())}", "{tt(\"Keine Woche vorhanden.\")}"],
 ["ort { boxKarte } from \"./BoxKarte.jsx\"; import { boxAbgelehnt, boxDateien, boxDateiZuerstAn } from \"../boxDateien.js\";   /* M9 (03.12) LN-STRUKTUR A : les deux",
  "ort { boxKarte } from \"./BoxKarte.jsx\";   /* M9 (03.12) LN-STRUKTUR A : les deux"],
 ["lnZielReiter } from \"../lnBereiche.js\"; import { lnZielElement, zielZeigen } from \"../zielZeigen.js\";   /* REV-LN 1111 · P032-1, P032-3 */ imp",
  "lnZielReiter } from \"../lnBereiche.js\";   /* REV-LN 1111 · P032-1, P032-3 */ imp"],
 ["el && (lnZiel.key || lnZiel.unteransicht || lnZiel.bi != null))) setSeg(LN_ORDRE_START); }   // LN-OR",
  "el && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ORDRE_START); }   // LN-OR"],
 ["el && (lnZiel.key || lnZiel.unteransicht || lnZiel.bi != null))) setSeg(LN_ZONE_START); } else if (st",
  "el && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ZONE_START); } else if (st"],
 ["  const geoeffnet = useRef(new Set()); const unlesbar = useRef(new Set());",
  "  const geoeffnet = useRef(new Set());"],
 ["el && (lnZiel.key || lnZiel.unteransicht || lnZiel.bi != null) && lnZiel.t !== zielT) {   // REV-LN 1",
  "el && (lnZiel.key || lnZiel.unteransicht) && lnZiel.t !== zielT) {   // REV-LN 1"],
 ["lassisch, postfach: true, zeitraum: true, zuPruefen: (bi) => (mgmt.liste || []).some((e) => e.bi === bi && e.lnStatus === \"eingereicht\") }));",
  "lassisch, postfach: true, zeitraum: true }));"],
 ["ielNurReiter = lnZiel && !lnZiel.key && (lnZiel.unteransicht || lnZiel.bi != null) ? lnZiel.t : 0; const zielBi = lnZiel && lnZiel.bi != null ? lnZiel.bi : null; const zielListe = strukturAn && (zielBi != null || (lnZiel && lnZiel.unteransicht === \"zeitraum\"));   /* A2-TERRAIN 1223 : la carte, pas la barre des onglets */",
  "ielNurReiter = lnZiel && !lnZiel.key && lnZiel.unteransicht ? lnZiel.t : 0;"],
 ["    if (!zielNurReiter) return; if (zielListe) return zielZeigen(() => lnZielElement(document, zielBi));",
  "    if (!zielNurReiter) return;"],
 ["  }, [zielNurReiter, zielListe, zielBi]);",
  "  }, [zielNurReiter]);"],
 ["    //  A2-TERRAIN 23.12 : « lu » se pose APRES l ouverture reussie. Avant, un fichier introuvable comptait comme vu et",
  "    geoeffnet.current.add(datei.fileId); bump((x) => x + 1);"],
 ["    //  « Akzeptieren » s ouvrait. Une piece disparue ne gele pas la decision : `unlesbar` laisse ablehnen, jamais annehmen.",
  "    //  La marque « lu » reste POSEE AVANT la lecture : c est elle qui debloque"],
 ["    const da = await ansicht.oeffnen(datei.fileId, datei.fname || tt(\"Leistungsnachweis\")).catch(() => null);",
  "    //  `mussOeffnen` (n°209), et une piece disparue ne doit pas geler la"],
 ["    if (da) { geoeffnet.current.add(datei.fileId); unlesbar.current.delete(datei.fileId); } else unlesbar.current.add(datei.fileId);",
  "    //  decision — le hook le dit a l ecran, la garde ne se referme pas."],
 ["    bump((x) => x + 1);",
  "    await ansicht.oeffnen(datei.fileId, datei.fname || tt(\"Leistungsnachweis\"));"],
 ["ungeleseneDateien(e, geoeffnet.current); const dateiZuerst = !boxDateiZuerstAn() ? null : (box) => { const offen = boxDateien(box, lnState, geoeffnet.current), lesen = (fileId, fname) => oeffnen(null, { fileId, fname }), d = offen.find((x) => !unlesbar.current.has(x.fileId)) || offen[0]; return { offen, zu: boxAbgelehnt(box, lnState), alle: boxDateien(box, lnState).length, lesen, weiter: () => lesen(d.fileId, d.fname), kaputt: offen.length > 0 && offen.every((x) => unlesbar.current.has(x.fileId)) }; };   // A2 23.12, lot 27",
  "ungeleseneDateien(e, geoeffnet.current);"],
 ["scheidungGesperrt(e, geoeffnet.current); const nichtLesbar = (e) => { const u = ungelesen(e); return u.length > 0 && u.every((d) => unlesbar.current.has(d.fileId)); };",
  "scheidungGesperrt(e, geoeffnet.current);"],
 ["    if (mussOeffnen(e) && !nichtLesbar(e)) return toast && toast(tt(\"Bitte zuerst",
  "    if (mussOeffnen(e)) return toast && toast(tt(\"Bitte zuerst"],
 [" EintragCard = (e) => eintragKarte(e, { nichtLesbar, CHIP, ContactActions, QuelleChip, ablehn",
  " EintragCard = (e) => eintragKarte(e, { CHIP, ContactActions, QuelleChip, ablehn"],
 ["ox, kompakt = false) => boxKarte(box, { dateiZuerst, CHIP, ContactActions, QuelleChip, aBis, ",
  "ox, kompakt = false) => boxKarte(box, { CHIP, ContactActions, QuelleChip, aBis, "]
]);
export const PAARE_EINTRAG = Object.freeze([
 ["  const { nichtLesbar, CHIP, ContactActions, QuelleChip, ablehn",
  "  const { CHIP, ContactActions, QuelleChip, ablehn"],
 ["              · {nichtLesbar(e) ? tt(\"Datei lässt sich nicht öffnen: noch einmal versuchen, ablehnen oder neu anfordern. Annehmen geht erst, wenn sie gelesen ist.\") : dateienVon(e).length > 1",
  "              · {dateienVon(e).length > 1"],
 ["tton className=\"btn-mini red\" disabled={(mussOeffnen(e) && !nichtLesbar(e)) || entschLaeuft === e.key}",
  "tton className=\"btn-mini red\" disabled={mussOeffnen(e) || entschLaeuft === e.key}"],
 ["              title={mussOeffnen(e) && !nichtLesbar(e) ? tt(\"zuerst öffnen\") : \"\"} data-anker=\"",
  "              title={mussOeffnen(e) ? tt(\"zuerst öffnen\") : \"\"} data-anker=\""]
]);
/** Lot 27 : « Dateien ansehen » avant « Akzeptieren » de la carte entière (clé ln:box_datei_zuerst_1223). */
export const PAARE_BOX = Object.freeze([
 ['import LnIkon from "./LnIkon.jsx"; import BoxDateienKnopf from "./BoxDateienKnopf.jsx";', 'import LnIkon from "./LnIkon.jsx";', 1],
 ["kompakt, dateiZuerst } = ctx; const dz = dateiZuerst ? dateiZuerst(box) : null, zuerst = !!(dz && (dz.zu || dz.offen.length));   // A2 23.12, lot 27", "kompakt } = ctx;", 1],
 ["{zeigLn && <BoxDateienKnopf stand={dz} id={box.key} />}", "", 2],
 ["disabled={boxLaeuft === box.key || zuerst}", "disabled={boxLaeuft === box.key}", 2],
 ["(dz ? dz.lesen(id, name) : ansicht.oeffnen(id, name))", "ansicht.oeffnen(id, name)", 2],
]);
const ohne = (s, paare, wo) => {
  const n = paare.map(([jetzt]) => s.split(jetzt).length - 1);
  if (n.every((x) => x === 0)) return s;
  if (n.some((x) => x !== 1)) throw new Error(`A2-ZIEL (${wo}) : paires trouvées ${n.join("/")} fois`);
  return paare.reduce((t, [jetzt, vorher]) => t.replace(jetzt, () => vorher), s);
};
export const vorZielA2 = (vue) => ohne(vue, PAARE_VUE, "vue");
export const vorZielA2Eintrag = (karte) => ohne(karte, PAARE_EINTRAG, "EintragKarte");
export const vorZielA2Box = (karte) => {
  const n = PAARE_BOX.map(([jetzt]) => karte.split(jetzt).length - 1);
  if (n.every((x) => x === 0)) return karte;
  if (n.some((x, i) => x !== PAARE_BOX[i][2])) throw new Error(`A2-ZIEL (BoxKarte) : paires trouvées ${n.join("/")} fois`);
  return PAARE_BOX.reduce((t, [jetzt, vorher]) => t.split(jetzt).join(vorher), karte);
};
