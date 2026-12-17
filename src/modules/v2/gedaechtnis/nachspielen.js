// ============================================================
//  V2 · L6 GEDÄCHTNIS · nachspielen.js (T-D, vague 2) — LE REJEU : CE QUI ÉTAIT CONNU À L'INSTANT DU CHOIX,
//  ET CE QUE LES CORRECTIONS ONT CHANGÉ DEPUIS. Concept §13.1 (passé : les deux lectures), §13.2 (quatre dates d'un fait),
//  §15.1 (rejouer des semaines réelles avec l'alignement corrigé), §16.8 (constat connu lors de la décision conservé), R24.
//  Vague 2 : plus de copie du ch. 13 — les quatre dates, « ce qu'on savait à un instant » et les corrections postérieures
//  sont ceux de R-A (v2/zeit/zeitachse.js fakt, wissenAm, korrekturenNach) ; la prévision contre ses Ist nommés est
//  prognoseGegenIst (R-A). Ce fichier n'ajoute que la TRADUCTION des lignes réelles en faits :
//   · zwilling_kette_woche { montag, glied, stunden, geschrieben_am } — migration 20261213140000:22 ;
//   · zwilling_kette_woche_verlauf { montag, glied, vorher, nachher, am, grund } — migration 20261213650100:147.
//  PIÈGE RÉEL (20261213650100:212) : `korrigieren` RÉÉCRIT geschrieben_am = now(). Après une correction, la date de la
//  première réception est donc PERDUE dans la ligne. Règle : si geschrieben_am est antérieur à la première correction, c'est
//  la réception d'origine ; sinon la réception d'origine est « nicht gemessen » et la valeur d'avant la correction est
//  rendue avec bekannt = null (« Eingang unbekannt »), jamais présentée comme sûrement connue. Un `vorher` null est
//  ambigu (ligne absente OU valeur non mesurée) : il reste « nicht gemessen ».
//  Ce module ne lit rien : il reçoit les lignes. PUR : importe seulement v2/kern, v2/zeit (pur) et ./wochen.js.
// ============================================================
import { berlinMinuten, istIsoTag } from "../kern/zeit.js";
import { fakt, wissenAm, korrekturenNach } from "../zeit/zeitachse.js";
import { reihenAusHistorie, methodenVergleich } from "./wochen.js";

const NICHT = "nicht gemessen";
const minute = (v) => { const s = v == null ? "" : String(v).trim(); const ms = s ? Date.parse(s) : NaN; return Number.isFinite(ms) ? Math.floor(ms / 60000) : (Number.isInteger(v) ? v : null); };
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const montagVon = (z) => String((z && z.montag) || "").slice(0, 10);

/**
 * Une ligne réelle et ses corrections → faits R-A (13.2). Les corrections sont des faits qui remplacent le précédent.
 * → { fakten, original: { wert, eingang|null }, korrekturen: [{ am, vorher, nachher, grund }], eingangUnbekannt, widerspruch }
 */
export function zeileAlsFakten(zeile = {}, korrekturen = []) {
  const mo = montagVon(zeile);
  const wirkung = istIsoTag(mo) ? berlinMinuten(mo, "00:00") : null;
  const heute = zahl(zeile && zeile.stunden);
  const geschrieben = minute(zeile && zeile.geschrieben_am);
  const ks = (Array.isArray(korrekturen) ? korrekturen : []).map((k) => ({ am: minute(k.am), vorher: zahl(k.vorher), nachher: zahl(k.nachher), grund: k.grund == null ? null : String(k.grund) }))
    .filter((k) => Number.isInteger(k.am)).sort((a, b) => a.am - b.am);
  const basis = `${mo}|${zeile && zeile.glied}`;
  const original = ks.length ? { wert: ks[0].vorher, eingang: geschrieben != null && geschrieben < ks[0].am ? geschrieben : null } : { wert: heute, eingang: geschrieben };
  const fakten = [];
  if (wirkung != null && original.eingang != null) fakten.push(fakt({ id: `${basis}|0`, wert: original.wert, wirkung, eingang: original.eingang }));
  ks.forEach((k, i) => { if (wirkung != null) fakten.push(fakt({ id: `${basis}|${i + 1}`, wert: k.nachher, wirkung, eingang: k.am, ersetzt: `${basis}|${i}` })); });
  // la dernière correction doit porter la valeur d'aujourd'hui ; sinon la ligne et son historique se contredisent
  const widerspruch = ks.length > 0 && ks[ks.length - 1].nachher !== heute;
  return { fakten, original, korrekturen: ks, eingangUnbekannt: ks.length > 0 && original.eingang == null, widerspruch, wirkung };
}

/**
 * La valeur d'une ligne telle qu'elle était CONNUE à l'instant `t` (ISO ou minutes).
 * → { bekannt: true | false | null, damals, heute, spaeter: [{ am, vorher, nachher, grund }], geaendert, eingangUnbekannt?, widerspruch? }
 *   bekannt false : la ligne n'existait pas encore à `t` ; null : reçue à une date que la base n'a pas gardée (voir en-tête).
 */
export function wertZumZeitpunkt(zeile = {}, korrekturen = [], t) {
  const tt = minute(t);
  const heute = zahl(zeile && zeile.stunden);
  const h = heute ?? NICHT;
  const z = zeileAlsFakten(zeile, korrekturen);
  const spaeter = z.korrekturen.filter((k) => tt == null || k.am > tt);
  if (tt == null) return { bekannt: false, damals: NICHT, heute: h, spaeter, geaendert: false, grund: "zeitpunkt_unlesbar" };
  const extra = { ...(z.widerspruch ? { widerspruch: true } : {}) };
  const nachKorrektur = korrekturenNach(z.fakten, tt);   // R-A : les corrections reçues après t, à part
  if (z.korrekturen.length && tt < z.korrekturen[0].am && z.original.eingang == null) {
    const damals = z.original.wert ?? NICHT;
    return { bekannt: null, damals, heute: h, spaeter, geaendert: damals !== h, eingangUnbekannt: true, ...extra };
  }
  const wissen = wissenAm(z.fakten, tt);                  // R-A : ce que Josan savait à t
  if (!wissen.length) return { bekannt: false, damals: NICHT, heute: h, spaeter, geaendert: false, ...extra };
  const damals = wissen[wissen.length - 1].wert ?? NICHT;
  return { bekannt: true, damals, heute: h, spaeter, geaendert: damals !== h, korrekturenDanach: nachKorrektur.length, ...extra };
}

/**
 * La semaine d'une décision rejouée : chaque maillon tel que connu à `t`, et tel qu'aujourd'hui, côte à côte.
 * → { montag, zeitpunkt, glieder: [{ glied, …wertZumZeitpunkt }], korrigiert, unsicher, text }
 */
export function wocheZumZeitpunkt(zeilen = [], verlauf = [], t) {
  const z = (Array.isArray(zeilen) ? zeilen : []).filter((x) => x && Number.isInteger(Number(x.glied)));
  const montag = z.length ? montagVon(z[0]) : null;
  const v = Array.isArray(verlauf) ? verlauf : [];
  const glieder = z.map((x) => ({ glied: Number(x.glied), ...wertZumZeitpunkt(x, v.filter((k) => Number(k.glied) === Number(x.glied) && montagVon(k) === montagVon(x)), t) }))
    .sort((a, b) => a.glied - b.glied);
  const korrigiert = glieder.filter((g) => g.geaendert).map((g) => g.glied);
  const unbekannt = glieder.filter((g) => g.bekannt === false).map((g) => g.glied);
  const unsicher = glieder.filter((g) => g.bekannt === null).map((g) => g.glied);
  const teile = [korrigiert.length ? `${korrigiert.length} ${korrigiert.length === 1 ? "Glied" : "Glieder"} später korrigiert` : "seither nicht korrigiert"];
  if (unbekannt.length) teile.push(`${unbekannt.length} damals noch nicht erfasst`);
  if (unsicher.length) teile.push(`${unsicher.length} mit unbekanntem Eingang`);
  const tm = minute(t);
  return { montag, zeitpunkt: tm, glieder, korrigiert, unsicher, text: `Stand zur Entscheidung · ${teile.join(" · ")}` };
}

/**
 * §15.1 · REJOUER DES SEMAINES RÉELLES avec l'alignement corrigé, à l'instant d'une décision.
 * Toutes les semaines lues (zwilling_kette_woche + verlauf) sont ramenées à ce qui était connu à `t` (les lignes inconnues
 * à `t` sortent ; celles au eingang inconnu sont comptées à part et gardées avec leur valeur d'avant correction), puis
 * l'ancienne et la nouvelle méthode Q6 sont calculées sur « damals » et sur « heute ».
 * → { zeitpunkt, wochen, damals: methodenVergleich, heute: methodenVergleich, unsicher, korrigiert, text }
 */
export function wochenRejeu({ zeilen = [], verlauf = [], zeitpunkt, nr, hebel = {} } = {}) {
  const jeWoche = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) { if (!z || !istIsoTag(montagVon(z))) continue; const m = montagVon(z); (jeWoche.get(m) || jeWoche.set(m, []).get(m)).push(z); }
  const damalsZeilen = [], heuteZeilen = []; let unsicher = 0, korrigiert = 0;
  for (const [montag, zs] of [...jeWoche].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const w = wocheZumZeitpunkt(zs, verlauf, zeitpunkt);
    unsicher += w.unsicher.length; korrigiert += w.korrigiert.length;
    for (const g of w.glieder) {
      heuteZeilen.push({ montag, glied: g.glied, stunden: g.heute === NICHT ? null : g.heute });
      if (g.bekannt !== false) damalsZeilen.push({ montag, glied: g.glied, stunden: g.damals === NICHT ? null : g.damals });
    }
  }
  const damals = methodenVergleich(reihenAusHistorie(damalsZeilen), nr, hebel);
  const heute = methodenVergleich(reihenAusHistorie(heuteZeilen), nr, hebel);
  const teile = [`${jeWoche.size} Wochen nachgespielt`, korrigiert ? `${korrigiert} Werte seither korrigiert` : "seither nichts korrigiert"];
  if (unsicher) teile.push(`${unsicher} Werte mit unbekanntem Eingang`);
  if (damals.zuPruefen.length) teile.push(`${damals.zuPruefen.length} damalige ${damals.zuPruefen.length === 1 ? "Aussage" : "Aussagen"} prüfen`);
  return { zeitpunkt: minute(zeitpunkt), wochen: jeWoche.size, damals, heute, unsicher, korrigiert, autonomErlaubt: false, text: teile.join(" · ") };
}
