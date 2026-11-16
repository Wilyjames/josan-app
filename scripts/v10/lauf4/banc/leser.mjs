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
import { allEinsaetze, weekEinsaetze } from "../../../../src/lib/woche.js";
import { dayDate, isoDay } from "../../../../src/lib/dates.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bestaetigungRepository } from "../../../../src/modules/bestaetigung/repository.js";
import { wochenStatus } from "../../../../src/modules/bestaetigung/logic.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { verlaufListe } from "../../../../src/lib/verlauf.js";
import { notificationsRepository } from "../../../../src/modules/notifications/repository.js";
import { kraftstoffRepository } from "../../../../src/modules/kraftstoff/repository.js";
import { statusInfo, belegFehlt } from "../../../../src/modules/kraftstoff/logic.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../../../src/modules/fahrgemeinschaft/repository.js";
import { statistikRepository } from "../../../../src/modules/statistik/repository.js";
import { koordinationRepository } from "../../../../src/modules/koordination/repository.js";
import { eintragVon, anwesenVorher } from "../../../../src/modules/durchfuehrung/logic.js";
import { verwaltungRepository } from "../../../../src/modules/verwaltung/repository.js";
import { abwesenheitTor } from "../../../../src/modules/abwesenheit/repository.js";
import { fuhrparkRepository } from "../../../../src/modules/fuhrpark/repository.js";
import { materialRepository } from "../../../../src/modules/material/repository.js";
import { chatRepository } from "../../../../src/modules/chat/repository.js";
import { lnRepository } from "../../../../src/modules/ln/repository.js";
import { lnRecMitInhalt } from "../../../../src/modules/ln/logic.js";
import { lnPostfachRepository } from "../../../../src/modules/ln/postfachRepository.js";
import { unterkunftRepository } from "../../../../src/modules/unterkunft/repository.js";
import { projekteRepository } from "../../../../src/modules/projekte/repository.js";
import { zeitbefundRepository } from "../../../../src/modules/zeitbefund/repository.js";
import { notationRepository } from "../../../../src/modules/notation/repository.js";
import { nichtkonformitaetenRepository } from "../../../../src/lib/audit/nichtkonformitaeten.js";
import { dokumentLeser } from "../../../../src/lib/dokument/leser.js";
import { getFehler } from "../../../../src/modules/diagnose/errorLog.js";
import { buildGeld } from "../../../../src/lib/geld.js";
import { rentabilitaetJeBaustelle, kostenZuordnungListe } from "../../../../src/modules/statistik/logic.js";
import { statistikDatenLaden } from "../../../../src/modules/statistik/hooks.js";
import { unterkunftBelegungenAufloesen } from "../../../../src/modules/statistik/sammler.js";
import { queryClient as statQueryClient } from "../../../../src/data/queryClient.js";
import { MEM } from "../../../../src/lib/storage.js";
import { stammdatenLesenNorm, maVon, baustelleName } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { lohnMonat, bueroMonatJeMitarbeiter } from "../../../../src/__tests__/vt2609/welt/messung.js";
import { DROLE_VON_PROFIL, maAusKonto } from "./akteure.mjs";
import { einsatzFinden, wocheVon } from "./aufrufer.mjs";
import { schirmRendern, ankerFinden, sichtbar, zeilenMit } from "./schirme.mjs";
import { wertGleich, alsZahl } from "../vergleich.mjs";
import { euro, clean as cleanFmt } from "../../../../src/lib/format.js";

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
  // 09.11.2026 (A tlca) : `woerter` = les mots que l'ÉCRAN écrit pour CE statut (pas des synonymes libres) ;
  // chaque lecteur qui les pose cite la ligne de l'écran.
  return [ist && ist.code, ist && ist.label, typeof ist === "string" ? ist : null, ...((ist && ist.woerter) || [])]
    .filter(Boolean).some((x) => fold(x) === s);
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
    // 12.10.2026 — L'ARGENT, pour la Rentabilität. Les trois magasins que
    // l'écran du Statistiker passe à `buildGeld` (`StatistikBereich.jsx:227`) :
    // les finances, l'estimation hebdomadaire du carburant, et le registre du
    // Rechnungsausgang. Le banc les lit, il n'en calcule aucun.
    fin: await sGet("state:finanzen", null),
    fuelwk: await sGet("state:fuelwk", {}),
    rechnreg: await sGet("state:rechnreg", { stand: "", rows: [] }),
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
  if (!e.maId) for (const k of ["mitarbeiterId", "mitarbeiter", "empfaengerId", "empfaenger", "fahrer", "maName"]) {
    const m = e[k] ? maVon(e[k]) : null;
    if (m) { e.maId = m.id; break; }
  }
  if (!e.maId && ctx.akteur && ctx.akteur.maId) e.maId = ctx.akteur.maId;
  if (!e.datum) e.datum = ctx.tag;
  return e;
}

/** Le numéro d'une demande de carburant tel que le Drehbuch l'écrit (« nr 7 ») :
 *  son champ `nr` (demandes de décembre), sinon la désignation « … · Anfrage 7 · … »
 *  que portent celles du semis de novembre. */
function nrDerAnfrage(a) {
  if (a.nr != null && a.nr !== "") return `nr ${a.nr}`;
  const m = String(a.grund || a.bezeichnung || "").match(/Anfrage\s+(\d+)(?!\d)/);
  return m ? `nr ${m[1]}` : null;
}

/** L'homme d'un relevé du carburant (05.11.2026) : le compte qui regarde
 *  (`konto` du relevé), sinon celui que `zielVon` a lu, sinon le code « M07 »
 *  d'un `mitarbeiter: "M07 Kamil Nowak"` — forme que `maVon` (égalité exacte)
 *  ne reconnaît pas. Rend un id ou null. */
function maVonGeste(l, z) {
  const k = l && l.konto ? maAusKonto(l.konto) : null;
  if (k) return k.id;
  if (z.maId) return z.maId;
  const code = String(z.mitarbeiter || "").match(/\bM\d{2,}\b/i);
  const m = code ? maVon(code[0].toLowerCase()) : null;
  return m ? m.id : null;
}

// ------------------------------------------------------------
//  UN ÉCRAN DE PLAN SANS HOMME EST UNE LISTE (12.10.2026)
// ------------------------------------------------------------
//  Le plan, le tableau des non-confirmées et le Wochenplan montrent TOUTES les
//  Schichten de la semaine ; le geste n'en nomme un homme que lorsqu'il relit
//  SA carte. Sans homme, le lecteur refusait (« aucun maId dans le geste »)
//  alors que l'écran, lui, affiche la liste entière et que le geste y nomme
//  une ligne (« Tobias Reim · abgelehnt · Arzttermin »). Un écran de plan se
//  lit donc comme les autres listes quand le geste ne dit pas de qui il parle.
// ------------------------------------------------------------
async function planLesen(l, ctx) {
  const z = zielVon(l, ctx);
  if (z.maId) return schichtLesen(z);
  const tag = wocheVon(z.datum);
  const week = await planungRepository.readWeek(tag);
  if (!week) return { gefunden: false, motif: `la semaine ${tag} n'existe pas au plan` };
  const { conf, conf2 } = await bestaetigungRepository.list(tag);
  const stand = wochenStatus(week, conf, conf2);
  const bName = z.baustelle ? baustelleName(z.baustelle) : null;
  const zeilen = weekEinsaetze(week).filter((e) => {
    const d = dayDate(week.monday, e.tag);
    return (!z.datum || (d && isoDay(d) === z.datum)) && (!bName || e.baustelle === bName);
  });
  return zeileSuchen(zeilen, l.wert ?? l.zustand, (e) => {
    const st = stand.get(e.id) || null;
    const code = (st && st.st) || "offen";
    return {
      wert: e.uhrzeit,
      zustand: { code, label: ZUSTAND_LABEL[code] || code },
      felder: { name: e.name, baustelle: e.baustelle, uhrzeit: e.uhrzeit, funktion: e.funktion,
        grund: (st && st.grund) || null, erfasstVon: (st && st.erfasst_von) || null },
    };
  }, `plan de la semaine ${tag}`);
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
  async plan(l, ctx) { return planLesen(l, ctx); },
  async bestaetigung(l, ctx) { return planLesen(l, ctx); },
  async wochenplan(l, ctx) { return planLesen(l, ctx); },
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
    // Sans homme nommé, le Lohn-Monat est une LISTE : le geste y nomme une
    // ligne, comme l'écran de la Lohn la montre.
    if (!z.maId) return zeileSuchen(res.rows || [], l.wert ?? l.zustand, (r) => {
      const ma = maVon(r.maId);
      return { wert: r[l.feld || "einsatzStd"],
        zustand: null,
        felder: { name: (ma && ma.name) || r.maId, maId: r.maId, count: r.count,
          einsatzStd: r.einsatzStd, grund: r.grund ?? null, brutto: r.brutto ?? null } };
    }, `Lohn-Monat ${monat}`);
    const A = (res.rows || []).find((r) => r.maId === z.maId);
    // Une source absente se NOMME comme absente : « undefined » imprimé tel
    // quel a empoisonné le registre une première fois (quittance 3).
    if (!A) return { gefunden: false, motif: z.maId
      ? `${z.maId} n'a pas de ligne au Lohn-Monat ${monat}`
      : `le geste ne nomme aucun Mitarbeiter : le Lohn-Monat ${monat} ne peut pas être interrogé` };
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
// 05.11.2026 — LA CARTE ⛽ DU MITARBEITER (MeineAnfragen.jsx:470, ancre
//  `mitarbeiter-kraftstoff-beleg`) : le statut de la demande (`statusInfo`)
//  et le badge rouge « Tankbeleg fehlt » (`belegFehlt`, kraftstoff/logic.js:278).
//  Ces cartes vivent au magasin du carburant, ni chez les Abwesenheiten ni chez
//  les Anträge « sonstige » : le lecteur y cherchait « Tankbeleg fehlt » parmi
//  29 Urlaube et Vorschüsse (S09, nr 22 de M07, le 04.12).
async function kraftstoffKartenDesMa(l, z) {
  const { anfragen = [] } = await kraftstoffRepository.uebersicht(z.maId);
  return zeileSuchen(anfragen, l.wert ?? l.zustand, (a) => {
    const st = statusInfo(a.status);
    const fehlt = belegFehlt(a);
    return { wert: a.betragFreigegeben ?? a.betragVorschlag ?? null,
      zustand: { code: st.key, label: st.label },
      felder: { art: "Kraftstoff", nr: nrDerAnfrage(a), name: a.maName || a.name,
        baustelle: (a.schichtInfo && a.schichtInfo.baustelle) || null, status: a.status,
        beleg: fehlt ? "Tankbeleg fehlt" : (a.beleg && a.beleg.status) || null },
    };
  }, `écran ⛽ Kraftstoff de ${z.maId}`);
}

//
//  05.11.2026 — ET UN TROISIÈME : LE KRAFTSTOFF. L'onglet ouvre « ⛽ Kraftstoff »
//  (legacy/App.jsx, `ma-antrag-kraftstoff` → KraftstoffBereich) sur
//  MeineAnfragen.jsx, qui montre les demandes de `kraftstoffRepository
//  .uebersicht(me.id)` avec le mot de `statusInfo` (kraftstoff/logic.js). Le
//  lecteur n'en lisait rien : le refus de nr31 du 06.12 se cherchait chez les
//  Vorschüsse et relisait « beantragt ». La sous-vue « › Kraftstoff » ne
//  montre QUE ce registre. L'onglet nu (« ma-tab:antr » sans sous-vue) s'ouvre
//  sur l'Abwesenheit et les « sonstige » : le Kraftstoff ne s'y lit pas.
// ------------------------------------------------------------
/** Une carte de MeineAnfragen.jsx, projetée comme l'écran l'écrit. */
function kraftstoffZeile(a) {
  const st = statusInfo(a.status);
  const b = a.beleg && a.beleg.status !== "fehlt" ? a.beleg : null;
  return {
    wert: a.betragFreigegeben ?? a.betragVorschlag ?? null,
    zustand: { code: st.key, label: st.label },
    felder: { registre: "kraftstoff", typ: "Kraftstoff", name: a.maName || a.name || null, maId: a.maId,
      baustelle: (a.schichtInfo && a.schichtInfo.baustelle) || null, datum: (a.schichtInfo && a.schichtInfo.datum) || null,
      status: a.status, km: a.kmBerechnet == null ? "Berechnung folgt (offline eingereicht)" : `${a.kmBerechnet} km`,
      betragVorschlag: a.betragVorschlag ?? null, betragFreigegeben: a.betragFreigegeben ?? null,
      gesendet: a.transaktion ? a.transaktion.betrag ?? null : null,
      ablehnungsgrund: a.status === "abgelehnt" ? a.ablehnungsgrund || null : null,
      belegBetrag: b ? b.belegBetrag ?? null : null },
  };
}
LESER.antr = async (l, ctx) => {
  const z = zielVon(l, ctx);
  if (l.anker === "mitarbeiter-kraftstoff-beleg") {
    const ma = maVonGeste(l, z);
    if (ma) return kraftstoffKartenDesMa(l, { ...z, maId: ma });
  }
  const soll = l.wert ?? l.zustand;
  // La porte de lecture du module, comme l'écran l'appelle (hooks.js:38) : par
  // homme. Sans homme, l'écran du Mitarbeiter n'a rien à montrer.
  if (/›\s*kraftstoff/i.test(String(l.schirm || ""))) {
    const kf = z.maId ? ((await kraftstoffRepository.uebersicht(z.maId)).anfragen || []) : [];
    return zeileSuchen(kf, soll, kraftstoffZeile, "Kraftstoff › Meine Anfragen");
  }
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
/** « 250,00 € », « 1.250,50 € », « 250 € », 250 → 250 ; sinon null. Un nombre
 *  nu N'EST PAS un montant ici : le soll « 3 » d'un compte de lignes ne doit
 *  pas se comparer au centime contre un prix. Seule la forme monnaie compte. */
export function alsGeld(x) {
  if (x == null) return null;
  const s = String(x).trim();
  if (!/€/.test(s)) return null;
  const n = s.replace(/[^\d.,-]/g, "");
  if (!n) return null;
  // Forme allemande : le point sépare les milliers, la virgule les centimes.
  const d = n.includes(",") ? n.replace(/\./g, "").replace(",", ".") : n.replace(/\.(?=\d{3}\b)/g, "");
  const v = Number(d);
  return Number.isFinite(v) ? v : null;
}

/** Tous les montants qu'une ligne projetée porte : sa valeur et ses champs,
 *  qu'ils soient en nombre (la maison) ou en texte formaté (l'écran). */
function montantsVon(z) {
  const bruts = [z.wert, ...Object.values(z.felder || {})];
  const out = [];
  for (const b of bruts) {
    if (typeof b === "number" && Number.isFinite(b)) out.push(b);
    else { const g = alsGeld(b); if (g !== null) out.push(g); }
  }
  return out;
}

function zeileSuchen(liste, soll, projektion, was) {
  const lignes = liste.map(projektion);
  if (soll == null) return lignes.length
    ? { gefunden: true, ...lignes[lignes.length - 1] }
    : { gefunden: false, motif: `aucune ligne au ${was}` };
  // UN MONTANT SE COMPARE AU CENTIME, PAS PAR MORCEAUX DE TEXTE (12.10.2026).
  // Le Drehbuch écrit l'argent comme l'écran l'écrit (`euro()`, format.js:145 :
  // « 250,00 € »), et la maison le garde en nombre (`betrag: 250`). Le corpus
  // textuel découpait le soll sur la virgule : « 250,00 € » devenait « 250 »
  // ET « 00 € », morceau que rien ne porte, donc la ligne ne gagnait jamais.
  // Mesure du 12.10 : les deux dernières différences de valeur des 28 jours
  // (2026-11-27 Vorschuss M07, oracle 250,00 €, et 2026-11-30 M12, 150,00 €)
  // naissaient là, porte verte et montant écrit. Le Drehbuch porte 213 valeurs
  // de cette forme contre 1001 nombres bruts : les deux formes doivent se
  // rencontrer, et un montant ne se cherche pas par sous-chaîne (« 25 » vit
  // dans « 250 »).
  const sollGeld = alsGeld(soll);
  if (sollGeld !== null) {
    const cent = (x) => Math.round(x * 100);
    const gagne = lignes.find((z) => montantsVon(z).some((m) => cent(m) === cent(sollGeld)));
    if (gagne) return { gefunden: true, ...gagne };
    const vus = [...new Set(lignes.flatMap(montantsVon).map(euro))].slice(0, 6);
    return { gefunden: false, motif: `${lignes.length} ligne(s) au ${was}, aucune ne porte « ${soll} »`
      + (vus.length ? ` (montants vus : ${vus.join(", ")})` : " (aucun montant sur ces lignes)") };
  }
  const morceaux = String(soll).split(/[\s·|,;]+/).map((x) => fold(x.trim())).filter((x) => x.length > 1);
  const treffer = lignes.find((z) => {
    const corpus = fold([z.wert, z.zustand && z.zustand.label, z.zustand && z.zustand.code,
      ...((z.zustand && z.zustand.woerter) || []), ...Object.values(z.felder || {})].filter((x) => x != null).join(" "));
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
    // 05.11.2026 — LA CLOCHE EST CELLE DU COMPTE QUI LA LIT. Une lecture qui
    // nomme son `konto` (« p-vt2609-m14 ») se relit chez CET homme ; sans
    // cela le lecteur prenait l'homme de l'eingabe ou de l'acteur, et la cloche
    // de M14 se cherchait chez un autre (Stundenzettel de novembre, 16.12).
    const ausKonto = l.profil === "mitarbeiter" && /^p-vt2609-(m\d+)$/i.exec(String(l.konto || ""));
    const who = l.profil === "mitarbeiter" ? { art: "ma", id: ausKonto ? ausKonto[1].toLowerCase() : (z.maId || (maAusKonto(l.konto) || {}).id) }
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
    // 09.11.2026 (A tlca) : l'écran « Heute » tient aussi la carte Kraftstoff du MA ; l'ANCRE dit laquelle
    // (même règle que lohnauto, plus bas). Lue par le lecteur du Kraftstoff, limité à ce MA (uebersicht(maId)).
    if (/^mitarbeiter-kraftstoff/.test(String(l.anker || ""))) return LESER.fuel(l, ctx);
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
  // 12.10.2026 — DEUX LIGNES PAR DEMANDE, ET C'EST CE QUE L'ÉCRAN MONTRE.
  //
  //  Les huit seules lignes où l'oracle et le banc portaient tous deux une
  //  valeur différente étaient six Tankbelege : l'oracle cite le montant du
  //  BELEG (le ticket : 250, 300, 200 €) et mon lecteur rendait celui de la
  //  DEMANDE (300, 400, 230 €). Les deux chiffres sont justes, ce sont deux
  //  choses : l'argent libéré et l'argent dépensé, et c'est tout le sujet du
  //  module (la différence fait le Lohnabzug). Le Leitstand affiche les deux
  //  lignes ; le lecteur en rend donc deux, chacune avec son montant, et un
  //  geste qui lit « Tankbeleg nr 1 » trouve la sienne.
  //
  // 05.11.2026 — L'HOMME NOMMÉ COMME L'ÉCRAN LE MONTRE. `uebersicht(maId)` ne
  //  rend que les demandes d'UN homme (repository.js:515) ; un
  //  `mitarbeiter: "M07 Kamil Nowak"` (Störung S09) ne se reconnaissait pas
  //  (`maVon` veut l'égalité exacte), et le lecteur lisait « 0 ligne ». La
  //  carte d'un Beleg porte aussi ce que l'écran y écrit : son numéro de
  //  demande et le « N× erinnert » du bouton (LeitstandBelege.jsx:354,
  //  Stufe − 1). Sans homme nommé, le lecteur reste tel quel : le Leitstand
  //  entier (`leitstand()`) ferait lire des gestes dont l'ancre n'existe pas
  //  (« kraftstoff-tankbeleg-pruefen », 28.11) sur une ligne prise au hasard
  //  d'un montant — mesuré : deux MONDE devenaient des FAIL sans cause sûre.
  async fuel(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await kraftstoffRepository.uebersicht(maVonGeste(l, z));
    const lignes = [];
    for (const a of u.anfragen || []) {
      lignes.push({ art: "anfrage", a });
      if (a.beleg) lignes.push({ art: "beleg", a, b: a.beleg });
    }
    return zeileSuchen(lignes, l.wert ?? l.zustand, (x) => {
      const a = x.a;
      const gemein = { name: a.maName || a.name, status: a.status, grund: a.grund, anr: a.anr,
        nr: nrDerAnfrage(a),
        betragVorschlag: a.betragVorschlag, betragFreigegeben: a.betragFreigegeben };
      if (x.art === "beleg") {
        const b = x.b;
        return { wert: b.belegBetrag ?? b.betrag ?? null,
          zustand: { code: b.status || "beleg", label: b.status || "Tankbeleg" },
          felder: { ...gemein, art: "Tankbeleg", belegBetrag: b.belegBetrag ?? null,
            ocrBetrag: b.ocrBetrag ?? null, betragFinal: b.betragFinal ?? null,
            geprueftVon: b.geprueftVon || null, tankstelle: b.tankstelle || null,
            erinnert: (b.erinnerungsStufe || 1) > 1 ? `${b.erinnerungsStufe - 1}× erinnert` : null },
        };
      }
      // Le montant du BELEG ne reste PAS dans les champs de la demande : les
      // deux lignes se concurrenceraient, et celle de la demande gagnerait en
      // portant le chiffre de l'autre. Mesuré : « Tankbeleg nr 1 » lisait 300
      // (la demande) parce que 250 (le ticket) traînait dans ses champs.
      // 09.11.2026 (A tlca, audit fonctions : 41 FAIL « aucune ne porte offen / freigegeben ») : les deux mots
      // de l'ÉCRAN, chacun pour son seul statut — la file « N offen » du Leitstand ne tient QUE les Anfragen
      // eingereicht (LeitstandAnfragen.jsx:655-656, :761) ; « ✓ Freigegeben: X € » n'est écrit QUE quand le
      // montant est libéré (KraftstoffNavigationsListe.jsx:93-94, posé par annehmen). Le code brut seul
      // ne les portait pas.
      return { wert: a.betragFreigegeben ?? a.betragVorschlag ?? null,
        zustand: { code: a.status, label: a.status,
          woerter: [...(a.status === "eingereicht" ? ["offen"] : []), ...(a.betragFreigegeben != null ? ["freigegeben"] : [])] },
        felder: { ...gemein, art: "Anfrage" },
      };
    }, "Kraftstoff-Leitstand");
  },

  // LES ABZÜGE DU MOIS (kraftstoff `lohnabzuege`, repository.js:2023, et les
  // Vorschüsse retenus du magasin des Anträge) : ce que l'écran de la Lohn
  // montre sous « Abzüge ».
  async lohnauto(l, ctx) {
    // ------------------------------------------------------------
    //  UN ÉCRAN QUI TIENT PLUSIEURS VUES SE LIT PAR SON ANCRE (13.10.2026)
    // ------------------------------------------------------------
    //  Trouvé en instruisant les 32 entrées nulles de mes preuves : la plus
    //  grosse famille cherchait les HEURES D'UN BÜROTAG dans le registre des
    //  ABZÜGE, ce qui ne peut rien trouver. Le geste disait pourtant où
    //  regarder : `schirm: "lohnauto"`, `anker: "lohn-buero-eintragen"`.
    //  L'écran `lohnauto` tient plusieurs vues, et c'est l'ANCRE qui dit
    //  laquelle ; ma réduction de nom gardait l'écran et jetait l'ancre.
    //  Mesuré sur le Drehbuch du train 28 : 76 relectures emploient une ancre
    //  `lohn-buero-*` sur `lohnauto`, et 35 de plus l'écrivent
    //  « lohnauto › Büro », que ma réduction ramène aussi à `lohnauto`.
    //  Même faute que mon lecteur `stamm` et que l'ensemble contraire de ce
    //  lecteur-ci : lire la mauvaise forme est pire que ne pas lire.
    if (/buero|bürotag|buerotag/i.test(String(l.anker || ""))) return LESER.buero(l, ctx);
    const z = zielVon(l, ctx);
    const monat = z.monat || String(z.datum).slice(0, 7);
    const ks = (await kraftstoffRepository.lohnabzuege(monat)).map((a) => ({ art: "kraftstoff", ...a }));
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    // 13.10.2026 — JE LISAIS L'ENSEMBLE EXACTEMENT CONTRAIRE À L'ÉCRAN.
    //
    //  L'onglet Abzüge de la Lohn (LohnabzuegeTab.jsx:237-268) tient TROIS
    //  listes : les Abzüge du Kraftstoff, les Vorschüsse encore `genehmigt`
    //  (ligne 245 : ceux qu'il reste À RETENIR, la liste « à considérer »), et
    //  les Vorschüsse `abgezogen` (ligne 268, déjà coupés, avec leur reprise).
    //  Mon lecteur ne gardait que les demandes portant une ligne `abzuege` du
    //  mois, c'est-à-dire les SEULES déjà retenues. Un Vorschuss fraîchement
    //  accordé n'en porte aucune : l'app ne crée pas de coupe à l'accord, elle
    //  sonne chez la Lohn (antraege/repository.js:594, « Vorschuss genehmigt —
    //  vom Lohn abziehen »), et la coupe naît au 15 par `vorschussAbziehen`.
    //  Mesuré sur les cinq premiers jours : 26 gestes `vorschuss-entscheiden`
    //  lisaient « 0 ligne au registre des Abzüge » pour un montant que l'écran
    //  montre. C'est la même faute que mon lecteur `stamm` : un lecteur qui lit
    //  la mauvaise forme est pire qu'un lecteur absent, parce qu'il rougit au
    //  nom d'un chiffre qu'il n'a jamais lu.
    const vorschuesse = antraege.filter((a) => a.typ === "vorschuss");
    const vGenehmigt = vorschuesse.filter((a) => a.status === "genehmigt")
      .map((a) => ({ art: "vorschuss-genehmigt", maName: a.name, maId: a.mitarbeiterId,
        betrag: a.betrag, monat, grund: a.grund }));
    const vAbgezogen = vorschuesse.flatMap((a) => (a.abzuege || []).filter((x) => x.monat === monat)
      .map((x) => ({ art: "vorschuss", maName: a.name, maId: a.mitarbeiterId,
        betrag: x.betrag, monat: x.monat, grund: x.grund })));
    return zeileSuchen([...ks, ...vGenehmigt, ...vAbgezogen], l.wert ?? l.zustand, (a) => ({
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
  // 09.11.2026 (A tlca, audit fonctions : 20 FAIL « 0 ligne / états vus : abgelehnt, aucune ne porte offen ») :
  // ce lecteur ne lisait que les DÉCISIONS (statistik.zuordnungen) ; l'écran, lui, montre la FILE que
  // kostenZuordnungListe tire de tous les coûts (StatistikBereich.jsx:411-416) — une Kfz-Kosten neuve y entre
  // en « vorschlag », que l'écran appelle « offenen Vorschläge » (:466). Le banc fait le MÊME appel, sur la
  // MÊME lecture (statistikDatenLaden = la queryFn de useStatistik), cache vidé.
  async statzuord(l, ctx) {
    const z = zielVon(l, ctx);
    statQueryClient.clear();
    const st = await statistikDatenLaden();
    const W = await weltLesen();
    const einsaetze = allEinsaetze(W.data);
    const baustellen = [...new Set(einsaetze.map((e) => `${cleanFmt(e.baustelle)}|${cleanFmt(e.anr)}`))]
      .map((k) => { const [baustelle, anr] = k.split("|"); return { baustelle, anr }; })
      .filter((b) => b.baustelle && b.baustelle !== "—");
    const liste = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(st.alleKosten, einsaetze),
      decisions: st.zuordnungen, einstellungen: st.einstellungen, baustellen });
    const ort = (x) => x.zielBaustelle || x.baustelle || null;
    return zeileSuchen(liste.filter((x) => !z.baustelle || ort(x) === baustelleName(z.baustelle)),
      l.wert ?? l.zustand, (x) => ({
        wert: ort(x),
        zustand: { code: x.status, label: x.status, woerter: x.status === "vorschlag" ? ["offen"] : [] },
        felder: { kostenId: x.id, status: x.status, baustelle: ort(x), kategorie: x.kategorie, datum: x.datum,
          bezeichnung: x.bezeichnung || x.titel || null, fahrzeug: x.fahrzeug || x.kennzeichen || null },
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
  // Les heures de l'homme : son onglet, sa vue, et le nom nu.
  stunden: "ma:stunden",
  // Les protocoles et la boîte du parc : deux vues du même registre.
  fzprotokoll: "fzfahrten",
  fzpostfach: "postfach",
  // Le cockpit de la Dispo et les rapports : les mêmes lignes que la GF lit.
  cockpit: "gfcockpit",
  berichte: "gfcockpit",
  // Le QM lit ses décisions dans le même registre que la coordination.
  qmcockpit: "gfcockpit",
  // « wa » : le fil WhatsApp de la Dispo, c'est-à-dire le chat.
  wa: "chat",
  // Le centre de données montre les pièces du dossier.
  datencenter: "dokumente",
  // La cloche, nommée en allemand par le Drehbuch (798 lectures des huit jours).
  glocke: "lage",
  cloches: "lage",
});
// ============================================================
//  LES ÉCRANS DES MODULES, LUS PAR LEUR PROPRE PORTE DE LECTURE
//  (12.10.2026, « corrige tout »)
// ============================================================
//  Sur les 1 894 gestes jouables des 28 jours, 1 240 butaient sur un écran
//  que le banc ne savait pas relire, et 811 de ces lectures CHIFFRENT (les
//  1 107 autres ne nomment qu'une ancre et se confrontent à l'écran). Chaque
//  lecteur ci-dessous lit le magasin par la porte de LECTURE de son module,
//  celle que l'écran appelle, et rend la ligne comme l'écran la montre. Aucun
//  calcul n'est refait ici : si un chiffre vient d'une fonction pure de l'app,
//  c'est elle qui le donne.
// ============================================================

// ------------------------------------------------------------
//  LE PARC : SEPT ÉCRANS, UNE SEULE PORTE (`fuhrparkRepository.uebersicht`,
//  repository.js:209, qui rend les sept registres du module).
// ------------------------------------------------------------
const FZ = async () => fuhrparkRepository.uebersicht();
Object.assign(LESER, {
  // La liste des véhicules : son Kennzeichen, son état, son homme du moment.
  async fzliste(l, ctx) {
    const z = zielVon(l, ctx);
    const { fahrzeuge = [], zuordnungen = [] } = await FZ();
    return zeileSuchen(fahrzeuge, l.wert ?? l.zustand, (f) => {
      const zu = zuordnungen.filter((x) => x.fahrzeugId === f.id);
      const letzte = zu[zu.length - 1] || null;
      return {
        wert: f.kennzeichen,
        zustand: { code: f.status || "aktiv", label: f.status || "aktiv" },
        felder: { kennzeichen: f.kennzeichen, marke: f.marke, modell: f.modell, status: f.status,
          kmStand: f.kmStand ?? null, tuev: f.tuev || null, verbrauch: f.verbrauch ?? null,
          mitarbeiter: (letzte && (letzte.mitarbeiterName || letzte.mitarbeiterId)) || null },
      };
    }, "parc des véhicules");
  },
  // Les affectations : qui conduit quoi, depuis quand.
  async fzzuord(l, ctx) {
    const z = zielVon(l, ctx);
    const { zuordnungen = [], fahrzeuge = [] } = await FZ();
    const kenn = (id) => (fahrzeuge.find((f) => f.id === id) || {}).kennzeichen || id;
    const seine = zuordnungen.filter((x) => !z.maId || x.mitarbeiterId === z.maId);
    return zeileSuchen(seine, l.wert ?? l.zustand, (x) => ({
      wert: kenn(x.fahrzeugId),
      zustand: { code: x.bis ? "beendet" : "aktiv", label: x.bis ? "beendet" : "aktiv" },
      felder: { kennzeichen: kenn(x.fahrzeugId), mitarbeiter: x.mitarbeiterName || x.mitarbeiterId,
        von: x.von || null, bis: x.bis || null, akteur: x.akteur || null, grund: x.grund || null },
    }), "registre des affectations");
  },
  // Les coûts du parc (`kfzKosten`) : la pièce, son montant, son véhicule.
  async fzkosten(l, ctx) {
    const { kfzKosten = [], fahrzeuge = [] } = await FZ();
    const kenn = (id) => (fahrzeuge.find((f) => f.id === id) || {}).kennzeichen || id;
    return zeileSuchen(kfzKosten, l.wert ?? l.zustand, (k) => ({
      wert: k.betrag ?? null,
      zustand: { code: k.art || "kosten", label: k.art || "kosten" },
      felder: { art: k.art, betrag: k.betrag, datum: k.datum, kennzeichen: kenn(k.fahrzeugId),
        notiz: k.notiz || null, beleg: k.belegName || null, akteur: k.akteur || null },
    }), "registre des coûts du parc");
  },
  // Les événements du parc (panne, dégât, contrôle) et leur statut.
  async fzereignis(l, ctx) {
    const { ereignisse = [], fahrzeuge = [] } = await FZ();
    const kenn = (id) => (fahrzeuge.find((f) => f.id === id) || {}).kennzeichen || id;
    return zeileSuchen(ereignisse, l.wert ?? l.zustand, (e) => ({
      wert: e.titel || e.art || null,
      zustand: { code: e.status || e.art || "offen", label: e.status || e.art || "offen" },
      felder: { art: e.art, titel: e.titel || null, status: e.status || null, datum: e.datum || null,
        kennzeichen: kenn(e.fahrzeugId), mitarbeiter: e.maName || e.maId || null,
        notiz: e.notiz || null, kosten: e.kosten ?? null },
    }), "journal des événements du parc");
  },
  // Les permis de conduire, tenus par homme (`fuehrerscheine`, un objet).
  async fzfuehrerschein(l, ctx) {
    const z = zielVon(l, ctx);
    const { fuehrerscheine = {} } = await FZ();
    const liste = Object.entries(fuehrerscheine).map(([maId, f]) => ({ maId, ...(f || {}) }));
    const seine = liste.filter((x) => !z.maId || x.maId === z.maId);
    return zeileSuchen(seine, l.wert ?? l.zustand, (f) => {
      const ma = maVon(f.maId);
      return {
        wert: f.nummer || f.klassen || null,
        zustand: { code: f.status || (f.geprueftAm ? "geprueft" : "offen"),
          label: f.status || (f.geprueftAm ? "geprüft" : "offen") },
        felder: { name: (ma && ma.name) || f.maId, maId: f.maId, nummer: f.nummer || null,
          klassen: f.klassen || null, gueltigBis: f.gueltigBis || null,
          geprueftAm: f.geprueftAm || null, geprueftVon: f.geprueftVon || null, status: f.status || null },
      };
    }, "registre des permis");
  },
  // L'entretien : ce que le registre des véhicules porte de dates de contrôle.
  async fzwartung(l, ctx) {
    const { fahrzeuge = [], ereignisse = [] } = await FZ();
    const wartung = ereignisse.filter((e) => /wartung|inspektion|tuev|service/i.test(String(e.art || "")));
    const liste = wartung.length ? wartung : fahrzeuge;
    return zeileSuchen(liste, l.wert ?? l.zustand, (x) => ({
      wert: x.tuev || x.datum || null,
      zustand: { code: x.status || "geplant", label: x.status || "geplant" },
      felder: { kennzeichen: x.kennzeichen || null, art: x.art || "fahrzeug", tuev: x.tuev || null,
        datum: x.datum || null, kmStand: x.kmStand ?? null, notiz: x.notiz || null },
    }), "registre de l'entretien");
  },
  // Les trajets : les protocoles de remise et de retour que la porte garde.
  async fzfahrten(l, ctx) {
    const { protokolle = [], fahrzeuge = [] } = await FZ();
    const kenn = (id) => (fahrzeuge.find((f) => f.id === id) || {}).kennzeichen || id;
    return zeileSuchen(protokolle, l.wert ?? l.zustand, (p) => ({
      wert: p.km ?? null,
      zustand: { code: p.widerrufen ? "widerrufen" : p.art, label: p.widerrufen ? "widerrufen" : p.art },
      felder: { art: p.art, km: p.km ?? null, kennzeichen: kenn(p.fahrzeugId),
        name: p.maName || p.maId || null, zustand: p.zustand || null, tank: p.tank || null,
        datum: p.datum || p.ts || null, widerrufen: p.widerrufen ? "widerrufen" : null },
    }), "registre des protocoles");
  },
});

// ------------------------------------------------------------
//  LE MATÉRIEL : l'inventaire et son journal de mouvements, par
//  `materialRepository.uebersicht` (repository.js:212).
// ------------------------------------------------------------
Object.assign(LESER, {
  async material(l, ctx) {
    const u = await materialRepository.uebersicht();
    const { inventar = [] } = u;
    return zeileSuchen(inventar, l.wert ?? l.zustand, (a) => ({
      wert: a.name,
      zustand: { code: a.kategorie || "artikel", label: a.kategorie || "artikel" },
      felder: { name: a.name, kategorie: a.kategorie || null, einheit: a.einheit || null,
        bestand: a.bestand ?? null, imLager: a.imLager ?? null, draussen: a.draussen ?? null,
        wert: a.wert ?? null },
    }), "inventaire du matériel");
  },
  // Le suivi QR : le journal des mouvements, tel que la colonne le montre.
  async matverfolgung(l, ctx) {
    const { bewegungen = [], inventar = [] } = await materialRepository.uebersicht();
    const nom = (id) => (inventar.find((a) => a.id === id) || {}).name || id;
    return zeileSuchen(bewegungen, l.wert ?? l.zustand, (b) => ({
      wert: b.menge ?? null,
      zustand: { code: b.fehlschlag ? "fehlschlag" : b.typ, label: b.fehlschlag ? "nicht angekommen" : b.typ },
      felder: { artikel: nom(b.artikelId), typ: b.typ, menge: b.menge ?? null, baustelle: b.baustelle || null,
        empfaenger: b.empfaenger || null, wer: b.wer || null, datum: b.datum || b.ts || null,
        uebergabeArt: b.uebergabeArt || null, zustand: b.zustand || null, notiz: b.notiz || null,
        annahme: b.annahme || null, fehlschlag: b.fehlschlag ? "nicht angekommen" : null },
    }), "journal du suivi QR");
  },
});

// ------------------------------------------------------------
//  LE CHAT ET LES BOÎTES : un fil se lit par `chatRepository.nachrichten`,
//  la boîte d'une Abteilung par `abteilungPosteingang` (repository.js:845).
// ------------------------------------------------------------
Object.assign(LESER, {
  async chat(l, ctx) {
    const z = zielVon(l, ctx);
    const faeden = Object.keys(MEM).filter((k) => k.startsWith("chat:konv:"))
      .map((k) => k.slice("chat:konv:".length));
    const lignes = [];
    for (const konvId of faeden) {
      for (const m of (await chatRepository.nachrichten(konvId)) || []) {
        if (!m || m.zurueckgenommen) continue;
        lignes.push({ ...m, konvId });
      }
    }
    lignes.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
    const seine = z.maId ? lignes.filter((m) => {
      const ma = maVon(z.maId);
      return !ma || m.vonName === ma.name || String(m.konvId).includes(String(z.maId));
    }) : lignes;
    return zeileSuchen(seine.length ? seine : lignes, l.wert ?? l.zustand, (m) => ({
      wert: m.text || null,
      zustand: { code: m.gepinnt ? "gepinnt" : "gesendet", label: m.gepinnt ? "gepinnt" : "gesendet" },
      felder: { text: m.text, von: m.vonName, rolle: m.vonRolle || null, fil: m.konvId,
        datei: m.dateiName || null, bearbeitet: m.bearbeitetAm ? "bearbeitet" : null, ts: m.ts },
    }), "fils de chat");
  },
  // La boîte d'une Abteilung : ce que le bureau voit arriver du chantier.
  async postfach(l, ctx) {
    const drole = DROLE_VON_PROFIL[l.profil] || l.profil;
    const r = await chatRepository.abteilungPosteingang({ drole });
    const faeden = (r && (r.faeden || r.eingang || r.liste)) || [];
    return zeileSuchen(faeden, l.wert ?? l.zustand, (f) => ({
      wert: f.letzteNachricht || f.titel || null,
      zustand: { code: f.status || (f.ungelesen ? "ungelesen" : "gelesen"),
        label: f.status || (f.ungelesen ? "ungelesen" : "gelesen") },
      felder: { titel: f.titel || null, abteilung: f.abteilung || drole, konvId: f.konvId || f.id || null,
        ungelesen: f.ungelesen ?? null, letzte: f.letzteNachricht || null, ts: f.ts || null },
    }), "boîte de l'Abteilung");
  },
});
LESER.msgs = LESER.chat;

// ------------------------------------------------------------
//  LES ABSENCES ET LES CONGÉS : la porte des absences, et le compte de
//  congés que la Verwaltung tient (`verwaltungRepository.uebersicht`).
// ------------------------------------------------------------
Object.assign(LESER, {
  async abwesenheiten(l, ctx) {
    const z = zielVon(l, ctx);
    const liste = (await abwesenheitTor.liste()).filter((a) => a && (!z.maId || a.mitarbeiterId === z.maId));
    return zeileSuchen(liste, l.wert ?? l.zustand, (a) => ({
      wert: [a.von, a.bis].filter(Boolean).join(" → ") || null,
      zustand: { code: a.status, label: a.status },
      felder: { typ: a.typ, name: a.name, maId: a.mitarbeiterId, von: a.von || null, bis: a.bis || null,
        status: a.status, grund: a.grund || null, ohneAu: a.ohneAu === true ? "ohne AU" : null,
        entschieden: a.entschieden || null },
    }), "écran des absences");
  },
  // Le compte de congés : ce que la Verwaltung a posé par homme.
  //
  // 31.10.2026 · FEHLER 53 — CE LECTEUR LISAIT UNE CLEF QUE LA MAISON N'A
  // JAMAIS ÉCRITE. Il cherchait `urlaubskonten`, puis `urlaub` ; le magasin
  // porte `urlaubKonto` (le défaut de `LEER`, repository.js:351, écrit
  // l.2119 et l.2842, rendu tel quel par `uebersicht()` l.529 à travers
  // `zusammenfuehren` l.502, qui étale `...S`). Les deux noms cherchés
  // n'existaient NULLE PART ailleurs dans src/ ni scripts/ : la liste était
  // donc `{}` à chaque appel, et la relecture ne pouvait trouver aucune
  // ligne — jamais.
  //
  // MESURE QUI L'A MONTRÉ (les 28 jours de preuves committées) : sur les 79
  // lectures d'écran `urlaubverw`, les 19 qui chiffrent quelque chose (`wert`
  // ou `zustand`) ont TOUTES échoué, chacune avec `gelesen: null` et le motif
  // « 0 ligne(s) au comptes de congés » ; les 60 vertes sont celles qui ne
  // chiffrent rien (« rien à chiffrer au banc »), qui ne touchent pas cette
  // liste. 19 sur 19, sur huit jours différents : ce n'est pas un monde qui
  // manque, c'est une clef. Le voisin `schulungen`, vingt lignes plus bas,
  // lit `u.schulungen` de la MÊME `uebersicht()` et compte 48 vertes.
  //
  // Le défaut ne pouvait se voir qu'à travers une relecture chiffrée, et
  // aucune porte du compte de congés n'en avait encore une qui passe.
  async urlaubverw(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await verwaltungRepository.uebersicht();
    const konten = u.urlaubKonto || {};
    const liste = Array.isArray(konten) ? konten
      : Object.entries(konten).map(([maId, k]) => ({ maId, ...(k || {}) }));
    const seine = liste.filter((x) => !z.maId || x.maId === z.maId);
    return zeileSuchen(seine, l.wert ?? l.zustand, (k) => {
      const ma = maVon(k.maId);
      return {
        wert: k.anspruch ?? k.tage ?? null,
        zustand: { code: k.jahr || "konto", label: String(k.jahr || "konto") },
        felder: { name: (ma && ma.name) || k.maId, maId: k.maId, jahr: k.jahr || null,
          anspruch: k.anspruch ?? null, genommen: k.genommen ?? null, rest: k.rest ?? null,
          uebertrag: k.uebertrag ?? null, akteur: k.akteur || null },
      };
    }, "comptes de congés");
  },
  // 05.11.2026 — « PSA & Kleidung » : la table des Bestellungen telle que
  // l'écran la montre (VerwaltungBereich.jsx:2902-2914 : Artikel, Menge,
  // Lieferant, Datum, Betrag, Status) et le stock de l'article lié (la table
  // des articles, colonne Bestand). La ligne est celle que le geste nomme
  // (`id`) ; sans id, la liste. Ni horodatage ni clef de Kostenposition :
  // l'écran ne les montre pas.
  async psakleidung(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await verwaltungRepository.uebersicht();
    const artikel = new Map((u.psaArtikel || []).map((a) => [a.id, a]));
    const liste = (u.psaBestellungen || []).filter((b) => b && (!z.id || b.id === z.id));
    return zeileSuchen(liste, l.wert ?? l.zustand, (b) => {
      const a = b.artikelId ? artikel.get(b.artikelId) : null;
      return {
        wert: b.status || null,
        zustand: { code: b.status || "offen", label: b.status || "offen" },
        felder: { id: b.id, artikel: b.artikelName || (a && a.name) || null, menge: b.menge ?? null,
          lieferant: b.lieferant || null, datum: b.datum || null, betrag: b.betrag ?? null,
          status: b.status || null, bestand: a ? (a.bestand ?? null) : null },
      };
    }, "tableau des PSA-Bestellungen");
  },
  // 05.11.2026 — « Kosten » : la table des Kostenpositionen et son Papierkorb
  // (Kosten › Papierkorb). La ligne est celle que le geste nomme par sa
  // `bezeichnung` (champ de l'entrée, ou nom de la phrase « {kosten:…} ») ;
  // son état dit où l'écran la montre : au registre ou au Papierkorb.
  async kosten(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await verwaltungRepository.uebersicht();
    const phrase = typeof z.id === "string" ? z.id.match(/^\s*\{kosten:\s*([^,}]+)/i) : null;
    const name = String(z.bezeichnung || (phrase && phrase[1]) || "").trim();
    const zeilen = [...(u.kostenPositionen || []).map((k) => ({ k, korb: false })),
      ...(u.kostenPapierkorb || []).map((k) => ({ k, korb: true }))]
      .filter(({ k }) => k && (!name || String(k.bezeichnung || "").trim() === name));
    return zeileSuchen(zeilen, l.wert ?? l.zustand, ({ k, korb }) => ({
      wert: k.bezeichnung || null,
      zustand: { code: korb ? "papierkorb" : "aktiv", label: korb ? "Papierkorb" : "aktiv" },
      felder: { bezeichnung: k.bezeichnung || null, kategorie: k.kategorie || null, betrag: k.betrag ?? null,
        datum: k.datum || null, baustelle: k.baustelle || null, papierkorb: korb },
    }), "registre des Kostenpositionen");
  },
  // Les formations (Schulungen) que la Verwaltung a posées.
  async schulungen(l, ctx) {
    const z = zielVon(l, ctx);
    const u = await verwaltungRepository.uebersicht();
    const liste = (u.schulungen || []).filter((x) => !z.maId || x.mitarbeiterId === z.maId);
    return zeileSuchen(liste, l.wert ?? l.zustand, (x) => {
      const ma = maVon(x.mitarbeiterId);
      return {
        wert: x.thema || null,
        zustand: { code: x.status || "geplant", label: x.status || "geplant" },
        felder: { thema: x.thema, name: (ma && ma.name) || x.mitarbeiterId, von: x.von || null,
          bis: x.bis || null, stundenProTag: x.stundenProTag ?? null, status: x.status || null },
      };
    }, "registre des formations");
  },
});

// ------------------------------------------------------------
//  LES LEISTUNGSNACHWEISE : le magasin du module (`lnRepository.list`,
//  repository.js:60, un objet par clef de LN) et la boîte du LNB
//  (`lnPostfachRepository.list`, postfachRepository.js:138).
// ------------------------------------------------------------
Object.assign(LESER, {
  async ln(l, ctx) {
    const z = zielVon(l, ctx);
    const m = (await lnRepository.list()) || {};
    // 07.11.2026 (M4, D-LECTEUR-COQUILLE-LN) — la coquille `{}` que
    //  `phaseZuruecknehmen` garde par dessein (ln/dossierRepository.js) se lit
    //  « pas de rec », comme l'écran la lit (`lnRecMitInhalt`, ln/logic.js).
    const liste = Object.entries(m).filter(([, v]) => v && typeof v === "object" && lnRecMitInhalt(v))
      .map(([key, v]) => ({ key, ...v }));
    const seine = z.baustelle
      ? liste.filter((x) => String(x.baustelle || x.key || "").includes(baustelleName(z.baustelle)))
      : liste;
    return zeileSuchen(seine.length ? seine : liste, l.wert ?? l.zustand, (x) => ({
      wert: x.betrag ?? x.fname ?? x.key,
      zustand: { code: x.status || "offen", label: x.status || "offen" },
      felder: { key: x.key, status: x.status || null, baustelle: x.baustelle || null,
        zeitraum: x.zeitraum ? JSON.stringify(x.zeitraum) : null, wer: x.wer || null,
        fname: x.fname || null, quelle: x.quelle || null, grund: x.grund || x.ablehnungsgrund || null,
        betrag: x.betrag ?? null },
    }), "registre des Leistungsnachweise");
  },
  // La boîte du LNB : les clôtures de semaine qu'elle porte.
  async "ln-postfach"(l, ctx) {
    const liste = (await lnPostfachRepository.list()) || [];
    return zeileSuchen(liste, l.wert ?? l.zustand, (x) => ({
      wert: x.kw ?? x.slots ?? null,
      zustand: { code: x.status || (x.geschlossen ? "geschlossen" : "offen"),
        label: x.status || (x.geschlossen ? "geschlossen" : "offen") },
      felder: { kw: x.kw ?? null, am: x.am || null, wer: x.wer || x.akteur || null,
        slots: Array.isArray(x.slots) ? x.slots.join(", ") : (x.slots ?? null),
        notiz: x.notiz || null, status: x.status || null },
    }), "boîte du LNB");
  },
});
LESER.lnp = LESER["ln-postfach"];

// ------------------------------------------------------------
//  LES LOGEMENTS : la liste du module, et ses occupants.
// ------------------------------------------------------------
Object.assign(LESER, {
  async unterkunft(l, ctx) {
    const z = zielVon(l, ctx);
    const liste = (await unterkunftRepository.liste()) || [];
    // Le geste nomme tantôt la maison, tantôt l'homme qu'elle loge : le
    // lecteur rend donc la MAISON, avec ses occupants dans ses champs.
    return zeileSuchen(liste, l.wert ?? l.zustand, (u) => {
      const bel = (u.belegungen || []).filter((b) => b && !b.bis);
      const noms = bel.map((b) => b.name || b.maName || b.maId).filter(Boolean);
      return {
        wert: u.name,
        zustand: { code: bel.length >= (u.plaetze || 0) ? "voll" : "frei",
          label: bel.length >= (u.plaetze || 0) ? "voll" : "frei" },
        felder: { name: u.name, adresse: u.adresse || null, baustelle: u.baustelle || null,
          plaetze: u.plaetze ?? null, belegt: bel.length, frei: Math.max(0, (u.plaetze || 0) - bel.length),
          kostenMonat: u.kostenMonat ?? null, entfernungKm: u.entfernungKm ?? null,
          bewohner: noms.join(", ") || null, mein: z.maId && bel.some((b) => b.maId === z.maId) ? "oui" : null,
          vertragsBeginn: u.vertragsBeginn || null, vertragsEnde: u.vertragsEnde || null },
      };
    }, "registre des logements");
  },
});

// ------------------------------------------------------------
//  LES PROJETS ET LEURS AVENANTS (`projekteRepository.liste`, repository.js:174).
// ------------------------------------------------------------
LESER.projekte = async (l, ctx) => {
  const liste = (await projekteRepository.liste()) || [];
  return zeileSuchen(liste, l.wert ?? l.zustand, (p) => ({
    wert: p.name || p.titel || p.nr || null,
    zustand: { code: p.status || "offen", label: p.status || "offen" },
    felder: { name: p.name || p.titel || null, nr: p.nr || p.id || null, kunde: p.kunde || null,
      status: p.status || null, preis: p.preis ?? p.betrag ?? null, einheit: p.einheit || null,
      von: p.von || null, bis: p.bis || null, baustelle: p.baustelle || null,
      nachtraege: Array.isArray(p.nachtraege) ? p.nachtraege.length : null,
      machbarkeit: p.machbarkeit || null, notiz: p.notiz || null },
  }), "registre des projets");
};

// ------------------------------------------------------------
//  LA COORDINATION, SES TROIS AUTRES ÉCRANS. Les tâches et les objectifs ont
//  déjà leur lecteur ; restent les RAPPORTS (le cockpit de la GF, la boîte du
//  Teamleiter) et les DÉCISIONS nommées, tous trois dans la même porte
//  (`koordinationRepository.uebersicht`, repository.js:219).
// ------------------------------------------------------------
const KOORD = async (l) => koordinationRepository.uebersicht({ drole: DROLE_VON_PROFIL[l.profil] || l.profil });
Object.assign(LESER, {
  async gfcockpit(l, ctx) {
    const u = await KOORD(l);
    const lignes = [
      ...(u.berichte || []).map((b) => ({ art: "bericht", ...b })),
      ...(u.ziele || []).map((z) => ({ art: "ziel", ...z })),
      ...(u.entscheidungen || []).map((e) => ({ art: "entscheidung", ...e })),
    ];
    return zeileSuchen(lignes, l.wert ?? l.zustand, (x) => ({
      wert: x.titel || x.text || x.betreff || null,
      zustand: { code: x.status || x.art, label: x.status || x.art },
      felder: { art: x.art, titel: x.titel || null, text: x.text || null, status: x.status || null,
        abteilung: x.abteilung || null, akteur: x.akteur || x.von || null, datum: x.datum || x.am || null,
        grund: x.grund || null, periode: x.periode || x.monat || null },
    }), "cockpit de la GF");
  },
  async ueberwachung(l, ctx) {
    const u = await KOORD(l);
    return zeileSuchen(u.todos || [], l.wert ?? l.zustand, (t) => ({
      wert: t.titel || null,
      zustand: { code: t.organisationStatus || t.status || "offen",
        label: t.organisationStatus || t.status || "offen" },
      felder: { titel: t.titel, status: t.status || null, art: t.art || null,
        empfaenger: t.empfaenger || t.rolle || null, von: t.von || null,
        organisation: t.organisation || null, organisationStatus: t.organisationStatus || null,
        frist: t.frist || t.deadline || null },
    }), "tableau de surveillance");
  },
});
LESER.koord = LESER.gfcockpit;
LESER.entscheidungen = LESER.gfcockpit;

// ------------------------------------------------------------
//  LES DONNÉES DE BASE ET LES TAUX HORAIRES : les deux magasins que la
//  maison fusionne à la lecture (`stammdatenLesenNorm`, utilisé par le monde).
// ------------------------------------------------------------
Object.assign(LESER, {
  // 12.10.2026, mesure : `stammdatenLesenNorm()` ne rend PAS une table par
  // homme ; elle rend le magasin entier des données de base
  // (`{ mitarbeiter: [...], kunden: [...], loehne: { <maId>: … }, … }`). Mon
  // premier lecteur itérait ses clefs de TÊTE et fabriquait douze lignes qui
  // ne voulaient rien dire : « mitarbeiter », « kunden », « loehne »… Un
  // lecteur qui lit la mauvaise forme est pire qu'un lecteur absent, car il
  // rougit au nom d'un chiffre qu'il n'a jamais lu. La fiche d'un homme vit
  // dans `mitarbeiter`, son taux dans `loehne[maId]` (la même lecture que
  // `rateFor`, src/lib/lohn.js:725).
  async stamm(l, ctx) {
    const z = zielVon(l, ctx);
    const sd = (await stammdatenLesenNorm()) || {};
    const loehne = sd.loehne || {};
    const liste = (sd.mitarbeiter || []).filter((x) => x && (!z.maId || x.id === z.maId));
    const alle = sd.mitarbeiter || [];
    return zeileSuchen(liste.length ? liste : alle, l.wert ?? l.zustand, (x) => {
      const lo = loehne[x.id] || {};
      return {
        wert: lo.satz ?? lo.stundenlohn ?? x.name,
        zustand: { code: x.vertrag || "stamm", label: x.vertrag || "stamm" },
        felder: { name: x.name, maId: x.id, personalnr: x.personalnr || null,
          vertrag: x.vertrag || null, steuerklasse: x.steuerklasse ?? null,
          sprache: x.sprache || null, funktionen: (x.funktionen || []).join(", ") || null,
          satz: lo.satz ?? lo.stundenlohn ?? null, zuschlag: lo.zuschlag ?? null,
          start: x.start || null },
      };
    }, "données de base");
  },
});
LESER.loehne = LESER.stamm;
LESER.lohn = LESER.stamm;

// ------------------------------------------------------------
//  LA RENTABILITÉ ET LES COÛTS DU STATISTIKER : le magasin du module
//  (`statistikRepository.uebersicht`, repository.js:171) porte les positions
//  de coûts propres, les affectations et la corbeille.
// ------------------------------------------------------------
const STAT = async () => statistikRepository.uebersicht();
Object.assign(LESER, {
  async statkosten(l, ctx) {
    const u = await STAT();
    return zeileSuchen(u.eigeneKosten || [], l.wert ?? l.zustand, (k) => ({
      wert: k.betrag ?? null,
      zustand: { code: k.kategorie || "kosten", label: k.kategorie || "kosten" },
      felder: { kategorie: k.kategorie, betrag: k.betrag ?? null, bezeichnung: k.bezeichnung || null,
        monat: k.monat || null, baustelle: k.baustelle || null, akteur: k.akteur || null,
        wirkung: ((u.einstellungen || {}).kostenmodell || {})[k.kategorie] || null },
    }), "positions de coûts du Statistiker");
  },
  // La corbeille du Statistiker, écran à part de la même porte.
  async papierkorb(l, ctx) {
    const u = await STAT();
    return zeileSuchen(u.papierkorb || [], l.wert ?? l.zustand, (k) => ({
      wert: k.betrag ?? null,
      zustand: { code: "papierkorb", label: "papierkorb" },
      felder: { kategorie: k.kategorie, betrag: k.betrag ?? null, grund: k.grund || null,
        geloeschtVon: k.geloeschtVon || k.akteur || null, am: k.deletedAt || k.am || null },
    }), "corbeille du Statistiker");
  },
});

// ------------------------------------------------------------
//  LE PROFIL DU MITARBEITER : un écran de SYNTHÈSE. Il ne possède aucun
//  magasin : il montre, côte à côte, ce que quatre modules savent de lui (son
//  véhicule, son covoiturage, son logement, ses données de base). Le lecteur
//  en fait donc une liste de LIGNES, une par fait, et cherche celle que le
//  geste nomme : c'est exactement ce que l'ancre de l'écran désigne.
// ------------------------------------------------------------
LESER["ma:profil"] = async (l, ctx) => {
  const z = zielVon(l, ctx);
  const ma = z.maId ? maVon(z.maId) : null;
  if (!ma) return { gefunden: false, motif: "aucun Mitarbeiter désigné par le geste" };
  const lignes = [];
  const { fahrzeuge = [], zuordnungen = [], fuehrerscheine = {} } = await fuhrparkRepository.uebersicht();
  for (const zu of zuordnungen.filter((x) => x.mitarbeiterId === ma.id && !x.bis)) {
    const f = fahrzeuge.find((x) => x.id === zu.fahrzeugId) || {};
    lignes.push({ art: "fahrzeug", wert: f.kennzeichen || zu.fahrzeugId,
      felder: { kennzeichen: f.kennzeichen || null, marke: f.marke || null, von: zu.von || null } });
  }
  const fs = fuehrerscheine[ma.id];
  if (fs) lignes.push({ art: "fuehrerschein", wert: fs.nummer || fs.klassen || null,
    felder: { klassen: fs.klassen || null, gueltigBis: fs.gueltigBis || null, status: fs.status || null } });
  const beide = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
  for (const f of beide) {
    const dedans = [f.fahrer, ...(f.mitfahrer || [])].some((x) => x
      && ((x.maId || x) === ma.id || (x.name || x) === ma.name));
    if (!dedans) continue;
    lignes.push({ art: "fahrgemeinschaft", wert: f.treffpunkt || f.baustelle || null,
      felder: { baustelle: f.baustelle || null, datum: f.datum || null, treffpunkt: f.treffpunkt || null,
        kennzeichen: f.kennzeichen || null, abfahrt: f.abfahrt || f.uhrzeit || null,
        fahrer: (f.fahrer && (f.fahrer.name || f.fahrer)) || f.fahrerName || null } });
  }
  for (const u of (await unterkunftRepository.liste()) || []) {
    const b = (u.belegungen || []).find((x) => x && !x.bis && (x.maId === ma.id || x.name === ma.name));
    if (!b) continue;
    lignes.push({ art: "unterkunft", wert: u.name,
      felder: { name: u.name, adresse: u.adresse || null, von: b.von || null, baustelle: u.baustelle || null } });
  }
  // La fiche de l'homme et son taux, dans les DEUX listes du magasin (voir le
  // lecteur `stamm` : `stammdatenLesenNorm` ne rend pas une table par homme).
  const sd = (await stammdatenLesenNorm()) || {};
  const fiche = (sd.mitarbeiter || []).find((x) => x && x.id === ma.id) || null;
  const lo = (sd.loehne || {})[ma.id] || null;
  if (fiche || lo) lignes.push({ art: "stamm", wert: (lo && (lo.satz ?? lo.stundenlohn)) ?? (fiche && fiche.name) ?? null,
    felder: { satz: (lo && (lo.satz ?? lo.stundenlohn)) ?? null, vertrag: (fiche && fiche.vertrag) || null,
      steuerklasse: (fiche && fiche.steuerklasse) ?? null, personalnr: (fiche && fiche.personalnr) || null,
      funktionen: ((fiche && fiche.funktionen) || []).join(", ") || null } });
  return zeileSuchen(lignes, l.wert ?? l.zustand, (x) => ({
    wert: x.wert, zustand: { code: x.art, label: x.art }, felder: { art: x.art, name: ma.name, ...x.felder },
  }), `profil de ${ma.name}`);
};

// ------------------------------------------------------------
//  LES HEURES DE L'HOMME : le sidecar du Zeitbefund (`zeitbefundRepository.list`,
//  repository.js:228), ce que son écran « Stunden » montre de sa semaine.
// ------------------------------------------------------------
LESER["ma:stunden"] = async (l, ctx) => {
  const z = zielVon(l, ctx);
  const S = (await zeitbefundRepository.list()) || {};
  const lignes = [];
  for (const [schluessel, v] of Object.entries(S)) {
    if (!v || typeof v !== "object") continue;
    const ma = z.maId ? maVon(z.maId) : null;
    if (ma && !String(schluessel).includes(ma.id) && v.maId !== ma.id && v.name !== ma.name) continue;
    lignes.push({ schluessel, ...v });
  }
  return zeileSuchen(lignes, l.wert ?? l.zustand, (x) => ({
    wert: x.stunden ?? x.ist ?? x.soll ?? null,
    zustand: { code: x.status || x.befund || "erfasst", label: x.status || x.befund || "erfasst" },
    felder: { schluessel: x.schluessel, name: x.name || null, maId: x.maId || null,
      soll: x.soll ?? null, ist: x.ist ?? null, stunden: x.stunden ?? null,
      von: x.von || null, bis: x.bis || null, grund: x.grund || x.sakraGrund || null,
      status: x.status || null, datum: x.datum || null },
  }), "heures du Mitarbeiter");
};
LESER.zeiterfassung = LESER["ma:stunden"];

// ------------------------------------------------------------
//  LA NOTATION (`notationRepository.uebersicht`, repository.js:159) : les
//  notes posées, les propositions, et les prises de position.
// ------------------------------------------------------------
LESER.notation = async (l, ctx) => {
  const z = zielVon(l, ctx);
  const u = await notationRepository.uebersicht();
  const lignes = [
    ...(u.bewertungEreignisse || []).map((x) => ({ art: "note", ...x })),
    ...(u.notenVorschlaege || []).map((x) => ({ art: "vorschlag", ...x })),
    ...(u.stellungnahmen || []).map((x) => ({ art: "stellungnahme", ...x })),
  ];
  const seine = lignes.filter((x) => !z.maId || x.maId === z.maId || x.mitarbeiterId === z.maId);
  return zeileSuchen(seine.length ? seine : lignes, l.wert ?? l.zustand, (x) => {
    const ma = maVon(x.maId || x.mitarbeiterId);
    return {
      wert: x.note ?? x.wert ?? x.text ?? null,
      zustand: { code: x.status || x.art, label: x.status || x.art },
      felder: { art: x.art, name: (ma && ma.name) || x.name || null, note: x.note ?? null,
        status: x.status || null, grund: x.grund || x.begruendung || null,
        akteur: x.akteur || x.von || null, am: x.am || x.ts || null, text: x.text || null },
    };
  }, "registre de la notation");
};

// ------------------------------------------------------------
//  LES NON-CONFORMITÉS (`nichtkonformitaetenRepository.liste`,
//  src/lib/audit/nichtkonformitaeten.js:428) : chaque ligne porte son statut
//  et ses étapes manquantes, calculés par le module.
// ------------------------------------------------------------
LESER.abweichungen = async (l, ctx) => {
  const liste = (await nichtkonformitaetenRepository.liste()) || [];
  return zeileSuchen(liste, l.wert ?? l.zustand, (n) => ({
    wert: n.titel || n.bezeichnung || null,
    zustand: { code: n.status, label: n.status },
    felder: { titel: n.titel || n.bezeichnung || null, status: n.status, art: n.art || null,
      baustelle: n.baustelle || null, erfasstAm: n.erfasstAm || null, erfasstVon: n.erfasstVon || null,
      schwere: n.schwere || null, ursache: n.ursache || null,
      fehlendeSchritte: Array.isArray(n.fehlendeSchritte) ? n.fehlendeSchritte.join(", ") : null,
      massnahme: n.massnahme || null, grund: n.grund || null },
  }), "registre des non-conformités");
};

// ------------------------------------------------------------
//  LES DOCUMENTS : le centre les lit par `dokumentLeser.eintraege`
//  (src/lib/dokument/leser.js:657), qui rassemble les pièces des modules.
// ------------------------------------------------------------
LESER.dokumente = async (l, ctx) => {
  const z = zielVon(l, ctx);
  let liste = [];
  try { liste = (await dokumentLeser.eintraege()) || []; }
  catch { liste = []; }
  const seine = z.maId ? liste.filter((d) => d && (d.maId === z.maId || d.objektId === z.maId)) : liste;
  return zeileSuchen(seine.length ? seine : liste, l.wert ?? l.zustand, (d) => ({
    wert: d.name || d.dateiName || d.titel || null,
    zustand: { code: d.status || d.stand || "abgelegt", label: d.status || d.stand || "abgelegt" },
    felder: { name: d.name || d.dateiName || null, art: d.art || d.typ || null,
      objekt: d.objekt || d.objektArt || null, objektId: d.objektId || null,
      gueltigBis: d.gueltigBis || null, ausgestelltAm: d.ausgestelltAm || null,
      status: d.status || d.stand || null, akteur: d.akteur || d.hochgeladenVon || null },
  }), "centre des documents");
};

// ------------------------------------------------------------
//  LA DIAGNOSE : le journal des fautes de l'app (`errorLog`), le seul magasin
//  que cet écran chiffre ; le reste de la vue est du balisage.
// ------------------------------------------------------------
LESER.diagnose = async (l, ctx) => {
  let liste = [];
  try { liste = getFehler() || []; } catch { liste = []; }
  return zeileSuchen(liste, l.wert ?? l.zustand, (f) => ({
    wert: f.message || f.text || null,
    zustand: { code: f.typ || "fehler", label: f.typ || "fehler" },
    felder: { message: f.message || f.text || null, typ: f.typ || null,
      kategorie: f.kategorie || null, quelle: f.quelle || null, ts: f.ts || f.am || null },
  }), "journal de la diagnose");
};

// ------------------------------------------------------------
//  LA RENTABILITÉ, LE PILOTAGE ET LE DÉFICIT : trois écrans d'un seul calcul.
//
//  L'écran du Statistiker ne garde aucun chiffre : il appelle `buildGeld`
//  (src/lib/geld.js:175) sur le monde, puis `rentabilitaetJeBaustelle`
//  (statistik/logic.js:1090) avec le magasin du module, exactement comme
//  `StatistikBereich.jsx:227-248`. Le banc fait le MÊME appel, avec les mêmes
//  entrées, et rend les lignes par chantier. Aucun euro n'est recalculé ici :
//  les deux fonctions de la maison sont les seules à compter.
//
//  La période : le geste la nomme par son `monat` ou son `periode`, sinon le
//  jour du geste décide du mois courant, comme l'écran à son ouverture.
// ------------------------------------------------------------
async function rentabilitaetLesen(l, ctx) {
  const z = zielVon(l, ctx);
  const W = await weltLesen();
  const st = await statistikRepository.uebersicht();
  const geld = buildGeld(W.data, W.fin, { fuelwk: W.fuelwk, rechnreg: W.rechnreg, ist: W.ist });
  const anker = new Date(`${z.datum || ctx.tag}T12:00:00`);
  const periode = z.periode || (z.monat ? "monat" : "monat");
  const res = rentabilitaetJeBaustelle({
    einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
    lohnTeile: geld.lohnTeileBy,
    kostenPositionen: st.eigeneKosten || [], decisions: st.zuordnungen || {},
    einstellungen: st.einstellungen || null,
    periode, ankerIso: anker, sortBy: "gewinn",
  });
  return { res, st, geld };
}
Object.assign(LESER, {
  async rentab(l, ctx) {
    const { res } = await rentabilitaetLesen(l, ctx);
    const zeilen = res.rows || res.zeilen || (Array.isArray(res) ? res : []);
    return zeileSuchen(zeilen, l.wert ?? l.zustand, (r) => ({
      wert: r.gewinn ?? r.marge ?? null,
      zustand: { code: (r.gewinn ?? 0) < 0 ? "defizit" : "gewinn",
        label: (r.gewinn ?? 0) < 0 ? "Defizit" : "Gewinn" },
      felder: { baustelle: r.baustelle || r.key || r.name || null,
        erloes: r.erloes ?? null, lohn: r.lohn ?? null, kraftstoff: r.kraftstoff ?? r.fuel ?? null,
        material: r.material ?? null, kosten: r.kosten ?? null, gewinn: r.gewinn ?? null,
        marge: r.marge ?? null, tage: r.tage ?? null, einsaetze: r.einsaetze ?? null },
    }), "Rentabilität je Baustelle");
  },
  // Le pilotage : les mêmes lignes, lues par leur SOMME (ce que le haut de
  // l'écran montre), plus ce que le module tient de réglages.
  async finanzen(l, ctx) {
    const { res, st } = await rentabilitaetLesen(l, ctx);
    const zeilen = res.rows || res.zeilen || (Array.isArray(res) ? res : []);
    const somme = (k) => zeilen.reduce((n, r) => n + (+r[k] || 0), 0);
    const lignes = [
      { art: "summe", erloes: somme("erloes"), lohn: somme("lohn"), kosten: somme("kosten"), gewinn: somme("gewinn") },
      ...Object.entries((st.einstellungen || {}).kostenmodell || {}).map(([kategorie, wirkung]) => ({ art: "kostenmodell", kategorie, wirkung })),
    ];
    return zeileSuchen(lignes, l.wert ?? l.zustand, (x) => ({
      wert: x.art === "summe" ? x.gewinn : x.wirkung,
      zustand: { code: x.art, label: x.art },
      felder: { art: x.art, erloes: x.erloes ?? null, lohn: x.lohn ?? null, kosten: x.kosten ?? null,
        gewinn: x.gewinn ?? null, kategorie: x.kategorie || null, wirkung: x.wirkung || null },
    }), "pilotage du Statistiker");
  },
  // Le déficit : les seules lignes en perte, ce que l'écran isole.
  async defizit(l, ctx) {
    const { res } = await rentabilitaetLesen(l, ctx);
    const zeilen = (res.rows || res.zeilen || (Array.isArray(res) ? res : [])).filter((r) => (r.gewinn ?? 0) < 0);
    return zeileSuchen(zeilen, l.wert ?? l.zustand, (r) => ({
      wert: r.gewinn ?? null,
      zustand: { code: "defizit", label: "Defizit" },
      felder: { baustelle: r.baustelle || r.key || null, gewinn: r.gewinn ?? null,
        erloes: r.erloes ?? null, kosten: r.kosten ?? null, marge: r.marge ?? null },
    }), "chantiers en déficit");
  },
});
LESER.bilanz = LESER.finanzen;
LESER.quartal = LESER.finanzen;
LESER.monat = LESER.finanzen;

// ------------------------------------------------------------
//  COMMENT UN NOM D'ÉCRAN SE RAMÈNE À SON LECTEUR (12.10.2026)
// ------------------------------------------------------------
//  Le Drehbuch nomme l'écran comme l'utilisateur le voit, et la même vue
//  s'écrit de quatre façons :
//    · « lohnauto › Büro », « plan › baustellen-checkliste » : l'écran, puis
//      la SOUS-VUE ou le panneau où l'ancre vit. Le lecteur est celui de
//      l'écran ; la sous-vue est l'affaire de l'ancre, pas du magasin ;
//    · « ma:plan », « ma-tab:antr », « ma/stunden » : l'ONGLET du Mitarbeiter
//      sur une vue. Le magasin lu est le même, l'acteur décide de la ligne ;
//    · « plan (Kasten) » : la vue, avec entre parenthèses ce que l'écran y
//      montre. Même magasin ;
//    · « Glocke », « glocke » : le mot allemand d'un écran que le banc nomme
//      en français (la cloche, lue par le lecteur `lage`).
//  La réduction se fait DANS CET ORDRE et s'arrête au premier lecteur trouvé ;
//  jamais au-delà, pour qu'un écran qui a SON lecteur garde le sien (« ma:antr »
//  lit les deux registres des demandes, pas le Vorschuss de « antr »).
// ------------------------------------------------------------
const NAMENS_REGELN = [
  (n) => n.trim(),
  (n) => n.replace(/\s*\([^)]*\)\s*$/, "").trim(),   // « plan (Kasten) » → « plan »
  (n) => n.split("›")[0].trim(),                      // « lohnauto › Büro » → « lohnauto »
  (n) => n.replace(/^(ma-tab|ma|mitarbeiter)[:/-]\s*/i, ""), // « ma:plan », « ma-heute » → « plan », « heute »
  (n) => n.toLowerCase(),
];
/** Le lecteur d'un écran, par son nom tel que le geste l'écrit. */
export function leserVon(schirm) {
  let n = String(schirm || "");
  for (const regel of NAMENS_REGELN) {
    const direkt = LESER[n] || LESER[SCHIRM_ALIAS[n]];
    if (direkt) return direkt;
    n = regel(n);
  }
  return LESER[n] || LESER[SCHIRM_ALIAS[n]] || null;
}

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
  // 09.11.2026 (A tlca, audit fonctions : 77 FAIL « ancre wochenplan.besetzung absente de SchichtBestaetigung ») :
  // le rendu « plan » est la pièce du MITARBEITER (SchichtBestaetigung). L'écran « plan » d'un autre profil est
  // le Wochenplan de la Disposition (WochenboardGrid, App.jsx — data-anker="wochenplan.besetzung"), non exporté,
  // donc NON RENDU (en-tête de schirme.mjs) : le confronter à la pièce du MA était une erreur d'instrument.
  if ((l.schirm === "plan" || l.schirm === "bestaetigung") && l.profil && l.profil !== "mitarbeiter")
    return { gerendert: false, motif: `écran « ${l.schirm} » de « ${l.profil} » (le Wochenplan de la Disposition, non exporté) non rendu en balisage au banc` };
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

// ------------------------------------------------------------
//  LES ÉCRANS QUI N'ONT AUCUN MAGASIN À LIRE (12.10.2026)
// ------------------------------------------------------------
//  Après les lecteurs de la journée du 12.10, DEUX écrans chiffrent encore une
//  valeur que le banc n'a nulle part où lire. Ce ne sont pas des lecteurs
//  manquants : ces écrans ne reposent sur aucun magasin.
//    · `assistent` : la valeur attendue est la RÉPONSE que le moteur de
//      l'assistant calcule à partir de la question posée (« 48,00 € · 44,40 € »,
//      « 3 Tankbelege »). Elle n'est écrite nulle part avant d'être demandée ;
//      elle se mesure à l'écran, en posant la question.
//    · `konto` : le registre des COMPTES d'accès (« vt2609.m16@… »,
//      « nicht bestätigt ») vit dans l'authentification, hors des clefs du
//      magasin ; aucune porte de la maison ne le rend en mémoire.
//  La liste est NOMMÉE et courte à dessein : sans elle, il suffirait de ne pas
//  écrire un lecteur pour qu'une lecture se déclare « affaire de l'écran », et
//  les 811 lectures qui chiffraient se seraient évaporées sans qu'un seul
//  lecteur soit écrit. Tout autre écran sans lecteur reste un rouge de l'outil.
// ------------------------------------------------------------
const OHNE_MAGAZIN = Object.freeze({
  assistent: "la réponse de l'assistant se calcule à la question : aucun magasin ne la porte avant",
  konto: "le registre des comptes d'accès vit dans l'authentification, hors du magasin",
});

// ------------------------------------------------------------
//  UNE LECTURE PEUT DEMANDER « CONTIENT » (05.11.2026)
// ------------------------------------------------------------
//  Depuis 5f2fea02f et 950e11863, 87 lectures du Drehbuch (26.11 → 02.12)
//  relisent la CARTE du jour (`wochenplan.karte`), qui porte l'heure ET la
//  pastille, la fonction et le nom ; la plage horaire s'y écrit donc
//  `{ "enthaelt": "06:00-18:00" }`, la forme que le joueur d'écran connaît
//  déjà (ecran/seite.mjs, `wertPasst`). Le banc comparait cet objet en
//  entier à la chaîne lue (`wertGleich` → JSON) et le découpait en
//  « [object Object] » dans `zeileSuchen` : mesuré sur 26.11 et 28.11, 31
//  gestes PASS avant ces commits devenaient 30 FAIL et 1 MONDE. Le soll
//  `enthaelt` se lit maintenant comme son texte, et la valeur lue n'a qu'à
//  le CONTENIR.
// ------------------------------------------------------------
/** Le soll d'une lecture : `{ text, enthaelt }` ; `enthaelt` dit « contient ». */
export function sollLesen(wert) {
  if (wert && typeof wert === "object" && !Array.isArray(wert) && Object.prototype.hasOwnProperty.call(wert, "enthaelt"))
    return { text: wert.enthaelt == null ? null : String(wert.enthaelt), enthaelt: true };
  return { text: wert, enthaelt: false };
}

/** La valeur lue répond-elle au soll ? Égalité (au centime pour l'argent), ou « contient ». */
export function wertTrifft(gelesen, soll) {
  if (soll == null) return true;
  const s = sollLesen(soll);
  if (!s.enthaelt) return wertGleich(gelesen, soll);
  if (s.text == null || gelesen == null) return false;
  return fold(String(gelesen)).includes(fold(s.text));
}

/** Relit une entrée de `lesen`. Rend la ligne de preuve du lecteur. */
export async function lesenPruefen(l, ctx) {
  const out = { profil: l.profil, schirm: l.schirm, anker: l.anker, soll: { wert: l.wert ?? null, zustand: l.zustand ?? null } };
  // `{ enthaelt }` : les lecteurs et le balisage cherchent déjà par morceaux
  // ou par sous-chaîne ; ils reçoivent le TEXTE, la preuve garde le soll écrit.
  const soll = sollLesen(l.wert);
  if (soll.enthaelt) l = { ...l, wert: soll.text };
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
  if (!leser) {
    const ohne = OHNE_MAGAZIN[String(l.schirm || "").split("›")[0].trim()];
    if (ohne) return { ...out, quelle: null, fuerEcran: true, ok: true,
      motif: `rien à lire au banc : ${ohne} ; « ${l.anker} » se confronte à l'écran` };
    return { ...out, ok: false, fehlt: "leser", motif: `aucun lecteur au banc pour l'écran « ${l.schirm} »` };
  }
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
    || (soll.enthaelt && wertTrifft(g.wert, { enthaelt: l.wert }))
    || (!zahl && textPasst(l.wert, { ...g, zustand: g.zustand }));
  const zustandOk = zustandGleich(l.zustand, g.zustand);
  out.quelle = "lecteur";
  out.balisage = await balisagePruefen(l, g, zielVon(l, ctx));
  out.ok = wertOk && zustandOk && (!out.balisage.gerendert || out.balisage.ok);
  if (!out.ok) {
    out.motif = !wertOk ? `valeur lue ${JSON.stringify(g.wert)}, attendue ${JSON.stringify(soll.enthaelt ? { enthaelt: l.wert } : l.wert)}`
      : !zustandOk ? `statut lu « ${out.gelesen.zustand} », attendu « ${l.zustand} »`
      : `balisage : ${out.balisage.motif}`;
  }
  return out;
}

/** La semaine d'une date, pour les preuves. */
export { wocheVon };
