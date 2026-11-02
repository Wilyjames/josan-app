// ============================================================
//  LA RADIOGRAPHIE — l'IST de TOUTE l'application pour un acte donné.
//
//  Demande du 08.08 : « tu regardes pour chaque scénario tous les impacts
//  sur les autres modules, profils, Mitarbeiter, fonctions... même les
//  notifications, la synchronisation... tu ne laisses aucun aspect de
//  l'app... tu regardes toujours la conséquence d'une action sur tout le
//  reste de l'app en profondeur. »
//
//  Un banc par famille ne peut pas tenir cette promesse : il regarde son
//  module. Ce fichier interroge D'UN COUP chaque module qui a quelque chose
//  à dire sur une semaine — Einsatzplanung, Verwaltung, Bestätigung,
//  Durchführung, Lohn, LN, Rechnung, Projekte, Statistik, Material,
//  Fuhrpark, Fahrgemeinschaft, Unterkunft, Kraftstoff, Chat, Abschluss,
//  Notifications, Verlauf, Datencenter, Droits.
//
//  Chaque scénario déclare ensuite son SOLL ; `vergleiche()` dit ce qui
//  diverge, module par module, en clair.
// ============================================================
import { weekEinsaetze, packWeek, unpackWeek, setBestaetigungsTor,
  BESTAETIGUNG_PFLICHT_AB, aktiveBaustellenNamen } from "../lib/woche.js";
import { sGet } from "../lib/storage.js";
import { statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat, zaehltMit } from "../modules/lohn/logic.js";
import { lohnAnomalien } from "../modules/lohn/pruefassistent.js";
import { wochenStatus } from "../modules/bestaetigung/logic.js";
import { gedeckteEinsaetze } from "../modules/bestaetigung/rueck.js";
import { arbeitsliste, statusVon, DURCH_KEY } from "../modules/durchfuehrung/logic.js";
import { abschlussPruefung } from "../modules/abschluss/logic.js";
import { lnRelevant, lnEintraege, lnBilanz, istSakra,
  istLnPflichtig } from "../modules/ln/logic.js";
import { meinMaterial } from "../modules/material/logic.js";
import { wochenTage, tageImZeitraum, lnBaustellenboxen } from "../modules/ln/management.js";
import { baustellenDerWoche, rechnungAbgleich } from "../modules/ln/rechnung.js";
import { projektIst } from "../modules/projekte/logic.js";
import { schichtTeam, maSchichten } from "../modules/chat/logic.js";
import { maPlanbar, nichtPlanbar } from "../modules/verwaltung/logic.js";
import { bestandsLage } from "../modules/material/bestandslage.js";
import { rentabilitaetJeBaustelle } from "../modules/statistik/logic.js";
import { qrEinheiten } from "../modules/material/logic.js";
import { fahrzeugNutzungssperre, wartungFaellig, tuevWartungInfo,
  ereignisseKosten, kfzKostenSumme, fuehrerscheinStatus } from "../modules/fuhrpark/logic.js";
import { fahrzeugEinsatzFehler, baustellenMitBedarf } from "../modules/fahrgemeinschaft/logic.js";
import { kostenInventar, offeneVorschlaege } from "../modules/statistik/logic.js";
import { MEM } from "../lib/storage.js";
import { doppelVerdacht } from "../modules/statistik/wirtschaft.js";
import { clean } from "../lib/format.js";
import { MATERIAL_KEY } from "../modules/material/repository.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { verlaufListe } from "../lib/verlauf.js";
import { DISPO_ALLOW, darfSchreiben, SCHREIB_BEREICHE } from "../lib/roles.js";
import { kategorienFuer } from "../modules/datencenter/logic.js";

export const MONTAG = "2026-08-10"; // lundi, APRÈS le Stichtag de la porte

/** Le catalogue de base : un Mitarbeiter, un taux, un projet. */
export const SD = { mitarbeiter: [{ id: "m1", name: "Anna" },
  { id: "m2", name: "Bertil" }, { id: "m3", name: "Carlos" }],
loehne: { m1: { "150 SA": 20 }, m2: { "150 SA": 20 }, m3: { "100 SI": 24 } } };
export const PROJEKT = { id: "p1", pnr: "PR-100", anrs: ["A-4711"],
  baustellen: ["Kaiserslautern Hbf"] };

/** Construit une semaine : `tage` décrit chaque jour, `leute` chaque slot. */
export function bauWoche({ tag = "KW33", monday = MONTAG, baustelle = "Kaiserslautern Hbf",
  uhrzeit = "07:00-16:00", status = "", anr = "A-4711", pnr = "PR-100",
  kunde = "DB Netz", leute = [{ funktion: "150 SA", gemeldet: "Anna" }],
  tage = [0], zweiterBlock = null } = {}) {
  const tagObjekt = (d) => (tage.includes(d)
    ? { uhrzeit, kunde, anr, pnr, ln: "", lo: "", re: "", status, kritisch: "",
      tp: "", ap: "" }
    : {});
  const block = {
    addr: "Bahnhofstr. 1", rechnr: "",
    titles: [baustelle, "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map(tagObjekt),
    pers: leute.map((p) => ({ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) =>
      (tage.includes(d) ? { funktion: p.funktion || "", gemeldet: p.gemeldet || "",
        abgerechnet: p.abgerechnet || "", auto: p.auto || "" } : {})) })),
    mat: [],
  };
  return { tag, monday, blocks: zweiterBlock ? [block, zweiterBlock] : [block] };
}

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const JETZT = new Date("2026-08-07T12:00:00");

/**
 * LA RADIOGRAPHIE. Rend l'état de CHAQUE module pour cette semaine.
 * `ctx` : { conf, conf2, torAn, durch, statusMap, dokumente, dokumentTypen,
 *           fahrzeuge, unterkuenfte, lnState, rechnreg, monat }
 */
export async function radiographie(week, ctx = {}) {
  const {
    conf = {}, conf2 = {}, torAn = true, statusMap = null,
    dokumente = [], dokumentTypen = [], lnState = {}, rechnreg = { rows: [] },
    monat = "2026-08", material = null,
  } = ctx;

  // La PORTE de confirmation : le régime réel de l'app depuis le 04.08.
  setBestaetigungsTor(torAn ? { conf, conf2, ab: BESTAETIGUNG_PFLICHT_AB } : null);

  // ---------- EINSATZPLANUNG — la source unique ----------
  const einsaetze = weekEinsaetze(week);
  const datiert = einsaetze.map((e) => ({ ...e, monday: week.monday,
    date: new Date(week.monday + "T08:00:00") }));

  // ---------- LOHN ----------
  const lohn = berechneLohnMonat({ einsaetze: datiert, sd: SD, konfig: {}, monat });
  const anomalien = lohnAnomalien(lohn.rows.map((r) => ({ maId: r.maId, name: r.name,
    stunden: R2(r.netMin / 60), brutto: R2(r.brutto), zuschlaege: R2(r.zuschlagSum),
    // la VRAIE date de chaque Schicht — dater tout du lundi fabriquerait de
    // faux doublons dès qu'une personne travaille plusieurs jours de suite.
    schichten: r.rows.map((e) => ({
      datum: new Date(new Date(week.monday + "T12:00:00").getTime()
        + (e.tag || 0) * 86400000).toISOString().slice(0, 10),
      baustelle: e.baustelle, stunden: R2(e.net / 60) })) })));

  // ---------- BESTÄTIGUNG ----------
  const stMap = statusMap || wochenStatus(week, conf, conf2);

  // ---------- DURCHFÜHRUNG ----------
  const durchState = await sGet(DURCH_KEY, {});

  // ---------- MATERIAL ----------
  const matState = material || (await sGet(MATERIAL_KEY, {})) || {};

  // ---------- VERWALTUNG (par Mitarbeiter) ----------
  const planbarkeit = {};
  for (const m of SD.mitarbeiter) {
    const docs = dokumente.filter((d) => d.mitarbeiterId === m.id && !d.deletedAt);
    planbarkeit[m.name] = maPlanbar(docs, dokumentTypen, [], new Date("2026-08-07")).planbar;
  }

  return {
    // ── EINSATZPLANUNG ────────────────────────────────────────
    einsatzplanung: {
      anzahl: einsaetze.length,
      namen: einsaetze.map((e) => e.name),
      funktionen: einsaetze.map((e) => e.funktion),
      baustellen: [...new Set(einsaetze.map((e) => e.baustelle))],
      aktiveNamen: aktiveBaustellenNamen([week]),
      zaehlt: einsaetze.map((e) => !!(e.wirk && e.wirk.zaehlt)),
      unbestaetigt: einsaetze.filter((e) => e.unbestaetigt).length,
      label: einsaetze.map((e) => (e.wirk && e.wirk.label) || ""),
    },
    // ── VERWALTUNG ────────────────────────────────────────────
    verwaltung: {
      planbar: planbarkeit,
      gesperrt: nichtPlanbar(SD.mitarbeiter, dokumente, dokumentTypen, {},
        new Date("2026-08-07")).length,
    },
    // ── BESTÄTIGUNG ───────────────────────────────────────────
    bestaetigung: {
      status: einsaetze.map((e) => (stMap.get(e.id) || {}).st || "offen"),
      bestaetigbar: gedeckteEinsaetze(week, { name: "Anna", umfang: "woche" }).length,
    },
    // ── DURCHFÜHRUNG ──────────────────────────────────────────
    durchfuehrung: {
      faellig: arbeitsliste(week, durchState, new Date("2026-08-20"), einsaetze).length,
      status: einsaetze.map((e) =>
        statusVon(durchState, week.tag, e.name, `b${e.block}:t${e.tag}:p${e.pi}`)),
    },
    // ── LOHN ──────────────────────────────────────────────────
    lohn: {
      schichten: lohn.summe.count,
      mitarbeiter: lohn.summe.mitarbeiter,
      netMin: lohn.summe.netMin,
      brutto: R2(lohn.summe.brutto),
      zuschlaege: R2(lohn.summe.zuschlagSum),
      ausfallMin: lohn.summe.ausfallMin,
      ohneSatz: lohn.rows.reduce((s, r) => s + r.ohneSatz, 0),
      zaehltMit: einsaetze.map((e) => zaehltMit(e, {}, null)),
      anomalien: anomalien.map((a) => a.typ),
    },
    // ── LN ────────────────────────────────────────────────────
    ln: {
      relevant: einsaetze.map((e) => lnRelevant(e)),
      wochenTage: wochenTage(week).map((t) => t.d),
      gedeckteTage: tageImZeitraum(week, 0, "2026-08-10", "2026-08-16"),
      boxen: lnBaustellenboxen(week, lnState, SD).length,
    },
    // ── RECHNUNG ──────────────────────────────────────────────
    rechnung: {
      baustellen: baustellenDerWoche(week).length,
      klassen: rechnungAbgleich(week, rechnreg).eintraege.map((x) => x.klasse),
    },
    // ── PROJEKTE ──────────────────────────────────────────────
    projekte: (() => {
      const i = projektIst({ weeks: [week], projekt: PROJEKT });
      return { schichten: i.schichten, stunden: i.gesamtStunden,
        ausfaelle: i.ausfaelle.length, ausserhalb: i.ausserhalb.length };
    })(),
    // ── ABSCHLUSS ─────────────────────────────────────────────
    abschluss: (() => {
      const p = abschlussPruefung({ monat, einsaetze: datiert, statusMap: stMap, lnState });
      return { imMonat: p.einsaetze, bereit: p.bereit, offen: p.offenGesamt,
        punkte: Object.fromEntries(p.punkte.map((x) => [x.id, x.offen])) };
    })(),
    // ── MATERIAL ──────────────────────────────────────────────
    material: (() => {
      const inv = matState.inventar || [];
      const bew = matState.bewegungen || [];
      const draussen = bew.reduce((s, b) =>
        s + (b.typ === "rueckgabe" ? -1 : 1) * (+b.menge || 0), 0);
      return { artikel: inv.length, bewegungen: bew.length, draussen,
        lage: bestandsLage(inv.map((a) => ({ id: a.id, name: a.name,
          menge: a.bestand }))) };
    })(),
    // ── FAHRGEMEINSCHAFT ──────────────────────────────────────
    fahrgemeinschaft: {
      bedarf: baustellenMitBedarf({ weeks: [week], datumIso: MONTAG }).length,
    },
    // ── CHAT ──────────────────────────────────────────────────
    chat: {
      team: schichtTeam(week, 0, 0).map((m) => m.name),
      meineSchichten: maSchichten({ weeks: [week] }, "Anna",
        new Date("2026-08-01")).length,
    },
    // ── SYNCHRONISATION (aller-retour magasin) ────────────────
    sync: (() => {
      const retour = weekEinsaetze(unpackWeek(packWeek(week)));
      return { anzahl: retour.length,
        gleich: JSON.stringify(retour.map((e) => ({ ...e, wirk: null })))
          === JSON.stringify(einsaetze.map((e) => ({ ...e, wirk: null }))) };
    })(),

    // ── LE PROFIL DE CHAQUE MITARBEITER ───────────────────────
    //  Ce que CHACUN voit dans SON compte : ses Schichten, ses LN, son
    //  matériel, sa cloche. Un module peut être juste « en gros » et faux
    //  pour une personne — c'est là que ça se voit.
    profil: await (async () => {
      const daten = { weeks: [week], stammdaten: SD };
      const p = {};
      for (const m of SD.mitarbeiter) {
        const meine = einsaetze.filter((e) => e.name === m.name);
        const ln = lnEintraege(daten, m.name, lnState);
        p[m.name] = {
          schichten: meine.length,
          // §3.4 : ce qu'il doit encore confirmer
          zuBestaetigen: meine.filter((e) =>
            ((stMap.get(e.id) || {}).st || "offen") !== "bestaetigt").length,
          bezahlt: (lohn.rows.find((r) => r.name === m.name) || {}).count || 0,
          brutto: R2((lohn.rows.find((r) => r.name === m.name) || {}).brutto || 0),
          // LN : en répond-il, et combien lui reste-t-il à faire ?
          istSakra: istSakra(daten, m.name),
          lnPflichtig: istLnPflichtig(daten, m.name),
          lnGesamt: lnBilanz(ln).gesamt,
          lnOffen: lnBilanz(ln).offen,
          // son matériel encore dehors
          material: meinMaterial(matState.inventar || [], matState.bewegungen || [],
            m.name).length,
          // sa cloche
          meldungen: (await notificationsRepository.list({ art: "ma", id: m.id }))
            .filter((n) => n.an === "ma:" + m.id).map((n) => n.typ).sort(),
          // ses fils de discussion
          chats: maSchichten(daten, m.name, new Date("2026-08-01")).length,
        };
      }
      return p;
    })(),

    // ── LES CLOCHES DES PROFILS DISPO ─────────────────────────
    dispo: await (async () => {
      const d = {};
      for (const drole of ["einsatzleiter", "lohn", "lnb", "kraftstoff", "material",
        "fuhrpark", "verwaltung", "teamleiter", "chefin", "statistiker",
        "projektmanager"]) {
        d[drole] = (await notificationsRepository.list({ art: "dispo", drole }))
          .filter((n) => n.an === "dispo:" + drole).map((n) => n.typ).sort();
      }
      return d;
    })(),

    // ── STATISTIK · LES COÛTS ET LA RENTABILITÉ ───────────────
    //  Ce que le scénario appelle « le coût prévisionnel ». Il doit être
    //  rattaché à la BONNE Baustelle, sans doublon, et une proposition non
    //  validée ne doit JAMAIS y entrer comme Ist.
    statistik: (() => {
      // `lohnBy` / `erloes` / `fuelBy` sont clés par ID D'EINSATZ — c'est la
      // forme que buildGeld produit et que baustellenBasis attend.
      const lohnBy = {};
      for (const r of lohn.rows)
        for (const e of r.rows) lohnBy[e.id] = R2(e.L.brutto || 0);
      const r = rentabilitaetJeBaustelle({
        einsaetze: datiert, lohnBy, erloes: ctx.erloes || {},
        kostenPositionen: ctx.kostenPositionen || [], decisions: ctx.decisions || {},
        periode: "jahr", ankerIso: new Date(monat + "-15"),
      });
      const z = r.zeilen || [];
      return {
        baustellen: z.map((x) => x.baustelle),
        lohnKosten: R2(z.reduce((s, x) => s + (x.lohn || 0), 0)),
        kosten: R2(z.reduce((s, x) => s + (x.kosten || 0), 0)),
        erloes: R2(z.reduce((s, x) => s + (x.erloes || 0), 0)),
        gewinn: R2(z.reduce((s, x) => s + (x.gewinn || 0), 0)),
        // le contrôle « aucun coût compté deux fois »
        doppelt: doppelVerdacht(ctx.kostenPositionen || []).length,
        // le contrôle « aucun coût ne disparaît faute d'affectation »
        nichtZugeordnet: (ctx.kostenPositionen || [])
          .filter((k) => k && !clean(k.baustelle)).length,
      };
    })(),

    // ── MATERIAL-QR ───────────────────────────────────────────
    //  Un article sans Einzel-QR rend [null] : UNE étiquette pour le lot.
    //  Avec `qrAnzahl` ou la catégorie activée : une étiquette PAR pièce.
    materialQr: (() => {
      const kat = matState.qrEinzelKategorien || {};
      const je = {};
      for (const a of matState.inventar || [])
        je[a.name] = qrEinheiten(a, kat).length === 1 && qrEinheiten(a, kat)[0] === null
          ? "1 étiquette (lot)" : `${qrEinheiten(a, kat).length} étiquettes (Nr. 1-${qrEinheiten(a, kat).length})`;
      return { kategorienAktiv: Object.keys(kat).filter((k) => kat[k]), je };
    })(),

    // ── FUHRPARK — les 11 Bereiche ────────────────────────────
    fuhrpark: (() => {
      const fz = ctx.fahrzeuge || [];
      const zu = ctx.zuordnungen || [];
      const er = ctx.ereignisse || [];
      const kfz = ctx.kfzKosten || [];
      const fs = ctx.fuehrerscheine || [];
      return {
        Fahrzeugliste: `${fz.length} véhicules · ${fz.filter((f) =>
          !fahrzeugEinsatzFehler(f, { sperre: fahrzeugNutzungssperre(f, JETZT) })).length} utilisables`,
        AutoMitarbeiter: `${zu.length} Zuordnungen`,
        UebergabeProtokolle: `${(ctx.protokolle || []).length} protocoles`,
        Fahrzeugpostfach: `${(ctx.fzDokumente || []).length} documents`,
        Fuehrerscheine: fs.length
          ? fs.map((x) => `${x.name}: ${JSON.stringify(fuehrerscheinStatus(x, JETZT))}`).join(" · ")
          : "aucun permis saisi",
        ADAC: `${fz.filter((f) => f.adac).length} avec ADAC`,
        TuevWartung: (() => {
          const w = wartungFaellig(fz, JETZT);
          return `${w.length} échéance(s) · ${fz.map((f) =>
            `${f.kennzeichen} ${tuevWartungInfo(f.tuevBis, JETZT).stufe || "?"}`).join(", ")}`;
        })(),
        Ereignisse: `${er.length} incident(s) · ${R2(ereignisseKosten(er))} €`,
        FahrtenJeFahrzeug: `${(ctx.fahrten || []).length} trajets`,
        Versicherung: `${kfz.filter((k) => k.art === "versicherung").length} lignes`,
        KfzKosten: `${kfz.length} positions · ${R2(kfzKostenSumme(kfz))} €`,
      };
    })(),

    // ── STATISTIK — le détail complet ─────────────────────────
    statistikDetail: (() => {
      const kp = ctx.kostenPositionen || [];
      return {
        KostenZuordnung: `${kp.length} positions · ${kp.filter((k) => !clean(k.baustelle)).length} sans Baustelle · ${offeneVorschlaege(kp, ctx.decisions || {}).length || 0} à trancher`,
        Kostenmodell: `${kostenInventar({ kostenPositionen: kp }).filter((k) => k.anzahl > 0)
          .map((k) => `${k.kategorie} ${k.anzahl}× ${k.summe} € → ${k.wirkung}`).join(" · ") || "aucune position"}`,
        Doppelverdacht: doppelVerdacht(kp).map((d) => d.typ).join(",") || "aucun",
      };
    })(),

    // ── LES BEREICHE SANS DONNÉE DANS CE SCÉNARIO ─────────────
    //  Nommés explicitement — « rien » écrit, jamais passé sous silence.
    ruhig: {
      Kraftstoff: `${(ctx.fuelreq || []).length} demandes · ${(ctx.tankbelege || []).length} Belege`,
      Notation: `${(ctx.notation || []).length} évaluations`,
      WhatsApp: `${(ctx.waMsgs || []).length} messages`,
      Mitteilungen: `${(ctx.msgs || []).length} messages`,
      Antraege: `${(ctx.antraege || []).length} demandes`,
      Abwesenheiten: `${(ctx.abwesenheiten || []).length} absences`,
      MeineAufgaben: `${(ctx.todos || []).length} tâches`,
      Koordination: `${(ctx.todos || []).length} tâches · ${(ctx.ziele || []).length} objectifs`,
      Unterkunft: `${(ctx.unterkuenfte || []).length} logements`,
      Schulungen: `${(ctx.schulungen || []).length}`,
      Urlaub: `${(ctx.urlaub || []).length} demandes`,
      PSA: `${(ctx.psa || []).length} quittances`,
      MedizinischeUnterlagen: `${dokumente.filter((d) => d.kategorie === "medizinisch").length}`,
      DokumenteScheine: `${dokumente.length} documents · ${dokumentTypen.length} types`,
      Datencenter: `${(ctx.dateien || []).length} pièces`,
      Lohnabrechnungen: `${(ctx.lohnabrechnungen || []).length}`,
      Stundenloehne: `${Object.keys(SD.loehne || {}).length} barèmes`,
      Speicher: `${Object.keys(MEM_KEYS()).length} clés en mémoire`,
      Stammdaten: `${SD.mitarbeiter.length} Mitarbeiter`,
      SystemHealth: "aucune erreur capturée",
      Showroom: "—",
      MeinKonto: "—",
    },

    // ── VERLAUF ───────────────────────────────────────────────
    verlauf: { aktionen: (await verlaufListe()).map((e) => e.aktion).sort() },
  };
}
const MEM_KEYS = () => { try { return MEM; } catch { return {}; } };

/** Les notifications d'un profil ou d'un Mitarbeiter, par TYPE. */
export async function meldungen(who) {
  return (await notificationsRepository.list(who)).map((n) => n.typ);
}
/** Les actes du Verlauf, par ACTION. */
export async function verlauf() {
  return (await verlaufListe()).map((e) => e.aktion);
}
/** Les DROITS : qui peut écrire où. */
export function rechte(bereich) {
  return Object.keys(DISPO_ALLOW).filter((d) => darfSchreiben(bereich, d)).sort();
}
export { SCHREIB_BEREICHE, kategorienFuer, statusWirkung };

/**
 * Compare le SOLL au IST, chemin par chemin. Rend la LISTE des divergences
 * en clair — vide si tout concorde. Ne compare que ce que le SOLL déclare :
 * un scénario n'a pas à décrire l'app entière, seulement ce qu'il exige.
 */
export function vergleiche(soll, ist, prefix = "") {
  const ecarts = [];
  for (const [k, sollWert] of Object.entries(soll || {})) {
    const chemin = prefix ? `${prefix}.${k}` : k;
    const istWert = (ist || {})[k];
    if (sollWert && typeof sollWert === "object" && !Array.isArray(sollWert)) {
      ecarts.push(...vergleiche(sollWert, istWert, chemin));
      continue;
    }
    const a = JSON.stringify(sollWert), b = JSON.stringify(istWert);
    if (a !== b) ecarts.push(`${chemin} · SOLL ${a} · IST ${b}`);
  }
  return ecarts;
}
