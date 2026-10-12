// ============================================================
//  LAUF 4 · LE BANC · LES LECTEURS (Wortlaut 540, concept §4.1 point 2).
//
//  Un geste dit qui doit relire son effet, et où : `lesen: [{ profil, schirm,
//  anker, wert?, zustand?, ref? }]`. Le banc relit chaque entrée deux fois :
//    1. par le LECTEUR du module (la porte de lecture de l'app, ou le lecteur
//       partagé de messung.js quand il existe : `lohnMonat`,
//       `bueroMonatJeMitarbeiter`), qui rend { wert, zustand } ;
//    2. par le BALISAGE de l'écran du rôle quand le banc sait le rendre
//       (schirme.mjs), où l'ANCRE doit se trouver et la valeur se lire.
//  Une entrée est verte quand le lecteur rend la valeur et le statut attendus,
//  et, si l'écran est rendu, quand l'ancre y est et y dit la même chose.
//
//  L'objet relu : `ref` de l'entrée, sinon l'eingabe du geste (maId,
//  baustelle, datum, schicht), sinon l'acteur quand c'est un Mitarbeiter.
//
//  POURQUOI `weltLesen` ET NON `mondeJusqua` : `mondeJusqua(bis)` (messung.js:40)
//  REBÂTIT le monde (weltBauen + kalenderSpielen) avant de le mesurer ; le banc
//  du LAUF 4, lui, mesure le monde que ses gestes ont écrit. `weltLesen` lit
//  donc, par les mêmes portes et dans le même ordre que messung.js:43-63, les
//  seuls champs que `lohnMonat` et `bueroMonatJeMitarbeiter` consomment. Le
//  jour où messung.js sépare la mesure de la construction, ce bloc disparaît.
// ============================================================
import { sGet } from "../../../../src/lib/storage.js";
import { allEinsaetze } from "../../../../src/lib/woche.js";
import { dayDate } from "../../../../src/lib/dates.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bestaetigungRepository } from "../../../../src/modules/bestaetigung/repository.js";
import { wochenStatus } from "../../../../src/modules/bestaetigung/logic.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { verlaufListe } from "../../../../src/lib/verlauf.js";
import { notificationsRepository } from "../../../../src/modules/notifications/repository.js";
import { kraftstoffRepository } from "../../../../src/modules/kraftstoff/repository.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../../../src/modules/fahrgemeinschaft/repository.js";
import { statistikRepository } from "../../../../src/modules/statistik/repository.js";
import { koordinationRepository } from "../../../../src/modules/koordination/repository.js";
import { eintragVon, anwesenVorher } from "../../../../src/modules/durchfuehrung/logic.js";
import { verwaltungRepository } from "../../../../src/modules/verwaltung/repository.js";
import { abwesenheitTor } from "../../../../src/modules/abwesenheit/repository.js";
import { stammdatenLesenNorm, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { lohnMonat, bueroMonatJeMitarbeiter } from "../../../../src/__tests__/vt2609/welt/messung.js";
import { DROLE_VON_PROFIL } from "./akteure.mjs";
import { einsatzFinden, wocheVon } from "./aufrufer.mjs";
import { schirmRendern, ankerFinden, sichtbar, zeilenMit } from "./schirme.mjs";
import { wertGleich, alsZahl } from "../vergleich.mjs";

/** Le libellé d'écran d'un statut de Bestätigung (SchichtBestaetigung.jsx:30-36). */
export const ZUSTAND_LABEL = Object.freeze({
  bestaetigt: "bestätigt", abgelehnt: "abgelehnt", pendeln: "unsicher", geaendert: "neu zu bestätigen", offen: "offen",
});
const fold = (s) => String(s == null ? "" : s).normalize("NFC").toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").trim();
/** Un statut attendu (« bestätigt ») égale-t-il un statut lu (code ou libellé) ? */
export const zustandGleich = (soll, ist) => {
  if (soll == null) return true;
  const s = fold(soll);
  return [ist && ist.code, ist && ist.label, typeof ist === "string" ? ist : null].filter(Boolean).some((x) => fold(x) === s);
};

/** Le monde que lisent les lecteurs de messung.js, lu sans le rebâtir. */
export async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  return {
    weeks, sd, data, einsaetze,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
  };
}

/** L'objet relu par une entrée de `lesen`. */
export function zielVon(l, ctx) {
  const e = { ...((ctx.geste && ctx.geste.eingabe) || {}), ...((l && l.ref) || {}) };
  // 12.10.2026 — LE GESTE NOMME SON HOMME COMME L'ÉCRAN LE MONTRE. Un eingabe
  // écrit « mitarbeiter: "M03" » (le Leitstand du carburant), « empfaengerId »
  // (le comptoir du matériel) ou « fahrer » (le covoiturage) là où le lecteur
  // attendait `maId`. Sans cette lecture, un relevé sur l'écran du Mitarbeiter
  // disait « aucun maId dans le geste » alors que le geste le nommait deux
  // lignes plus haut. L'acteur ne vient qu'en DERNIER : un geste de la Lohn
  // qui parle de M03 ne se relit pas sur l'écran de la Lohn.
  if (!e.maId) for (const k of ["mitarbeiter", "empfaengerId", "empfaenger", "fahrer", "maName"]) {
    const m = e[k] ? maVon(e[k]) : null;
    if (m) { e.maId = m.id; break; }
  }
  if (!e.maId && ctx.akteur && ctx.akteur.maId) e.maId = ctx.akteur.maId;
  if (!e.datum) e.datum = ctx.tag;
  return e;
}

/** La Schicht d'un homme et son statut de Bestätigung, comme le plan les montre. */
async function schichtLesen(z) {
  const f = await einsatzFinden({ maId: z.maId, baustelle: z.baustelle, datum: z.datum, schicht: z.schicht || null });
  if (f.monde) return { gefunden: false, motif: f.monde };
  const { conf, conf2 } = await bestaetigungRepository.list(f.tag);
  // `list` repose la porte de confirmation (repository.js:133) : on relit la
  // semaine APRÈS, pour que `wirk` dise ce que la paie voit maintenant.
  const g = await einsatzFinden({ maId: z.maId, baustelle: z.baustelle, datum: z.datum, schicht: z.schicht || null });
  const st = wochenStatus(g.week, conf, conf2).get(g.e.id);
  const code = (st && st.st) || "offen";
  return { gefunden: true, e: g.e, status: st || null, wert: g.e.uhrzeit,
    zustand: { code, label: ZUSTAND_LABEL[code] || code },
    // Ce que la LIGNE de l'écran montre à côté de l'horaire : le geste l'écrit
    // souvent en entier (« Tobias Reim · abgelehnt · Arzttermin »).
    felder: { name: g.e.name, baustelle: g.e.baustelle, uhrzeit: g.e.uhrzeit, funktion: g.e.funktion,
      datum: z.datum, grund: (st && st.grund) || null, erfasstVon: (st && st.erfasst_von) || null } };
}

// ------------------------------------------------------------
//  Un lecteur par écran ; chacun rend { gefunden, wert, zustand, motif?, roh? }
// ------------------------------------------------------------
export const LESER = {
  async plan(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async bestaetigung(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async wochenplan(l, ctx) { return schichtLesen(zielVon(l, ctx)); },
  async durchfuehrung(l, ctx) {
    const r = await schichtLesen(zielVon(l, ctx));
    if (!r.gefunden) return r;
    const code = r.e.durchgefuehrt ? "durchgefuehrt" : "offen";
    return { ...r, zustand: { code, label: r.e.durchgefuehrt ? "durchgeführt" : "offen" } };
  },
  // Le Büro : une entrée (homme, jour), ou le mois entier quand `ref.monat` est dit.
  async buero(l, ctx) {
    const z = zielVon(l, ctx);
    if (z.monat) {
      const W = await weltLesen();
      const m = bueroMonatJeMitarbeiter(W, z.monat)[z.maId];
      if (!m) return { gefunden: false, motif: `aucune ligne Büro de ${z.maId} en ${z.monat}` };
      return { gefunden: true, wert: l.feld ? m[l.feld] : m.stunden, zustand: null, roh: m };
    }
    const e = (await bueroRepository.liste()).find((x) => x.maId === z.maId && x.datum === z.datum);
    if (!e) return { gefunden: false, motif: `aucune entrée Büro de ${z.maId} le ${z.datum}` };
    const code = e.geprueft ? "geprueft" : "erfasst";
    const ma = maVon(z.maId);
    return { gefunden: true, wert: e.stunden, zustand: { code, label: e.geprueft ? "geprüft" : "erfasst" }, roh: e,
      felder: { name: ma && ma.name, maId: e.maId, datum: e.datum, von: e.von, bis: e.bis, stunden: e.stunden,
        notiz: e.notiz, geprueftVon: e.geprueft && e.geprueft.von } };
  },
  // Le Lohn-Monat du moteur (berechneLohnMonat par lohnMonat de messung.js).
  async "lohn-monat"(l, ctx) {
    const z = zielVon(l, ctx);
    const monat = z.monat || String(z.datum).slice(0, 7);
    const W = await weltLesen();
    const res = await lohnMonat(W, monat);
    const A = (res.rows || []).find((r) => r.maId === z.maId);
    if (!A) return { gefunden: false, motif: `${z.maId} n'a pas de ligne au Lohn-Monat ${monat}` };
    const feld = l.feld || "einsatzStd";
    return { gefunden: true, wert: A[feld], zustand: null,
      roh: { feld, count: A.count, einsatzStd: A.einsatzStd, grund: A.grund, brutto: A.brutto },
      felder: { name: A.name, maId: A.maId, monat, einsatzStd: A.einsatzStd, brutto: A.brutto } };
  },
  // Les demandes « sonstige » (Vorschuss…) d'un homme, la dernière du type dit.
  async vorschuss(l, ctx) {
    const z = zielVon(l, ctx);
    const typ = z.typ || "vorschuss";
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const seine = antraege.filter((a) => a.mitarbeiterId === z.maId && a.typ === typ);
    if (!seine.length) return { gefunden: false, motif: `aucune demande « ${typ} » de ${z.maId}` };
    const a = seine[seine.length - 1];
    return { gefunden: true, wert: a.betrag, zustand: { code: a.status, label: a.status },
      roh: { id: a.id, status: a.status, betrag: a.betrag },
      felder: { name: a.name, maId: a.mitarbeiterId, typ: a.typ, betrag: a.betrag, grund: a.grund,
        status: a.status, bearbeitetVon: a.bearbeitetVon } };
  },
};
LESER.antraege = LESER.vorschuss;

// ------------------------------------------------------------
//  LES DEMANDES, DANS LEURS DEUX REGISTRES (12.10.2026)
// ------------------------------------------------------------
//  L'écran « Anträge » montre UNE liste ; la maison en tient DEUX. Un Urlaub
//  et une Krankmeldung vivent sous `ABWESENHEIT_KEY` (abwesenheit/repository.js,
//  porte `abwesenheitTor`), un Vorschuss et un Tausch sous le magasin des
//  `sonstigeAntraege`. Un lecteur qui n'en lit qu'un déclare absente une
//  demande que l'écran montre : c'est ce qui est arrivé à l'Urlaub de M02 du
//  26.11, posé par `abwesenheitTor.erfassen` et cherché chez les Vorschüsse.
LESER.antr = async (l, ctx) => {
  const z = zielVon(l, ctx);
  const soll = l.wert ?? l.zustand;
  const abw = (await abwesenheitTor.liste()).filter((a) => a && (!z.maId || a.mitarbeiterId === z.maId));
  const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
  const son = antraege.filter((a) => !z.maId || a.mitarbeiterId === z.maId);
  const r = zeileSuchen([...abw.map((a) => ({ ...a, _reg: "abwesenheit" })),
    ...son.map((a) => ({ ...a, _reg: "antraege" }))], soll, (a) => ({
    wert: a.betrag ?? [a.von, a.bis].filter(Boolean).join(" → ") ?? null,
    zustand: { code: a.status, label: a.status },
    felder: { registre: a._reg, typ: a.typ, name: a.name, maId: a.mitarbeiterId,
      von: a.von || null, bis: a.bis || null, grund: a.grund || null, status: a.status,
      ohneAu: a.ohneAu === true ? "ohne AU" : null, betrag: a.betrag ?? null },
  }), "écran des Anträge");
  return r;
};
LESER["ma:antr"] = LESER.antr;
LESER["ma-tab:antr"] = LESER.antr;

// ------------------------------------------------------------
//  LES ÉCRANS DE LISTE (12.10.2026)
// ------------------------------------------------------------
//  Un écran de liste (le journal, la cloche, les Anfragen, les trajets) montre
//  beaucoup de lignes, et le geste en nomme UNE, écrite comme l'écran la
//  montre. Le lecteur cherche donc la ligne qui porte tous les morceaux de ce
//  que le geste attend, et, s'il n'en trouve aucune, DIT combien il en a vu :
//  « aucune ligne » et « cinquante lignes dont aucune » ne sont pas la même
//  chose pour qui instruit un rouge.
function zeileSuchen(liste, soll, projektion, was) {
  const lignes = liste.map(projektion);
  if (soll == null) return lignes.length
    ? { gefunden: true, ...lignes[lignes.length - 1] }
    : { gefunden: false, motif: `aucune ligne au ${was}` };
  const morceaux = String(soll).split(/[\s·|,;]+/).map((x) => fold(x.trim())).filter((x) => x.length > 1);
  const treffer = lignes.find((z) => {
    const corpus = fold([z.wert, z.zustand && z.zustand.label, z.zustand && z.zustand.code,
      ...Object.values(z.felder || {})].filter((x) => x != null).join(" "));
    return morceaux.every((m) => corpus.includes(m));
  });
  if (treffer) return { gefunden: true, ...treffer };
  // 12.10.2026 — UN ROUGE QUI S'INSTRUIT. « aucune ligne ne porte "offen" »
  // laisse le relecteur chercher ce que l'écran porte, LUI. Le lecteur nomme
  // donc les états qu'il a vus : c'est ce qui sépare un mot que le Drehbuch a
  // choisi hors de la maison (« offen » là où l'écran écrit « eingereicht »)
  // d'une ligne réellement absente du monde.
  const vus = [...new Set(lignes.map((z) => (z.zustand && (z.zustand.label || z.zustand.code)) || null)
    .filter(Boolean))].slice(0, 6);
  return { gefunden: false, motif: `${lignes.length} ligne(s) au ${was}, aucune ne porte « ${soll} »`
    + (vus.length ? ` (états vus : ${vus.join(", ")})` : "") };
}

Object.assign(LESER, {
  // LE JOURNAL (src/lib/verlauf.js:492, `verlaufListe`) : l'acte, son acteur et
  // son motif, tels que l'écran Verlauf les montre.
  async verlauf(l, ctx) {
    const z = zielVon(l, ctx);
    const liste = await verlaufListe(z.domaene || null);
    return zeileSuchen(liste, l.wert ?? l.zustand, (e) => ({
      wert: [e.aktion, e.grund].filter(Boolean).join(" · "),
      zustand: { code: e.aktion, label: e.aktion },
      felder: { aktion: e.aktion, akteur: e.akteur, rolle: e.rolle, grund: e.grund || null,
        domaene: e.domaene, vorher: e.vorher ?? null, nachher: e.nachher ?? null, ts: e.ts },
    }), "journal");
  },

  // LA CLOCHE (modules/notifications/repository.js:1364, `list`) : l'avis du
  // profil qui regarde, et s'il l'a lu. C'est ce que montrent la Lage et le
  // tiroir des avis.
  async lage(l, ctx) {
    const z = zielVon(l, ctx);
    const who = l.profil === "mitarbeiter" ? { art: "ma", id: z.maId }
      : { art: "dispo", drole: DROLE_VON_PROFIL[l.profil] || l.profil };
    const liste = await notificationsRepository.list(who);
    return zeileSuchen(liste, l.wert ?? l.zustand, (n) => ({
      wert: [n.titel, n.text].filter(Boolean).join(" · "),
      zustand: { code: n.gelesen_am ? "gelesen" : "ungelesen", label: n.gelesen_am ? "gelesen" : "ungelesen" },
      felder: { an: n.an, typ: n.typ, titel: n.titel, text: n.text, prioritaet: n.prioritaet },
    }), "cloche");
  },

  // LA JOURNÉE DU MITARBEITER. « Feierabend » n'est PAS une présence : c'est
  // l'état de TRAJET que `state:anwesen` porte (FAHRT_STATUS, unterwegs ·
  // vorort · feierabend, modules/zeitbefund/einbindung.js:58), et le prendre
  // pour une présence est le constat ④ d'un autre lot. Le lecteur rend donc
  // l'état de trajet sous son nom, lu par la porte pure de la maison
  // (`eintragVon`, `anwesenVorher`, modules/durchfuehrung/logic.js:181 et 188).
  async heute(l, ctx) {
    const z = zielVon(l, ctx);
    const f = await einsatzFinden({ maId: z.maId, baustelle: z.baustelle, datum: z.datum, schicht: z.schicht || null });
    if (f.monde) return { gefunden: false, motif: f.monde };
    const aw = await sGet("state:anwesen", {});
    const e = eintragVon(aw, f.tag, f.e.name, `b${f.e.block}:t${f.e.tag}:p${f.e.pi}`);
    const v = anwesenVorher(e);
    const code = v.status || "offen";
    return { gefunden: true, e: f.e, wert: f.e.uhrzeit, zustand: { code, label: code },
      felder: { name: f.e.name, baustelle: f.e.baustelle, uhrzeit: f.e.uhrzeit, fahrtStatus: code,
        grund: v.grund || null, datum: z.datum } };
  },

  // LE KRAFTSTOFF (modules/kraftstoff/repository.js:495, `uebersicht`) : la
  // demande d'un homme et son statut, tels que le Leitstand les montre.
  async fuel(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await kraftstoffRepository.uebersicht(z.maId || null);
    return zeileSuchen(u.anfragen || [], l.wert ?? l.zustand, (a) => ({
      wert: a.betragFreigegeben ?? a.betragVorschlag ?? null,
      zustand: { code: a.status, label: a.status },
      felder: { name: a.maName || a.name, status: a.status, grund: a.grund, anr: a.anr,
        betragVorschlag: a.betragVorschlag, betragFreigegeben: a.betragFreigegeben,
        beleg: a.beleg && a.beleg.belegBetrag },
    }), "Kraftstoff-Leitstand");
  },

  // LES ABZÜGE DU MOIS (kraftstoff `lohnabzuege`, repository.js:2023, et les
  // Vorschüsse retenus du magasin des Anträge) : ce que l'écran de la Lohn
  // montre sous « Abzüge ».
  async lohnauto(l, ctx) {
    const z = zielVon(l, ctx);
    const monat = z.monat || String(z.datum).slice(0, 7);
    const ks = (await kraftstoffRepository.lohnabzuege(monat)).map((a) => ({ art: "kraftstoff", ...a }));
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const vs = antraege.filter((a) => (a.abzuege || []).some((x) => x.monat === monat))
      .flatMap((a) => (a.abzuege || []).filter((x) => x.monat === monat)
        .map((x) => ({ art: "vorschuss", maName: a.name, maId: a.mitarbeiterId, betrag: x.betrag, monat: x.monat, grund: x.grund })));
    return zeileSuchen([...ks, ...vs], l.wert ?? l.zustand, (a) => ({
      wert: a.betrag,
      zustand: { code: a.art, label: a.art },
      felder: { art: a.art, name: a.maName || a.name, maId: a.maId, betrag: a.betrag, monat: a.monat, grund: a.grund },
    }), "registre des Abzüge");
  },

  // LES TRAJETS ET LES COVOITURAGES CONFIRMÉS. Deux registres, deux clefs :
  // les Fahrten (`fahrgemeinschaftRepository.liste`, repository.js:111, clef
  // `state:fahrg`) et les Fahrgemeinschaften confirmées
  // (`fahrgemeinschaftenRepository.liste`, clef `state:fahrgn`). Le Drehbuch
  // nomme le même écran pour les deux : le lecteur lit les deux, sinon il
  // dirait « aucune ligne » devant un covoiturage pourtant confirmé.
  async fahrgemeinschaft(l, ctx) {
    const z = zielVon(l, ctx);
    const beide = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
    const fahrten = beide.filter((f) => !z.datum || f.datum === z.datum);
    return zeileSuchen(fahrten, l.wert ?? l.zustand, (f) => ({
      wert: f.uhrzeit || f.abfahrt || null,
      zustand: { code: f.status || "offen", label: f.status || "offen" },
      felder: { baustelle: f.baustelle, uhrzeit: f.uhrzeit || f.abfahrt,
        // Les deux registres ne nomment pas les gens pareil : une chaîne dans
        // les Fahrten, un objet { maId, name } dans les FG confirmées.
        fahrer: (f.fahrer && f.fahrer.name) || f.fahrerName || f.fahrer || null,
        kennzeichen: f.kennzeichen, treffpunkt: f.treffpunkt,
        mitfahrer: (f.mitfahrer || []).map((m) => (m && m.name) || m).join(" "),
        datum: f.datum, status: f.status },
    }), "tableau des Fahrgemeinschaften");
  },

  // LES AFFECTATIONS DE COÛTS du Statistiker (modules/statistik/repository.js,
  // `uebersicht().zuordnungen` : kostenId → { status, baustelle, ts }).
  async statzuord(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await statistikRepository.uebersicht();
    const liste = Object.entries(u.zuordnungen || {}).map(([kostenId, d]) => ({ kostenId, ...d }));
    return zeileSuchen(liste.filter((x) => !z.baustelle || x.baustelle === baustelleName(z.baustelle)),
      l.wert ?? l.zustand, (x) => ({
        wert: x.baustelle || null,
        zustand: { code: x.status, label: x.status },
        felder: { kostenId: x.kostenId, status: x.status, baustelle: x.baustelle, kategorie: x.kategorie, datum: x.datum },
      }), "registre des Zuordnungen");
  },

  // LES AUFGABEN ET LES ZIELE (modules/koordination/repository.js:219,
  // `uebersicht({ drole })` : la file de celui qui regarde).
  async todos(l, ctx) {
    const z = zielVon(l, ctx);
    const drole = DROLE_VON_PROFIL[l.profil] || l.profil;
    const u = await koordinationRepository.uebersicht({ drole, akteur: (ctx.akteur && ctx.akteur.name) || "" });
    return zeileSuchen(u.todos || [], l.wert ?? l.zustand, (t) => ({
      wert: t.titel || t.text || null,
      zustand: { code: t.status || "offen", label: t.status || "offen" },
      felder: { titel: t.titel, text: t.text, status: t.status, fuer: t.fuer || t.drole, art: t.art,
        akteur: t.akteur, frist: t.frist, baustelle: z.baustelle || null },
    }), "boîte « zu erledigen »");
  },

  async ziele(l, ctx) {
    const drole = DROLE_VON_PROFIL[l.profil] || l.profil;
    const u = await koordinationRepository.uebersicht({ drole, akteur: (ctx.akteur && ctx.akteur.name) || "" });
    const liste = u.ziele || [];
    // Le geste compte parfois les Ziele (« 20 ») au lieu d'en nommer un.
    const compte = alsZahl(l.wert);
    if (compte !== null) return { gefunden: true, wert: liste.length, zustand: null,
      felder: { anzahl: liste.length, titel: liste.map((x) => x.titel || x.text).filter(Boolean).join(" ") } };
    return zeileSuchen(liste, l.wert ?? l.zustand, (t) => ({
      wert: t.titel || t.text || null,
      zustand: { code: t.status || "offen", label: t.status || "offen" },
      felder: { titel: t.titel, text: t.text, status: t.status, fuer: t.fuer || t.drole, wert: t.wert },
    }), "registre des Ziele");
  },
});
LESER.todosall = LESER.todos;
LESER.cloche = LESER.lage;

// ------------------------------------------------------------
//  LES NOMS DE LA MÊME CHOSE (12.10.2026)
// ------------------------------------------------------------
//  Le Drehbuch nomme les écrans comme la navigation de l'app les nomme (les
//  vues de `DISPO_ALLOW`, src/lib/roles.js:222, et les onglets du Mitarbeiter) ;
//  le joueur, lui, les avait nommés d'après le module qu'il lit. Ce sont les
//  MÊMES écrans : un alias les réunit, et chacun porte ce qui le justifie.
//  Jamais un alias entre deux écrans qui montrent deux choses : ce serait
//  répondre à côté de la question du geste.
export const SCHIRM_ALIAS = Object.freeze({
  // La vue « Anträge » n'est plus un alias du Vorschuss : elle a son lecteur,
  // qui lit les DEUX registres de la maison (voir `LESER.antr`).
  // La journée du Mitarbeiter : son onglet et sa vue portent le même écran.
  "ma-tab:heute": "heute",
  "ma:heute": "heute",
  // Le Lohn-Monat, écrit avec et sans trait d'union.
  lohnmonat: "lohn-monat",
  // Le plan du Mitarbeiter : son onglet, sa carte de Schicht et son statut.
  "ma:plan": "plan",
  "ma-tab:plan": "plan",
  // Le Büro-Kalender est l'écran du Büro.
  "buero-kalender": "buero",
  // Les deux tableaux des confirmations : « noch unbestätigt » pour la Dispo,
  // « Bestätigungen » pour la Verwaltung. Les deux lisent le statut d'une
  // Schicht, que `wochenStatus` rend (modules/bestaetigung/logic.js:210).
  unbest: "bestaetigung",
  bestaetigungen: "bestaetigung",
});
const leserVon = (schirm) => LESER[schirm] || LESER[SCHIRM_ALIAS[schirm]] || null;

/**
 * Une valeur de TEXTE attendue contre ce que le lecteur a lu. Le geste écrit
 * souvent la ligne telle que l'écran la montre (« Tobias Reim · abgelehnt ·
 * Arzttermin », « B02 13:00-19:00 ») là où le lecteur isole un champ. On exige
 * donc que CHAQUE morceau de l'attendu se retrouve dans ce que le lecteur rend
 * (sa valeur, son statut ou l'un de ses champs) : strict sur le contenu, sans
 * exiger que le geste parle la langue du lecteur. Un nombre, lui, reste jugé au
 * centime par `wertGleich` : une valeur d'argent ne se compare pas par morceaux.
 */
export function textPasst(soll, gelesen) {
  const morceaux = String(soll).split(/[\s·|,;]+/).map((x) => x.trim()).filter((x) => x.length > 1);
  if (!morceaux.length) return false;
  const corpus = fold([gelesen.wert, gelesen.zustand && gelesen.zustand.label, gelesen.zustand && gelesen.zustand.code,
    ...Object.values(gelesen.felder || {})].filter((x) => x != null).join(" "));
  return morceaux.every((m) => corpus.includes(fold(m)));
}

/** Le balisage d'un écran confronté à l'ancre et à la valeur attendues. */
async function balisagePruefen(l, gelesen, z) {
  const ziel = { e: gelesen.e || null, status: gelesen.status || null, maId: z.maId };
  const r = await schirmRendern(l.schirm, ziel);
  if (!r.gerendert) return { gerendert: false, motif: r.motif, fehler: !!r.fehler };
  if (l.schirm === "buero") {
    const ma = maVon(z.maId);
    const zeilen = ma ? zeilenMit(r.html, ma.name) : [];
    const ok = zeilen.some((z) => (l.wert == null || wertGleich(z["Std."], l.wert))
      && (l.zustand == null || (fold(l.zustand) === "geprueft" ? /✓/.test(z.Validiert || "") : !/✓/.test(z.Validiert || ""))));
    // BueroTab ne porte pas d'ancre sur ses lignes : l'ancre demandée doit être une ancre de l'écran.
    const ankerDa = ankerFinden(r.html, l.anker).length > 0;
    return { gerendert: true, komponente: r.komponente, anker: ankerDa, zeilen, ok: ok && ankerDa,
      motif: !ankerDa ? `ancre « ${l.anker} » absente de ${r.komponente}` : ok ? null : "la ligne du Büro ne dit pas la valeur attendue" };
  }
  const stuecke = ankerFinden(r.html, l.anker);
  if (!stuecke.length) return { gerendert: true, komponente: r.komponente, anker: false, ok: false, motif: `ancre « ${l.anker} » absente de ${r.komponente}` };
  // Une liste (plusieurs pièces sous la même ancre) : il suffit qu'UNE pièce dise tout.
  const passt = (stueck) => {
    const t = sichtbar(stueck);
    const status = (stueck.match(/data-status="([^"]+)"/) || [])[1];
    const zahlen = (t.match(/-?\d[\d.]*,\d+|-?\d+(?:\.\d+)?/g) || []);
    return (l.zustand == null || fold(t).includes(fold(l.zustand)) || (status && fold(status) === fold(l.zustand)))
      && (l.wert == null || fold(t).includes(fold(l.wert)) || zahlen.some((x) => wertGleich(x, l.wert)));
  };
  const text = sichtbar(stuecke.join(" "));
  const ok = stuecke.some(passt);
  return { gerendert: true, komponente: r.komponente, anker: true, text, ok, motif: ok ? null : `l'ancre « ${l.anker} » dit « ${text} »` };
}

/** Relit une entrée de `lesen`. Rend la ligne de preuve du lecteur. */
export async function lesenPruefen(l, ctx) {
  const out = { profil: l.profil, schirm: l.schirm, anker: l.anker, soll: { wert: l.wert ?? null, zustand: l.zustand ?? null } };
  const leser = leserVon(l.schirm);
  // UNE LECTURE QUE LE GESTE NE CHIFFRE PAS N'EST PAS UNE VALEUR À JUGER.
  // 12.10.2026 : sur les 337 lectures du 26.11 que le banc ne savait pas
  // relire, la plupart ne nomment QU'un écran et une ancre, sans `wert` ni
  // `zustand`. Le geste ne demande donc aucune valeur : il demande que l'écran
  // porte cette ancre, et cela se juge à l'écran (ou ici, quand le banc sait
  // rendre l'écran en balisage). Les appeler « lecteur manquant » faisait
  // rougir le joueur pour une question que personne n'avait posée.
  if (l.wert == null && l.zustand == null) {
    const b = await balisagePruefen(l, { gefunden: false }, zielVon(l, ctx));
    if (b.gerendert) return { ...out, quelle: "balisage", balisage: b, ok: b.anker !== false,
      motif: b.anker === false ? b.motif : null };
    return { ...out, quelle: null, fuerEcran: true, ok: true, balisage: b,
      motif: `rien à chiffrer au banc : l'ancre « ${l.anker} » se confronte à l'écran` };
  }
  if (!leser) return { ...out, ok: false, fehlt: "leser", motif: `aucun lecteur au banc pour l'écran « ${l.schirm} »` };
  let g;
  try { g = await leser(l, ctx); }
  catch (e) { return { ...out, ok: false, fehlt: "leser", motif: `le lecteur « ${l.schirm} » a levé : ${e.message}` }; }
  // « absent » : le geste affirme que l'objet n'est PAS là (un refus n'a rien écrit,
  // une Schicht non confirmée n'entre pas au Lohn-Monat).
  if (l.zustand === "absent") {
    return { ...out, gelesen: { wert: g.gefunden ? g.wert ?? null : null, zustand: g.gefunden ? "présent" : "absent" },
      quelle: "lecteur", ok: !g.gefunden, motif: g.gefunden ? `présent alors qu'il devait être absent (${JSON.stringify(g.wert)})` : null };
  }
  if (!g.gefunden) return { ...out, ok: false, gelesen: null, monde: true, motif: g.motif };
  out.gelesen = { wert: g.wert ?? null, zustand: g.zustand ? g.zustand.label : null };
  const zahl = alsZahl(l.wert) !== null;
  const wertOk = l.wert == null || wertGleich(g.wert, l.wert)
    || (!zahl && textPasst(l.wert, { ...g, zustand: g.zustand }));
  const zustandOk = zustandGleich(l.zustand, g.zustand);
  out.quelle = "lecteur";
  out.balisage = await balisagePruefen(l, g, zielVon(l, ctx));
  out.ok = wertOk && zustandOk && (!out.balisage.gerendert || out.balisage.ok);
  if (!out.ok) {
    out.motif = !wertOk ? `valeur lue ${JSON.stringify(g.wert)}, attendue ${JSON.stringify(l.wert)}`
      : !zustandOk ? `statut lu « ${out.gelesen.zustand} », attendu « ${l.zustand} »`
      : `balisage : ${out.balisage.motif}`;
  }
  return out;
}

/** La semaine d'une date, pour les preuves. */
export { wocheVon };
