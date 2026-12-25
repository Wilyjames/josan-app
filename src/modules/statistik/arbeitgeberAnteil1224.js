// ============================================================
//  24.12.2026 (Chef, par COORD, 17:46) — LES ARBEITGEBERANTEILE. Le Lohn de l'app est le brut et le VMA ; les charges du patron n'étaient nulle part, le Gewinn
//  paraissait trop haut. Un taux, réglé dans Lohn › Konditionen, sur TOUTE la colonne Lohn (`sd.arbeitgeberProzent`). Vide : rien ne change, et l'écran dit « nicht enthalten ».
//  Il entre une seule fois, dans mitFirmenSeaue (firmenkosten.js), donc pareil en Statistik, Cockpit, Kosten & Erlöse, livre et exports. La paie elle-même, les
//  Nachweise, DATEV-Lohn et la somme déposée (state:lohnkosten) restent sans lui : deux profils voient ainsi le même chiffre.
//
//  Sans réglage : la part légale de l'employeur (COORD, 18:25), clé `statistik:kosten_voll_1224`. Ohne Umlagen (U1, U2, U3) und ohne Berufsgenossenschaft.
//   KV 14,6 % (§ 241 SGB V) et Zusatzbeitrag moyen 2,9 % : bundesgesundheitsministerium.de/beitraege, moitié ; RV 18,6 %, AV 2,6 %, PV 3,6 % : la page du
//   même ministère « Finanzierung der Pflegeversicherung », moitié (PV en Saxe : 1,3 %). Lu le 24.12.2026. 2027 : RV 18,6 % (BGBl. 2026 I Nr. 375), AV et PV
//   inchangées (Werte der Rentenversicherung, DRV), Zusatzbeitrag 2,9 % (BMG, 30.10.2026).
//  25.12.2026 : ni le VMA ni la part exonérée des Zuschläge de nuit, dimanche et fériés ne la portent (`lohnFrei` de la ligne, lib/beitragsfrei1225.js). Et la paie sans
//  Baustelle lue dans la somme déposée (Büro, absences, Mindestlohn, AZK) la porte aussi : un profil sans les taux lisait un coût plus bas que celui qui les a.
// ============================================================
import { kostenVollAn } from "./kostenVoll1224.js";
export const ARBEITGEBER_MAX = 60;
export const GESETZLICH = Object.freeze({ 2026: Object.freeze({ kv: 7.3, zusatz: 1.45, rv: 9.3, av: 1.3, pv: 1.8 }), 2027: Object.freeze({ kv: 7.3, zusatz: 1.45, rv: 9.3, av: 1.3, pv: 1.8 }) });
/** { jahr, prozent } du taux légal de cette année ; une année sans table prend la plus proche connue, et le dit par `jahr`. */
export function gesetzlich(jahr) {
  const jahre = Object.keys(GESETZLICH).map(Number), j = Math.min(Math.max(+jahr || jahre[0], jahre[0]), jahre[jahre.length - 1]);
  return { jahr: j, prozent: Math.round(Object.values(GESETZLICH[j]).reduce((a, x) => a + x * 100, 0)) / 100 };
}
/** Ce qui compte vraiment : { prozent, eigen, jahr } ou null (rien n'est ajouté). 0 saisi : « nicht enthalten », choisi. */
export function arbeitgeberSatz(sd, anker = new Date()) {
  const eigen = arbeitgeberProzent(sd); if (eigen != null) return eigen > 0 ? { prozent: eigen, eigen: true, jahr: null } : null;
  if (!kostenVollAn()) return null;
  return { ...gesetzlich(anker instanceof Date ? anker.getFullYear() : String(anker || "").slice(0, 4)), eigen: false };
}
/** « Im Lohn enthalten: … », pour l'écran, les exports et Wily. */
export const arbeitgeberText = (satz, t = (s) => s) => (!satz ? "" : `${t("Im Lohn enthalten: Arbeitgeberanteile")}, ${String(satz.prozent).replace(".", ",")} % (${satz.eigen ? t("eigener Satz aus Lohn › Konditionen") : t("gesetzlicher Satz {jahr}, ohne Umlagen und Berufsgenossenschaft").replace("{jahr}", satz.jahr)}).`);
/** Le taux en %, ou null (« nicht enthalten »). 0 est un choix. */
export function arbeitgeberProzent(sd) {
  const roh = sd ? sd.arbeitgeberProzent : null; if (roh == null || roh === "") return null;
  const n = Number(roh); return Number.isFinite(n) && n >= 0 && n <= ARBEITGEBER_MAX ? n : null;
}
/** Les Stammdaten avec le taux saisi (« 21,5 ») ; vide : retiré ; illisible ou hors de 0 à 60 : null. */
export function arbeitgeberProzentSetzen(sd, wert) {
  const neu = { ...(sd || {}) }, s = String(wert == null ? "" : wert).trim().replace(/\s*%$/, "").replace(",", ".");
  if (s === "") { delete neu.arbeitgeberProzent; return neu; }
  const n = Number(s); if (!Number.isFinite(n) || n < 0 || n > ARBEITGEBER_MAX) return null;
  neu.arbeitgeberProzent = Math.round(n * 100) / 100; return neu;
}
const ct = (x) => Math.round((+x || 0) * 100);
const LOHN_OHNE_BAUSTELLE = new Set(["mindest", "kategorien", "buero", "azk"]);
/** Le résultat d'une période, chaque Lohn avec sa part du patron ; coût, Gewinn, Marge et verdict suivent. Sans taux : le même objet. */
export function mitArbeitgeber(res, prozent) {
  if (!res || !res.summe || !(+prozent > 0) || res.arbeitgeberProzent != null) return res;
  const teil = (c) => Math.round((c * prozent) / 100); let plus = 0;
  const zeilen = (res.zeilen || []).map((z) => {
    const t = teil(Math.max(0, ct(z.lohn) - ct(z.lohnFrei != null ? z.lohnFrei : z.lohnVma))); if (!t) return z; plus += t;
    const kosten = ct(z.kosten) + t, erloes = ct(z.erloes), gewinn = erloes - kosten;
    return { ...z, lohn: (ct(z.lohn) + t) / 100, arbeitgeber: t / 100, kosten: kosten / 100, gewinn: gewinn / 100, marge: erloes > 0 ? Math.round((gewinn / erloes) * 1000) / 10 : null,
      defizit: erloes > 0 && gewinn < 0, erloesFehlt: erloes === 0 && kosten > 0, ...(z._ct ? { _ct: { ...z._ct, lohn: (z._ct.lohn || 0) + t, kosten, gewinn } } : {}) };
  });
  let extra = 0; const seaue = (res.summe.seaue || []).map((x) => { if (!x || !LOHN_OHNE_BAUSTELLE.has(x.art)) return x; const t = teil(ct(x.betrag)); extra += t; return { ...x, betrag: (ct(x.betrag) + t) / 100 }; });
  const s = res.summe, je = plus; plus += extra; const kosten = ct(s.kosten) + plus, erloes = ct(s.erloes), gewinn = ct(s.gewinn) - plus;
  return { ...res, zeilen, arbeitgeberProzent: +prozent, summe: { ...s, lohn: (ct(s.lohn) + plus) / 100, arbeitgeber: je / 100, ...(extra ? { seaue, seaueSumme: (ct(s.seaueSumme) + extra) / 100 } : {}), kosten: kosten / 100, gewinn: gewinn / 100,
    marge: erloes > 0 ? Math.round((gewinn / erloes) * 1000) / 10 : null, defizitaer: zeilen.filter((z) => z.defizit).length, erloesFehlt: zeilen.filter((z) => z.erloesFehlt).length,
    ...(s.kostenJeBaustelle != null ? { kostenJeBaustelle: (ct(s.kostenJeBaustelle) + je) / 100 } : {}) } };
}
/** Un montant de paie sans Baustelle (Büro, Abwesenheiten, Mindestlohn), avec sa part. */
export const seauMitArbeitgeber = (betrag, prozent) => (+prozent > 0 ? (ct(betrag) + Math.round((ct(betrag) * prozent) / 100)) / 100 : betrag);
