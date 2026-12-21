// ============================================================
//  V2 · ANSICHT · zeitluecken1220/wissenAm.js (compte 3, 20.12.2026) — concept §13.1 l. 930 « Passé : ce que l'on savait à
//  l'époque + corrections connues depuis ; conserver les deux lectures » et §13.2 l. 941 « une correction tardive change le
//  résultat du lundi sans changer ce que l'on savait lundi matin ». Clé concept:v2_wissen_am_1220 (AUS) ET
//  concept:v2_echte_daten_1217 : sinon rien n'est lu, rien n'est rendu.
//  SOURCE RÉELLE : la RPC EXISTANTE zwilling_kette_woche_lesen (lecture seule, déjà utilisée par le Leitstand) : montag, glied,
//  stunden, geschrieben_am. Aucune écriture, aucune migration, aucune porte neuve.
//  RÈGLE (migration 20261213650100:212, citée par gedaechtnis/nachspielen.js) : `korrigieren` réécrit geschrieben_am = now().
//   · geschrieben_am ≤ Bezugszeit → la valeur d'aujourd'hui était déjà écrite et n'a pas changé depuis : « damals » = « heute » ;
//   · geschrieben_am > Bezugszeit → la ligne est neuve OU corrigée depuis : la valeur d'alors n'est pas lisible ici (le
//     journal des corrections n'est pas lisible par le client : table réservée au service) → « damals: nicht gelesen » ;
//   · geschrieben_am absent → « Eingang nicht gelesen ». Jamais de 0, jamais de valeur reconstruite.
//  PUR (sauf wissenLesen, qui reçoit le client). Profils : sonder.vollzugriff (repli chefin, master) ; Mitarbeiter : rien lu.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js";
import { berlinTeile, berlinMinuten, istIsoTag } from "../../kern/zeit.js";
import { fakt } from "../../zeit/zeitachse.js";
import { zweiLesungen } from "../../zeit/lesungen1220.js";
import { GLIEDER } from "../../zeit/zahlen.js";

export const V2_WISSEN_AM = "concept:v2_wissen_am_1220";
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const KEIN_RECHT = "Keine Berechtigung für diese Ansicht: hier wird nichts angezeigt.";
export const RPC = "zwilling_kette_woche_lesen";
export const VOLLZUGRIFF_PROFILE = Object.freeze(["chefin", "master"]);
/** Les points de vue proposés : combien de jours en arrière (boutons, pas de liste déroulante). */
export const TAGE_ZURUECK = Object.freeze([7, 14, 28]);
export const STANDARD_TAGE = 7;

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const wissenAmAn = () => an(V2_WISSEN_AM) && an(ECHTE_DATEN);

export function darf(profil) {
  const p = String(profil || "").trim();
  if (!p || p === "mitarbeiter") return false;
  try { return rechtOderListe1219("sonder.vollzugriff", p, VOLLZUGRIFF_PROFILE); } catch { return false; }
}

const tagDe = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;
const stdText = (v) => (v == null ? NICHT_GEMESSEN : `${String(v).replace(".", ",")} Std.`);
const minuteVon = (v) => { const s = v == null ? "" : String(v).trim(); const ms = s ? Date.parse(s) : NaN; return Number.isFinite(ms) ? Math.floor(ms / 60000) : null; };
/** « 13.12.2026 12:00 » en heure de Berlin (jamais le fuseau de la machine). */
export const berlinText = (minute) => { const b = berlinTeile(minute); return `${tagDe(b.tag)} ${b.uhr}`; };
const gliedName = (nr) => { const g = GLIEDER.find((x) => x.nr === nr); return g ? g.label : null; };

/** Les lignes de la RPC → [{ montag, glied, stunden|null, geschrieben|null }] ; réponse en erreur ou sans tableau → null. */
export function zeilenAusAntwort(antwort) {
  if (!antwort || antwort.fehler || !Array.isArray(antwort.zeilen)) return null;
  return antwort.zeilen.filter((z) => z && istIsoTag(String(z.montag == null ? "" : z.montag).slice(0, 10)) && Number.isInteger(Number(z.glied)))
    .map((z) => ({ montag: String(z.montag).slice(0, 10), glied: Number(z.glied),
      stunden: z.stunden == null || !Number.isFinite(Number(z.stunden)) ? null : Number(z.stunden), geschrieben: minuteVon(z.geschrieben_am) }));
}

/**
 * Le modèle des deux lectures à la Bezugszeit jetzt − tage (pur).
 * → { bezug, tage, gesamt, gleich, spaeter, eingangUnbekannt, zeilen: [{ montag, glied, name, damals, heute, art }], text }
 *   art : "gleich" (damals = heute) | "spaeter" (damals: nicht gelesen) | "eingang" (Eingang nicht gelesen).
 */
export function wissenAmModell(zeilen, jetzt, tage = STANDARD_TAGE) {
  if (!Array.isArray(zeilen)) return null;
  const bezug = jetzt - tage * 1440;
  const aus = [];
  let gleich = 0, spaeter = 0, eingang = 0;
  for (const z of zeilen) {
    const name = gliedName(z.glied) || NICHT_GELESEN;
    if (z.geschrieben == null) { eingang += 1; aus.push({ montag: z.montag, glied: z.glied, name, damals: NICHT_GELESEN, heute: stdText(z.stunden), art: "eingang" }); continue; }
    const f = fakt({ id: `${z.montag}|${z.glied}`, wert: z.stunden, wirkung: berlinMinuten(z.montag, "00:00"), eingang: z.geschrieben });
    const l = zweiLesungen([f], bezug);
    if (l.damals.length) { gleich += 1; aus.push({ montag: z.montag, glied: z.glied, name, damals: stdText(l.damals[0].wert), heute: stdText(l.heute[0].wert), art: "gleich" }); }
    else { spaeter += 1; aus.push({ montag: z.montag, glied: z.glied, name, damals: NICHT_GELESEN, heute: stdText(l.heute[0].wert), art: "spaeter", geschrieben: z.geschrieben }); }
  }
  aus.sort((a, b) => (a.montag < b.montag ? -1 : a.montag > b.montag ? 1 : a.glied - b.glied));
  const teile = [`${gleich} ${gleich === 1 ? "Wert" : "Werte"} damals schon gelesen und seither unverändert`,
    `${spaeter} ${spaeter === 1 ? "Wert" : "Werte"} erst später geschrieben (damals: ${NICHT_GELESEN})`];
  if (eingang) teile.push(`${eingang} ${eingang === 1 ? "Wert" : "Werte"} mit Eingang ${NICHT_GELESEN}`);
  return { bezug, tage, gesamt: aus.length, gleich, spaeter, eingangUnbekannt: eingang, zeilen: aus,
    text: aus.length ? `Stand vor ${tage} Tagen (${berlinText(bezug)}): ${teile.join(" · ")}` : `Stand vor ${tage} Tagen (${berlinText(bezug)}): keine Wochenwerte gespeichert` };
}

/** Tant que rien n'est lu. */
export const NOCH_NICHT = Object.freeze({ aus: false, recht: true, gelesen: false, zeilen: null, text: `Wochenwerte: ${NICHT_GELESEN}` });

/** → Promise du résultat { aus, recht, gelesen, zeilen, text } ; ne rejette jamais. Mitarbeiter / sans droit : aucune requête. */
export async function wissenLesen({ client = null, profil = "" } = {}) {
  if (!darf(profil)) return { aus: false, recht: false, gelesen: false, zeilen: null, text: KEIN_RECHT };
  if (!client) return NOCH_NICHT;
  try {
    const { data, error } = await client.rpc(RPC, {});
    const zeilen = error ? null : zeilenAusAntwort(data);
    return zeilen ? { aus: false, recht: true, gelesen: true, zeilen, text: "" } : NOCH_NICHT;
  } catch { return NOCH_NICHT; }
}
