// ============================================================
//  M3 HOTFIX 08.12 · PROJEKTE PREMIUM — read_from["projekte:premium_1208"] = "an".
//  Ordre de la propriétaire : « les écrans doivent être premium, professionnels » (capture de la liste
//  PROJEKTE & NACHTRÄGE (4), quatre projets de LV fraîchement importés).
//  AUS : rien n'appelle ce module, l'écran est celui d'hier, octet pour octet.
//  Fiche : docs/schalter/projekte-premium-1208.md
//
//  Trois défauts de la capture, corrigés ICI sous la clé :
//   (1) « von 732.600,00 € » sur les quatre projets alors que trois LV valent 732.900,00 € : la liste lisait
//       `projekt.budget.gesamt` (le champ « Budget (€, vom Kunden) » saisi à la main, recopié d'un projet à l'autre),
//       jamais le LV. Sous AN, le cadre d'un projet QUI A UN LV est son Auftragswert : Σ Preis × Menge LV des
//       positions de ses Lose (au centime) ; sans LV, le champ Budget comme avant.
//   (2) « Abweichung −22500,0 h » avant la première heure : Ist − Soll lu comme un écart. Sous AN : Ist / Soll,
//       le pourcentage et le Rest ; un écart n'est signalé QUE si l'Ist dépasse le Soll, ou si la prévision au
//       prorata du Zeitraum (Ist ÷ part écoulée) le dépasse.
//   (3) « 22500,0 h » : les heures sans séparateur de milliers. Sous AN : « 22.500,0 h ».
//  Calcul PUR (`heute` en paramètre) ; seule `lvDatenLaden` lit le stockage (la requête de LvLosePanel). La feuille
//  est posée par l'écran sous AN.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { budgetStand, NACHTRAG_KEY } from "./logic.js";
import { projektLvStand } from "./lvLose.js";
import { sGet } from "../../lib/storage.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../ln/rechnungRepository.js";
import { sollGesamtLv } from "./sollLvGruppen1212.js";   // 12.12 · projekte:soll_lv_gruppen_1212

export const PREMIUM_SCHALTER = "projekte:premium_1208";
export const premiumAn = () => { try { return schalterAn(PREMIUM_SCHALTER) === true; } catch { return false; } };

const EPS = 1e-9;
const num = (x) => (Number.isFinite(+x) ? +x : 0);
const R1 = (x) => Math.round((+x || 0) * 10) / 10;
const gruppiert = (ganz) => ganz.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** (3) « 22.500,0 h » — une décimale, séparateur de milliers, jamais « -0,0 h ». */
export function stundenDe(h) {
  const r = R1(num(h));
  const neg = r < 0;
  const [ganz, dez] = Math.abs(r).toFixed(1).split(".");
  return `${neg ? "-" : ""}${gruppiert(ganz)},${dez} h`;
}
/** Une quantité de LV (jusqu'à 3 décimales) en allemand groupé : « 30.000 », « 1.234,5 », « 0,125 ». */
export function mengeDe(x) {
  const r = Math.round(num(x) * 1000) / 1000;
  const neg = r < 0;
  const [ganz, dez] = String(Math.abs(r)).split(".");
  return `${neg ? "-" : ""}${gruppiert(ganz)}${dez ? "," + dez : ""}`;
}
/** « 22.500,0 » sans unité (pour « 1.840,0 / 22.500,0 h »). */
export const stundenZahl = (h) => stundenDe(h).slice(0, -2);

/** (1) L'Auftragswert du LV : Σ Preis × Menge LV de toutes les positions de tous les Lose (centimes entiers).
 *  { summe, positionen, lose } — `summe` null quand aucun Los ne porte de position. */
export function lvAuftragswert(projekt) {
  const lose = ((projekt && projekt.lose) || []).filter(Boolean);
  let ct = 0, positionen = 0, mitLv = 0;
  lose.forEach((l) => {
    const pos = Array.isArray(l.positionen) ? l.positionen : [];
    if (pos.length) mitLv += 1;
    pos.forEach((p) => {
      positionen += 1;
      const v = num(p && p.preis) * num(p && p.mengeLV) * 100;
      ct += v < 0 ? -Math.round(Math.abs(v) + EPS) : Math.round(v + EPS);
    });
  });
  return { summe: positionen ? ct / 100 : null, positionen, lose: mitLv };
}

/** (1) Le projet tel que le budget le lit sous AN : avec LV, `budget.gesamt` = l'Auftragswert du LV.
 *  Sans LV : le projet tel quel (le champ Budget saisi). Ne modifie rien, rend une copie. */
export function mitLvBudget(projekt) {
  if (!projekt) return projekt;
  const lv = lvAuftragswert(projekt);
  if (lv.summe == null) return projekt;
  return { ...projekt, budget: { ...(projekt.budget || {}), gesamt: lv.summe } };
}

/** La part écoulée du Zeitraum au jour `heute` (ISO). null sans Zeitraum complet ou hors période. */
export function zeitAnteil(zeitraum, heute) {
  const von = zeitraum && zeitraum.von, bis = zeitraum && zeitraum.bis;
  if (!von || !bis || !heute) return null;
  const t = (d) => Date.parse(String(d).slice(0, 10) + "T12:00:00Z");
  const a = t(von), b = t(bis), h = t(heute);
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(h) || b <= a) return null;
  if (h <= a) return 0;
  if (h >= b) return 1;
  return (h - a) / (b - a);
}

/** (2) Les heures : Ist / Soll, %, Rest, et l'écart SEULEMENT quand il y en a un.
 *  { ist, soll, rest, quote, ueber, mehr, prognose, prognoseUeber, stufe } — `soll` null quand rien n'est saisi.
 *  stufe : "ohne_soll" · "offen" (rien de fait) · "ok" · "prognose" (prévision au-delà du Soll) · "ueber" (Ist > Soll). */
export function stundenStand({ ist = 0, soll = null, zeitraum = null, heute = null } = {}) {
  const i = R1(num(ist));
  if (soll == null) return { ist: i, soll: null, rest: null, quote: null, ueber: false, mehr: 0, prognose: null, prognoseUeber: false, stufe: "ohne_soll" };
  const s = R1(num(soll));
  const quote = s > 0 ? i / s : null;
  const ueber = s > 0 && i > s + EPS;
  const anteil = zeitAnteil(zeitraum, heute);
  // La prévision n'a de sens qu'une fois le travail commencé et la période entamée (≥ 10 % : avant, une semaine
  // chargée se projetterait en dépassement à l'année).
  const prognose = i > 0 && anteil != null && anteil >= 0.1 && anteil < 1 ? R1(i / anteil) : null;
  const prognoseUeber = !ueber && prognose != null && s > 0 && prognose > s + EPS;
  return { ist: i, soll: s, rest: R1(s - i), quote, ueber, mehr: ueber ? R1(i - s) : 0, prognose, prognoseUeber,
    stufe: ueber ? "ueber" : prognoseUeber ? "prognose" : i > 0 ? "ok" : "offen" };
}

/** Les Nachträge d'un projet en euros : genehmigt (genehmigt + abgerechnet) et offen (erfasst, Prüfung, eingereicht). */
export function nachtragSummen(nachtraege, projektId) {
  let genehmigt = 0, offen = 0, nGen = 0, nOffen = 0;
  (Array.isArray(nachtraege) ? nachtraege : []).forEach((n) => {
    if (!n || n.projektId !== projektId) return;
    const b = Math.round(num(n.betrag) * 100);
    if (["genehmigt", "abgerechnet"].includes(n.status)) { genehmigt += b; nGen += 1; }
    else if (["erfasst", "pruefung", "eingereicht"].includes(n.status)) { offen += b; nOffen += 1; }
  });
  return { genehmigt: genehmigt / 100, offen: offen / 100, nGenehmigt: nGen, nOffen };
}

/** Le Soll en heures d'un projet : la somme des heures par fonction, null quand rien n'est saisi. */
export function sollStundenVon(projekt) {
  const lvSoll = sollGesamtLv(projekt); if (lvSoll !== undefined) return lvSoll;   // 12.12 · projekte:soll_lv_gruppen_1212 (AUS / projet non visé : undefined, hier)
  const v = Object.values((projekt && projekt.sollStunden) || {}).filter((x) => x != null && x !== "");
  return v.length ? v.reduce((s, x) => s + num(x), 0) : null;
}


/** La lecture de LvLosePanel (même clé LV_QK, même forme) : registre des factures, validations, Nachträge. */
export async function lvDatenLaden() {
  const [reg, zuordnung, nachtraege] = await Promise.all([sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
  return { reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
}

const stufeAus = (q) => (q == null ? "offen" : q >= 1 ? "ueber" : q >= 0.8 ? "warnung" : "ok");

/** Les chiffres d'un projet sous AN. `ist` = l'Ist corrigé (projektIstGemerkt / mitIstKorrektur).
 *  · stand : budgetStand sur le cadre du LV (défaut 1) ; pour un projet à LV, l'état se lit contre l'ABGERUFEN
 *    (LN + facture, lvLose.js), pas contre les heures du plan × prix ;
 *  · abgerufen : { lv, wert } ; nt : genehmigt / offen ; h : stundenStand (défaut 2). */
export function pjpZahlen({ p, ist, nachtraege = [], lvDaten = null, heute = null }) {
  const lv = lvAuftragswert(p);
  const eigene = (nachtraege || []).filter((n) => n && n.projektId === p.id);
  const roh = budgetStand(mitLvBudget(p), ist, eigene);
  let abgerufen = { lv: false, wert: roh.verbraucht };
  let stand = roh;
  if (lv.summe != null) {
    const l = projektLvStand(p, lvDaten || { reg: [], zuordnung: {}, nachtraege: [] });
    const wert = l ? l.nachAbrechnung : 0;
    abgerufen = { lv: true, wert };
    stand = { ...roh, stufe: roh.gesamt > 0 ? stufeAus(wert / roh.gesamt) : "offen" };
  }
  const h = stundenStand({ ist: (ist && ist.gesamtStunden) || 0, soll: sollStundenVon(p), zeitraum: p.zeitraum || null, heute });
  return { stand, lv, abgerufen, nt: nachtragSummen(nachtraege, p.id), h, ist: ist || {} };
}


export const LV_QK = ["projekte", "lv-rechnungen"];   // la requête de LvLosePanel (même clé, même forme)

// ------------------------------------------------------------
//  LA FEUILLE — classes `pjp-*` et racine `.pjp` (posée sur la racine de l'écran SOUS AN seulement).
//  Jetons de la maison seulement (--flaeche, --linie, --tinte, --tx-*, --akzent*, --st-*, --sp-*, --r-*, --sh-*).
//  Contraste : --tinte / --tx-body / --tx-muted sur --flaeche ≥ 4,5:1 dans les deux thèmes (charte), les statuts
//  sur leur surface --st-*-fl idem. Aucun texte en --akzent (2,73:1 sur sa surface claire) : --akzent-tx.
// ------------------------------------------------------------
export const PROJEKT_PREMIUM_CSS = `
.pjp{--pjp-gap:var(--sp-4,16px)}
.pjp .tnum,.pjp .pjp-zahl{font-variant-numeric:tabular-nums}
/* ---------- LISTE : une carte par projet, grille 1 / 2 / 3 colonnes ---------- */
.pjp-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--pjp-gap);margin:var(--sp-3,12px) 0 0;padding:0;list-style:none}
@media(min-width:1024px){.pjp-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1600px){.pjp-raster{grid-template-columns:repeat(3,minmax(0,1fr))}}
.pjp-karte{position:relative;display:flex;flex-direction:column;gap:var(--sp-3,12px);min-width:0;padding:var(--sp-4,16px) var(--sp-4,16px) var(--sp-3,12px);
  background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-l,20px);box-shadow:var(--sh-1);cursor:pointer;
  transition:border-color .15s ease,box-shadow .15s ease,transform .15s ease;container-type:inline-size;text-align:left;color:var(--tinte)}
.pjp-karte::before{content:"";position:absolute;left:0;top:var(--sp-4,16px);bottom:var(--sp-4,16px);width:3px;border-radius:0 3px 3px 0;background:var(--pjp-ton,var(--linie-stark))}
.pjp-karte[data-stufe=ok]{--pjp-ton:var(--st-ok)}.pjp-karte[data-stufe=warnung],.pjp-karte[data-stufe=ohne_preis]{--pjp-ton:var(--st-warn)}.pjp-karte[data-stufe=ueber]{--pjp-ton:var(--st-gefahr)}
.pjp-karte:hover{border-color:var(--linie-stark);box-shadow:var(--sh-2)}
.pjp-karte:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.pjp-kopf{display:flex;align-items:flex-start;gap:var(--sp-3,12px);min-width:0}
.pjp-ikone{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:var(--r-s,10px);background:var(--akzent-weich);color:var(--akzent-tx)}
.pjp-titelblock{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.pjp-titel{margin:0;font-size:var(--fs-lg,17px);line-height:1.3;font-weight:var(--fw-stark,800);color:var(--tinte);overflow-wrap:anywhere}
.pjp-meta{font-size:var(--fs-sm,13px);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.pjp-meta>span{display:inline-block;max-width:100%}
.pjp-meta>span:not(:last-child)::after{content:"·";margin:0 .4em;color:var(--tx-muted)}
.pjp-chev{flex:0 0 auto;align-self:center;color:var(--tx-muted);display:inline-flex}
.pjp-zahlen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2,8px)}
@container (min-width:560px){.pjp-zahlen{grid-template-columns:repeat(4,minmax(0,1fr))}}
.pjp-zahl{min-width:0;display:flex;flex-direction:column;gap:2px;padding:var(--sp-2,8px) var(--sp-3,12px);border-radius:var(--r-m,14px);background:var(--grund);border:1px solid var(--linie-weich)}
.pjp-zahl-l{font-size:var(--fs-xxs,11px);font-weight:var(--fw-text,600);letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted);overflow-wrap:anywhere}
.pjp-zahl-w{font-size:var(--fs-md,15px);font-weight:var(--fw-stark,800);color:var(--tinte);line-height:1.25;white-space:nowrap;font-variant-numeric:tabular-nums}
.pjp-zahl-k{font-size:var(--fs-xs,12px);line-height:1.35;color:var(--tx-muted);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pjp-zahl[data-ton=warn]{background:var(--st-warn-fl);border-color:transparent}.pjp-zahl[data-ton=warn] .pjp-zahl-k{color:var(--tx-body)}
.pjp-zahl[data-ton=gefahr]{background:var(--st-gefahr-fl);border-color:transparent}.pjp-zahl[data-ton=gefahr] .pjp-zahl-k{color:var(--tx-body)}
.pjp-zahl[data-ton=gut]{background:var(--st-ok-fl);border-color:transparent}
.pjp-balken{position:relative;height:6px;border-radius:99px;background:var(--linie-weich);overflow:hidden}
.pjp-balken>i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--st-ok)}
.pjp-balken[data-stufe=warnung]>i,.pjp-balken[data-stufe=ohne_preis]>i{background:var(--st-warn)}.pjp-balken[data-stufe=ueber]>i{background:var(--st-gefahr)}
.pjp-balkenzeile{display:flex;align-items:center;gap:var(--sp-3,12px);font-size:var(--fs-xs,12px);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.pjp-balkenzeile>.pjp-balken{flex:1 1 auto}
.pjp-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2,8px);min-height:24px}
.pjp-fuss:empty{display:none}
.pjp-fuss .kf-chip{margin:0}
.pjp-leer{padding:var(--sp-6,32px) var(--sp-4,16px);text-align:center;color:var(--tx-muted);border:1px dashed var(--linie-stark);border-radius:var(--r-l,20px);background:var(--flaeche)}
.pjp-leer b{display:block;color:var(--tinte);font-size:var(--fs-md,15px);margin-bottom:var(--sp-1,4px)}
/* ---------- DÉTAIL : tuiles de chiffres-clés ---------- */
.pjp-kacheln{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-3,12px)}
@media(min-width:900px){.pjp-kacheln{grid-template-columns:repeat(4,minmax(0,1fr))}}
.pjp-kachel{min-width:0;display:flex;flex-direction:column;gap:var(--sp-1,4px);padding:var(--sp-3,12px) var(--sp-4,16px);border-radius:var(--r-m,14px);background:var(--flaeche);border:1px solid var(--linie);box-shadow:var(--sh-1)}
.pjp-kachel .pjp-zahl-w{font-size:var(--fs-xl,20px);white-space:normal;overflow-wrap:anywhere}
.pjp-kachel[data-ton=warn]{background:var(--st-warn-fl);border-color:transparent}.pjp-kachel[data-ton=gefahr]{background:var(--st-gefahr-fl);border-color:transparent}
.pjp-kachel[data-ton] .pjp-zahl-k{color:var(--tx-body)}
.pjp-kachel .pjp-balken{margin-top:var(--sp-1,4px)}
.pjp-unter{display:flex;flex-wrap:wrap;gap:var(--sp-2,8px) var(--sp-4,16px);margin-top:var(--sp-3,12px);font-size:var(--fs-xs,12px);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.pjp-unter b{color:var(--tx-body);font-weight:var(--fw-text,600)}
/* ---------- DÉTAIL : sections (LV & Lose, LV einstellen, Nachträge) ---------- */
.pjp .sec{border-radius:var(--r-l,20px)}
.pjp [data-testid=lv-lose] .sec-b>.fns:first-child,.pjp [data-testid=lv-projekt-summe]{font-size:var(--fs-sm,13px);color:var(--tx-body)}
.pjp [data-testid=lv-projekt-summe]{display:block;margin:var(--sp-2,8px) 0;padding:var(--sp-3,12px) var(--sp-4,16px);border-radius:var(--r-m,14px);background:var(--grund);border:1px solid var(--linie-weich);font-variant-numeric:tabular-nums}
.pjp [data-testid^=lv-los-]{border-top:1px solid var(--linie)!important;padding:var(--sp-4,16px) 0!important}
.pjp [data-testid^=lv-los-]>div:first-child>b{font-size:var(--fs-md,15px);color:var(--tinte)}
.pjp [data-testid=lv-positionen]{width:100%;border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums}
.pjp [data-testid=lv-positionen] th{font-size:var(--fs-xxs,11px);letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted);font-weight:var(--fw-text,600);border-bottom:1px solid var(--linie);background:var(--grund);position:sticky;top:0}
.pjp [data-testid=lv-positionen] td{border-bottom:1px solid var(--linie-weich);vertical-align:top}
.pjp [data-testid=lv-positionen] tbody tr:hover td{background:var(--grund)}
.pjp [data-testid=lv-positionen] td.r,.pjp [data-testid=lv-positionen] th.r{text-align:right;white-space:nowrap}
.pjp [data-testid=lv-positionen] td:first-child>div:nth-child(2){color:var(--tinte);font-weight:var(--fw-text,600)}
.pjp [data-testid=lvdb]>.sec-h .sec-t{letter-spacing:.06em}
.pjp [data-testid=lvdb] details{border:1px solid var(--linie);border-radius:var(--r-m,14px);background:var(--flaeche);padding:0 var(--sp-4,16px);margin:0 0 var(--sp-3,12px)}
.pjp [data-testid=lvdb] details[open]{padding-bottom:var(--sp-4,16px)}
.pjp [data-testid=lvdb] details>summary{font-weight:var(--fw-stark,800);color:var(--tinte);text-decoration:none;list-style:none;cursor:pointer;gap:var(--sp-2,8px)}
.pjp [data-testid=lvdb] details>summary::-webkit-details-marker{display:none}
.pjp [data-testid=lvdb] details>summary::before{content:"";flex:0 0 auto;width:8px;height:8px;border-right:2px solid var(--tx-muted);border-bottom:2px solid var(--tx-muted);transform:rotate(-45deg);margin-right:var(--sp-2,8px);transition:transform .15s ease}
.pjp [data-testid=lvdb] details[open]>summary::before{transform:rotate(45deg)}
.pjp [data-testid=lvdb-los-kopf]{padding:var(--sp-2,8px) var(--sp-3,12px);border-radius:var(--r-s,10px);background:var(--grund);color:var(--tx-body)!important;font-variant-numeric:tabular-nums}
.pjp [data-testid=lvdb-positionen]{max-height:min(60vh,560px);overflow:auto;border:1px solid var(--linie-weich);border-radius:var(--r-m,14px);margin-top:var(--sp-2,8px)}
.pjp [data-testid^=lvdb-pos-]{padding:var(--sp-3,12px)!important;border-top:0!important;border-bottom:1px solid var(--linie-weich)}
.pjp [data-testid^=lvdb-pos-]:last-child{border-bottom:0}
.pjp [data-testid^=lvdb-pos-]>div>div:nth-child(2){color:var(--tinte);font-weight:var(--fw-text,600)}
.pjp [data-testid=lvdb-soll-ist]{margin-top:2px}
.pjp [data-testid^=lvdb-pos-]>div>div:nth-child(2){font-size:var(--fs-md,15px);line-height:1.35}
.pjp [data-anker=chefin-nachtrag] .kf-item-h>.kf-chip{min-height:0;height:auto;padding:3px 10px;line-height:1.4;font-size:var(--fs-xs,12px)}
.pjp [data-testid^=lvdb-zeile-]{padding:var(--sp-3,12px)!important;border:1px solid var(--linie)!important;border-radius:var(--r-m,14px);margin-top:var(--sp-2,8px);background:var(--flaeche)}
.pjp [data-testid=lvdb-summe]{font-variant-numeric:tabular-nums;font-size:var(--fs-md,15px)}
.pjp [data-testid^=lvdb-g-]{padding:var(--sp-2,8px) 0!important;border-top:1px solid var(--linie-weich)!important}
.pjp [data-testid^=lvdb-vorschau-]{padding:var(--sp-3,12px)!important;border:1px solid var(--linie)!important;border-radius:var(--r-m,14px);margin-top:var(--sp-2,8px)}
/* Nachträge : la carte d'un Nachtrag, montant aligné à droite en tabulaire */
.pjp [data-anker=chefin-nachtrag]{border-radius:var(--r-m,14px)}
.pjp [data-anker=chefin-nachtrag] .pj-zahl{text-align:right;margin-left:auto}
.pjp [data-anker=chefin-nachtrag] .kf-item-t{overflow-wrap:anywhere;white-space:normal}
.pjp [data-anker="projekte.nachtraege"]+.sec-act{font-variant-numeric:tabular-nums}
.pjp-nt-summe{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2,8px);margin:0 0 var(--sp-3,12px)}
@media(max-width:560px){.pjp-nt-summe{grid-template-columns:minmax(0,1fr)}}
[data-theme=dark] .pjp-ikone{background:var(--akzent-weich);color:var(--akzent-tx)}
@media print{.pjp-karte{box-shadow:none;break-inside:avoid}.pjp-chev{display:none}}
@media(max-width:640px){.pjp-kachel .pjp-zahl-w{font-size:var(--fs-lg,17px)}.pjp-kachel{padding:var(--sp-3,12px)}.pjp-karte{padding:var(--sp-3,12px) var(--sp-3,12px) var(--sp-3,12px) var(--sp-4,16px);border-radius:var(--r-m,14px)}.pjp-ikone{width:34px;height:34px}.pjp-zahl{padding:var(--sp-2,8px)}}
.pjp-zahl-w .pjp-von{font-weight:var(--fw-text,600);color:var(--tx-muted)}
`;
