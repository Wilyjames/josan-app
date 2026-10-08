// ============================================================
//  08.10.2026 · Wortlaut 507 ② et 452 — LES DOCUMENTS NAISSENT DU PLAN, SANS
//  GESTE, EN PRODUCTION.
//
//  « le system de signature de leistungsnachweis n est pas deployer..les cran
//  n existe pas..pour les templates » puis « il ya pas les ecrans neccessaire
//  pour la signature...ca existe seulement dans la demo..mais pas en
//  production » (Wilfrid, CEO, 08.10.2026, 12 h 55 et 13 h 05).
//
//  LA CAUSE, LUE DANS LE CODE. L'écran de signature (DokumentAnsicht, le
//  lecteur 475, le pad) existe et il est hébergé : la Mappe de la Sakra
//  (« Zur Unterschrift »), le Postfach, la Disposition. Mais il ne s'ouvre
//  que sur un DOCUMENT de la Dokumentenablage. En démonstration, un semis
//  (lib/demo/dokumente.demodata.js) pose un Leistungsnachweis libéré et des
//  Checklisten ; en production, seul un geste manuel de la Disposition
//  (« Vorbereitung anlegen » dans l'onglet Leistungsnachweis, ou l'ouverture
//  de l'écran de la Checkliste) les posait. Personne ne l'avait fait : aucun
//  document, donc aucune ligne « Zur Unterschrift », donc « les écrans
//  n'existent pas ». Le piège connu de la maison : une démo semée cache le
//  geste manquant.
//
//  CE QUE FAIT CE FICHIER. Il dérive du Wochenplan, pour chaque grappe de
//  chantier, le Leistungsnachweis (par `lnwVorbereiten`, le même qui sert
//  l'écran de la Disposition) et la Checkliste (par `checklisteEntwurf`), et
//  les range par la porte idempotente `dokumentAblage.nachfuehren` : rien
//  n'est écrit quand rien n'a changé (`unveraendert`), une version neuve se
//  relie quand le plan a bougé (`neue_version`), et un document signé reste
//  tel quel. L'hôte (App.jsx, profil Disposition) l'appelle à chaque
//  changement du plan, après une courte pause : c'est le « temps réel » de
//  la clause 452, par la porte qui juge le droit et trace au Verlauf.
//
//  CE QU'IL NE FAIT PAS, ET POURQUOI (décision 456, motif écrit). La
//  Baustellenkontrolle n'est pas dérivée ici : une Kontrolle est un contrôle
//  qu'une personne décide de faire un jour donné, sur une étendue qu'elle
//  choisit (`kontrolleVorbereiten` : tage, umfang, vorbereitetVon) ; en
//  poser une par Schicht noierait le Postfach de contrôles que personne n'a
//  décidés. Son écran de préparation reste le geste de la Disposition
//  (KontrolleVorbereiten), et sa signature passe par le même écran de
//  document. Il ne libère (`freigeben`) rien non plus : la libération est la
//  décision du LN-Managers (02.10.2026) ; un brouillon complet se signe sans
//  elle, un brouillon incomplet dit à la Sakra ce qui manque.
//
//  AUCUNE FORME N'EST DEVINÉE : un client sans modèle tranché, une grappe
//  sans Sakra, une grappe à plusieurs A-Nummern sont passés et comptés, pas
//  inventés.
// ============================================================
import { kundeEntscheidung } from "../kunden.js";
import { lnwVorbereiten } from "../lnw.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
import { dokumentEmpfaenger, EMPFANG_GRUND } from "./teilen.js";
import { isoDay } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les motifs écrits au Verlauf par la porte. */
export const PLANFOLGER_GRUND_LN = "Leistungsnachweis aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";
export const PLANFOLGER_GRUND_CKL = "Checkliste aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";

/** La pause après le dernier changement du plan avant de dériver, en ms. */
export const PLANFOLGER_PAUSE_MS = 2000;

/** Les Einsätze d'un bund, la date en ISO (comme l'écran de la Disposition). */
export function einsaetzeIso(bund) {
  return (bund && Array.isArray(bund.einsaetze) ? bund.einsaetze : []).map((e) => ({
    ...e, datum: e && e.datum instanceof Date ? isoDay(e.datum) : txt(e && e.datum),
  }));
}

/** Ce que le plan DÉRIVE pour une grappe, sans rien écrire : les brouillons
 *  du Leistungsnachweis (un par période) et de la Checkliste, ou la raison
 *  pour laquelle il n'y en a pas. Pur : un banc le mesure sans magasin. */
export function planAbleiten(data, gruppe) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : [];
  const sd = data && data.stammdaten ? data.stammdaten : null;
  const out = { ln: [], checkliste: null, uebersprungen: [] };
  if (!gruppe) return out;
  const bund = postfachDerGruppe(weeks, gruppe);
  const kaesten = gruppenKaesten(weeks, gruppe);
  const schluessel = kaesten.map((x) => x && x.kasten && x.kasten.key).filter(Boolean);
  out.baustellen = schluessel;
  if (!bund || !schluessel.length) { out.uebersprungen.push("kein_kasten"); return out; }
  // ---- le Leistungsnachweis : client tranché, une Sakra sur les Schichten
  const k = kundeEntscheidung(sd, gruppe.kunde || "");
  if (!k || !k.geregelt || k.refus || !k.kunde) out.uebersprungen.push("kunde_nicht_geregelt");
  else {
    const einsaetze = einsaetzeIso(bund);
    const empfaenger = dokumentEmpfaenger(einsaetze, sd);
    if (!empfaenger.some((p) => p.grund === EMPFANG_GRUND.SAKRA)) out.uebersprungen.push("keine_sakra");
    else {
      const r = lnwVorbereiten({
        kunde: k.kunde, einsaetze, baustelleKey: schluessel[0],
        kopf: { auftraggeber: gruppe.kunde || "", baustelle: gruppe.baustelle || "" },
      });
      if (r && r.refus) out.uebersprungen.push("lnw_" + (r.refus.code || "refus"));
      for (const v of (r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen : [])) {
        if (v && v.entwurf) out.ln.push({ periode: v.periode || null, entwurf: v.entwurf });
      }
    }
  }
  // ---- la Checkliste : UNE A-Nummer par fiche (Wortlaut 246)
  if ((bund.anrs || []).length === 1) out.checkliste = checklisteEntwurf(bund, { akte: null });
  else out.uebersprungen.push("checkliste_anr_" + (bund.anrs || []).length);
  return out;
}

/**
 *  Dérive et RANGE, par la porte. Rend le compte de ce qui s'est passé.
 *    data    { weeks, stammdaten }
 *    ablage  la porte (dokumentAblage ou une doublure) : `nachfuehren`
 *    von     l'acteur écrit au Verlauf
 */
export async function planFolgen(data, { ablage, von = "Disposition" } = {}) {
  const bilanz = { grappen: 0, ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] },
    checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [] };
  if (!ablage || typeof ablage.nachfuehren !== "function") return { ...bilanz, nichtGemessen: true };
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks || !weeks.length) return { ...bilanz, nichtGemessen: true };
  const zaehle = (ziel, r, was) => {
    if (!r || r.refus) { ziel.refus.push({ was, code: r && r.refus ? r.refus.code || "refus" : "keine_antwort" }); return; }
    if (r.art === "unveraendert") ziel.unveraendert += 1;
    else if (r.art === "neue_version") ziel.neue_version.push(r.dokument ? r.dokument.id : was);
    else ziel.angelegt.push(r.dokument ? r.dokument.id : was);
  };
  for (const gruppe of checklisteGrappen({ weeks })) {
    bilanz.grappen += 1;
    const ab = planAbleiten(data, gruppe);
    for (const u of ab.uebersprungen) bilanz.uebersprungen.push(`${gruppe.baustelle || "?"}: ${u}`);
    for (const v of ab.ln) {
      let r;
      try { r = await ablage.nachfuehren({ ...v.entwurf, baustellen: ab.baustellen, von, grund: PLANFOLGER_GRUND_LN }); }
      catch (e) { r = { refus: { code: "fehler", text: String(e && e.message || e) } }; }
      zaehle(bilanz.ln, r, gruppe.baustelle || "?");
    }
    if (ab.checkliste) {
      const e = ab.checkliste;
      let r;
      try {
        r = await ablage.nachfuehren({
          vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte || null, anr: e.anr || null,
          baustelle: e.baustelle || null, zeitraum: e.zeitraum || null, felder: e.felder || null,
          tabellen: e.tabellen || null, zuErgaenzen: e.zuErgaenzen || null,
          baustellen: ab.baustellen, von, grund: PLANFOLGER_GRUND_CKL,
        });
      } catch (err) { r = { refus: { code: "fehler", text: String(err && err.message || err) } }; }
      zaehle(bilanz.checkliste, r, gruppe.baustelle || "?");
    }
  }
  return bilanz;
}

/** Une phrase pour le toast quand quelque chose est NÉ (pas pour une
 *  version qui se relie en silence) ; `null` quand rien n'est né. */
export function planFolgerSatz(bilanz) {
  if (!bilanz || bilanz.nichtGemessen) return null;
  const ln = bilanz.ln.angelegt.length, ckl = bilanz.checkliste.angelegt.length;
  if (!ln && !ckl) return null;
  const teile = [];
  if (ln) teile.push(`${ln} Leistungsnachweis(e)`);
  if (ckl) teile.push(`${ckl} Checkliste(n)`);
  return teile.join(" · ");
}
