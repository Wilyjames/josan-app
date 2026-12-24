// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑨ — DAS IST DES LOHN-MANAGERS UNTER DEM 8-H-MINIMUM BRAUCHT EINEN GRUND.
//
//  Proprietaire (QCM, 09.11.2026) : « sa saisie gagne, MAIS il faut un RAPPEL et un MOTIF OBLIGATOIRE pour que ça passe ».
//  Ein Decompte (Abrechnung / Nachtrag) UNTER 8 h für einen Tag, der den 8-h-Boden öffnen würde (Baustelle — nicht
//  Code 999 —, kein Minijob, mehr als 0 Minuten), braucht einen eigenen Grund — ab dem 09.11.2026, wie der Boden
//  selbst (MINDEST_V2_AB, in Prod) : der Rappel mit Pflicht-Grund ist das, was den Boden schützt (Entscheid A, 09.11.
//  abends). Ein Stammdaten-Feld `sd.mindestGrundAb` (« YYYY-MM-DD » oder « aus ») verschiebt den Stichtag ; der
//  LN-Abgleich « aus » schaltet ihn NICHT ab (der Boden gilt auch dort). Ohne ihn :
//  Schirm UND Porte (zeitbefund/repository.js) verweigern — der Boden bleibt. Mit ihm : gespeichert in der
//  Abrechnung (`mindestGrund`) und im Verlauf (grund + details). Die Rechnung selbst bleibt : das Decompte gewinnt
//  (LOHN_MANAGER_IST_VOR_BODEN, logic.js).
//  Schalter : MINDEST_GRUND_PFLICHT (false = wie bisher, kein eigener Grund).
// ============================================================
import { clean } from "../../lib/format.js";
import { sGet } from "../../lib/storage.js";
import { MINDEST_TAG_MINUTEN } from "../../lib/lohn.js"; import { lohnEinstellungWert } from "../../lib/lohnEinstellungenWirkung.js";   // P1 P49 · A14
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { MINDEST_V2_AB, MINDEST_NUR_BAUSTELLE, mindestOhneMinijob, mindestZeileIstBuero, mindestIstMinijob } from "./logic.js";   // T47 d) : mindestOhneMinijob() = MINDEST_OHNE_MINIJOB sous AUS

export const MINDEST_GRUND_PFLICHT = true;
export const MINDEST_GRUND_AB = MINDEST_V2_AB;   // "2026-11-09"
/** Der Stichtag : das eigene Feld (« aus » = nie), sonst MINDEST_GRUND_AB. */
export function mindestGrundAb(sd) {
  const s = clean((sd && sd.mindestGrundAb) || "");
  if (s.toLowerCase() === "aus") return "9999-12-31";
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : MINDEST_GRUND_AB;
}
export const MINDEST_OHNE_GRUND = "Unter dem 8-h-Minimum — Grund angeben";
export const MINDEST_GRUND_HINWEIS = "Diese Abrechnung liegt unter dem 8-h-Minimum: ohne sie würde der Tag auf 8 h aufgestockt. Sie gilt nur mit einem Grund.";

const tagIso = (t) => { const s = String(t == null ? "" : t).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ""; };
const minutenVon = (m) => { if (m == null || m === "") return null; const n = Number(String(m).replace(",", ".")); return Number.isFinite(n) ? n : null; };

/** Öffnet dieses Decompte den Boden (und braucht es also einen Grund) ? `sd` : die Stammdaten (Minijob), `funktion` :
 *  die Funktion der Schicht (Code 999 = Büro). Ohne sd : kein Minijob bekannt — die Pflicht gilt (streng). */
export function mindestGrundPflicht({ tag, minuten, funktion = "", sd = null, name = "", andereMinuten = 0 } = {}) {   // audit 10.11 Lohn m2 : `andereMinuten` — les minutes des AUTRES Schichten du même homme ce jour-là : le plancher se juge par JOUR (mindestJeTag), pas par Schicht
  if (!MINDEST_GRUND_PFLICHT) return false;
  const t = tagIso(tag); if (!t || t < MINDEST_V2_AB) return false;
  const m = minutenVon(minuten); const boden = lohnEinstellungWert("mindest.tagMinuten", t, MINDEST_TAG_MINUTEN); if (m == null || m <= 0 || m >= boden || m + Math.max(0, +andereMinuten || 0) >= boden) return false;   // P1 P49 · A14 : le même plancher que l'Aufstockung ; AUS = 480
  if (MINDEST_NUR_BAUSTELLE && mindestZeileIstBuero({ funktion: clean(funktion || "") })) return false;
  if (mindestOhneMinijob() && sd && name && mindestIstMinijob(sd, name)) return false;
  return t >= mindestGrundAb(sd);
}
/** Der Refus (Text) oder "". */
export function mindestGrundFehler(arg = {}) {
  return mindestGrundPflicht(arg) && !clean(arg.mindestGrund || "") ? MINDEST_OHNE_GRUND : "";
}
/** Die Stammdaten, wie die Porte sie liest (der Block `app:stammdaten` trägt `vertrag`) ; unlesbar = null. */
export async function mindestStammdatenLesen() {
  try { return await sGet(STAMMDATEN_KEY, null); } catch { return null; }
}
export const MINDEST_SD_QK = ["lohn", "mindest-grund-stammdaten"];
/** Die Porte : prüft mit den gelesenen Stammdaten, wirft den Refus. */
export async function mindestGrundPruefen({ tag, minuten, funktion = "", person = null, mindestGrund = "", andereMinuten = 0 } = {}) {
  if (!mindestGrundPflicht({ tag, minuten, funktion, andereMinuten })) return;   // schnell : kein Boden in Sicht (Stichtag 09.11.2026, früher geht nicht)
  const sd = await mindestStammdatenLesen();
  const f = mindestGrundFehler({ tag, minuten, funktion, sd, name: clean((person && person.name) || ""), mindestGrund, andereMinuten });
  if (f) throw new Error(f);
}

// 24.12.2026 (A6, Z4) — « andereMinutenTag » zählte auch Schichten, die der Lohn nicht zahlt (nicht bestätigt, abgesagt, noch nicht vorbei) : der Tag sah voll aus, kein Grund wurde verlangt,
// und die Aufstockung fiel still weg. Gelesen wird in lohn/tagBezahlt1224.js, erst bei offenem Formular und nur, wenn der Tag eine weitere Schicht hat.
export const TAG_BEZAHLT_QK = ["zeitbefund", "tag-bezahlt"];   // sous la clé que chaque écriture de la Zeiterfassung invalide
/** La ligne avec les minutes que la paie compte vraiment ; pas lu = 0 autre minute (on demande le motif, on ne se tait pas). Sans autre Schicht ce jour-là : la ligne même. */
export function mitTagBezahlt(z, gelesen) {
  if (!(z.andereMinutenTag > 0)) return z;
  return { ...z, andereMinutenTag: gelesen ? gelesen.minuten : 0, tagFunktion: gelesen && gelesen.baustelle ? "" : undefined };   // "" : une autre Schicht est sur un chantier, le minimum vaut pour le jour même si celle-ci est au bureau
}
