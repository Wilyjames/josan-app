// ============================================================
//  KLÄRUNG — cahier §3/§4 (Bloc 4.3).
//
//  « Le Leistungsnachweis Manager doit pouvoir envoyer un rapport ou une
//    demande de clarification à l'Einsatzleiter. La réponse et la décision
//    finale doivent rester rattachées à la Schicht. »
//
//  Une Klärung vit sur UNE Schicht (weekTag/bi/tag) : question du
//  LN-Managers → réponse de l'Einsatzleitung → décision finale du
//  LN-Managers. Rien ne se perd, rien ne part en chat volatile — le fil
//  reste accroché à la Schicht, avec ses pièces jointes.
//
//  ...et la PRÉSENCE RÉELLE : ce qui était planifié contre ce qui s'est
//  passé — présents, absents, remplacements, horaires réels — consolidé
//  par Schicht pour le SAKRA, le LN-Manager et l'Einsatzleiter.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js"; import { glockeErledigtRaeumtAn, glockeIdWennAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */
import { weekEinsaetze } from "../../lib/woche.js";
// Z3 (clause 226) — la porte de lecture du Zeitbefund, pure.
import { karteOder } from "../zeitbefund/leser.js";

export const KLAERUNG_KEY = "state:lnklaerung";
export const KLAERUNG_QK = ["ln", "klaerung"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: KLAERUNG_QK }); } catch { /* hors React */ } };
import { klaerungFristAn, plusWerktage, berlinerTag } from "./klaerungFrist.js"; const melde = async (n) => { try { await notificationsRepository.sende(n); } catch (e) { console.warn("[klaerung]", e); } }; const zieheZurueck = async (ids) => { if (!glockeErledigtRaeumtAn()) return; try { await notificationsRepository.zurueckziehenAlle(ids); } catch (e) { console.warn("[klaerung] zurückziehen", e); } };   /* n°1061-a · glocke:erledigt_raeumt_1123 (AUS : rien) */

export const refKey = (ref) => `${ref.weekTag}|${ref.bi}|${ref.tag}`;

/** Les Klärungen d'une Schicht précise — le fil rattaché. */
export const klaerungenFuer = (liste, ref) =>
  (liste || []).filter((k) => k.ref && refKey(k.ref) === refKey(ref));

/** R3.3 — eine Zeile des Datencenters als Anhang der Rückfrage übernehmen.
 *  Die Zeile trägt `dateiId`/`name` (nicht `fileId`/`fname`) : vorher wurde
 *  `{ fileId: undefined }` gespeichert, die Rückfrage ging ohne Datei raus,
 *  und jede weitere Wahl fiel als « Dublette » (undefined === undefined) weg. */
export function anhangAusDatencenter(liste, dok) {
  const v = Array.isArray(liste) ? liste : [];
  const fileId = clean(dok && (dok.dateiId || dok.fileId));
  if (!fileId || v.some((x) => x && x.fileId === fileId)) return v;
  return [...v, { fileId, fname: clean(dok.name || dok.fname) }];
}

export const offeneKlaerungen = (liste) =>
  (liste || []).filter((k) => k.status !== "abgeschlossen");

const _roh = {
  async liste() {
    const l = await sGet(KLAERUNG_KEY, []);
    return Array.isArray(l) ? l : [];
  },

  /** Le LN-Manager pose sa question — rattachée à la Schicht, avec pièces. */
  /** @rueckweg abschliessen — une question posée ne se dépose pas : le FIL
   *  qu'elle ouvre se ferme, et c'est la sortie que le module lui donne. */
  async fragen({ ref, baustelle, frage, dateien = [] }, akteur) {
    if (!ref || ref.weekTag == null || ref.bi == null || ref.tag == null)
      throw new Error("Schicht-Bezug fehlt");
    if (!clean(frage)) throw new Error("Die Frage ist Pflicht");
    const k = { id: rid(), ref: { weekTag: ref.weekTag, bi: +ref.bi, tag: +ref.tag },
      baustelle: clean(baustelle) || "", frage: clean(frage),
      dateien: Array.isArray(dateien) ? dateien : [],
      von: akteur || "LN-Management", status: "offen",
      antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, entschiedenVon: null, abschlussTs: null,
      createdAt: new Date().toISOString() }; if (klaerungFristAn()) k.frist = plusWerktage(berlinerTag(k.createdAt));   // L3 v2 (C11) : AN → 2 jours ouvrés (règle du serveur)
    const alt = await _roh.liste();
    // 17.09.2026 (Gate Sweep ⑦) — la même question, sur la même Schicht, deux
    // fois de suite : le fil n'en ouvre qu'un. Sans cela, l'Einsatzleitung
    // recevait deux cloches et devait répondre deux fois à la même chose.
    const schonGefragt = alt.find((x) => x && x.status === "offen"
      && refKey(x.ref) === refKey(k.ref) && clean(x.frage) === k.frage);
    if (schonGefragt) return schonGefragt;
    await sSet(KLAERUNG_KEY, [...alt, k]);

    await logEreignis({ domaene: "ln", aktion: "klaerung_gefragt", akteur: k.von,
      ref: refKey(k.ref), details: { baustelle: k.baustelle, frage: k.frage } });
    // ------------------------------------------------------------
    //  Test final 11.08 · DÉFAUT n°52 — PRÉVENU, MAIS SANS PORTE.
    //
    //  Ce `ziel` ne portait que des coordonnées — `{weekTag, bi, tag}` — et
    //  AUCUNE vue. Or le repli qui garantit « jamais de notif sans action »
    //  (`aktionenFuer`, notifications/logic.js) exige `ziel.view` ou
    //  `ziel.tab`. Sans l'un des deux, aucun bouton `Öffnen` n'est rendu.
    //
    //  Mesuré en production : la cloche de l'Einsatzleitung affichait
    //  « Klärung zur Schicht FINALTEST-BAU-001 » avec, pour seule action,
    //  « ⏰ Erinnerung ». Toutes ses voisines avaient `Öffnen`. On lui disait
    //  qu'une question l'attend, sans lui donner par où y aller.
    //
    //  La vue est `durchfuehrung` et pas `ln` : c'est là que vit le fil de
    //  réponse (DurchfuehrungBoard → klaerungRepository.antworten), et c'est
    //  la seule des deux que l'Einsatzleitung ait le droit d'ouvrir — `ln`
    //  ne figure pas dans son allow, si bien qu'un `view:"ln"` aurait été
    //  silencieusement dévié vers un écran sans rapport par `sicheresZiel`.
    // ------------------------------------------------------------
    await melde({ ...glockeIdWennAn("ln-klaerung-frage:" + k.id), an: "dispo:einsatzleiter", typ: "ln_klaerung", prioritaet: "wichtig",   // n°1061-a : sous AN, la question porte un id (retirée à la réponse et à la clôture)
      titel: "Klärung zur Schicht " + (k.baustelle || refKey(k.ref)),
      text: k.frage,
      ziel: { view: "durchfuehrung", weekTag: k.ref.weekTag, bi: k.ref.bi, tag: k.ref.tag } });
    invalidiere();
    return k;
  },

  /** L'Einsatzleitung répond — la réponse reste sur la Schicht. */
  async antworten(id, antwort, akteur) {
    if (!clean(antwort)) throw new Error("Die Antwort ist Pflicht");
    const alt = await _roh.liste();
    const k = alt.find((x) => x.id === id);
    if (!k) throw new Error("Klärung nicht gefunden");
    // 18.10.2026 · train 4 (famille Q20) — LA MÊME RÉPONSE REJOUÉE N'EST PAS
    // UNE SECONDE RÉPONSE : le double clic réécrivait antwortTs, laissait une
    // seconde ligne au journal et re-sonnait la LNB (mesuré par la course).
    // Une AUTRE réponse, elle, reste une correction qui s'écrit.
    if (k.status === "beantwortet" && clean(k.antwort) === clean(antwort))
      return { ...k, unveraendert: true }; if (k.status === "abgeschlossen") throw new Error("Diese Klärung ist bereits abgeschlossen");   // MOD-LN 1111 · 25 : une réponse tardive ne rouvre pas un fil clos
    const neu = { ...k, antwort: clean(antwort), antwortVon: akteur || "Einsatzleitung",
      antwortTs: new Date().toISOString(), status: "beantwortet" };
    await sSet(KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await logEreignis({ domaene: "ln", aktion: "klaerung_beantwortet", akteur: neu.antwortVon,
      ref: refKey(k.ref), vorher: "offen", nachher: "beantwortet",
      details: { antwort: neu.antwort } });
    // n°52, l'autre sens : la réponse revenait tout aussi muette au
    // LN-Management. Sa vue à lui est `ln` — son propre écran, où le fil est
    // rattaché à la Schicht.
    await zieheZurueck(["ln-klaerung-frage:" + k.id]); await melde({ ...glockeIdWennAn("ln-klaerung-antwort:" + k.id), an: "dispo:lnb", typ: "ln_klaerung", prioritaet: "normal",   // n°1061-a : la question a sa réponse → sa cloche s'éteint chez l'Einsatzleitung ; la réponse porte un id
      titel: "Antwort der Einsatzleitung — " + (k.baustelle || refKey(k.ref)),
      text: neu.antwort,
      ziel: { view: "ln", weekTag: k.ref.weekTag, bi: k.ref.bi, tag: k.ref.tag } });
    invalidiere();
    return neu;
  },

  /** La décision FINALE du LN-Managers clôt le fil — documentée. */
  async abschliessen(id, entscheidung, akteur) {
    if (!clean(entscheidung)) throw new Error("Die Entscheidung ist Pflicht");
    const alt = await _roh.liste();
    const k = alt.find((x) => x.id === id);
    if (!k) throw new Error("Klärung nicht gefunden"); if (k.status === "abgeschlossen" && clean(k.entscheidung) === clean(entscheidung)) return { ...k, unveraendert: true };   // MOD-LN 1111 · 25 : la même décision rejouée n'écrit pas deux fois
    const neu = { ...k, entscheidung: clean(entscheidung),
      entschiedenVon: akteur || "LN-Management",
      abschlussTs: new Date().toISOString(), status: "abgeschlossen" };
    await sSet(KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await logEreignis({ domaene: "ln", aktion: "klaerung_abgeschlossen", akteur: neu.entschiedenVon,
      ref: refKey(k.ref), vorher: k.status, nachher: "abgeschlossen",
      details: { entscheidung: neu.entscheidung } });
    // 17.09.2026 (Gate Sweep ⑩) — LA DÉCISION REVIENT À QUI A RÉPONDU. Le fil
    // partait du LN-Management vers l'Einsatzleitung (`fragen`), la réponse
    // revenait au LN-Management (`antworten`) — et la DÉCISION finale, qui
    // clôt l'affaire, ne repartait vers personne : celui qui avait pris le
    // temps de répondre ne savait jamais ce qu'on en avait fait.
    await zieheZurueck(["ln-klaerung-frage:" + k.id, "ln-klaerung-antwort:" + k.id]); await melde({ an: "dispo:einsatzleiter", typ: "ln_klaerung",   // n°1061-a : abgeschlossen → question et réponse s'éteignent
      id: `ln-klaerung-zu:${k.id}`, prioritaet: "normal",
      titel: "Klärung abgeschlossen — " + (k.baustelle || refKey(k.ref)),
      text: neu.entscheidung,
      ziel: { view: "durchfuehrung", weekTag: k.ref.weekTag, bi: k.ref.bi, tag: k.ref.tag } });
    invalidiere();
    return neu;
  },
};

export const klaerungRepository = seriellesRepository(KLAERUNG_KEY, _roh, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `ln`, SAUF la reponse : on repond a une Klaerung
  // depuis le tableau de la Durchfuehrung (DurchfuehrungBoard.jsx), et c'est
  // le domaine `durchfuehrung` qui dit qui tient ce tableau.
  wache: torWache("ln", {
    je: { antworten: "durchfuehrung" },
  }),
});

// ============================================================
//  Seed DÉMO (n°92) — une Klärung OUVERTE (l'Einsatzleitung la voit sur
//  son Durchführung-Board et peut répondre) + une close (l'historique).
// ============================================================
export async function seedeDemoLnKlaerung(weekTag = "", jetztD = new Date()) {
  const vor = (h) => new Date(jetztD.getTime() - h * 3600000).toISOString();
  await sSet(KLAERUNG_KEY, [
    { id: "lk-offen", ref: { weekTag: weekTag || "?", bi: 0, tag: 1 },
      baustelle: "Speyer Bf", frage: "Der LN vom Dienstag nennt 6 Mann — geplant waren 5. Wer war zusätzlich da?",
      dateien: [], von: "LN-Management (Demo)", status: "offen",
      antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, entschiedenVon: null, abschlussTs: null,
      createdAt: vor(5) },
    { id: "lk-zu", ref: { weekTag: weekTag || "?", bi: 1, tag: 0 },
      baustelle: "Karlsruhe Gbf", frage: "LN ohne Unterschrift des Kunden — nachreichen?",
      dateien: [], von: "LN-Management (Demo)", status: "abgeschlossen",
      antwort: "Kunde unterschreibt Montag nach — Foto folgt.", antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(50),
      entscheidung: "Akzeptiert mit Nachreichung.", entschiedenVon: "LN-Management (Demo)", abschlussTs: vor(48),
      createdAt: vor(55) },
  ]);
  invalidiere();
}

// ============================================================
//  PRÉSENCE RÉELLE — cahier §3 : « comparer ce qui était planifié et ce
//  qui s'est réellement passé ». Consolidé par jour de Kasten.
//  `ist`      : { einsatzId: { von, bis, st } }         — horaires réels
//  `anwesen`  : { `${weekTag}_${bi}_${tag}_${pi}`: st } — constat sur place
//  `durchfuehrung` déjà dans e.wirk (porte du Bloc 1).
// ============================================================
export function praesenzVergleich(week, { ist = {}, anwesen = {},
  durchfuehrung = null, antraege = null, befund = null } = {}) {
  if (!week) return [];
  // 29.09.2026 · Z3, clause 226 — CET ÉCRAN FABRIQUAIT SA PROPRE CLÉ.
  // `anwesen[\`${week.tag}_${e.block}_${e.tag}_${e.pi}\`]` était la CINQUIÈME
  // écriture de la même clé dans le dépôt, à la main, en dur, dans un template
  // literal. Le n°323 a déjà montré ce que coûtent deux fabricants d'une clé ;
  // celui-ci en était un de plus, et il aurait survécu en silence à tout
  // changement de forme. La carte pose la question par l'autorité unique
  // (`zeitbefund/adapter.js#eKey`) et gère aussi les deux formes du magasin
  // (objet depuis S05, chaîne nue dans les entrées anciennes).
  const karte = karteOder(befund, { ist, anwesen, durchfuehrung, antraege });
  const je = new Map();
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt && !e.unbestaetigt && e.wirk.label !== "Nicht durchgeführt") continue;
    const k = `${e.block}|${e.tag}`;
    if (!je.has(k)) je.set(k, { bi: e.block, tag: e.tag, baustelle: e.baustelle, personen: [] });
    // L'Einsatz de `weekEinsaetze` porte son `weekTag` depuis S001 ; une
    // semaine reconstruite à la main dans un banc peut ne pas l'avoir, et la
    // carte chercherait alors sous une clé commençant par `undefined`. On le
    // lui rend — sans jamais l'inventer : il vient de la semaine qu'on lit.
    const eZb = e.weekTag ? e : { ...e, weekTag: week.tag };
    const p = karte.praesenzFuer(eZb);
    // `offen` est le SILENCE du magasin, pas un statut (adapter.js, ①). Cet
    // écran a toujours rendu `null` dans ce cas, et il continue : sa bilan
    // compte les `"abwesend"`, et un « offen » compté comme statut aurait
    // fabriqué une absence que personne n'a constatée.
    const anwSt = p && p.status !== "offen" ? p.status : null;
    const zbIst = karte.istFuer(eZb);
    // `abgleich` est le `st` du magasin sous son nom de Zeitbefund
    // (adapter.js ④). L'écran garde `st` : c'est ce que son composant lit, et
    // renommer une clé de sortie aurait été un changement muet de contrat.
    const istRec = zbIst ? { von: zbIst.von, bis: zbIst.bis, st: zbIst.abgleich } : null;
    je.get(k).personen.push({
      // id/pi : la clé EXACTE de l'Einsatz (`tag_bi_d_pi`) — le panneau de
      // contrôle (Bloc 7) écrit anwesen/ist dessus, jamais par position.
      id: e.id, pi: e.pi,
      name: e.name, funktion: e.funktion,
      geplant: { von: e.von, bis: e.bis },
      // remplacement : « abgerechnet als » diverge de « gemeldet als »
      ersatz: !!(e.gm && e.ab && e.gm !== e.ab),
      gemeldet: e.gm || null, abgerechnet: e.ab || null,
      anwesend: anwSt || null,
      real: istRec && istRec.von && istRec.bis ? { von: istRec.von, bis: istRec.bis, st: istRec.st } : null,
      nichtDurchgefuehrt: e.wirk.label === "Nicht durchgeführt",
    });
  }
  return [...je.values()].map((g) => ({
    ...g,
    bilanz: {
      geplant: g.personen.length,
      ersatz: g.personen.filter((p) => p.ersatz).length,
      abwesend: g.personen.filter((p) => p.nichtDurchgefuehrt || p.anwesend === "abwesend").length,
      mitIst: g.personen.filter((p) => p.real).length,
    },
  }));
}
