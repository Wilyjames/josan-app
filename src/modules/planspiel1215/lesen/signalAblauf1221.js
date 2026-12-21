// ============================================================
//  C2-PS-EING paquet 3 (21.12.2026) — SIGNAUX RELIÉS : chaque signal V2 (signale1216/signalPlan.js) → son Ablauf.
//  Ordre du Chef : « tout le Planspiel eingestellt : les Sollwerte, tous les signaux, les Abläufe, tout interconnecté ».
//  Le lien est DÉDUIT du « Ablauf#Schritt » que le catalogue des signaux porte déjà (aucune donnée neuve) :
//   · Schritt 1 → le signal DÉMARRE l'Ablauf (« startet ») ;
//   · Schritt > 1 → le signal MELDET un pas d'un Ablauf en cours (« meldet ») ;
//   · « * » → vaut pour chaque pas de chaque Ablauf (« jeder Schritt ») ;
//   · sans Ablauf → la raison du catalogue (`ohneAblauf`), jamais un lien inventé.
//  Les Ereignisse : le départ que le serveur fait vraiment (signale.js START_ZIEL = n3_ereignis_start_ziel).
//  Clé planspiel:eingestellt_1221 (la même que le paquet 1) : AUS → { aktiv: false }, rien n'est calculé.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
import { SIGNALE, signalAktiv } from "../../signale1216/signalPlan.js";
import K1216 from "./ablaeufeV2_1216.gen.json";
import { START_ZIEL, EREIGNISSE } from "./signale.js";

export const SIGNAL_ABLAUF_SCHALTER = "planspiel:eingestellt_1221";
export const WIRKUNG = Object.freeze({ startet: "startet", meldet: "meldet", jeder: "jeder Schritt", ohne: "ohne Ablauf" });

const ABLAEUFE = new Map((Array.isArray(K1216 && K1216.ablaeufe) ? K1216.ablaeufe : []).map((a) => [a.id, a]));
const an = (karte) => { try { return !!karte && typeof karte === "object" && karte[SIGNAL_ABLAUF_SCHALTER] === "an"; } catch { return false; } };

/** Pur : un type du catalogue V2 → son lien. */
export function signalLink(s) {
  const roh = s && typeof s.ablauf === "string" ? s.ablauf : null;
  if (!roh) return { typ: s && s.typ, wirkung: WIRKUNG.ohne, ablauf: null, schritt: null, name: null, grund: (s && s.ohneAblauf) || null };
  if (roh === "*") return { typ: s.typ, wirkung: WIRKUNG.jeder, ablauf: "*", schritt: null, name: null, grund: null };
  const [aid, nrText] = roh.split("#");
  const nr = Number.parseInt(nrText, 10);
  const a = ABLAEUFE.get(aid) || null;
  if (!a) return { typ: s.typ, wirkung: WIRKUNG.ohne, ablauf: aid, schritt: Number.isFinite(nr) ? nr : null, name: null, grund: "Ablauf nicht im Katalog" };
  const pas = (a.schritte || []).find((x) => x && x.nr === nr) || null;
  return { typ: s.typ, wirkung: nr === 1 ? WIRKUNG.startet : WIRKUNG.meldet, ablauf: aid, schritt: Number.isFinite(nr) ? nr : null, name: a.name || aid, schrittTitel: pas ? pas.titel || null : null, grund: null };
}

/** Le relevé (contrat lesen/*.js) : quellen.schalter = la carte. */
export function lesenSignalAblauf1221(quellen, { profil = null, heute = null } = {}) {
  const qs = quellen && typeof quellen === "object" ? quellen : {};
  const karte = qs.schalter && typeof qs.schalter === "object" ? qs.schalter : null;
  if (!an(karte)) return { aktiv: false };
  const signale = SIGNALE.filter((s) => signalAktiv(s, karte)).map(signalLink);
  const ereignisse = EREIGNISSE.map((e) => {
    const z = START_ZIEL[e.fakt] || START_ZIEL[e.id] || null;
    return { id: e.id, name: e.name, wirkung: z ? (z.tun === "starten" ? WIRKUNG.startet : WIRKUNG.meldet) : WIRKUNG.ohne, ablauf: z ? z.ablauf : null, schritt: z ? z.nr : null, grund: z ? null : "Der Server startet hier noch keinen Ablauf." };
  });
  const zaehl = (l, w) => l.filter((x) => x.wirkung === w).length;
  return {
    aktiv: true,
    stand: {
      profil: typeof profil === "string" ? profil : null,
      heute: typeof heute === "string" ? heute : null,
      signale: { gesamt: signale.length, startet: zaehl(signale, WIRKUNG.startet), meldet: zaehl(signale, WIRKUNG.meldet), jeder: zaehl(signale, WIRKUNG.jeder), ohne: zaehl(signale, WIRKUNG.ohne) },
      ereignisse: { gesamt: ereignisse.length, startet: zaehl(ereignisse, WIRKUNG.startet), meldet: zaehl(ereignisse, WIRKUNG.meldet), ohne: zaehl(ereignisse, WIRKUNG.ohne) },
    },
    signale,
    ereignisse,
    nachAblauf: signale.reduce((m, x) => { if (x.ablauf && x.ablauf !== "*") (m[x.ablauf] = m[x.ablauf] || []).push(x.typ); return m; }, {}),
  };
}
