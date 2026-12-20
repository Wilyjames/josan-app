// PLANSPIEL-3 · 18.12.2026 — LOT 11 : aides PURES des vues spéciales (Baustelle, Mitarbeiter, Wochenplan).
// Ni React, ni base de données, ni horloge : dates en chaînes ISO, jours de la KW par lesen/innen/kw.js.
// Les vues sont sous la clé planspiel:innen_ansicht_1218 (AUS) ; c'est l'hôte qui la lit (lesen/** ne lit aucune clé).
import { kwGrenzen } from "../kw.js";

export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const WOCHENTAGE = Object.freeze(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);

const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** « 2026-12-14 » → « 14.12. » ; autre chose → « — ». */
export function tagKurz(d) {
  const s = typeof d === "string" ? d.slice(0, 10) : "";
  return TAG.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.` : "—";
}
/** Période « 13.12.–19.12. » ; bis absent → « ab 13.12. ». */
export function zeitraum(von, bis) {
  if (!von && !bis) return "—";
  if (!bis) return `ab ${tagKurz(von)}`;
  if (!von) return `bis ${tagKurz(bis)}`;
  return `${tagKurz(von)}–${tagKurz(bis)}`;
}
/** Les 7 jours de la KW : [{ datum, kurz: "Mo", text: "Mo 14.12." }] ; KW illisible → []. */
export function wochenTage(kw) {
  const g = kwGrenzen(kw);
  if (!g) return [];
  return g.tage.map((datum, i) => ({ datum, kurz: WOCHENTAGE[i], text: `${WOCHENTAGE[i]} ${tagKurz(datum)}` }));
}
/** « 2026-W51 » → « KW 51 » */
export function kwText(kw) {
  const m = /^(\d{4})-W(\d{2})$/.exec(typeof kw === "string" ? kw : "");
  return m ? `KW ${+m[2]}` : "KW —";
}
/** Un nombre lisible ou « nicht gemessen » (jamais un 0 inventé). */
export function zahl(v) {
  return typeof v === "number" && Number.isFinite(v) ? String(v) : NICHT_GEMESSEN;
}
export const liste = (v) => (Array.isArray(v) ? v : []);
export const gelesen = (v) => v !== NICHT_GELESEN && v != null;

/** id « mitarbeiter:m1 » → nom par innen.namen (namenRegel), sinon « Mitarbeiter ». */
export function nameVon(innen, id) {
  const n = innen && innen.namen && typeof innen.namen === "object" ? innen.namen[id] : null;
  return typeof n === "string" && n.trim() ? n : "Mitarbeiter";
}

/** Lit la sortie du lecteur : Kästen, Schichten par Kasten et par jour, personnes, Sperren. */
export function wochenplanGitter(innen) {
  const objekte = liste(innen && innen.objekte), links = liste(innen && innen.links);
  const kaesten = objekte.filter((o) => o.art === "kasten");
  const schichten = objekte.filter((o) => o.art === "schicht");
  const woche = objekte.find((o) => o.art === "woche") || null;
  const imKasten = new Map(links.filter((l) => l.art === "im_kasten").map((l) => [l.von, l.nach]));
  const personen = (sid) => links.filter((l) => l.von === sid && /^eingeteilt/.test(l.art))
    .map((l) => ({ name: nameVon(innen, l.nach), gesperrt: l.art === "eingeteilt_gesperrt" || l.art === "eingeteilt_abwesend" }));   // _abwesend : fix:planspiel_innen_sperren_1220 (L4)
  const sperren = objekte.filter((o) => o.art === "sperre").map((o) => {
    const l = links.find((x) => x.von === o.id && (x.art === "gesperrt" || x.art === "abwesend"));
    return { tag: o.werte && o.werte.tag, name: l ? nameVon(innen, l.nach) : "Mitarbeiter" };
  });
  const zeilen = kaesten.map((k) => ({
    kasten: k,
    schichten: schichten.filter((s) => imKasten.get(s.id) === k.id).map((s) => ({ ...s, personen: personen(s.id) })),
  }));
  return { zeilen, woche, sperren };
}

/** Titres allemands des domaines pour le fil d'Ariane (LOT 11b : « Stadt › Baustelle › BS Nord », jamais un nom brut). */
export const DOMAENE_TITEL = Object.freeze({ baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", wochenplan: "Wochenplan", profil: "Profile" });
/**
 * Fil d'Ariane par défaut quand l'hôte n'en passe pas : Stadt › <Domaine> › <élément>. L'hôte garde la main (prop pfad).
 * L'élément : le titre de l'intérieur (Baustelle), la personne seule (Mitarbeiter), la KW (Wochenplan).
 */
export function pfadVon(domaene, innen) {
  const d = DOMAENE_TITEL[domaene] || "Innen";
  const pfad = [{ titel: "Stadt", ziel: "stadt" }, { titel: d, ziel: `innen:${domaene}` }];
  const I = innen && typeof innen === "object" ? innen : {};
  let el = null;
  if (domaene === "baustelle" && I.uebersicht) return [pfad[0], { titel: "Baustellen", ziel: "innen:baustelle" }, { titel: kwText(I.kw) }];
  if (domaene === "baustelle") el = I.titel && I.titel !== d ? I.titel : null;
  if (domaene === "mitarbeiter") el = Array.isArray(I.objekte) && I.objekte.length === 1 ? I.objekte[0].anzeige || null : I.kw ? kwText(I.kw) : null;
  if (domaene === "profil") el = I.titel && I.titel !== d ? I.titel : null;
  if (domaene === "wochenplan") el = I.stand && typeof I.stand === "object" && I.stand.kw ? kwText(I.stand.kw) : null;
  if (el) pfad.push({ titel: el });
  else pfad[1] = { titel: d };
  return pfad;
}
const hatPfad = (p) => Array.isArray(p) && p.length > 0;
export const pfadOder = (props, domaene) => (hatPfad(props.pfad) ? props.pfad : pfadVon(domaene, props.innen));

/** Feuille de style des vues spéciales : rem seulement (1px pour les traits), focus visible. Couleurs = jetons --pi-* de
 *  stil.js (PLANSPIEL-2) : le thème clair / sombre suit InnenAnsicht ; repli = jetons clairs de l'app. */
export const SPEZIAL_CSS = `
.p3a{--p3a-grund:var(--pi-hoch,#FBFAF6);--p3a-flaeche:var(--pi-fl,#FFFFFF);--p3a-text:var(--pi-tinte,#1C2027);--p3a-leise:var(--pi-leise,#5F6672);
  --p3a-linie:var(--pi-ln,#E6E1D6);--p3a-akzent:var(--pi-akzent,#8A6A1F);--p3a-ok:var(--pi-ok,#2A6B45);--p3a-luecke:var(--pi-warn,#7A5A12);--p3a-aus:var(--pi-leise,#5F6672);
  --p3a-ok-grund:color-mix(in srgb,var(--p3a-ok) 16%,transparent);--p3a-luecke-grund:color-mix(in srgb,var(--p3a-luecke) 18%,transparent);
  --p3a-aus-grund:color-mix(in srgb,var(--p3a-aus) 16%,transparent);color:var(--p3a-text);font-size:var(--fs-xl);line-height:1.4}
.p3a *{box-sizing:border-box}
.p3a h3{font-size:var(--fs-xl);margin:0 0 .5rem}
.p3a h4{font-size:var(--fs-lg);margin:0 0 .35rem}
.p3a a{color:var(--p3a-akzent)}
.p3a a:focus-visible,.p3a button:focus-visible,.p3a summary:focus-visible{outline:.15rem solid var(--p3a-akzent);outline-offset:.15rem;border-radius:.2rem}
.p3a-unter{margin:.35rem 0 0}
.p3a-leise{color:var(--p3a-leise);font-size:var(--fs-lg)}
.p3a-band{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.6rem .75rem;margin:0 0 .75rem;border:1px solid var(--p3a-linie);border-radius:.5rem;background:var(--p3a-flaeche)}
.p3a-chip{display:inline-flex;gap:.35rem;align-items:center;padding:.2rem .55rem;border-radius:1rem;border:1px solid var(--p3a-linie);background:var(--p3a-grund);font-size:var(--fs-lg)}
.p3a-frise{display:grid;grid-template-columns:1fr;gap:.5rem;margin:0 0 1rem}
@media (min-width:48em){.p3a-frise{grid-template-columns:repeat(7,minmax(0,1fr))}}
.p3a-tag{border:1px solid var(--p3a-linie);border-radius:.5rem;background:var(--p3a-flaeche);padding:.5rem;min-width:0}
.p3a-tag[data-heute=ja]{border-color:var(--p3a-akzent);box-shadow:inset 0 0 0 1px var(--p3a-akzent)}
.p3a-tagkopf{display:flex;justify-content:space-between;font-weight:600;font-size:var(--fs-lg);margin:0 0 .4rem}
.p3a-schicht{display:block;border:1px solid var(--p3a-linie);border-radius:.4rem;background:var(--p3a-grund);padding:.45rem .5rem;margin:0 0 .4rem;overflow-wrap:anywhere}
a.p3a-schicht{color:inherit;text-decoration:none}
a.p3a-schicht:hover{border-color:var(--p3a-akzent)}
.p3a-schicht ul{list-style:none;margin:.25rem 0 0;padding:0}
.p3a-schicht li{font-size:var(--fs-lg);padding:.1rem 0}
.p3a-zust{display:inline-block;padding:.05rem .45rem;border-radius:.3rem;font-size:var(--fs-md);font-weight:600}
.p3a-zust[data-z=besetzt],.p3a-zust[data-z=ok]{color:var(--p3a-ok);background:var(--p3a-ok-grund)}
.p3a-zust[data-z=luecke],.p3a-zust[data-z=luecken],.p3a-zust[data-z=abwesend]{color:var(--p3a-luecke);background:var(--p3a-luecke-grund)}
.p3a-zust[data-z=storniert],.p3a-zust[data-z=gesperrt],.p3a-zust[data-z=leer]{color:var(--p3a-aus);background:var(--p3a-aus-grund)}
.p3a-gitter{width:100%;border-collapse:collapse;font-size:var(--fs-lg)}
.p3a-gitter th,.p3a-gitter td{border:1px solid var(--p3a-linie);padding:.35rem;vertical-align:top;text-align:left}
.p3a-teil{border:1px solid var(--p3a-linie);border-radius:.5rem;background:var(--p3a-flaeche);margin:0 0 .75rem;padding:.25rem .75rem}
.p3a-teil>summary{cursor:pointer;font-weight:600;padding:.6rem 0;min-height:2.75rem;display:flex;gap:.5rem;align-items:center;justify-content:space-between}
.p3a-teilinhalt{padding:0 0 .6rem}
.p3a-abl{margin:0;padding-left:1.1rem}
.p3a-abl>li{margin:0 0 .45rem}
.p3a-namen{list-style:none;margin:.2rem 0 0;padding:0}
.p3a-gitter th[data-heute=ja]{color:var(--p3a-akzent)}
.p3a-gitter th{background:var(--p3a-flaeche)}
.p3a-gitterhuelle{overflow-x:auto;margin:0 0 1rem}
.p3a-karten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.75rem;margin:0 0 1rem}
.p3a-karte{border:1px solid var(--p3a-linie);border-radius:.5rem;padding:.6rem .75rem;background:var(--p3a-flaeche)}
.p3a-karte ul{margin:.2rem 0 0;padding-left:1.1rem}
.p3a-zahlen{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 .75rem}
@media (max-width:47.99em){.p3a-nurbreit{display:none}}
@media (min-width:48em){.p3a-nurschmal{display:none}}
`;
