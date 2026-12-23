// ============================================================
//  V2 · ANSCHLUSS (plan 1217, fenêtre V2-RACCORD) · lesen.js — LE LECTEUR UNIQUE DES DONNÉES RÉELLES (concept 16.7).
//  Reçoit l'état que l'app a DÉJÀ chargé (aucun appel réseau, aucune écriture, aucune horloge) et le rend au format du
//  kern (CONTRAT §2), pour TOUS les moteurs V2 à la fois :
//   · `eingabe` : l'entrée du moteur Personal (bedarfe, zuteilungen, ressourcen, quellen, pflichtQuellen) — la forme de
//     ansicht/tranche172.js `eingabe()` ; câblage de R-B (personal/lesen/quellen.js `personalEingabeAusApp`) ;
//   · `welt` : l'état complet des moteurs szenario/ziel/resilienz — la forme de ansicht/kriseWelt.js (engagements,
//     personal, fahrzeug, betten, material, buero) ; Fuhrpark et Material par les lecteurs de R-C ;
//   · `katalog` : les lignes du Zwilling-Katalog (autonomie, T-D) telles que le serveur les a rendues ;
//   · `stand` : pour CHAQUE source du registre (quellen.js) : « gelesen » | « nicht gelesen », sa version et la raison ;
//   · `basis` : les versions lues, pour savoir quand recalculer (16.8, neuberechnen.js).
//  Une source absente (null/undefined), illisible, ou dont le juge/outil manque est « nicht gelesen » : jamais un vide.
//  Les juges de la maison (`richter`) et les outils des métiers (`werkzeuge`) sont INJECTÉS (leurs modules chargent la
//  paie ou supabase) : ce dossier n'importe ni woche.js, ni lohn*, ni vertretungQuelle.js, ni supabase.
//  Aucun nom ne sort : les personnes gardent l'identifiant de R-B. `kopie: true`, `schreibt: false`.
//  PUR.
// ============================================================
import { personalEingabeAusApp, RUHE_MINUTEN } from "../personal/lesen/quellen.js";
import { wocheEntpacken } from "../ziel/lesen/wocheEntpacken.js";
import { fahrzeugeAusApp } from "../ressourcen/lesen/fahrzeugeLesen.js";
import { tuevJeTag, tuevJeTagAn } from "../ressourcen/tuevJeTag1223.js";   // fix:v2_tuev_je_tag_1223 (AUS : la sortie d'avant)
import { materialAusApp } from "../ressourcen/lesen/materialLesen.js";
import { werkzeugeNehmen } from "../ressourcen/lesen/werkzeuge.js";
import { berlinMinuten, istIsoTag, plusTage, tagVon } from "../kern/zeit.js";
import { QUELLEN, pflichtQuellen } from "./quellen.js";
import { fingerabdruck } from "./fingerabdruck.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => Array.isArray(x);
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Le Fuhrpark tel que l'app le stocke (state:fuhrpark) : on accepte l'objet entier ou les listes séparées. */
function fuhrparkTeilen(app) {
  const fp = objekt(app.fuhrpark) ? app.fuhrpark : null;
  return {
    fahrzeuge: app.fahrzeuge !== undefined ? app.fahrzeuge : fp && liste(fp.fahrzeuge) ? fp.fahrzeuge : null,
    zuordnungen: app.fahrzeugZuordnungen !== undefined ? app.fahrzeugZuordnungen : fp && liste(fp.zuordnungen) ? fp.zuordnungen : null,
  };
}

/** Le Material tel que l'app le stocke (state:material) : objet entier ou listes séparées. */
function materialTeilen(app) {
  const m = objekt(app.material) ? app.material : null;
  return {
    inventar: app.inventar !== undefined ? app.inventar : m && liste(m.inventar) ? m.inventar : null,
    bewegungen: app.bewegungen !== undefined ? app.bewegungen : m && liste(m.bewegungen) ? m.bewegungen : null,
  };
}

/**
 * @param app  l'état DÉJÀ chargé : { weeks, sd, qualis, antraege, schulungen, maDokumente, dokumentTypen, verf,
 *             bestaetigungen, fuhrpark | (fahrzeuge, fahrzeugZuordnungen), fuehrerscheine, unterkuenfte, material | (inventar, bewegungen),
 *             vertretungsplan, katalog, versionen?: { [Quelle]: version } } — null/absent = non lu
 * @param opt  { von, bis : « AAAA-MM-JJ » (l'horizon), richter, werkzeuge, abdeckungAn, domaenen?,
 *             nurAppSperre (LOT 4g, défaut true : n'exclut que ce que l'app dit gesperrt), serverSperreAn (plan.sperre_serveur) }
 */
export function anschlussLesen(app = {}, { von = "", bis = "", richter = {}, werkzeuge = null, abdeckungAn = false, domaenen = null, nurAppSperre = true, serverSperreAn = false } = {}) {
  const a = objekt(app) ? app : {};
  const w = werkzeugeNehmen(werkzeuge);
  const r = objekt(richter) ? richter : {};
  const fn = (k) => typeof r[k] === "function";

  // ① Wochenplan → Personal (R-B), semaines compactées décodées sans woche.js
  const weeks = liste(a.weeks) ? a.weeks.map(wocheEntpacken).filter(Boolean) : null;
  const wochenplanLesbar = !!weeks && (a.weeks.length === 0 || weeks.length > 0);
  const pe = personalEingabeAusApp({
    weeks: wochenplanLesbar ? weeks : null, sd: objekt(a.sd) ? a.sd : null, qualis: liste(a.qualis) ? a.qualis : null,
    antraege: liste(a.antraege) ? a.antraege : null, schulungen: liste(a.schulungen) ? a.schulungen : null,
    maDokumente: liste(a.maDokumente) ? a.maDokumente : null, dokumentTypen: liste(a.dokumentTypen) ? a.dokumentTypen : null,
    verf: objekt(a.verf) ? a.verf : null, von, bis, richter: r, abdeckungAn: abdeckungAn === true,
    nurAppSperre: nurAppSperre !== false, serverSperreAn: serverSperreAn === true, bestaetigungen: objekt(a.bestaetigungen) ? a.bestaetigungen : null,
  });

  // ② Fuhrpark (R-C) : contrôle TÜV à la fin de l'horizon (jamais l'horloge du navigateur)
  const fp = fuhrparkTeilen(a);
  const horizontEnde = istIsoTag(bis) ? berlinMinuten(plusTage(bis, 1), "00:00")
    : pe.bedarfe.length ? Math.max(...pe.bedarfe.map((b) => b.segment.bis)) : null;
  const fzLesbar = liste(fp.fahrzeuge) && horizontEnde != null;
  const fz = fzLesbar ? fahrzeugeAusApp({ fahrzeuge: fp.fahrzeuge, zuordnungen: liste(fp.zuordnungen) ? fp.zuordnungen : [], pruefBis: horizontEnde }, w) : null;
  if (fz && tuevJeTagAn()) fz.ressourcen = tuevJeTag(fz.ressourcen, { fahrzeuge: fp.fahrzeuge, von: istIsoTag(von) ? von : pe.bedarfe.length ? tagVon(Math.min(...pe.bedarfe.map((b) => b.segment.von))) : "", pruefBis: horizontEnde }, w.fahrzeugNutzungssperre);

  // ③ Material (R-C)
  const mt = materialTeilen(a);
  const mtLesbar = liste(mt.inventar) && liste(mt.bewegungen);
  const mat = mtLesbar ? materialAusApp({ inventar: mt.inventar, bewegungen: mt.bewegungen, weeks: weeks || [] }, w) : null;

  // ④ l'état de lecture de chaque source du registre
  const daten = {
    Wochenplan: wochenplanLesbar ? a.weeks : null,
    Stammdaten: objekt(a.sd) && liste(a.sd.mitarbeiter) ? a.sd.mitarbeiter.map((m) => ({ id: m && m.id, kuerzel: m && m.kuerzel })) : null,
    Qualifikationen: liste(a.qualis) && fn("qualifikationFuer") ? a.qualis : null,
    "Mitarbeiter-Dokumente": liste(a.maDokumente) && liste(a.dokumentTypen) && fn("maPlanbar") ? [a.maDokumente, a.dokumentTypen] : null,
    Abwesenheiten: liste(a.antraege) && fn("abwesenheitAm") ? a.antraege : null,
    Schulungen: liste(a.schulungen) && fn("schulungAm") ? a.schulungen : null,
    "Verfügbarkeit": objekt(a.verf) ? a.verf : null,
    Fahrzeuge: fzLesbar ? fp.fahrzeuge : null,
    "Fahrzeug-Zuordnungen": liste(fp.zuordnungen) ? fp.zuordnungen : null,
    "Führerscheine": objekt(a.fuehrerscheine) && w.fuehrerscheinStatus ? a.fuehrerscheine : null,
    "Unterkünfte": liste(a.unterkuenfte) ? a.unterkuenfte : null,
    Material: mtLesbar ? mt.inventar : null,
    "Material-Bewegungen": mtLesbar ? mt.bewegungen : null,
    Vertretungsplan: objekt(a.vertretungsplan) ? a.vertretungsplan : null,
    "Zwilling-Katalog": objekt(a.katalog) && liste(a.katalog.zeilen) ? a.katalog.zeilen : liste(a.katalog) ? a.katalog : null,
  };
  const grund = {
    Qualifikationen: liste(a.qualis) && !fn("qualifikationFuer") ? "Richter qualifikationFuer fehlt" : null,
    "Mitarbeiter-Dokumente": liste(a.maDokumente) && !fn("maPlanbar") ? "Richter maPlanbar fehlt" : null,
    Abwesenheiten: liste(a.antraege) && !fn("abwesenheitAm") ? "Richter abwesenheitAm fehlt" : null,
    Schulungen: liste(a.schulungen) && !fn("schulungAm") ? "Richter schulungAm fehlt" : null,
    Fahrzeuge: liste(fp.fahrzeuge) && horizontEnde == null ? "kein Zeitraum (von/bis) für die TÜV-Prüfung" : null,
    "Führerscheine": objekt(a.fuehrerscheine) && !w.fuehrerscheinStatus ? "Werkzeug fuehrerscheinStatus fehlt" : null,
    Wochenplan: liste(a.weeks) && !wochenplanLesbar ? "Wochen nicht lesbar" : null,
  };
  const versionen = objekt(a.versionen) ? a.versionen : {};
  const stand = QUELLEN.map((q) => {
    const gelesen = daten[q.name] != null;
    return {
      quelle: q.name, stand: gelesen ? "gelesen" : "nicht gelesen", herkunft: q.herkunft, lot: q.lot,
      version: gelesen ? (versionen[q.name] != null ? String(versionen[q.name]) : fingerabdruck(daten[q.name])) : null,
      grund: gelesen ? null : grund[q.name] || "nicht geladen",
    };
  });
  const quellen = Object.fromEntries(stand.map((s) => [s.quelle, s.stand]));
  const pflicht = pflichtQuellen(domaenen || undefined);
  const personalPflicht = pflichtQuellen(["personal"]);
  const pick = (namen) => Object.fromEntries(namen.map((n) => [n, quellen[n]]));

  const engagements = pe.bedarfe.map((b) => ({ engagementId: b.engagementId, baustelle: b.baustelle, segment: { ...b.segment }, posten: b.posten.map((p) => ({ ...p })), ...(b.teilbar === true ? { teilbar: true } : {}) }));
  return {
    eingabe: {
      bedarfe: pe.bedarfe, zuteilungen: pe.zuteilungen, ressourcen: pe.ressourcen,
      quellen: pick(personalPflicht.concat(["Mitarbeiter-Dokumente", "Schulungen", "Verfügbarkeit"])),
      pflichtQuellen: personalPflicht, regeln: { ruheMinuten: RUHE_MINUTEN }, hinweise: pe.hinweise,
    },
    welt: {
      engagements,
      // un domaine non lu reste PRÉSENT avec ses données à null : ses moteurs disent « nicht gelesen », jamais « rien à faire »
      personal: { ressourcen: pe.ressourcen, zuteilungen: pe.zuteilungen, quellen: pick(personalPflicht), regeln: { ruheMinuten: RUHE_MINUTEN } },
      fahrzeug: { fahrzeuge: fz ? fz.ressourcen : null, belegt: fz ? fz.belegt : [], quellen: pick(["Fahrzeuge", "Fahrzeug-Zuordnungen", "Führerscheine"]) },
      betten: { unterkuenfte: quellen["Unterkünfte"] === "gelesen" ? a.unterkuenfte : null, werkzeuge: { suchLinks: w.suchLinks || null, suchFiche: w.suchFiche || null }, quellen: pick(["Unterkünfte"]) },
      material: { artikel: mat ? mat.artikel : null, reservierungen: mat ? mat.reservierungen : [], quellen: pick(["Material", "Material-Bewegungen"]) },
      buero: { plan: quellen.Vertretungsplan === "gelesen" ? a.vertretungsplan : null, quellen: pick(["Vertretungsplan"]) },
    },
    ...(pe.bestaetigt ? { bestaetigt: pe.bestaetigt } : {}),   // { ja, soll } je Schicht (Glied 3 der Kette)
    katalog: { zeilen: daten["Zwilling-Katalog"], quellen: pick(["Zwilling-Katalog"]) },
    stand, quellen, pflichtQuellen: pflicht,
    fehlend: pflicht.filter((n) => quellen[n] !== "gelesen"),
    basis: { von: txt(von), bis: txt(bis), versionen: Object.fromEntries(stand.map((s) => [s.quelle, s.version])) },
    kopie: true, schreibt: false,
  };
}
