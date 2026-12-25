// ============================================================
//  V2 · R-B · lecteur du PERSONNEL (lecture seule) → Ressource[] typ "person" (CONTRAT §2).
//  Il ne réécrit AUCUN juge : il APPELLE ceux de la maison, jour par jour. Ils sont INJECTÉS (`richter`) et jamais
//  importés : leurs modules (planungsAssistent, einsatzsteuerung/logic, verwaltung/logic, hotfixAbdeckung1214)
//  chargent lib/lohn.js, et la paie ne se lit pas ici (décision REPRISE du 16.12). L'écran qui appellera ce lecteur
//  les tient déjà chargés ; un juge absent = sa source « nicht gelesen », jamais une autorisation.
//   · `qualifikationFuer(qualis, name, code, date, maId)` → ja / unbekannt (gültig) · abgelaufen · fehlt · ungelesen (offen) ;
//   · sous `hotfix:abdeckung_1214` (`abdeckungAn`) : `scheinLage(qualis, ma, maId, code, date, iso, docs, typen)` à sa
//     place → « offen » = à confirmer (la Prüfung au dossier vaut le Schein) ;
//   · `maPlanbar(docs, typen, [code], date, sd, { maId })` (dossier personnel) : planbar → rien ; refus → `gesperrt`,
//     sauf sous la clé si `nurNichtGeprueft(urteil)` (« wird geprüft ») → `offen`. Le motif du refus n'est PAS gardé ;
//   · `abwesenheitAm({antraege}, ma, iso)` et `schulungAm({schulungen}, ma, iso)` : SEULE l'existence compte →
//     `sperren` ; l'objet rendu (type, motif) est jeté sans être lu ;
//   · `state:verf` : « nein » → `nein` ; vide ou non lu → `unsicher` (machbarkeit : « ni oui ni non »).
//  Aucune donnée de paie, aucun taux, aucun motif.
//  LOT 4g (ordre de la Chefin, 18.12) — `nurAppSperre` : « on ne propose pas SI ET SEULEMENT SI l'app dit gesperrt ».
//   · le titre périmé / absent / non contrôlé n'exclut plus : la fonction reste ouverte (« offen », à confirmer) et le
//     segment est aussi noté `abgelaufen` ou `fehlt` (remarque du moteur, jamais un refus) ;
//   · `maPlanbar` (le verdict de l'app, avec les réglages de `sd` : régime, Prüfung, Stichtag, streng) est consulté
//     MÊME pour un titre périmé ou absent : refus → `gesperrt` (seule exclusion de pièce) ;
//   · `serverSperreAn` (plan.sperre_serveur) : la liste du serveur `ma.gesperrteFunktionen` ferme aussi
//     (`richter.serverGesperrt(ma, code)`), tous les jours — c'est elle que le serveur oppose à l'écriture du plan.
//  Sans `nurAppSperre` : la règle d'avant, bit pour bit.
// ============================================================
import { tagSegment } from "../../kern/index.js";
import { personSchluessel } from "./planLesen.js";

const fn = (f) => typeof f === "function";
const tagSeg = (iso) => { try { const s = tagSegment(iso); return { von: s.von, bis: s.bis }; } catch { return null; } };

/**
 * @param {object} a
 * @param {Array|null} a.mitarbeiter   `sd.mitarbeiter` ; null = non lu
 * @param {object|null} a.sd           Stammdaten entières (réglages passés à `maPlanbar`)
 * @param {Array|null} a.qualis, a.antraege, a.schulungen, a.maDokumente, a.dokumentTypen ; null = non lu
 * @param {object|null} a.verf         `state:verf` ; null = non lu
 * @param {string[]} a.tage            « AAAA-MM-JJ » à juger (fenêtre étendue, ch. 7.2 ②)
 * @param {string[]} a.funktionen      codes demandés
 * @param {object} a.richter           { qualifikationFuer, scheinLage, maPlanbar, nurNichtGeprueft, abwesenheitAm, schulungAm }
 * @param {boolean} a.abdeckungAn      la clé `hotfix:abdeckung_1214`, lue par l'appelant
 */
export function personenLesen({
  mitarbeiter = null, sd = null, qualis = null, antraege = null, schulungen = null, maDokumente = null, dokumentTypen = null,
  verf = null, tage = [], funktionen = [], richter = {}, abdeckungAn = false, nurAppSperre = false, serverSperreAn = false,
} = {}) {
  const r = richter || {};
  const qualiLesbar = Array.isArray(qualis) && fn(r.qualifikationFuer);
  const docsLesbar = Array.isArray(maDokumente) && Array.isArray(dokumentTypen) && fn(r.maPlanbar);
  const schein = abdeckungAn && fn(r.scheinLage) ? "scheinLage" : "qualifikationFuer";
  const quellen = {
    Stammdaten: Array.isArray(mitarbeiter) ? "gelesen" : "nicht gelesen",
    Qualifikationen: qualiLesbar ? "gelesen" : "nicht gelesen",
    "Mitarbeiter-Dokumente": docsLesbar ? "gelesen" : "nicht gelesen",
    Abwesenheiten: Array.isArray(antraege) && fn(r.abwesenheitAm) ? "gelesen" : "nicht gelesen",
    Schulungen: Array.isArray(schulungen) && fn(r.schulungAm) ? "gelesen" : "nicht gelesen",
    "Verfügbarkeit": verf && typeof verf === "object" ? "gelesen" : "nicht gelesen",
  };
  const docsJe = new Map();
  if (docsLesbar) for (const d of maDokumente) { if (!d || d.deletedAt || !d.mitarbeiterId) continue; const k = String(d.mitarbeiterId); (docsJe.get(k) || docsJe.set(k, []).get(k)).push(d); }
  const tagListe = (Array.isArray(tage) ? tage : []).map((t) => [t, tagSeg(t)]).filter(([, s]) => s);
  const ressourcen = [];
  for (const ma of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!ma || (!ma.id && !ma.name)) continue;
    const maId = ma.id ? String(ma.id) : "";
    const docs = docsJe.get(maId) || [];   // dossier LU : sans pièce = lu et vide (comme machbarkeit)
    const sperren = [], nein = [], unsicher = [];
    const fk = qualiLesbar ? {} : null;
    for (const [iso, s] of tagListe) {
      const abw = quellen.Abwesenheiten === "gelesen" ? !!r.abwesenheitAm({ antraege }, ma, iso) : false;
      const sch = quellen.Schulungen === "gelesen" ? !!r.schulungAm({ schulungen }, ma, iso) : false;
      if (abw || sch) sperren.push({ ...s });
      if (quellen["Verfügbarkeit"] === "gelesen") {
        const v = verf[maId] && typeof verf[maId] === "object" ? String(verf[maId][iso] || "").trim() : "";
        if (v === "nein") nein.push({ ...s }); else if (v !== "ja") unsicher.push({ ...s });
      } else unsicher.push({ ...s });
      if (!fk) continue;
      const [y, m, d] = iso.split("-").map(Number);
      const datum = new Date(y, m - 1, d, 12);
      for (const c of funktionen) {
        const e = fk[c] || (fk[c] = { gueltig: [], offen: [], abgelaufen: [], gesperrt: [] });
        const q = schein === "scheinLage" ? r.scheinLage(qualis, ma, maId, c, datum, iso, docs, dokumentTypen) : r.qualifikationFuer(qualis, ma.name, c, datum, maId);
        let lage = q === "ja" || q === "unbekannt" ? "gueltig" : q === "abgelaufen" ? "abgelaufen" : q === "ungelesen" || q === "offen" ? "offen" : "fehlt";
        if (nurAppSperre && docsLesbar && (q === "offen" || q === "fehlt")) (e.ohneTitel || (e.ohneTitel = [])).push({ ...s });   // 25.12. (JUMEAU-1) : aucun titre ce jour-là, dossier lu ; avec la fonction pas inscrite non plus, simkern/ohneFunktion1225.js ne propose pas cette personne
        if (nurAppSperre) {
          if (!e.fehlt) e.fehlt = [];
          if (lage === "fehlt" && fn(r.traegtFunktion) && r.traegtFunktion(ma, c)) e.mitFunktion = true;   // 23.12. : la fonction est inscrite, seul le papier manque
          if (lage === "abgelaufen" || lage === "fehlt") { e[lage].push({ ...s }); lage = "offen"; }
          else if (q === "offen" && docsLesbar && fn(r.nichtsErfasst) && r.nichtsErfasst(docs, dokumentTypen, c)) e.fehlt.push({ ...s });   // couverture « offen » sans aucune pièce : la remarque dit le fait (clé lue par le juge)
          if (serverSperreAn && fn(r.serverGesperrt) && r.serverGesperrt(ma, c)) lage = "gesperrt";
        }
        if (docsLesbar && lage !== "fehlt" && lage !== "abgelaufen" && lage !== "gesperrt") {
          const u = r.maPlanbar(docs, dokumentTypen, [c], datum, sd, { maId });
          if (!(u && u.planbar)) {
            if (abdeckungAn && fn(r.nurNichtGeprueft) && r.nurNichtGeprueft(u)) lage = "offen";
            else lage = "gesperrt";
          }
        }
        if (lage !== "fehlt") e[lage].push({ ...s });
      }
    }
    ressourcen.push({
      typ: "person", id: personSchluessel(ma.id, ma.name), verfuegbar: [],
      eigenschaften: { funktionen: fk, sperren, nein, unsicher, anzeige: ma.kuerzel || personSchluessel(ma.id, ma.name) },
    });
  }
  return { ressourcen, quellen };
}
