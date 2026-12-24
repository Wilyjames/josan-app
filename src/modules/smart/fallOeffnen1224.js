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

/** La ligne de « Was jetzt bei dir liegt » qui porte ce cas vient sous les yeux dès qu'elle est là. La personne touche ou roule : on arrête. */
export function eintragZeigen(id, w = globalThis.window, frist = 10000) {
  if (!id || !w || !w.document) return () => {};
  const t0 = Date.now(), gesten = ["wheel", "touchstart", "pointerdown", "keydown"]; let uhr = null;
  const halt = () => { w.clearInterval(uhr); for (const g of gesten) w.removeEventListener(g, halt, true); };
  const schritt = () => {
    if (Date.now() - t0 > frist) { halt(); return; }
    const z = [...w.document.querySelectorAll("[data-eintrag]")].find((x) => x.getAttribute("data-eintrag") === id); if (!z || !z.getClientRects().length) return;
    halt(); z.setAttribute("data-suchziel", "an"); w.setTimeout(() => z.removeAttribute("data-suchziel"), 2600); z.scrollIntoView({ block: "center", behavior: "instant" });
  };
  for (const g of gesten) w.addEventListener(g, halt, { capture: true, passive: true });
  uhr = w.setInterval(schritt, 150); return halt;
}

/** Une ligne sans Baustelle ni personne dit au moins de QUOI elle parle : « XX-UE 101 », « Rottenwarngerät ». Déjà dans la phrase : rien. */
export function sacheVon(a) {
  if (!zwillingEinsAn() || !a || txt(a.baustelle) || txt(a.person)) return "";
  const o = (Array.isArray(a.objekte) ? a.objekte : []).map((x) => txt(x && typeof x === "object" ? x.name : x)).find(Boolean) || "";
  return o && !txt(a.text).includes(o) ? o : "";
}

/** « Jetzt lösen » ne donne que l'écran. La ligne touchée porte sa règle (`data-regel`) : le premier cas de cette règle qui mène à cet écran est celui que la ligne nomme. null : la porte d'avant. */
export function fallAusZeile(z, faelle, ereignis = globalThis.window && globalThis.window.event) {
  const el = ereignis && ereignis.target && ereignis.target.closest ? ereignis.target.closest("[data-regel]") : null, regel = el && el.getAttribute("data-regel"); if (!regel || !z || !z.view) return null;
  return (Array.isArray(faelle) ? faelle : []).find((a) => a && txt(a.regel) === regel && a.aktion && a.aktion.view === z.view && (a.aktion.anker || null) === (z.anker || null)) || null;
}

/** La porte de la Lage, pour toutes ses lignes : `fall` nomme le cas ; sans `fall`, ou l'interrupteur éteint, la porte d'avant, à l'identique. */
export function fallTuer(onGehZu, drole, heute = null, faelle = null) {
  if (!onGehZu) return onGehZu;
  const tuer = (z) => {
    if (z && !z.fall && faelle) { const f = fallAusZeile(z, faelle()); if (f) z = { ...z, fall: f }; }
    if (!z || !z.fall) return onGehZu(z);
    const { fall, ...rest } = z;
    if (!zwillingEinsAn() || !fall.aktion || !fall.aktion.view) return onGehZu(rest);
    // l'écran de la chose n'est pas ouvert à ce profil (une étape d'Ablauf) : on resterait sur la Lage. « Mein Überblick » a la ligne, avec son geste.
    if (rest.view === "lage") { if (!pfadOeffnen("/mein_zwilling")) return onGehZu(rest); eintragZeigen(txt(fall.id)); return undefined; }
    let ding; try { ding = dingVon(fall, drole, heute); } catch { return onGehZu(rest); }
    const woche = wocheVon(fall.tag);
    return hin((ziel) => {
      if (ziel.pfad && ziel.pfad !== `/${ziel.view}` && pfadOeffnen(ziel.pfad)) return undefined;
      return onGehZu({ ...rest, view: ziel.view, anker: ziel.anker || null, ...(ziel.unteransicht ? { unteransicht: ziel.unteransicht, ...(woche ? { weekTag: woche } : {}) } : {}) });
    }, ding, sucheVon(ding));
  };
  if (faelle) tuer.nenntFall = (z) => zwillingEinsAn() && !!fallAusZeile(z, faelle());
  return tuer;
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
