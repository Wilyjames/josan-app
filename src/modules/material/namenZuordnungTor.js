// ============================================================
//  REPRISE (15.12.2026) — hotfix:lager_zuordnen_1215 : LA PORTE « ZUORDNEN » / « ZUORDNUNG LÖSEN ».
//  Fiche : docs/schalter/hotfix-lager-zuordnen-1215.md.
//
//  Aucun magasin neuf : le nom du plan se garde SUR L'ARTICLE (`zugeordneteNamen`), dans state:material, comme
//  `verbrauchsart` (repository.js#verbrauchsartSetzen) — et avec les mêmes contrôles :
//   · LA CLÉ — clé AUS, la porte refuse : rien ne s'écrit ;
//   · LE DROIT — `darfSchreiben("material", …)` (rôle de l'appelant, sinon celui de la session ; surcharge des
//     Stammdaten de l'appelant, sinon celle que l'app a posée) ;
//   · QUI AGIT A UN NOM — la personne passée, sinon celle de la session ; sans personne, refus ;
//   · LA TRACE — `audit` du module ET `logEreignis` (Verlauf) : « material_name_zugeordnet » /
//     « material_zuordnung_geloest », ancien → nouveau ;
//   · UN NOM, UN ARTICLE — un nom rattaché ailleurs y est retiré (et le Verlauf le dit) ;
//   · LE CHEMIN DE RETOUR — « Zuordnung lösen » retire le nom ; rien d'autre ne bouge.
//  Les mouvements, le stock et le plan ne sont jamais touchés. Le repository fournit ses outils (lecture, écriture, file,
//  garde) : ce fichier ne tire pas le magasin.
// ============================================================
import { lagerZuordnenAn, zuordnungSetzen, zuordnungLoesen, zugeordneteNamen } from "../../lib/hotfixLagerZuordnen1215.js";

export const ZUORDNUNG_AUS = "Zuordnen ist nicht eingeschaltet";
export const ZUORDNUNG_OHNE_RECHT = "Nur die Materialverwaltung darf einen Namen zuordnen";
export const ZUORDNUNG_OHNE_NAME = "Wer ordnet zu? Bitte neu anmelden";
export const ZUORDNUNG_OHNE_ARTIKEL = "Artikel nicht gefunden";
export const ZUORDNUNG_OHNE_PLANNAME = "Kein Name aus der Planung";

const text = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

/**
 *  `namenZuordnungTorBauen({ lesen, schreiben, uid, logEreignis, darf, akteur, fassungWeiter, neuLesen })`
 *   · lesen() → le magasin normalisé ; schreiben(S) → écrit le magasin ;
 *   · darf(rolle, schreibRechte) → bool ; akteur(wer) → la personne ou null ;
 *   · fassungWeiter(alt) → les champs de version de la fiche (verrou optimiste, {} AUS) ;
 *   · neuLesen() → relance la lecture de l'écran (jamais bloquant).
 */
export function namenZuordnungTorBauen(d) {
  const pruefen = ({ rolle, schreibRechte, wer }) => {
    if (!lagerZuordnenAn()) throw new Error(ZUORDNUNG_AUS);
    if (!d.darf(rolle, schreibRechte)) throw new Error(ZUORDNUNG_OHNE_RECHT);
    const mich = d.akteur(wer);
    if (!mich) throw new Error(ZUORDNUNG_OHNE_NAME);
    return mich;
  };
  const weiter = (S, inventar, ids) => inventar.map((a) => (a && ids.includes(a.id) ? { ...a, ...d.fassungWeiter((S.inventar || []).find((x) => x && x.id === a.id)) } : a));
  return {
    /** Les `planNamen` comptent désormais pour `artikelId`. → l'article tel qu'écrit. */
    async namenZuordnen({ planNamen, artikelId, wer = null, rolle, schreibRechte } = {}) {
      const mich = pruefen({ rolle, schreibRechte, wer });
      const namen = [...new Set((Array.isArray(planNamen) ? planNamen : [planNamen]).map(text).filter(Boolean))];
      if (!namen.length) throw new Error(ZUORDNUNG_OHNE_PLANNAME);
      const S = await d.lesen();
      const alt = (S.inventar || []).find((a) => a && a.id === artikelId);
      if (!alt) throw new Error(ZUORDNUNG_OHNE_ARTIKEL);
      const r = zuordnungSetzen(S.inventar, artikelId, namen);
      if (!r || !r.geaendert.length) return alt;
      const ts = new Date().toISOString();
      const inventar = weiter(S, r.inventar, r.geaendert);
      const neu = inventar.find((a) => a && a.id === artikelId);
      const audit = [...(S.audit || []), { id: d.uid(), aktion: "material_name_zugeordnet", zielId: artikelId, artikelId,
        artikel: alt.name, baustelle: null, menge: null, wer: mich, grund: null, ts,
        vorher: { zugeordneteNamen: zugeordneteNamen(alt), anderswo: r.vorher },
        nachher: { zugeordneteNamen: zugeordneteNamen(neu) }, daten: { planNamen: namen } }];
      await d.schreiben({ ...S, inventar, audit });
      await d.logEreignis({ domaene: "material", aktion: "material_name_zugeordnet", akteur: mich, rolle: rolle || null,
        ref: artikelId, vorher: r.vorher.length ? r.vorher.map((v) => `${v.planName} → ${((S.inventar || []).find((a) => a && a.id === v.artikelId) || {}).name || v.artikelId}`).join(", ") : `${namen.join(" / ")} → —`,
        nachher: `${namen.join(" / ")} → ${alt.name}`,
        details: { name: alt.name, planNamen: namen, anderswo: r.vorher } });
      try { d.neuLesen(); } catch { /* hors React */ }
      return neu;
    },

    /** Le nom du plan ne compte plus pour `artikelId`. → l'article tel qu'écrit. */
    async zuordnungLoesen({ planName, artikelId, wer = null, rolle, schreibRechte } = {}) {
      const mich = pruefen({ rolle, schreibRechte, wer });
      if (!text(planName)) throw new Error(ZUORDNUNG_OHNE_PLANNAME);
      const S = await d.lesen();
      const alt = (S.inventar || []).find((a) => a && a.id === artikelId);
      if (!alt) throw new Error(ZUORDNUNG_OHNE_ARTIKEL);
      const r = zuordnungLoesen(S.inventar, artikelId, planName);
      if (!r) return alt;
      const inventar = weiter(S, r.inventar, [artikelId]);
      const neu = inventar.find((a) => a && a.id === artikelId);
      const audit = [...(S.audit || []), { id: d.uid(), aktion: "material_zuordnung_geloest", zielId: artikelId, artikelId,
        artikel: alt.name, baustelle: null, menge: null, wer: mich, grund: null, ts: new Date().toISOString(),
        vorher: { zugeordneteNamen: zugeordneteNamen(alt) }, nachher: { zugeordneteNamen: zugeordneteNamen(neu) },
        daten: { planName: text(planName) } }];
      await d.schreiben({ ...S, inventar, audit });
      await d.logEreignis({ domaene: "material", aktion: "material_zuordnung_geloest", akteur: mich, rolle: rolle || null,
        ref: artikelId, vorher: `${text(planName)} → ${alt.name}`, nachher: `${text(planName)} → —`,
        details: { name: alt.name, planName: text(planName) } });
      try { d.neuLesen(); } catch { /* hors React */ }
      return neu;
    },
  };
}
