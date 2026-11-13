// ============================================================
//  Bloc 7 (mission 48) — LE CYCLE DE CONTRÔLE DE LA PRÉSENCE RÉELLE.
//
//  « Le planning ne doit pas être automatiquement considéré comme la
//    réalité. » Le comparatif Plan ⇄ Réalité existe (praesenzVergleich,
//  modules/ln/klaerung.js) ; ICI vit ce qui manquait :
//   · le STATUT de contrôle par Schicht (les six états suggérés) ;
//   · la décision de l'Einsatzleiter — « valider la situation finale ;
//     clôturer le contrôle » — stockée, horodatée, tracée.
//
//  Magasin : state:elkontrolle = { `${tag}|${bi}|${d}`:
//    { status: 'bestaetigt'|'abgeschlossen', wer, ts, bemerkung } }
//  Clés pipe `tag|bi|d` — la cascade Baustelle les réindexe comme
//  state:ln (remapMap), une entrée ne glisse jamais vers un autre Kasten.
// ============================================================
import { tagGeplant } from "../../lib/tagMarken.js"; import { heuteIso } from "../../lib/dates.js";
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js"; import { zeitAnders } from "./differenz.js";   // MOD-DF-1111 ① : « 7:00 » et « 07:00 » sont la même heure
import { statusWirkung } from "../../lib/lohn.js";
import { korrekturKontext } from "./repository.js";
import { autorAnzeige } from "../anschlaege/autorAnzeige.js"; import { schalterAn } from "../../data/backendFlag.js";   // FAUTE-A2-partiels-27 (13.11) : interrupteur en fin de fichier (les numéros de ce fichier sont cités)

export const KONTROLLE_KEY = "state:elkontrolle";
export const KONTROLLE_QK = ["elkontrolle"];
export const kontrollKey = (tag, bi, d) => `${tag}|${bi}|${d}`;

// Les six états suggérés par la mission — dérivés des faits, jamais saisis
// à la main (sauf les deux derniers, qui SONT la décision de l'Einsatzleiter).
export const KONTROLL_STATUS = [
  "noch nicht gemeldet",
  "vom SAKRA gemeldet",
  "Abweichung gemeldet",
  "in Klärung",
  "vom Einsatzleiter bestätigt",
  "abgeschlossen",
];

/** Écart d'une personne entre plan et réalité (fonde « Abweichung gemeldet »). */
const hatAbweichung = (p) =>
  !!(p.nichtDurchgefuehrt || p.anwesend === "abwesend" || p.ersatz
    || (p.real && ((p.real.von && zeitAnders(p.real.von, (p.geplant || {}).von))
      || (p.real.bis && zeitAnders(p.real.bis, (p.geplant || {}).bis)))));

/** Le statut de contrôle d'UN groupe (Kasten-jour) de praesenzVergleich.
 *  `klaerungen` : les Klärungen de CE ref ; `elk` : l'entrée state:elkontrolle. */
export function kontrollStatus(gruppe, { klaerungen = [], elk = null } = {}) {
  if (elk && elk.status === "abgeschlossen") return "abgeschlossen";
  if (elk && elk.status === "bestaetigt") return elk.rolle && elk.rolle !== "einsatzleiter" ? "bestätigt" : "vom Einsatzleiter bestätigt";   // P051-F2 : le statut ne nomme pas l’Einsatzleiter quand ce n’est pas lui
  if ((klaerungen || []).some((k) => k.status !== "abgeschlossen")) return "in Klärung";
  const personen = (gruppe && gruppe.personen) || [];
  const gemeldet = personen.some((p) => p.anwesend || p.real);
  if (gemeldet && personen.some(hatAbweichung)) return "Abweichung gemeldet";
  if (gemeldet) return "vom SAKRA gemeldet";
  return "noch nicht gemeldet";
}

// ============================================================
//  05.09.2026 · S04 « Ist-Zeiten unter dem Regen », PASSAGE DE
//  CONFIRMATION — L'ÉCRAN VIDE AFFIRMAIT UNE CHOSE FAUSSE.
//
//  MESURÉ À L'ÉCRAN (confirmation voie2, puis KONF2). Le Kasten
//  `BS-KETTE-NORD` existe en KW37, son Donnerstag porte un horaire
//  (13:00–23:00, persistant après F5, vérifié), et ses quatre postes sont
//  restés SANS NOM : la porte du plan les a refusés un par un — « ⛔ Marek
//  Nowak kann nicht eingeplant werden — Bahnarzt-Untersuchung (fehlt),
//  Ausbildungs- & FIT-Zertifikate (fehlt), Aufenthaltstitel (fehlt),
//  Arbeitserlaubnis (fehlt), Prüfungsschein (fehlt), Psychologische
//  Untersuchung (fehlt) ». Cette porte est JUSTE : décision 13 du 05.09
//  garde `auch_fehlend`, « un dossier incomplet bloque planification et
//  paie ». Rien à corriger là.
//
//  Ce qui était faux, c'est la SUITE. La Präsenz-Kontrolle de cette
//  semaine-là affichait « 0 .pkx-card, aucune, quel que soit le jour »
//  (mesure) et, à leur place, UNE PHRASE : « Keine zählenden Schichten in
//  dieser Woche. » — alors que la semaine porte une Schicht comptante, avec
//  son horaire et ses quatre postes. L'Einsatzleitung lit « il n'y a rien à
//  contrôler » là où la vérité est « il y a une Schicht que personne
//  n'occupe ». Ce n'est pas une nuance : c'est la différence entre une
//  semaine calme et quatre hommes qui manquent jeudi soir sur la voie.
//
//  CAUSE, famille du n°325 (« der stille Filter nannte seinen Grund
//  nicht ») : `weekEinsaetze` (lib/woche.js l.377) écarte en silence tout
//  poste sans nom — `const name = ab || gm; if (!name) return;`. Toute la
//  Durchführung est en aval de ce filtre : Board, Präsenz-Kontrolle,
//  différences, Klärungen. Le filtre est bon — un poste vide n'est pas une
//  affectation ; c'est de se taire qui est fautif.
//
//  CE QUI EST AJOUTÉ : le COMPLÉMENT EXACT de ce filtre, en logique pure.
//  Aucun poste n'est inventé, aucune règle n'est allégée, la porte du plan
//  n'est pas touchée d'un caractère.
// ============================================================
/** Les Kasten-jours qui PORTENT une Schicht comptante et dont AUCUN poste
 *  n'est nommé — donc exactement ce que la Präsenz-Kontrolle ne peut pas
 *  montrer, et sur quoi elle se taisait.
 *
 *  · Le prédicat de jour est celui de `weekEinsaetze` (`uhrzeit || kunde ||
 *    anr || titre du jour`) : le complément d'un filtre se lit avec le même
 *    prédicat que lui, sinon les deux dérivent (leçon du n°326).
 *  · `statusWirkung` est la MÊME autorité que celle du filtre : un Storniert
 *    ou un Ausfall unbezahlt ne produirait pas davantage de carte AVEC des
 *    noms — le signaler donnerait un conseil faux.
 *  Rend `[{ bi, tag, baustelle, uhrzeit, posten }]`, `posten` = le nombre de
 *  lignes du Kasten qui attendent un nom ce jour-là. */
export function unbesetzteSchichten(week) {
  const out = [];
  if (!week) return out;
  ((week && week.blocks) || []).forEach((b, bi) => {
    if (!b) return;
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      const titel = (b.titles && b.titles[d]) || "";
      if (!(tagGeplant(D) || titel)) continue;
      if (!statusWirkung(D.status).zaehlt) continue;
      const pers = (b.pers || []).filter(Boolean);
      const benannt = pers.filter((p) => {
        const pd = (p.perDay && p.perDay[d]) || {};
        return !!(clean(pd.abgerechnet) || clean(pd.gemeldet));
      }).length;
      if (benannt) continue;
      out.push({
        bi, tag: d,
        baustelle: clean(titel) || clean((b.titles || []).find(Boolean)) || "—",
        uhrzeit: clean(D.uhrzeit),
        posten: pers.length,
      });
    }
  });
  return out;
}

// AUD-D07-G2-008 (04.11.2026) — une décision écrite AVANT ce correctif peut
// porter l'adresse de connexion dans `wer` : la lecture la montre sous le nom du
// profil (`rolle` si l'entrée le porte, sinon « Disposition »), sans réécrire
// le magasin. Copie : l'objet stocké n'est jamais modifié.
function mitAutor(v) {
  if (!v || typeof v !== "object" || !v.wer) return v;
  const wer = autorAnzeige(v.wer, v.rolle || null);
  return wer === v.wer ? v : { ...v, wer };
}

const _roh = {
  async liste(tag = null) {
    const S = await sGet(KONTROLLE_KEY, {});
    if (!tag) return Object.fromEntries(Object.entries(S || {}).map(([k, v]) => [k, mitAutor(v)]));   // AUD-D07-G2-008 : voir mitAutor
    const out = {};
    for (const [k, v] of Object.entries(S || {})) if (k.startsWith(tag + "|")) out[k] = mitAutor(v);
    return out;
  },

  /** La décision de l'Einsatzleiter : 'bestaetigt' (situation finale validée),
   *  'abgeschlossen' (contrôle clôturé) ou 'offen' (retirer la décision).
   *  Tracée au Verlauf central : ancien→nouveau, acteur+rôle, date+heure, motif.
   *
   *  ============================================================
   *  18.08 · DÉFAUT n°239 — LE VERROU DU MOIS CLOS N'ÉTAIT POSÉ QU'À UNE
   *  PORTE.
   *
   *  §5.2 dit qu'après le Monatsabschluss une modification n'est plus un
   *  constat mais une CORRECTION : profil autorisé, motif obligatoire,
   *  entrée au Verlauf sous son nom (« späte Korrektur » / « Nachtrag
   *  nötig »). La règle EXISTE (`korrekturPruefen`), elle est JUSTE, et
   *  `durchfuehrungRepository.setzen` l'appelle bien. Cette porte-ci ne
   *  l'appelait pas.
   *
   *  Mesuré à l'écran (TEST 53), sur un mois fermé trois minutes plus tôt :
   *  « VOM EINSATZLEITER BESTÄTIGT · 16.08.2026, 17:17 » redevenait
   *  « ABWEICHUNG GEMELDET » en UN clic — sonde `prompt`/`confirm` restée
   *  VIDE, aucun motif, aucun contrôle de profil, une ligne de Verlauf
   *  indiscernable d'une réouverture ordinaire, et l'attestation d'origine
   *  ÉCRASÉE. Or cette Präsenz est, de l'aveu du code (n°95), « die
   *  Grundlage der LN-Prüfung » : les heures réellement faites, celles qui
   *  justifient le Nachweis puis la facture.
   *
   *  Famille (iii) — un déclencheur manquant : la règle est écrite, elle est
   *  lue, et rien ne l'appelle quand le fait arrive par CETTE porte. Elle
   *  vit désormais au point de passage unique (comme le motif d'Ausfall,
   *  S-072) : elle tient quel que soit l'appelant, pas seulement quand
   *  l'écran a bien voulu la demander.
   *  ============================================================ */
  async setzen({ tag, bi, d, status, wer, bemerkung, baustelle, schichtDatum, rolle }) {
    if (!tag || bi == null || d == null) throw new Error("Schicht unvollständig"); if (status !== "offen" && /^\d{4}-\d{2}-\d{2}$/.test(String(schichtDatum || "")) && String(schichtDatum) > heuteIso()) throw new Error("Die Schicht liegt in der Zukunft — erst nach der Schicht bestätigen oder abschließen.");   // P052-2 (= P021-F6) : personne ne constate l’avenir
    if (!["bestaetigt", "abgeschlossen", "offen"].includes(status))
      throw new Error("Unbekannter Kontroll-Status");
    // §5.2 — `null` tant que le mois est ouvert (ou que la date est inconnue) :
    // le cas de tous les jours ne change pas d'un pouce.
    const korrektur = await korrekturKontext({ schichtDatum, rolle, notiz: bemerkung });
    if (korrektur && !korrektur.erlaubt) throw new Error(korrektur.fehler.join(" · "));
    const S = await sGet(KONTROLLE_KEY, {});
    const k = kontrollKey(tag, bi, d);
    const alt = (S || {})[k] || null; if (status === "offen" && !alt) return null; if (alt && alt.status === status && (alt.bemerkung || null) === (clean(bemerkung) || null)) return alt; if (status === "offen" && alt && !korrektur && wiederoeffnenMitGrundAn() && !clean(bemerkung)) throw new Error("Wieder öffnen braucht einen Grund");   /* FAUTE-A2-partiels-27 (13.11) : sous EIN, la porte exige le motif (A1-8) */   // REV-DF-1111 R1 : reconfirmer la MÊME décision n'écrase pas l'attestation d'origine (qui, quand) et n'écrit pas « bestaetigt → bestaetigt » · MOD-DF-1111 ⑦ : rouvrir ce qui n'est pas décidé n'est pas un acte (second tap sur « ↩ wieder öffnen ») — ni écriture, ni ligne « offen → offen » au Verlauf (Q20)
    const neu = { ...(S || {}) };
    const ts = new Date().toISOString();
    const werName = autorAnzeige(clean(wer), rolle) || null;   // AUD-D07-G2-008 (04.11.2026) : le nom ou le profil, jamais l'adresse de connexion
    if (status === "offen") delete neu[k];
    else neu[k] = { status, wer: werName, ts, bemerkung: clean(bemerkung) || null, ...(rolle ? { rolle } : {}) };
    await sSet(KONTROLLE_KEY, neu);
    try {
      await logEreignis({
        domaene: "durchfuehrung",
        // §5.2 : « nouvelle entrée Verlauf, correction tardive ou Nachtrag
        // IDENTIFIÉE ». Le mois OUVERT garde son nom ordinaire — c'est le cas
        // de tous les jours, et le renommer noierait la distinction qu'on
        // cherche justement à rendre lisible.
        aktion: korrektur ? "korrektur_" + korrektur.art : "kontrolle_" + status,
        akteur: werName,
        vorher: (alt && alt.status) || "offen", nachher: status,
        grund: clean(bemerkung) || null,
        ref: { tag, bi, d, schichtDatum: clean(schichtDatum) || null,
          baustelle: clean(baustelle) || null },
        // Ce que la correction va faire bouger, et l'attestation qu'elle
        // remplace : sans elle, « bestätigt le 16.08 à 17:17 » disparaîtrait
        // sans laisser de trace de ce qu'elle disait.
        ...(korrektur ? { details: { was: "kontrolle", status,
          art: korrektur.art, wort: korrektur.wort,
          wirktAuf: korrektur.wirktAuf, hinweis: korrektur.hinweis,
          ersetzt: alt ? { status: alt.status, wer: alt.wer || null, ts: alt.ts || null } : null } }
          : (status === "offen" && alt && wiederoeffnenMitGrundAn() ? { details: { was: "kontrolle", status, ersetzt: { status: alt.status, wer: alt.wer || null, ts: alt.ts || null } } } : {})),   // FAUTE-A2-partiels-27 : sous EIN, la réouverture en mois ouvert trace aussi l'attestation qu'elle défait
      });
    } catch (e) { console.warn("[kontrolle] Verlauf", e); }
    try { queryClient.invalidateQueries({ queryKey: KONTROLLE_QK }); } catch { /* hors React */ }
    return status === "offen" ? null : neu[k];
  },
};

export const kontrolleRepository = seriellesRepository(KONTROLLE_KEY, _roh, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `durchfuehrung` : le constat d'apres la Schicht.
  wache: torWache("durchfuehrung"),
});

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-27 — « ↩ WIEDER ÖFFNEN » EST UN RETOUR.
//  En mois ouvert, un clic supprimait l'attestation (qui, quand) du magasin,
//  sans boîte ni motif ; `ersetzt` n'était tracé qu'en mois clos. A1-8 :
//  défaire un constat tranché demande un motif. Interrupteur
//  read_from["durchfuehrung.wiederoeffnen_mit_grund"] = "an"
//  (docs/schalter/durchfuehrung-wiederoeffnen-mit-grund.md). Absent = AUS :
//  le geste d'avant, mot pour mot.
// ============================================================
export const WIEDEROEFFNEN_SCHALTER = "durchfuehrung.wiederoeffnen_mit_grund";
export function wiederoeffnenMitGrundAn() { try { return schalterAn(WIEDEROEFFNEN_SCHALTER); } catch { return false; } }
