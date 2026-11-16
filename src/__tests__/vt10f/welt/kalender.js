// ============================================================
//  VT10F · LE CALENDRIER — `kalenderSpielen(bisDatum)`
//
//  Rejoue les QUATORZE JOURS du contrat §2 recoupé (24.09 → 07.10.2026) PAR
//  LES PORTES, dans l'ordre où la maison les pousse : plan → Bestätigung →
//  Durchführung/Ist → absences décidées → Büro → Material → Kraftstoff →
//  Fuhrpark → Abzüge → Rechnung de B04. Le temps est PILOTÉ
//  (`vi.setSystemTime`) jour par jour : `today0()` et `jetzt()` lisent
//  `new Date()`, et une porte qui refuse « un mois dans le futur » doit être
//  jouée à sa date.
//
//  LES CINQ PHASES (temps métier, 14 jours) — `kalenderSpielen(phaseBis("P3"))`
//  arrête le monde au 03.10 :
//    P1 SETUP        24–25.09    le plan, les premières Bestätigungen, les
//                                Ausgaben de Material, le Vorschuss demandé
//    P2 MITARBEITER  26–29.09    samedi, dimanche (SZ), Urlaub, UP, le Fahrer
//                                et sa chaîne de Tankbeleg
//    P3 CASCADES     30.09–03.10 Dokumentablauf, Panne, Wartung, Nacht (NZ),
//                                Krank, Feiertag 03.10 (FZ) — inchangée
//    P4 WIRTSCHAFT   04–06.10    dimanche (SZ), TÜV, Fremdleistungen, Material
//                                rendu intact, premiers Ausgleich dérivés
//    P5 FINAL        07.10       Abzüge du mois, Material rendu cassé, les
//                                derniers Ausgleich, RECHNUNG DE B04 (l'Erlös
//                                arrive : B04 cesse d'être unvollständig)
//  Les 21 jours d'origine (21.09 → 11.10) et la correspondance fait par fait
//  sont dans docs/AUTOPILOT/VT10F/14-TAGE.md.
//
//  LA FORME DU PLAN. Un Kasten (bloc) = UNE Baustelle × UN Mitarbeiter, avec
//  une seule ligne de personnel (pi = 0). MOTIF : `days[d].uhrzeit` est
//  l'horaire DU BLOC pour ce jour — deux hommes au même chantier le même jour
//  à des heures différentes ne tiennent pas dans un bloc. Un bloc par homme
//  rend chaque horaire exact et laisse l'identifiant positionnel
//  `${semaine}_${bloc}_${jour}_${personne}` (src/lib/woche.js) sans collision.
//  L'agrégat par chantier ne s'en trouve pas changé : la Statistik groupe par
//  le TITRE du Kasten (`e.baustelle`).
//
//  LES ÉCRITURES DIRECTES NOMMÉES : `state:ist` (le constat d'heures réelles,
//  écrit par l'écran de la Durchführung — il n'a pas de repository) et
//  `state:finanzen` (par `rechnungenSchreiben`, la GARDE d'abord — voir
//  welt.js). Ce sont les MÊMES exceptions que VT-LNS, pas une de plus.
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
import { materialRepository } from "../../../modules/material/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { AKTEURE, DATENSATZ, KALENDER, alsAkteur, baustelleName, maVon,
  rechnungenSchreiben } from "./welt.js";

export const IST_KEY = "state:ist";
/** La photo que la Rückgabe exige (elle est Pflicht) — une pièce du monde. */
export const MATERIAL_FOTO = "file:vt10f-material-foto";

const D = (iso) => new Date(`${iso}T00:00:00`);
const wochentag = (iso) => (D(iso).getDay() + 6) % 7;      // 0 = lundi … 6 = dimanche
const werktag = (iso) => wochentag(iso) <= 4;
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - wochentag(iso)); return d; };
const FEIERTAGE = new Set(DATENSATZ.zuschlaege.feiertage);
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
  for (let brut = netto; brut <= netto + 180; brut++) {
    if (netMinutes(von, plusMin(von, brut)) === netto) return plusMin(von, brut);
  }
  throw new Error(`Ausgleich: keine Brutto-Zeit ergibt ${netto} Netto-Minuten`);
};
/** Tous les jours de la fenêtre du monde, du premier au dernier. */
function tageDerPeriode() {
  const out = [];
  for (let d = D(KALENDER.von); isoDay(d) <= KALENDER.bis; d.setDate(d.getDate() + 1)) out.push(isoDay(d));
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
  const alleTage = tageDerPeriode();
  for (const [maId, spec] of Object.entries(KALENDER.mitarbeiter)) {
    const belegt = new Set();
    for (const s of spec.sonder || []) {
      schichten.push({ ...s, maId });
      belegt.add(s.datum);
    }
    for (const a of spec.abwesenheit || []) {
      abwesenheiten.push({ ...a, maId });
      // Un jour d'absence ne porte pas de Schicht de série — sauf si le cas
      // le demande expressément (`ohneSchichtSperre`), pour les mondes où
      // « absent ET des heures » est justement l'anomalie à faire remonter.
      if (!a.ohneSchichtSperre) for (const t of absenzTage(a)) belegt.add(t);
      if (a.typ === "up") {
        schulungen.push({ maId, von: a.von, bis: a.bis,
          thema: a.grund || "Sicherheitsunterweisung (UP)" });
      }
    }
    for (const b of spec.buero || []) { buero.push({ ...b, maId }); belegt.add(b.datum); }
    for (const g of spec.ausgleich || []) {
      // LE JOUR D'UN AUSGLEICH EST TOUJOURS RETENU, même quand `minuten` vaut
      // 0. C'est ce qui rend la dérivation STABLE : la base ne bouge pas selon
      // le résultat qu'on cherche, sinon chercher l'écart le déplacerait.
      belegt.add(g.datum);
      if (!(+g.minuten > 0)) continue;
      schichten.push({ datum: g.datum, funktion: g.funktion, von: g.von,
        bis: bisFuerNetto(g.von, +g.minuten), baustelle: g.baustelle,
        fall: "Ausgleich (dérivé — voir orakel.json)", maId });
    }
    if (spec.serie) {
      for (const t of alleTage) {
        // La série ne travaille NI le week-end NI un jour férié : les samedis,
        // les dimanches et le 03.10 sont des cas NOMMÉS, jamais un effet de bord.
        if (!werktag(t) || FEIERTAGE.has(t) || belegt.has(t)) continue;
        schichten.push({ datum: t, ...spec.serie, fall: "Serie", maId });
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
  const einsatzRef = new Map();     // `${maId}|${datum}` → { weekTag, bi, tag, pi, … }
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
    const bs = DATENSATZ.baustellen.find((x) => x.key === s.baustelle) || {};
    block.titles[d] = bName;
    block.days[d] = { ...leererTag(), uhrzeit: `${s.von}-${s.bis}`,
      kunde: bs.kunde || "", anr: bs.anr || "", status: "Erfolgreich" };
    block.pers[0].perDay[d] = { funktion: s.funktion, gemeldet: maVon(s.maId).name,
      abgerechnet: "", auto: "", maId: s.maId, abMaId: "" };
    einsatzRef.set(`${s.maId}|${s.datum}`, {
      weekTag: tag, monday, bi, tag: d, pi: 0,
      schichtKey: `b${bi}:t${d}:p${0}`, id: `${tag}_${bi}_${d}_${0}`,
      datum: s.datum, maId: s.maId, ist: s.ist || null,
    });
  }
  const index = [...wochen.keys()]
    .sort((a, b) => wochen.get(a).monday.localeCompare(wochen.get(b).monday));
  return { wochen, index, einsatzRef };
}

// ------------------------------------------------------------
//  ③ LE REJEU
// ------------------------------------------------------------
export async function kalenderSpielen(bisDatum = DATENSATZ.periode.bis) {
  const entfaltet = kalenderEntfalten();
  const schichten = entfaltet.schichten.filter((s) => s.datum <= bisDatum);
  const { wochen, index, einsatzRef } = wochenBauen(schichten);
  const bis = (iso) => String(iso) <= bisDatum;

  // — le plan : la porte unique des semaines (data/repositories/planung.js).
  await alsAkteur(AKTEURE.einsatzleiter, async () => {
    for (const [tag, week] of wochen) await planungRepository.writeWeek(tag, week);
    await planungRepository.writeIndex(index);
  });

  // — les Anträge d'ABSENCE (Krank, Urlaub) : la porte du module abwesenheit
  //   (`abwesenheitTor`). Elle ne tient PAS la plume — elle relit le magasin,
  //   juge le chevauchement, et passe la liste fraîche à l'unique écrivain de
  //   `state:antraege` (n°119). Décider un Urlaub reste l'affaire de la GF
  //   (n°96) : c'est donc la GF qui tranche, pas le Master.
  const schreibeAntraege = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
  const antragIds = [];
  for (const a of entfaltet.abwesenheiten) {
    if (a.typ !== "krank" && a.typ !== "urlaub") continue;
    if (!bis(a.von)) continue;
    const ma = maVon(a.maId);
    const id = `vt10f-${a.typ}-${a.maId}-${a.von}`;
    vi.setSystemTime(D(a.von));
    const neu = { id, typ: a.typ, name: ma.name, mitarbeiterId: ma.id,
      von: a.von, bis: a.bis, status: "beantragt",
      grund: a.grund || (a.typ === "krank" ? "Krankmeldung mit AU" : "Urlaubsantrag"),
      createdAt: `${a.von}T07:00:00.000Z` };
    const gestellt = await alsAkteur(AKTEURE.ma[a.maId], () =>
      abwesenheitTor.erfassen({ neu, schreibe: schreibeAntraege }));
    if (gestellt.konflikt) throw new Error(`Abwesenheit ${id} kollidiert — der Kalender widerspricht sich`);
    const entschieden = await alsAkteur(AKTEURE.gf, () =>
      abwesenheitTor.entscheiden({ id, status: "genehmigt", schreibe: schreibeAntraege }));
    if (!entschieden.ok) throw new Error(`Abwesenheit ${id} nicht genehmigt`);
    antragIds.push(id);
  }

  // — les Schulungen (UP) : la porte de la Verwaltung.
  await alsAkteur(AKTEURE.verwaltung, async () => {
    for (const s of entfaltet.schulungen) {
      if (!bis(s.von)) continue;
      vi.setSystemTime(D(s.von));
      await verwaltungRepository.schulungSpeichern({
        id: `vt10f-up-${s.maId}-${s.von}`, mitarbeiterId: s.maId, thema: s.thema,
        von: s.von, bis: s.bis, stundenProTag: 8,
      });
    }
  });

  // — le Büro de T03 (double domaine) : saisi jour après jour, puis CONTRÔLÉ
  //   (Bloc 15 : seul le validé fait foi, et c'est ce que `kategorienAusDaten`
  //   lit).
  await alsAkteur(AKTEURE.lohn, async () => {
    for (const b of entfaltet.buero) {
      if (!bis(b.datum)) continue;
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
      if (!d || !bis(isoDay(d))) continue;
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
        if (!d || !bis(isoDay(d))) continue;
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

  // — l'Ist : les heures RÉELLEMENT constatées, là où elles s'écartent du
  //   plan. Écriture directe NOMMÉE : `state:ist` n'a pas de repository dans
  //   la maison (seul `legacy/App.jsx#saveIst` l'écrit).
  const ist = {};
  for (const ref of einsatzRef.values()) {
    if (!ref.ist || !bis(ref.datum)) continue;
    ist[ref.id] = { st: "ok", von: ref.ist.von, bis: ref.ist.bis,
      wer: AKTEURE.einsatzleiter.name, ts: `${ref.datum}T20:00:00.000Z` };
  }
  await sSet(IST_KEY, ist);

  // — LE MATERIAL, par SON module et par la chaîne entière : Ausgabe (avec
  //   destinataire — sans lui personne n'est relancé, n°8 du cahier), puis
  //   Rückgabe einreichen → entscheiden. Ce qui revient « defekt » reste un
  //   coût : la valeur est détruite même si la pièce rentre.
  const materialIds = { ausgaben: [], rueckgaben: [] };
  const artikelId = {};
  {
    const inv = (await materialRepository.uebersicht()).inventar || [];
    for (const a of DATENSATZ.material.artikel) {
      const treffer = inv.find((x) => x.name === a.name);
      if (treffer) artikelId[a.id] = treffer.id;
    }
  }
  await alsAkteur(AKTEURE.material, async () => {
    for (const a of DATENSATZ.material.ausgaben) {
      if (!bis(a.datum)) continue;
      vi.setSystemTime(D(a.datum));
      const ma = maVon(a.maId);
      const b = await materialRepository.bewegungBuchen({
        artikelId: artikelId[a.artikelId], typ: "ausgabe",
        baustelle: baustelleName(a.baustelle), menge: a.menge,
        wer: AKTEURE.material.name, empfaenger: ma.name, empfaengerId: ma.id,
        empfaengerGeplant: true, uebergabeArt: "qr",
        notiz: "VT10F · Ausgabe", zustand: "einsatzbereit",
      });
      materialIds.ausgaben.push(b.id);
    }
  });
  for (const r of DATENSATZ.material.rueckgaben || []) {
    if (!bis(r.datum)) continue;
    vi.setSystemTime(D(r.datum));
    const ma = maVon(r.maId);
    const eingereicht = await alsAkteur(AKTEURE.ma[r.maId], () =>
      materialRepository.rueckgabeEinreichen({
        artikelId: artikelId[r.artikelId], baustelle: baustelleName(r.baustelle),
        menge: r.menge, maId: ma.id, maName: ma.name,
        fotoId: MATERIAL_FOTO, fotoName: "VT10F-Rueckgabe.jpg",
        notiz: "VT10F · Rückgabe", zustand: r.zustand,
      }));
    await alsAkteur(AKTEURE.material, () => materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: eingereicht.id, status: r.status, wer: AKTEURE.material.name,
      notiz: r.zustand === "defekt" ? "Gehäuse gebrochen — nicht einsatzbereit" : "geprüft, i. O.",
    }));
    materialIds.rueckgaben.push(eingereicht.id);
  }

  // — LE KRAFTSTOFF, par SON module : une Anfrage libérée porte son euro au
  //   chantier nommé dans `schichtInfo.baustelle`
  //   (`statistik/sammler.js#kostenAusKraftstoff` lit `betragFreigegeben`).
  const fuelIds = [];
  for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "kraftstoff")) {
    if (!bis(k.datum)) continue;
    const ma = maVon(k.maId);
    vi.setSystemTime(D(k.datum));
    // 17.09.2026 — L'ANFRAGE EST CELLE DE L'HOMME, et le monde la joue comme
    // l'app : `modules/kraftstoff/hooks.js` l'envoie depuis l'écran du
    // Mitarbeiter, avec SON maId. La commande métier le dit mot pour mot —
    // « le demandeur est le MITARBEITER : il demande pour lui-même ; le
    // domaine kraftstoff gouverne qui TRAITE, pas qui demande »
    // (lib/befehle.metier.js#tankAnfrageEinreichen). Le monde jouait
    // l'Einsatzleitung, qui n'a même pas la vue « fuel ».
    const anfrage = await alsAkteur(AKTEURE.ma[ma.id] || AKTEURE.einsatzleiter, () => kraftstoffRepository.einreichen({
      maId: ma.id, maName: ma.name, name: ma.name, betragVorschlag: k.betrag,
      besonderheit: true, grund: k.bezeichnung,
      // Sans `schichtInfo.baustelle`, `kostenAusKraftstoff` range l'euro en
      // Pauschal-Umlage et il se répartit sur les quatre chantiers.
      schichtInfo: { baustelle: baustelleName(k.baustelle) },
      anr: (baustelleVonKey(k.baustelle) || {}).anr || "",
    }));
    await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: k.betrag, notiz: k.bezeichnung,
      bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff",
    }));
    fuelIds.push(anfrage.id);
  }

  // — LES ABZÜGE (§9 du moule) — DEUX portes différentes, donc deux motifs
  //   distincts sur la même Lohnart 2000 (décision S52) : le Vorschuss (par
  //   les Anträge) et la différence de Tankbeleg (par le Kraftstoff).
  const abzugIds = { vorschuss: [], kraftstoff: [] };
  const KETTE = DATENSATZ.kraftstoffAbzugKette;
  for (const m of DATENSATZ.mitarbeiter) {
    for (const abz of m.abzuege || []) {
      if (abz.art === "vorschuss") {
        // n°115, LE 15 QUI COUPE : un Vorschuss accordé APRÈS le 15 part au
        // salaire du mois SUIVANT. Demandé le 22.09, il se coupe donc sur la
        // paie d'octobre — et c'est la maison qui le dit, pas le calendrier.
        if (!bis(abz.abgezogenAm)) continue;
        vi.setSystemTime(D(abz.beantragtAm));
        const antrag = await alsAkteur(AKTEURE.ma[m.id], () => antraegeRepository.antragStellen({
          id: `vt10f-vorschuss-${m.id}-${abz.monat}`, typ: "vorschuss", name: m.name,
          mitarbeiterId: m.id, betrag: abz.betrag, grund: abz.grund,
        }));
        await alsAkteur(AKTEURE.gf, () => antraegeRepository.antragBearbeiten({
          id: antrag.id, status: "genehmigt", bearbeitetVon: AKTEURE.gf.name,
          darfEntscheiden: true,
        }));
        vi.setSystemTime(D(abz.abgezogenAm));
        await alsAkteur(AKTEURE.lohn, () => antraegeRepository.vorschussAbziehen({
          id: antrag.id, abgezogenVon: AKTEURE.lohn.name, monat: abz.monat,
          betrag: abz.betrag, rolle: "lohn",
        }));
        abzugIds.vorschuss.push(antrag.id);
      }
      if (abz.art === "kraftstoff") {
        // La dette de carburant naît d'un Tankbeleg PLUS PETIT que la somme
        // libérée : c'est la chaîne réelle (Anfrage → Freigabe → Beleg →
        // Prüfung → Lohnabzug), pas une dette posée à la main. Le chantier
        // porte l'avance PUIS la Belegdifferenz, datée du jour du contrôle
        // (décisions 33 et 34) : au total, l'argent réellement dépensé.
        // Les cinq dates de la chaîne vivent dans le SOL (kraftstoffAbzugKette.tage),
        // plus dans ce fichier : sur 14 jours elles ne peuvent plus être « le
        // 22 du mois », et le sol est l'unique endroit où une date se lit.
        const T = KETTE.tage;
        if (!bis(T.vorschlag)) continue;
        vi.setSystemTime(D(T.anfrage));
        // Même règle qu'au premier dépôt : l'homme demande pour lui-même.
        const anfrage = await alsAkteur(AKTEURE.ma[m.id] || AKTEURE.einsatzleiter, () => kraftstoffRepository.einreichen({
          maId: m.id, maName: m.name, name: m.name, betragVorschlag: KETTE.freigegeben,
          besonderheit: true, grund: "Tanken Werkstattfahrt",
          schichtInfo: { baustelle: baustelleName(abz.baustelle) },
          anr: (baustelleVonKey(abz.baustelle) || {}).anr || "",
        }));
        vi.setSystemTime(D(T.freigabe));
        await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.annehmen({
          anfrageId: anfrage.id, betragFreigegeben: KETTE.freigegeben, notiz: "Vorkasse Tanken",
          bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff",
        }));
        const ueber = await kraftstoffRepository.uebersicht(m.id);
        const tx = ((ueber.anfragen || []).find((a) => a.id === anfrage.id) || {}).transaktion;
        if (!tx) throw new Error("Kraftstoff: keine Transaktion zur Freigabe");
        vi.setSystemTime(D(T.beleg));
        await alsAkteur(AKTEURE.ma[m.id], () => kraftstoffRepository.belegEinreichen({
          maId: m.id, transaktionId: tx.id, dateiId: "tankbeleg-" + tx.id, belegBetrag: KETTE.beleg,
          tankstelle: "Shell A5",
        }));
        const ueber2 = await kraftstoffRepository.uebersicht(m.id);
        const beleg = ((ueber2.anfragen || []).find((a) => a.id === anfrage.id) || {}).beleg;
        if (!beleg) throw new Error("Kraftstoff: kein Tankbeleg zur Prüfung");
        vi.setSystemTime(D(T.pruefung));
        await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.belegPruefen({
          belegId: beleg.id, betragFinal: KETTE.beleg, bearbeiter: AKTEURE.kraftstoff.name,
        }));
        vi.setSystemTime(D(T.vorschlag));
        const vorschlag = await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.lohnabzugVorschlagen({
          maId: m.id, maName: m.name, monat: abz.monat,
          bearbeiter: AKTEURE.kraftstoff.name, grund: abz.grund,
        }));
        await alsAkteur(AKTEURE.lohn, () => kraftstoffRepository.lohnabzugBestaetigen({
          id: vorschlag.id, bearbeiter: AKTEURE.lohn.name, monat: abz.monat,
        }));
        abzugIds.kraftstoff.push(vorschlag.id);
      }
    }
  }

  // — LE FUHRPARK : Panne, Wartung, TÜV. `sammler.js#kostenAusEreignissen`
  //   rend une position SANS Baustelle (« un véhicule roule pour tous les
  //   chantiers ») : c'est le Statistiker qui l'affecte, par SA porte
  //   (`zuordnungSetzen`, statut « manuell »), avec son nom au Verlauf. Deux
  //   gestes, deux domaines — jamais un raccourci qui poserait la Baustelle
  //   dans le dossier du véhicule.
  const ereignisIds = [];
  for (const e of DATENSATZ.fuhrparkEreignisse || []) {
    if (!bis(e.datum)) continue;
    vi.setSystemTime(D(e.datum));
    const fz = (await fuhrparkRepository.liste()).find((x) => x.kennzeichen
      === (DATENSATZ.fahrzeuge.find((f) => f.id === e.fahrzeugId) || {}).kennzeichen);
    const neu = await alsAkteur(AKTEURE.fuhrpark, () => fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: fz.id, typ: e.typ, datum: e.datum,
      beschreibung: e.beschreibung, kosten: e.kosten, rolle: "fuhrpark",
    }));
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: `ereignis:${neu.id}`, status: "manuell",
      baustelle: baustelleName(e.baustelle), akteur: AKTEURE.statistiker.name,
      drole: "statistiker", datum: e.datum, kategorie: "steuern",
    }));
    ereignisIds.push(neu.id);
  }

  // — LA RECHNUNG DE B04 (phase P5). Tant qu'elle n'est pas posée, la
  //   Baustelle est UNVOLLSTÄNDIG : `erloesFehlt` est vrai et elle n'est PAS
  //   déclarée déficitaire (S-116/S-120 : une Baustelle sans Erlös enregistré
  //   n'est pas condamnée à tort). Posée, elle rend son Ergebnis.
  const spaeteRechnungen = DATENSATZ.baustellen.filter((b) =>
    b.rechnung.phase !== "P1" && bis(b.rechnung.gestelltAm || b.rechnung.bis));
  if (spaeteRechnungen.length) {
    vi.setSystemTime(D(spaeteRechnungen[0].rechnung.gestelltAm || bisDatum));
    await rechnungenSchreiben(spaeteRechnungen);
  }

  vi.setSystemTime(D(bisDatum));
  return { wochen, index, einsatzRef, entfaltet, antragIds, abzugIds, fuelIds,
    materialIds, ereignisIds, artikelId,
    rechnungen: spaeteRechnungen.map((b) => b.rechnung.nr) };
}

/** La fiche d'une Baustelle par sa clef — local, pour ne pas ré-importer. */
function baustelleVonKey(key) {
  return DATENSATZ.baustellen.find((b) => b.key === key
    || b.name === baustelleName(key)) || null;
}

/** Ce que la porte de la paie a besoin de savoir pour relire le monde :
 *  la Bestätigung et la Durchführung sont des drapeaux de MODULE (le même
 *  procédé que `setPausenregel`) — un banc qui relit après un reset doit les
 *  reposer, sinon toutes les Schichten retombent « nicht bestätigt ». */
export async function torenNeuSetzen() {
  const [conf, conf2] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {})]);
  setBestaetigungsTor({ conf, conf2 });
  setDurchfuehrung(await sGet("state:durchfuehrung", {}));
}
