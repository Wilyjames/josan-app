// DONNÉES INVENTÉES pour la scène et les essais. La forme est celle de lesen.js (ausServer) ; les Abläufe sont ceux du catalogue.
import GEN from "../../../planspiel1215/lesen/pupitre.gen.json";
import { ausServer } from "../lesen.js";
export const JETZT = "2026-12-23T09:12:00Z";
export const KARTE = Object.fromEntries(["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:kette_1217", "vernetzung:ereignis_1217", "netz:motor_1201", "planspiel:ablaeufe_takt_1221", "zwilling:kontingent_einmal_1223", ...["verw", "plan", "terrain", "res", "komm", "netz", "ln", "geld", "notation"].flatMap((d) => [`vernetzung:wirkung_${d}_1217`, `vernetzung:luecken_${d}_1217`])].map((k) => [k, "an"]).concat([["autopilot:geld_1214", "aus"]]));   // comme en production (clés H96)
/** Quelques vrais pas du catalogue : le i-ème Ablauf du Bereich dont un pas peut aller au moins à `deckel`. */
export function pas(dom, i = 0, deckel = 4) {
  const l = Object.entries(GEN.ablaeufe).filter(([, a]) => a.d === dom && !a.p).flatMap(([id, a]) => a.s.filter((s) => s[1] && s[2] === deckel).slice(0, 1).map((s) => ({ ablauf: id, schritt: s[0] })));
  return l[i];
}
const f = (dom, i, deckel, stufe, status, n) => ({ ...pas(dom, i, deckel), stufe, status, n });
const tat = (id, dom, i, uhr, mehr = {}) => ({ id, geste: "probe", ...pas(dom, i, 4), stufe: 4, status: "ausgefuehrt", erstellt_am: `2026-12-23T0${uhr}Z`, ausgefuehrt_am: `2026-12-23T0${uhr}Z`, ...mehr });
export const ROH = () => ({
  gelesen_am: JETZT, darf: true, stufen: {}, netz: [], bereiche: { plan: 3, terrain: 3, res: 4, ln: 2, geld: 2, verw: 3, komm: 4, netz: 1 }, stopp: { an: true, gestoppt: {}, darf: true },
  woche: { von: "2026-12-21", faelle: [f("plan", 0, 4, 3, "ausgefuehrt", 6), f("plan", 1, 4, 3, "wartet_ja", 3), f("plan", 0, 3, 3, "ausgefuehrt", 5), f("terrain", 0, 4, 3, "ausgefuehrt", 4), f("res", 0, 4, 4, "ausgefuehrt", 9), f("res", 1, 4, 4, "einspruch_frist", 2), f("res", 0, 3, 3, "ausgefuehrt", 3), f("ln", 0, 4, 2, "vorschlag", 7), f("verw", 0, 4, 3, "ausgefuehrt", 5), f("komm", 0, 4, 4, "ausgefuehrt", 11)] },
  heute: { zahl: { ausgefuehrt: 7, rueckgaengig: 1 }, wartet_ja: 4, liste: [tat("t1", "komm", 0, "8:52:00"), tat("t2", "res", 0, "8:31:00"), tat("t3", "res", 1, "7:58:00", { status: "rueckgaengig", rueckgaengig_am: "2026-12-23T08:05:00Z" }), tat("t4", "plan", 0, "7:40:00", { stufe: 3 }), tat("t5", "komm", 1, "7:12:00"), tat("t6", "komm", 2, "6:50:00"), tat("t7", "verw", 0, "6:41:00", { stufe: 3 }), tat("t8", "terrain", 0, "6:20:00", { stufe: 3 })] },
  verlauf: [{ am: "2026-12-18T14:05:00Z", ziel: "bereich:ressourcen", vorher: { stufe: 3 }, nachher: { stufe: 4, version: 3 }, von_profil: "chefin" }, { am: "2026-12-17T08:30:00Z", ziel: "bereich:leistung", vorher: { stufe: null }, nachher: { stufe: 2, version: 1 }, von_profil: "chefin" }, { am: "2026-12-16T10:00:00Z", ziel: "stopp:geld", vorher: { gestoppt: true }, nachher: { gestoppt: false }, von_profil: "chefin" }],
});
import ZUST from "../../mein/zustaendig.gen.json";
export const daten = (mehr = {}, karte = KARTE) => ({ ...ausServer({ ...ROH(), ...mehr }, { karte, gen: GEN }), zustaendig: ZUST });
