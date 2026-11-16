// ============================================================
//  VT-LNS · LE CALENDRIER — `kalenderSpielen(bisDatum)`
//
//  Rejoue septembre et octobre 2026 PAR LES PORTES, dans l'ordre où la maison
//  les pousse : plan → Bestätigung → Durchführung/Ist → Anträge décidés →
//  Büro → Abzüge → Klärungen. Le temps est PILOTÉ (`vi.setSystemTime`) jour
//  par jour : `today0()` et `jetzt()` lisent `new Date()`, et une porte qui
//  refuse « un mois dans le futur » doit être jouée à sa date.
//
//  LA FORME DU PLAN. Un Kasten (bloc) = UNE Baustelle × UN Mitarbeiter, avec
//  une seule ligne de personnel (pi = 0). MOTIF : `days[d].uhrzeit` est
//  l'horaire DU BLOC pour ce jour — deux hommes au même chantier le même jour
//  à des heures différentes ne tiennent pas dans un bloc. Un bloc par homme
//  rend chaque horaire exact et laisse l'identifiant positionnel
//  `${semaine}_${bloc}_${jour}_${personne}` (src/lib/woche.js) sans collision.
//  L'agrégat par chantier ne s'en trouve pas changé : la Statistik groupe par
//  le TITRE du Kasten (`e.baustelle`), donc les blocs d'un même chantier se
//  rejoignent.
//
//  LES DEUX ÉCRITURES DIRECTES, NOMMÉES (voir welt.js) : `state:ist` (le
//  constat d'heures réelles, écrit par l'écran de la Durchführung — il n'a pas
//  de repository) et `state:finanzen` (déjà posé par `weltBauen`).
// ============================================================
import { vi } from "vitest";
import { sGet, sSet } from "../../../lib/storage.js";
import { isoDay, weekTagFor, dayDate } from "../../../lib/dates.js";
import { netMinutes } from "../../../lib/lohn.js";
import { emptyBlock, leererTag, weekEinsaetze, schnappschuss,
  setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { sonstigeAntraegeRepository as antraegeRepository } from "../../../modules/antraege/repository.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { lohnKlaerungRepository } from "../../../modules/lohn/klaerung.js";
import { AKTEURE, DATENSATZ, KALENDER, alsAkteur, baustelleName, maVon } from "./welt.js";

export const IST_KEY = "state:ist";

const D = (iso) => new Date(`${iso}T00:00:00`);
const wochentag = (iso) => (D(iso).getDay() + 6) % 7;      // 0 = lundi … 6 = dimanche
const werktag = (iso) => wochentag(iso) <= 4;
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - wochentag(iso)); return d; };
const plusMin = (hhmm, min) => {
  const [h, m] = hhmm.split(":").map(Number);
  const t = (h * 60 + m + min) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
/** L'heure de fin qui rend EXACTEMENT `netto` minutes payées, la Pausenregel
 *  de la maison appliquée (`lib/lohn.js#netMinutes` retranche `pauseMinFor` de
 *  la durée brute). On cherche la durée BRUTE dont le net est celui demandé —
 *  jamais l'inverse : c'est le net qui paie. */
const bisFuerNetto = (von, netto) => {
  for (let brut = netto; brut <= netto + 120; brut++) {
    if (netMinutes(von, plusMin(von, brut)) === netto) return plusMin(von, brut);
  }
  throw new Error(`Ausgleich: keine Brutto-Zeit ergibt ${netto} Netto-Minuten`);
};
/** Tous les jours d'un mois « YYYY-MM ». */
function tageDesMonats(monat) {
  const [j, m] = monat.split("-").map(Number);
  const out = [];
  for (let d = new Date(j, m - 1, 1); d.getMonth() === m - 1; d.setDate(d.getDate() + 1)) out.push(isoDay(d));
  return out;
}
/** Les jours ouvrés que couvre une absence von→bis (Werktage, comme
 *  `kategorienAusDaten#jeTag` : c'est la même règle des deux côtés). */
function absenzTage(a) {
  const out = [];
  for (let d = D(a.von); isoDay(d) <= a.bis; d.setDate(d.getDate() + 1)) {
    if (werktag(isoDay(d))) out.push(isoDay(d));
  }
  return out;
}

// ------------------------------------------------------------
//  ① Le calendrier DÉPLIÉ — ce que le spec veut dire, jour par jour.
// ------------------------------------------------------------
/** Rend `{ schichten, abwesenheiten, schulungen, buero }` — les faits du
 *  monde, sans encore rien écrire. Pur : deux appels rendent le même objet. */
export function kalenderEntfalten() {
  const schichten = []; const abwesenheiten = []; const schulungen = []; const buero = [];
  for (const [maId, monate] of Object.entries(KALENDER.mitarbeiter)) {
    for (const [monat, spec] of Object.entries(monate)) {
      const belegt = new Set();
      for (const s of spec.sonder || []) {
        schichten.push({ ...s, maId, monat });
        belegt.add(s.datum);
      }
      for (const a of spec.abwesenheit || []) {
        abwesenheiten.push({ ...a, maId, monat });
        // Un jour d'absence ne porte pas de Schicht de série — SAUF le cas
        // nommé du cahier §10 (Krank ET heures le même jour), qui est
        // justement l'anomalie à faire remonter.
        if (!a.ohneSchichtSperre) for (const t of absenzTage(a)) belegt.add(t);
        if (a.typ === "up") {
          schulungen.push({ maId, von: a.von, bis: a.bis, monat,
            thema: "Sicherheitsunterweisung (UP)" });
        }
      }
      for (const b of spec.buero || []) { buero.push({ ...b, maId, monat }); belegt.add(b.datum); }
      for (const g of spec.ausgleich || []) {
        if (!(+g.minuten > 0)) continue;
        schichten.push({ datum: g.datum, funktion: g.funktion, von: g.von,
          bis: bisFuerNetto(g.von, +g.minuten), baustelle: g.baustelle,
          fall: "Ausgleich (abgeleitet — siehe ORAKEL-HERLEITUNG.md)", maId, monat });
        belegt.add(g.datum);
      }
      if (spec.serie) {
        for (const t of tageDesMonats(monat)) {
          if (!werktag(t) || belegt.has(t)) continue;
          schichten.push({ datum: t, ...spec.serie, fall: "Serie", maId, monat });
        }
      }
    }
  }
  schichten.sort((a, b) => a.datum.localeCompare(b.datum) || a.maId.localeCompare(b.maId));
  return { schichten, abwesenheiten, schulungen, buero };
}

// ------------------------------------------------------------
//  ② Les semaines du plan — la forme que `weekEinsaetze` sait lire.
// ------------------------------------------------------------
/** Rend `{ wochen: Map<tag, week>, index: [tag], einsatzRef: Map<clef, {…}> }`.
 *  `einsatzRef` fait le pont entre une Schicht du calendrier et sa place
 *  positionnelle (tag de semaine, bloc, jour, ligne) — donc son identifiant. */
export function wochenBauen(schichten) {
  const wochen = new Map();
  const blockIndex = new Map();     // `${wochentag}|${baustelle}|${maId}` → bi
  const einsatzRef = new Map();     // `${maId}|${datum}` → { weekTag, bi, tag, pi, schichtKey, id }
  for (const s of schichten) {
    const monday = montagVon(s.datum);
    const tag = weekTagFor(monday);
    if (!wochen.has(tag)) wochen.set(tag, { tag, monday: monday.toISOString(), blocks: [] });
    const w = wochen.get(tag);
    const bName = baustelleName(s.baustelle);
    const bk = `${tag}|${bName}|${s.maId}`;
    if (!blockIndex.has(bk)) {
      const b = emptyBlock();
      b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
      w.blocks.push(b);
      blockIndex.set(bk, w.blocks.length - 1);
    }
    const bi = blockIndex.get(bk);
    const d = wochentag(s.datum);
    const block = w.blocks[bi];
    const bs = DATENSATZ.baustellen.find((x) => x.key === s.baustelle);
    block.titles[d] = bName;
    block.days[d] = { ...leererTag(), uhrzeit: `${s.von}-${s.bis}`,
      kunde: (bs && bs.kunde) || "", anr: (bs && bs.anr) || "", status: "Erfolgreich" };
    block.pers[0].perDay[d] = { funktion: s.funktion, gemeldet: maVon(s.maId).name,
      abgerechnet: "", auto: "", maId: s.maId, abMaId: "" };
    einsatzRef.set(`${s.maId}|${s.datum}`, {
      weekTag: tag, monday, bi, tag: d, pi: 0,
      schichtKey: `b${bi}:t${d}:p${0}`, id: `${tag}_${bi}_${d}_${0}`,
      datum: s.datum, maId: s.maId, ist: s.ist || null,
    });
  }
  const index = [...wochen.keys()].sort((a, b) =>
    montagVon(isoDay(new Date())) && 0 === 0
      ? (wochen.get(a).monday).localeCompare(wochen.get(b).monday) : 0);
  return { wochen, index, einsatzRef };
}

// ------------------------------------------------------------
//  ③ LE REJEU
// ------------------------------------------------------------
export async function kalenderSpielen(bisDatum = "2026-10-31") {
  const entfaltet = kalenderEntfalten();
  const schichten = entfaltet.schichten.filter((s) => s.datum <= bisDatum);
  const { wochen, index, einsatzRef } = wochenBauen(schichten);

  // — le plan : la porte unique des semaines (data/repositories/planung.js).
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (const [tag, week] of wochen) await planungRepository.writeWeek(tag, week);
    await planungRepository.writeIndex(index);
  });

  // — les Anträge d'ABSENCE (Krank, Urlaub) : la porte du module abwesenheit
  //   (`abwesenheitTor`, née le 05.09 de S36). Elle ne tient PAS la plume —
  //   elle relit le magasin, juge le chevauchement, et passe la liste fraîche
  //   à l'unique écrivain de `state:antraege` (`setAntraege` dans l'app). Le
  //   `schreibe` ci-dessous EST cet écrivain, avec son verdict (n°119).
  //   Décider un Urlaub reste l'affaire de la GF (n°96).
  const schreibeAntraege = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
  const antragIds = [];
  for (const a of entfaltet.abwesenheiten) {
    if (a.typ !== "krank" && a.typ !== "urlaub") continue;
    if (a.von > bisDatum) continue;
    const ma = maVon(a.maId);
    const id = `vt-${a.typ}-${a.maId}-${a.von}`;
    vi.setSystemTime(D(a.von));
    const neu = { id, typ: a.typ, name: ma.name, mitarbeiterId: ma.id,
      von: a.von, bis: a.bis, status: "beantragt",
      grund: a.typ === "krank" ? "Krankmeldung mit AU" : "Urlaubsantrag",
      createdAt: `${a.von}T07:00:00.000Z` };
    const gestellt = await alsAkteur(AKTEURE.master, () =>
      abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    if (gestellt.konflikt) throw new Error(`Abwesenheit ${id} kollidiert — der Kalender widerspricht sich`);
    const entschieden = await alsAkteur(AKTEURE.master, () =>
      abwesenheitTor.entscheiden({ id, status: "genehmigt", schreibe: schreibeAntraege }));
    if (!entschieden.ok) throw new Error(`Abwesenheit ${id} nicht genehmigt`);
    antragIds.push(id);
  }

  // — les Schulungen (UP) : la porte de la Verwaltung.
  await alsAkteur(AKTEURE.verwaltung, async () => {
    for (const s of entfaltet.schulungen) {
      if (s.von > bisDatum) continue;
      vi.setSystemTime(D(s.von));
      await verwaltungRepository.schulungSpeichern({
        id: `vt-up-${s.maId}-${s.von}`, mitarbeiterId: s.maId, thema: s.thema,
        von: s.von, bis: s.bis, stundenProTag: 8,
      });
    }
  });

  // — le Büro : saisi jour après jour, puis CONTRÔLÉ (Bloc 15 : seul le
  //   validé fait foi, et c'est ce que `kategorienAusDaten` lit).
  await alsAkteur(AKTEURE.lohn, async () => {
    for (const b of entfaltet.buero) {
      if (b.datum > bisDatum) continue;
      vi.setSystemTime(D(b.datum));
      const eintrag = await bueroRepository.eintragen({
        maId: b.maId, datum: b.datum, von: b.von, bis: b.bis,
        notiz: "Bürotag", akteur: AKTEURE.lohn.name,
      });
      await bueroRepository.pruefen(eintrag.id, AKTEURE.lohn.name + " · Prüfung");   // QCM B6 : vier Augen — validiert wird von einer zweiten Person
    }
  });

  // — la Bestätigung, Schicht par Schicht, À SA DATE. La porte de la paie
  //   (lib/woche.js) exige une confirmation pour tout jour ≥ 2026-08-04 :
  //   sans ce passage, aucune Schicht du monde ne paierait un centime.
  for (const [tag, week] of wochen) {
    const eins = weekEinsaetze(week);
    for (const e of eins) {
      const d = dayDate(week.monday, e.tag);
      if (!d || isoDay(d) > bisDatum) continue;
      vi.setSystemTime(d);
      await bestaetigungRepository.antwort({
        tag, name: e.name, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
        status: "bestaetigt", snap: schnappschuss(e, week.monday), quelle: "app",
        alleSchichten: eins.filter((x) => x.name === e.name)
          .map((x) => `b${x.block}:t${x.tag}:p${x.pi}`),
      });
    }
  }
  // La porte lit `conf`/`conf2` par ce point de passage — un seul, et il est
  // dans le repository (« chaque list() la rafraîchit »).
  for (const tag of index) await bestaetigungRepository.list(tag);

  // — la Durchführung : le constat de l'Einsatzleitung APRÈS la Schicht.
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (const [tag, week] of wochen) {
      for (const e of weekEinsaetze(week)) {
        const d = dayDate(week.monday, e.tag);
        if (!d || isoDay(d) > bisDatum) continue;
        vi.setSystemTime(new Date(d.getTime() + 20 * 3600000));
        await durchfuehrungRepository.setzen({
          tag, name: e.name, maId: (maVon(e.name) || {}).id || null,
          schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
          status: "durchgefuehrt", akteur: AKTEURE.einsatzleiter.name,
          rolle: "einsatzleiter", schichtDatum: isoDay(d),
        });
      }
    }
  });
  setDurchfuehrung(await durchfuehrungRepository.list());

  // — l'Ist : les heures RÉELLEMENT constatées, là où elles s'écartent du plan
  //   (cahier §10, NW01). Écriture directe NOMMÉE : `state:ist` n'a pas de
  //   repository dans la maison (seul `legacy/App.jsx#saveIst` l'écrit).
  const ist = {};
  for (const ref of einsatzRef.values()) {
    if (!ref.ist || ref.datum > bisDatum) continue;
    ist[ref.id] = { st: "ok", von: ref.ist.von, bis: ref.ist.bis,
      wer: AKTEURE.einsatzleiter.name, ts: `${ref.datum}T20:00:00.000Z` };
  }
  await sSet(IST_KEY, ist);

  // — les Abzüge du cahier §9. DEUX portes différentes, donc deux motifs
  //   distincts sur la même Lohnart 2000 (décision S52).
  const abzugIds = { vorschuss: [], kraftstoff: [] };
  for (const m of DATENSATZ.mitarbeiter) {
    for (const abz of m.abzuege || []) {
      if (abz.art === "vorschuss") {
        vi.setSystemTime(D(`${abz.monat}-05`));
        const antrag = await alsAkteur(AKTEURE.master, () => antraegeRepository.antragStellen({
          id: `vt-vorschuss-${m.id}-${abz.monat}`, typ: "vorschuss", name: m.name,
          mitarbeiterId: m.id, betrag: abz.betrag, grund: abz.grund,
        }));
        await alsAkteur(AKTEURE.master, () => antraegeRepository.antragBearbeiten({
          id: antrag.id, status: "genehmigt", bearbeitetVon: AKTEURE.master.name,
          darfEntscheiden: true,
        }));
        vi.setSystemTime(D(`${abz.monat}-28`));
        await alsAkteur(AKTEURE.lohn, () => antraegeRepository.vorschussAbziehen({
          id: antrag.id, abgezogenVon: AKTEURE.lohn.name, monat: abz.monat,
          betrag: abz.betrag, rolle: "lohn",
        }));
        abzugIds.vorschuss.push(antrag.id);
      }
      if (abz.art === "kraftstoff") {
        // La dette de carburant naît d'un Tankbeleg PLUS PETIT que la somme
        // libérée : c'est la chaîne réelle (Anfrage → Freigabe → Beleg →
        // Prüfung), pas une dette posée à la main.
        vi.setSystemTime(D(`${abz.monat}-08`));
        // 17.09.2026 — l'Anfrage est celle de l'HOMME : l'app l'envoie depuis
        // l'écran du Mitarbeiter (modules/kraftstoff/hooks.js), et la commande
        // métier le dit — « le domaine kraftstoff gouverne qui TRAITE, pas qui
        // demande ». Le monde jouait l'Einsatzleitung, qui n'a pas la vue « fuel ».
        const anfrage = await alsAkteur({ name: m.name, drole: "mitarbeiter" }, () => kraftstoffRepository.einreichen({
          maId: m.id, maName: m.name, name: m.name, betragVorschlag: 100,
          besonderheit: true, grund: "Tanken Werkstattfahrt",
          // La part de carburant que cette chaîne libère appartient AU
          // CHANTIER, pas au pot commun : sans `schichtInfo.baustelle`,
          // `kostenAusKraftstoff` la range en Pauschal-Umlage et les 100,00 €
          // se répartissent sur les trois chantiers au lieu du sien.
          schichtInfo: { baustelle: baustelleName(abz.baustelle) },
          anr: (DATENSATZ.baustellen.find((b) => b.key === abz.baustelle) || {}).anr || "",
        }));
        vi.setSystemTime(D(`${abz.monat}-09`));
        await alsAkteur(AKTEURE.master, () => kraftstoffRepository.annehmen({
          anfrageId: anfrage.id, betragFreigegeben: 100, notiz: "Vorkasse Tanken",
          bearbeiter: AKTEURE.master.name, rolle: "master",
        }));
        const ueber = await kraftstoffRepository.uebersicht(m.id);
        const tx = ((ueber.anfragen || []).find((a) => a.id === anfrage.id) || {}).transaktion;
        if (!tx) throw new Error("Kraftstoff: keine Transaktion zur Freigabe");
        vi.setSystemTime(D(`${abz.monat}-10`));
        await alsAkteur(AKTEURE.master, () => kraftstoffRepository.belegEinreichen({
          maId: m.id, transaktionId: tx.id, dateiId: "tankbeleg-" + tx.id, belegBetrag: 100 - abz.betrag,
          tankstelle: "Shell A5",
        }));
        const ueber2 = await kraftstoffRepository.uebersicht(m.id);
        const beleg = ((ueber2.anfragen || []).find((a) => a.id === anfrage.id) || {}).beleg;
        if (!beleg) throw new Error("Kraftstoff: kein Tankbeleg zur Prüfung");
        vi.setSystemTime(D(`${abz.monat}-11`));
        await alsAkteur(AKTEURE.master, () => kraftstoffRepository.belegPruefen({
          belegId: beleg.id, betragFinal: 100 - abz.betrag, bearbeiter: AKTEURE.master.name,
        }));
        vi.setSystemTime(D(`${abz.monat}-27`));
        const vorschlag = await alsAkteur(AKTEURE.master, () => kraftstoffRepository.lohnabzugVorschlagen({
          maId: m.id, maName: m.name, monat: abz.monat,
          bearbeiter: AKTEURE.master.name, grund: abz.grund,
        }));
        await alsAkteur(AKTEURE.lohn, () => kraftstoffRepository.lohnabzugBestaetigen({
          id: vorschlag.id, bearbeiter: AKTEURE.lohn.name, monat: abz.monat,
        }));
        abzugIds.kraftstoff.push(vorschlag.id);
      }
    }
  }

  // — le Kraftstoff du cahier §14, par SON module : une Anfrage libérée porte
  //   son euro au chantier nommé dans `schichtInfo.baustelle`
  //   (`statistik/sammler.js#kostenAusKraftstoff` lit `betragFreigegeben`).
  //   La part déjà libérée par la chaîne du Tankbeleg (§9) est retranchée :
  //   elle est DÉJÀ un coût du chantier, on ne la demande pas deux fois.
  const fuelIds = [];
  for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "kraftstoff")) {
    const rest = (+k.betrag || 0) - (+k.abzugAnteil || 0);
    if (!(rest > 0)) continue;
    vi.setSystemTime(D("2026-09-15"));
    // 17.09.2026 — l'Anfrage est celle de l'HOMME : l'app l'envoie depuis
    // l'écran du Mitarbeiter (modules/kraftstoff/hooks.js), et la commande
    // métier le dit — « le domaine kraftstoff gouverne qui TRAITE, pas qui
    // demande ». Le monde jouait l'Einsatzleitung, qui n'a pas la vue « fuel ».
    const anfrage = await alsAkteur({ name: DATENSATZ.mitarbeiter[0].name, drole: "mitarbeiter" }, () => kraftstoffRepository.einreichen({
      maId: DATENSATZ.mitarbeiter[0].id, maName: DATENSATZ.mitarbeiter[0].name,
      name: DATENSATZ.mitarbeiter[0].name, betragVorschlag: rest, besonderheit: true,
      grund: k.bezeichnung, schichtInfo: { baustelle: baustelleName(k.baustelle) },
      anr: (DATENSATZ.baustellen.find((b) => b.key === k.baustelle) || {}).anr || "",
    }));
    await alsAkteur(AKTEURE.master, () => kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: rest, notiz: k.bezeichnung,
      bearbeiter: AKTEURE.master.name, rolle: "master",
    }));
    fuelIds.push(anfrage.id);
  }

  // — les trois Klärungen du cahier §10, ouvertes par le Lohnmanager sur les
  //   faits que le calendrier a posés. Chacune porte son numéro K-AAAA-MM-NNN
  //   (décision 26b), sa question et sa réponse ; la libération finale reste
  //   au banc, qui la mesure.
  const klaerungen = [];
  await alsAkteur(AKTEURE.lohn, async () => {
    vi.setSystemTime(D("2026-09-30"));
    for (const k of KLAERUNGEN) {
      const ma = maVon(k.maId);
      const fall = await lohnKlaerungRepository.anlegen({
        name: ma.name, monat: k.monat, schicht: k.schicht, grund: k.grund,
        frist: k.frist,
      }, AKTEURE.lohn.name);
      await lohnKlaerungRepository.fragen(fall.id, k.frage, AKTEURE.lohn.name);
      klaerungen.push(fall);
    }
  });
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (let i = 0; i < klaerungen.length; i++) {
      await lohnKlaerungRepository.antworten(klaerungen[i].id, KLAERUNGEN[i].antwort,
        AKTEURE.einsatzleiter.name);
    }
  });

  vi.setSystemTime(D(bisDatum));
  return { wochen, index, einsatzRef, entfaltet, antragIds, abzugIds, fuelIds,
    klaerungen: klaerungen.map((f) => ({ id: f.id, nummer: f.nummer, name: f.name })) };
}

/** Les trois anomalies du cahier §10 — une par salarié, posée dans le
 *  calendrier et NOMMÉE ici avec sa question et sa réponse. */
export const KLAERUNGEN = [
  { maId: "nw01", monat: "2026-09", schicht: "2026-09-09 · NW-B01 Frankfurt",
    frist: "2026-10-05",
    grund: "Ist-Zeit 08:00–13:00 weicht von der Durchführung ab (Plan 06:00–14:00) — 3,0 h Differenz",
    frage: "Wurde am 09.09. wirklich erst um 08:00 begonnen?",
    antwort: "Ja — verspätete Sperrpause, Beginn 08:00, Ende 13:00. Ist-Zeit ist richtig." },
  { maId: "nw02", monat: "2026-09", schicht: "2026-09-17 · NW-B02 Mannheim",
    frist: "2026-10-05",
    grund: "Krankmeldung und Arbeitsstunden am selben Tag (17.09.) — beide Quellen widersprechen sich",
    frage: "Hat NW02 am 17.09. gearbeitet oder war er krank?",
    antwort: "Gearbeitet bis 16:00, danach krank gemeldet — die AU beginnt am 18.09." },
  { maId: "nw03", monat: "2026-09", schicht: "2026-09-02 · NW-B02 Mannheim",
    frist: "2026-10-05",
    grund: "Funktion 400 ATWS B ohne gültigen Satz — die Schicht zählt mit 0,00 € (kein Satz)",
    frage: "Welcher Stundensatz gilt für 400 ATWS B?",
    antwort: "Grundlohn + Funktionszusatz 1,60 € — der Satz war nie hinterlegt." },
];

/** Ce que la porte de la paie a besoin de savoir pour relire le monde :
 *  la Bestätigung et la Durchführung sont des drapeaux de MODULE (le même
 *  procédé que `setPausenregel`) — un banc qui relit après un reset doit les
 *  reposer, sinon toutes les Schichten retombent « nicht bestätigt ». */
export async function torenNeuSetzen() {
  const [conf, conf2] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {})]);
  setBestaetigungsTor({ conf, conf2 });
  setDurchfuehrung(await sGet("state:durchfuehrung", {}));
}
