// ============================================================
//  V2 · ÉCRANS · vergleich.js — « Vergleich » : jusqu'à trois variantes (P0, P1, P2), au moins deux (concept 9.3, 10.1, L4 ;
//  maquette #varianten). Chaque variante est calculée par les moteurs V2 en prod sur une COPIE de l'état de référence :
//  szenario/krise.js `mitOptionen`, `planBild`, `planeVergleichen` ; szenario/gesamt.js `gesamtPruefen` ; coûts par
//  resilienz/kosten.js `summe` (un montant n'existe que si sa source est citée ; sinon « nicht gemessen », jamais 0 ;
//  un total partiel n'est jamais affiché comme total). Rien n'est réservé, rien n'est envoyé. PUR.
// ============================================================
import { mitOptionen, planBild, planeVergleichen } from "../szenario/krise.js"; import { euroSatz } from "../../../lib/format.js";
import { gesamtPruefen } from "../szenario/gesamt.js";
import { summe } from "../resilienz/kosten.js";
import { schlechtester, stundenText as std } from "../kern/index.js";
import { kriseWelt, OPTIONEN, PLAENE } from "./kriseWelt.js"; import { vertraegeEchtAn, kostenAbgleich } from "../anschluss/vertragEcht.js"; import { fermetureAn } from "./fermeture.js";   // G5 (AUDIT-16) : concept:v2_vertraege_echt_1218, AUS
import { vergleichKopie } from "./geldKopie.js"; import { euroAn, euroText } from "./euro1219.js";

const eur = (n) => (euroAn() ? euroText(n) : euroSatz(n, String(Math.round(n * 100) / 100).replace(".", ",")));   // fix:n91_euro_1219 : AN « 480,00 € », AUS comme avant
const DOMAENE_WORT = { personal: "Personal", fahrzeug: "Fahrzeug", bett: "Bett", material: "Material", buero: "Büro" };

/** Une variante calculée : { id, name, anwendbar, zustand, verdikte[], grund, stunden, teams, fahrzeuge, bett, kosten[], total }. */
export function varianteRechnen(id, welt = kriseWelt()) {
  const p = PLAENE[id];
  if (!p) throw new TypeError(`Variante unbekannt: ${id}`);
  const opts = OPTIONEN.filter((o) => p.optionen.includes(o.id));
  const kosten = summe(opts.map((o) => ({ id: o.id, ...o.kosten })));
  const ergebnis = gesamtPruefen(mitOptionen(welt, opts, { nur: p.engagements }));
  const bild = planBild(id, { optionen: opts.map((o) => o.id).sort(), kosten, ergebnis }, p.engagements);
  const verdikte = ergebnis.jeEngagement.map((x) => ({ engagementId: x.engagementId, zustand: x.zustand }));
  const offen = bild.risiken.map((r) => { const [e, d] = r.split(":"); return `${e} ${DOMAENE_WORT[d] || d}`; });
  const zaehlt = opts.length, bekannt = zaehlt - kosten.fehlend.length;
  return {
    id, name: p.name, anwendbar: bild.anwendbar, zustand: schlechtester(verdikte.map((v) => v.zustand)), verdikte,
    grund: offen.length ? `Noch zu bestätigen: ${offen.join(", ")}.` : "Alles gelesen und bestätigt.",
    stunden: std(bild.volumenMinuten), stundenWert: bild.volumenMinuten,
    teams: p.engagements.map((e) => `${e}: ${(bild.teams[e] || []).join(" + ") || "—"}`).join(" · "),
    fahrzeuge: p.engagements.map((e) => `${e}: ${bild.fahrzeuge[e] || "—"}`).join(" · "),
    bett: p.optionen.includes("Bett-C") ? "1 Bett (C)" : "keins",
    kosten: opts.map((o) => ({ id: o.id, text: o.text, betrag: fermetureAn() ? "Preis: nicht gelesen" : Number.isFinite(o.kosten.betrag) ? eur(o.kosten.betrag) : null })),   // A46 (fix:v2_fermeture_1219 AN) : aucune source de prix lue → aucun prix
    total: fermetureAn() ? { gemessen: false, text: "Preis: nicht gelesen", hinweis: "keine Preisquelle gelesen" } : kosten.vollstaendig ? { gemessen: true, text: eur(kosten.bekannt) } : { gemessen: false, text: "nicht gemessen", hinweis: `${zaehlt - bekannt} von ${zaehlt} Preisen fehlen` }, ...(vertraegeEchtAn() ? { abgleich: kostenAbgleich(kosten, opts.map((o) => o.kosten)) } : {}),
    bild,
  };
}

/** Le comparatif de 2 ou 3 variantes (au moins deux : sinon la sélection garde les deux premières). */
/** RECETTE 19.12 (b) : hors profil Geld (fix:v2_geld_sicht_1218 AN), aucun € sur la copie ; sinon à l'octet. */
export const vergleichRechnen = (auswahl) => vergleichKopie(vergleichRoh(auswahl));
function vergleichRoh(auswahl = ["P0", "P1", "P2"]) {
  const ids = Object.keys(PLAENE).filter((k) => auswahl.includes(k));
  const nutzen = ids.length >= 2 ? ids : Object.keys(PLAENE).slice(0, 2);
  const welt = kriseWelt();
  const varianten = nutzen.map((id) => varianteRechnen(id, welt));
  const v = planeVergleichen(varianten.map((x) => x.bild), { referenz: "P0" });
  return { varianten, doppelt: v.doppelt, auswahl: nutzen, kopie: true, schreibt: false };
}

/** Bascule une variante dans la sélection en gardant au moins deux variantes. */
export function auswahlUmschalten(auswahl, id) {
  const hat = auswahl.includes(id);
  if (hat && auswahl.length <= 2) return auswahl;
  const neu = hat ? auswahl.filter((x) => x !== id) : [...auswahl, id];
  return Object.keys(PLAENE).filter((k) => neu.includes(k));
}

/** RECETTE VISUELLE 19.12 (PRIORITÉ 1) — à 1280, un en-tête de ligne du tableau (« Std. möglich, wenn bestätigt », sans retour à
 *  la ligne par V2E_CSS) chevauchait la première valeur. Rendu par V2Vergleich seulement (clé AN) : AUS → rien ne change. */
export const VGL_CSS = ".v2e .v2e-vgl-tabelle table th[scope=row]{white-space:normal;overflow-wrap:anywhere}";
