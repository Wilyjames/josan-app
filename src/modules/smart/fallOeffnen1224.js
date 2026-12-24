// A1 (24.12.2026) — LE CLIC DE LA LAGE VA À LA CHOSE, pas en haut de l'écran.
// Une ligne de la Lage nomme un cas (Baustelle, jour, personne) : son bouton ouvre l'écran à la bonne semaine, sur le bon Kasten, et met la ligne sous les yeux.
// C'est exactement le geste des cartes de « Mein Zwilling » (`zielVon` + `hin`) : la même adresse, la même recherche. Rien n'est lu ailleurs, aucun droit n'est changé.
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { suchVon, zielVon } from "../zwillingNeu/kern/liste.js";
import { hin } from "../zwillingNeu/kern/Karten.jsx";
import { sucheVon, zeigen } from "../zwillingNeu/kern/zeigen.js";
import { ansichtenVon, istAdmin, istProfil } from "../../lib/roles.js";
import { zuSchirm } from "../suche/ziel.js";

/** « Ersatz suchen » : le bloc des absences sans remplaçant, dans l'écran « Anträge ». */
export const ZIELE_STELLE = "todos.meine-ziele", ERSATZ_STELLE = "antr.ersatz-oben";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Le cas d'une ligne → la chose telle que les cartes la connaissent. PUR. */
export function dingVon(a, drole, heute = null) {
  const id = txt(a.id), ziel0 = zielVon({ ...a, id, ziel: a.aktion.view, anker: a.aktion.anker || null }, drole, heute);
  const auf = istProfil(drole) ? ansichtenVon(drole) : null;
  // l'écran plus précis n'est pris que s'il est ouvert à ce profil ; sinon celui de la ligne
  const ziel = !auf || ziel0.view === a.aktion.view || auf.includes(ziel0.view) ? ziel0 : { view: a.aktion.view, anker: a.aktion.anker || null, reiter: null, pfad: `/${a.aktion.view}` };
  return { regel: a.regel, id, vor: id, ids: [id], wo: txt(a.baustelle), person: txt(a.person), was: txt(a.text), such: suchVon(a.regel, id), ziel };
}

/** La semaine du jour, dans l'écriture du plan (« 21.12-27.12.26 ») : l'onglet des Leistungsnachweise s'ouvre sur elle, pas sur la dernière semaine regardée. */
export function wocheVon(tag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(tag)); if (!m) return null;
  const mo = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); mo.setUTCDate(mo.getUTCDate() - ((mo.getUTCDay() + 6) % 7));
  const so = new Date(mo); so.setUTCDate(so.getUTCDate() + 6);
  const kurz = (d) => `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${kurz(mo)}-${kurz(so)}.${String(so.getUTCFullYear()).slice(2)}`;
}

/** Une adresse complète (semaine, Kasten) : l'app la lit comme un lien. */
export function pfadOeffnen(pfad, w = globalThis.window) {
  try { w.history.pushState({ josanOrt: pfad }, "", pfad); w.dispatchEvent(new w.PopStateEvent("popstate", { state: { josanOrt: pfad } })); return true; } catch { return false; }
}

/** La porte de la Lage, pour toutes ses lignes : `fall` nomme le cas ; sans `fall`, ou l'interrupteur éteint, la porte d'avant, à l'identique. */
export function fallTuer(onGehZu, drole, heute = null) {
  if (!onGehZu) return onGehZu;
  return (z) => {
    if (!z || !z.fall) return onGehZu(z);
    const { fall, ...rest } = z;
    if (!zwillingEinsAn() || !fall.aktion || !fall.aktion.view || rest.view === "lage") return onGehZu(rest);
    let ding; try { ding = dingVon(fall, drole, heute); } catch { return onGehZu(rest); }
    const woche = wocheVon(fall.tag);
    return hin((ziel) => {
      if (ziel.pfad && ziel.pfad !== `/${ziel.view}` && pfadOeffnen(ziel.pfad)) return undefined;
      return onGehZu({ ...rest, view: ziel.view, anker: ziel.anker || null, ...(ziel.unteransicht ? { unteransicht: ziel.unteransicht, ...(woche ? { weekTag: woche } : {}) } : {}) });
    }, ding, sucheVon(ding));
  };
}

/** « Ketten öffnen » : là où les chaînes en cours se lisent. La Leitung : Leitwerk, onglet « Entscheidungen & Abläufe » ; les autres : « Mein Überblick », qui montre les leurs. Éteint : `null`, le bouton d'avant. */
export function kettenOeffner(drole) {
  if (!zwillingEinsAn()) return null;
  return () => { if (istAdmin(drole)) zuSchirm("tagesberichte_team", "ablauf"); else pfadOeffnen("/mein_zwilling"); };
}

/** « Alle Ziele öffnen » : l'écran des Ziele quand ce profil l'a ; sinon ses Ziele dans « Meine Aufgaben ». */
export const zieleOrt = (drole) => (!zwillingEinsAn() ? { view: "todos", anker: null } : istProfil(drole) && ansichtenVon(drole).includes("ziele") ? { view: "ziele", anker: null } : { view: "todos", anker: ZIELE_STELLE });
export function zieleOeffnen(onGehZu, drole) {
  const ort = zieleOrt(drole); onGehZu(ort);
  if (ort.anker) zeigen([], { stelle: ort.anker });   // l'écran se charge : la place se cherche jusqu'à ce qu'elle soit là
}
