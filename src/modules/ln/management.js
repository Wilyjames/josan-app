// ============================================================
//  Leistungsnachweis — logique pure côté LN-Management (PLAN-V2
//  §2.4 / §4.3 « LN-Management », P4 ; cahier §13/§14).
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    « le bereicht du lN -management doit etre completement retravaillé ici il
//      est tres superficiel. […] doit lui permetre de bearbeiten a 100% tout
//      les chantiers qui nont pas encore de LN.. il doit avoir tout les outils
//      neccessaires pour l y aider. pour chaque chantier qui n a pas de LN il
//      doit pouvoir ecrire au sakra […] avoir acces au Anprechspartner du
//      baustelle , son numero de tel ou son mail.. »
//    « lorsque un Ln est upload par un Sakra sur un shicht le LN peut etre juste
//      mais mal zugeornen par le sakra dans ce cas le LN management doit pouvoir
//      juste bien le zuordnen au bon chantier. on doit avoir un verlauf […] pour
//      savoir qui a fait quoi […] accessible pr l administrateur , le
//      geschaffuhrung et le chef d equipe. »
//
//  RÉTROCOMPATIBILITÉ : on lit/écrit la MÊME source que le LNView v1 :
//    · le rec v1 dans state:ln (map `${tag}|${bi}|${d}`),
//    · le haken LN/RE dans week.blocks[bi].days[d].ln / .re.
//  Le cycle v2 (angefordert/eingereicht/abgelehnt/akzeptiert) est un mapping de
//  lecture (mapStatus) ; aucune écriture ne renomme un champ v1.
//  Fonctions pures, testables sans React.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { statusWirkung, isSakraFn, maByName } from "../../lib/lohn.js";
import { isX } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";
import { lnKey, mapStatus } from "./logic.js";

// ------------------------------------------------------------
//  Motifs de rejet standardisés (ln_ablehnungsgruende / PLAN-V2 §2.4)
//  → liste fermée + note libre ; alimente les stats qualité par Sakra (P5).
// ------------------------------------------------------------
export const ABLEHNUNG_GRUENDE = [
  { id: "unleserlich",        label: "Unleserlich / schlechte Qualität" },
  { id: "unvollstaendig",     label: "Unvollständig (Zeiten fehlen)" },
  { id: "unterschrift_fehlt", label: "Unterschrift fehlt" },
  { id: "falsches_datum",     label: "Falsches Datum" },
  { id: "falsche_baustelle",  label: "Falsche Baustelle" },
  { id: "falsches_formular",  label: "Falsches Formular" },
  { id: "sonstiges",          label: "Sonstiges (siehe Notiz)" },
];
export const grundLabel = (id) =>
  (ABLEHNUNG_GRUENDE.find((g) => g.id === id) || {}).label || id || "";

// ------------------------------------------------------------
//  Ansprechpartner du Baustelle (Wortlaut : « toute la ligne
//  Ansprechspartner » — nom, tél, mail, clic-pour-appeler/mailer).
//  Source v1 : texte libre par jour `days[d].ap` (« Name · Tel »).
//  P1 : la table baustellen.ansprechpartner (jsonb) prendra le relais.
// ------------------------------------------------------------
/** Parse « Hr. Weber · 0170 5551212 · weber@infrago.de » → {name,tel,mail,roh}. */
export function parseAnsprechpartner(roh) {
  const s = String(roh || "").trim();
  if (!s) return null;
  const mail = (s.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [""])[0];
  const tel = ((s.replace(mail, "")).match(/\+?\d[\d\s/().-]{5,}\d/) || [""])[0].trim();
  let name = s;
  if (mail) name = name.replace(mail, "");
  if (tel) name = name.replace(tel, "");
  name = name.replace(/[·|,;]+/g, " ").replace(/\s{2,}/g, " ").trim();
  return { roh: s, name, tel, mail };
}

/** Lien tel: normalisé (garde le + international, retire séparateurs). */
export function telHref(tel) {
  const d = String(tel || "").replace(/(?!^)\+/g, "").replace(/[^\d+]/g, "");
  return d ? "tel:" + d : "";
}
export function mailHref(mail) {
  const m = String(mail || "").trim();
  return m ? "mailto:" + m : "";
}

// ------------------------------------------------------------
//  File de travail « Baustellen ohne LN/RE » (objectif : bearbeiten à
//  100 % tous les chantiers sans LN). Une entrée par Baustellen-Tag réel.
// ------------------------------------------------------------
// Rang de tri « à traiter d'abord » : Prüfung en attente, puis rejets à
// relancer, puis LN manquant, puis RE manquant, puis complet, puis non zählend.
function rangOf(e) {
  if (!e.zaehlt) return 6;
  if (e.lnStatus === "eingereicht") return 0; // fichier reçu → à prüfen
  if (e.lnStatus === "abgelehnt") return 1;    // rejeté → Sakra doit corriger
  if (e.needsLn) return 2;                      // angefordert (manquant)
  if (e.needsRe) return 3;                      // LN ok, RE manquant
  return 5;                                     // complet
}

/** Toutes les Baustellen-Tage réels d'une semaine + statut LN/RE dérivé,
 *  Sakra, Ansprechpartner et données de contact. Triés « à traiter d'abord ».
 *  @param week   semaine legacy (blocks/days)
 *  @param lnState map state:ln (rec v1)
 *  @param sd     stammdaten (pour tel/mail du Sakra) — optionnel */
export function lnManagementListe(week, lnState = {}, sd = null) {
  if (!week || !week.blocks) return [];
  const eins = weekEinsaetze(week);
  const out = [];
  week.blocks.forEach((b, bi) => {
    const fallback = (b.titles || []).find(Boolean) || "Baustelle " + (bi + 1);
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(D.uhrzeit || D.kunde || D.anr)) continue;
      const team = eins.filter((e) => e.block === bi && e.tag === d);
      const sak = team.find((e) => isSakraFn(e.funktion)) || null;
      const sakM = sak && sd ? maByName(sd, sak.name) : null;
      const wirk = statusWirkung(D.status);
      const key = lnKey(week.tag, bi, d);
      const rec = lnState[key] || null;
      const planX = isX(D.ln);
      const lnStatus = mapStatus(rec, planX);
      const reFlag = isX(D.re);
      const zaehlt = !!wirk.zaehlt;
      out.push({
        bi, d, key,
        title: (b.titles && b.titles[d]) || fallback,
        kunde: D.kunde || "", anr: D.anr || "", uhrzeit: D.uhrzeit || "",
        dd: dayDate(week.monday, d),
        statusLabel: wirk.label || D.status || "",
        zaehlt,
        team: team.map((e) => e.name),
        teamFns: team.map((e) => ({ name: e.name, funktion: e.funktion })),
        sakra: sak ? sak.name : "",
        sakraTel: (sakM && sakM.tel) || (sak && sak.tel) || "",
        sakraMail: (sakM && sakM.email) || "",
        ap: parseAnsprechpartner(D.ap),
        rec,
        fileId: (rec && rec.fileId) || null,
        fname: (rec && rec.fname) || "",
        lnId: (rec && rec.lnId) || null,
        lnStatus, planX, reFlag,
        motiv: rec && rec.st === "abgelehnt" ? (rec.motiv || "") : "",
        note: (rec && rec.note) || "",
        grundId: (rec && rec.grundId) || "",
        anzahlAblehnungen: (rec && rec.anzahlAblehnungen) || 0,
        verdachtFalschZugeordnet: !!(rec && rec.verdachtFalschZugeordnet),
        needsLn: zaehlt && lnStatus !== "akzeptiert",
        needsRe: zaehlt && !reFlag,
      });
    }
  });
  out.forEach((e) => { e.rang = rangOf(e); });
  out.sort((a, b) =>
    (a.rang - b.rang) ||
    (((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0)) ||
    a.title.localeCompare(b.title));
  return out;
}

/** File « ohne LN/RE » : ce qui reste à bearbeiter (LN manquant et/ou RE
 *  manquant). Les fichiers reçus (eingereicht) y figurent aussi — le LN
 *  manque tant qu'il n'est pas akzeptiert. */
export const arbeitsliste = (liste) =>
  (liste || []).filter((e) => e.zaehlt && (e.needsLn || e.needsRe));

/** File de Prüfung : LN reçus qui attendent une décision. */
export const pruefliste = (liste) =>
  (liste || []).filter((e) => e.lnStatus === "eingereicht");

/** Compteurs pour le bandeau + notification à l'ouverture. */
export function mgmtBilanz(liste) {
  const z = { gesamt: 0, ohneLn: 0, ohneRe: 0, zuPruefen: 0, abgelehnt: 0, komplett: 0 };
  for (const e of liste || []) {
    if (!e.zaehlt) continue;
    z.gesamt++;
    if (e.lnStatus === "eingereicht") z.zuPruefen++;
    if (e.lnStatus === "abgelehnt") z.abgelehnt++;
    if (e.needsLn) z.ohneLn++;
    if (e.needsRe) z.ohneRe++;
    if (!e.needsLn && !e.needsRe) z.komplett++;
  }
  z.offen = z.ohneLn + z.ohneRe; // total de chantiers-jours à traiter
  return z;
}

/** Cibles possibles d'une re-Zuordnung : les autres Baustellen-Tage zählenden
 *  de la même semaine (un LN juste mais mal affecté est déplacé vers le bon). */
export function reZuordnungZiele(week, current, lnState = {}, sd = null) {
  return lnManagementListe(week, lnState, sd)
    .filter((e) => e.zaehlt && !(e.bi === current.bi && e.d === current.d))
    .map((e) => ({
      bi: e.bi, d: e.d, key: e.key, title: e.title, dd: e.dd, kunde: e.kunde,
      lnStatus: e.lnStatus, hatLn: e.lnStatus === "akzeptiert",
    }));
}

// ------------------------------------------------------------
//  Qualité par Sakra (taux de rejet) — toutes les semaines. Alimente la
//  note de fiabilité (P5, ma_bewertung_ereignisse quelle='ln_ablehnung').
// ------------------------------------------------------------
export function sakraQualitaet(data, lnState = {}) {
  const stat = new Map();
  (data && data.weeks || []).forEach((week) => {
    const eins = weekEinsaetze(week);
    (week.blocks || []).forEach((b, bi) => {
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (!(D.uhrzeit || D.kunde || D.anr)) continue;
        if (!statusWirkung(D.status).zaehlt) continue;
        const sak = eins.find((e) => e.block === bi && e.tag === d && isSakraFn(e.funktion));
        if (!sak) continue;
        const st = mapStatus(lnState[lnKey(week.tag, bi, d)] || null, isX(D.ln));
        const s = stat.get(sak.name) ||
          { name: sak.name, gesamt: 0, akzeptiert: 0, abgelehnt: 0, eingereicht: 0, offen: 0 };
        s.gesamt++;
        if (st === "akzeptiert") s.akzeptiert++;
        else if (st === "abgelehnt") s.abgelehnt++;
        else if (st === "eingereicht") s.eingereicht++;
        else s.offen++;
        stat.set(sak.name, s);
      }
    });
  });
  return [...stat.values()]
    .map((s) => ({
      ...s,
      // taux de rejet = rejets / LN déjà tranchés (akzeptiert + abgelehnt)
      ablehnQuote: (s.akzeptiert + s.abgelehnt) ? s.abgelehnt / (s.akzeptiert + s.abgelehnt) : 0,
      // taux de livraison = LN livrés (reçus + acceptés) / total demandé
      lieferQuote: s.gesamt ? (s.akzeptiert + s.eingereicht) / s.gesamt : 0,
    }))
    .sort((a, b) => (b.ablehnQuote - a.ablehnQuote) || (b.gesamt - a.gesamt) || a.name.localeCompare(b.name));
}

// ------------------------------------------------------------
//  Tankbelege reçus par le LN-Management (Wortlaut : « les tankbeleg sont
//  recu par le LN management […] bearbeiten les fichier recu et pouvoir les
//  löschen »). Vue à partir du sidecar Kraftstoff (state:fuelreq, P3).
// ------------------------------------------------------------
export function tankbelegDateien(fuelreq, sd = null) {
  const S = fuelreq || {};
  const belege = Array.isArray(S.belege) ? S.belege : [];
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  return belege
    .filter((b) => b.dateiId) // seuls ceux avec un fichier à gérer
    .map((b) => {
      const tx = txById.get(b.transaktionId) || null;
      const anf = tx ? anfById.get(tx.anfrageId) || null : null;
      const m = anf && sd && anf.maId ? (sd.mitarbeiter || []).find((x) => x.id === anf.maId) : null;
      return {
        belegId: b.id, dateiId: b.dateiId,
        maName: (m && m.name) || (anf && anf.name) || (anf && anf.maId) || "—",
        belegBetrag: b.belegBetrag, betragGesendet: b.betragGesendet,
        status: b.status || "eingereicht", createdAt: b.createdAt || "",
      };
    })
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

// ------------------------------------------------------------
//  Libellés du Verlauf (event_log) — « qui a fait quoi ».
// ------------------------------------------------------------
export const VERLAUF_LABEL = {
  ln_akzeptiert:     { label: "LN akzeptiert", ic: "✓", farbe: "green" },
  ln_abgelehnt:      { label: "LN abgelehnt",  ic: "✕", farbe: "red" },
  ln_neu_zugeordnet: { label: "LN neu zugeordnet", ic: "↔", farbe: "blue" },
  ln_erhalten:       { label: "LN als erhalten markiert", ic: "📱", farbe: "green" },
  re_gesetzt:        { label: "RE gesetzt", ic: "€", farbe: "green" },
  sakra_angeschrieben: { label: "Sakra angeschrieben", ic: "📨", farbe: "amber" },
  datei_geloescht:   { label: "Datei gelöscht", ic: "🗑", farbe: "amber" },
  rechnung_zugeordnet:          { label: "Rechnung bestätigt", ic: "€", farbe: "green" },
  rechnung_manuell_zugeordnet:  { label: "Rechnung manuell zugeordnet", ic: "€", farbe: "blue" },
  rechnung_zuordnung_aufgehoben:{ label: "Rechnungs-Zuordnung aufgehoben", ic: "€", farbe: "amber" },
};
export const verlaufMeta = (aktion) =>
  VERLAUF_LABEL[aktion] || { label: aktion || "Aktion", ic: "•", farbe: "slate" };
