// ============================================================
//  V2 · R-B · lecteur du PERSONNEL (lecture seule) → Ressource[] typ "person" (CONTRAT §2).
//  Il ne réécrit AUCUN juge : il APPELLE ceux de la maison, injectés (`richter`), jour par jour :
//   · `qualifikationFuer(qualis, name, code, date, maId)` (planungsAssistent) : « ja »/« unbekannt » → gültig ce jour ;
//     « abgelaufen » → abgelaufen ; « fehlt » → rien ; « ungelesen » → registre non lu ;
//   · `abwesenheitAm({antraege}, ma, iso)` et `schulungAm({schulungen}, ma, iso)` (einsatzsteuerung) : SEULE
//     l'existence compte → `sperren` ; l'objet rendu (type, motif) est jeté sans être lu ;
//   · `state:verf` : « nein » → `nein` ; vide ou non lu → `unsicher` (machbarkeit : « ni oui ni non »).
//  Aucune donnée de paie, aucun taux, aucun motif.
// ============================================================
import { tagSegment } from "./zeit.js";
import { personSchluessel } from "./planLesen.js";

/**
 * @param {object} a
 * @param {Array|null} a.mitarbeiter  Stammdaten (`sd.mitarbeiter`) ; null = non lu
 * @param {Array|null} a.qualis, a.antraege, a.schulungen ; null = non lu
 * @param {object|null} a.verf        `state:verf` ; null = non lu
 * @param {string[]} a.tage           « AAAA-MM-JJ » à juger (la fenêtre étendue, ch. 7.2 ②)
 * @param {string[]} a.funktionen     codes demandés
 * @param {object} a.richter          { qualifikationFuer, abwesenheitAm, schulungAm }
 */
export function personenLesen({ mitarbeiter = null, qualis = null, antraege = null, schulungen = null, verf = null, tage = [], funktionen = [], richter = {} } = {}) {
  const quellen = {
    Stammdaten: Array.isArray(mitarbeiter) ? "gelesen" : "nicht gelesen",
    Qualifikationen: Array.isArray(qualis) ? "gelesen" : "nicht gelesen",
    Abwesenheiten: Array.isArray(antraege) ? "gelesen" : "nicht gelesen",
    Schulungen: Array.isArray(schulungen) ? "gelesen" : "nicht gelesen",
    "Verfügbarkeit": verf && typeof verf === "object" ? "gelesen" : "nicht gelesen",
  };
  const ressourcen = [];
  const tagSeg = new Map(tage.map((t) => [t, tagSegment(t)]).filter(([, s]) => s));
  for (const ma of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!ma || (!ma.id && !ma.name)) continue;
    const sperren = [], nein = [], unsicher = [];
    const fk = Array.isArray(qualis) && typeof richter.qualifikationFuer === "function" ? {} : null;
    for (const [iso, seg] of tagSeg) {
      const s = { von: seg.von, bis: seg.bis };
      const abw = Array.isArray(antraege) && typeof richter.abwesenheitAm === "function" ? !!richter.abwesenheitAm({ antraege }, ma, iso) : false;
      const sch = Array.isArray(schulungen) && typeof richter.schulungAm === "function" ? !!richter.schulungAm({ schulungen }, ma, iso) : false;
      if (abw || sch) sperren.push(s);
      if (verf && typeof verf === "object") {
        const v = verf[ma.id] && typeof verf[ma.id] === "object" ? String(verf[ma.id][iso] || "").trim() : "";
        if (v === "nein") nein.push(s); else if (v !== "ja") unsicher.push(s);
      } else unsicher.push(s);
      if (fk) {
        const [y, m, d] = iso.split("-").map(Number);
        for (const c of funktionen) {
          const q = richter.qualifikationFuer(qualis, ma.name, c, new Date(y, m - 1, d, 12), ma.id || "");
          const e = fk[c] || (fk[c] = { gueltig: [], offen: [], abgelaufen: [] });
          if (q === "ja" || q === "unbekannt") e.gueltig.push(s);
          else if (q === "abgelaufen") e.abgelaufen.push(s);
          else if (q === "ungelesen") e.offen.push(s);
        }
      }
    }
    ressourcen.push({
      typ: "person", id: personSchluessel(ma.id, ma.name), verfuegbar: [],
      eigenschaften: { funktionen: fk, sperren, nein, unsicher, anzeige: ma.kuerzel || personSchluessel(ma.id, ma.name) },
    });
  }
  return { ressourcen, quellen };
}
