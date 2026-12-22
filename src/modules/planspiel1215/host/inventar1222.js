// ============================================================
//  C2-KONZEPT · 22.12.2026 — l'inventaire commun dans la ville (clé planspiel:inventar_1222, livrée AUS). Fiche :
//  docs/schalter/planspiel-inventar-1222.md. Pose window.PL_INVENTAR, lu par docs/planspiel-1215/plan/p9-finden.js. Rien n'est écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { MODUL_KARTE } from "../../zwillingRegler/etape5/modulKarte.js";
import INV from "./plan1222/inventar/inventar.gen.json";
import { karteWeg } from "./karteFragen1222.js";

export const INVENTAR_SCHALTER = "planspiel:inventar_1222";
export const inventarAn = (an = schalterAn) => { try { return an(INVENTAR_SCHALTER) === true; } catch { return false; } };

const FENSTER = "Ein Fenster der App ist kein Ereignis. Durchspielen lässt sich, was darin passiert: ein Ausfall, ein neuer Auftrag, eine Frist.";
/** Pourquoi une chose de la ville ne se joue pas, par famille d'id. */
const GRUND = [
  [/^(mod|verh|ter|as)\b/, FENSTER],
  [/^(sig|start|weiche|stoer|ev|kachel|frische|totzeit|beobachter)\b/, "Das ist eine Meldung oder eine Messung. Durchspielen lässt sich das Ereignis dahinter: ein Ausfall, ein neuer Auftrag, eine Frist."],
  [/^(abl|kette|dossier)\b/, "Das ist ein fester Ablauf. Durchspielen lässt sich das Ereignis, das ihn auslöst: ein Ausfall, ein neuer Auftrag, eine Frist."],
  [/^(kat|ber|fn|auf|karte|gewicht|ver)\b/, "Das sagt, wer was bekommt. Durchspielen lässt sich, wenn die Person ausfällt."],
  [/^(schutz|lohn)\b/, "Dieser Schutz gilt immer und wird nie durchgespielt."],
  [/^(auto|hand|hebel|ap|soll|ziel|regler|matrix)\b/, "Das ist eine Einstellung. Ausprobiert wird sie unter „Einstellen“, bevor sie gilt."],
];
const SONST = "Das beschreibt, wie der Zwilling arbeitet, und ist kein Ereignis im Betrieb.";
/** → { grund, schirm } ; `schirm` : la vue à ouvrir, seulement si ce profil l'a dans son menu. */
export function wennNicht(id, profil, sichten = ansichtenVon) {
  const v = /^mod\.(.+)$/.exec(String(id)), da = v && MODUL_KARTE[v[1]] && !MODUL_KARTE[v[1]].schutz && profil && (sichten(profil) || []).includes(v[1]);
  return { grund: (GRUND.find(([r]) => r.test(String(id))) || [null, SONST])[1], schirm: da ? v[1] : null };
}
export function inventarPosen(f = typeof window !== "undefined" ? window : null, an = inventarAn) {
  if (!f) return null;
  f.PL_INVENTAR = Object.freeze({ an: () => an(), eintraege: INV.eintraege, zahlen: INV.zahlen, wennNicht, weg: (view, danach) => karteWeg({ view }, { danach }) });
  return f.PL_INVENTAR;
}
inventarPosen();
