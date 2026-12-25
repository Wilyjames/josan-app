// 25.12.2026 · DER WEG IN DIE STADT UND ZURÜCK (Smart ; Vertrag lib/zwilling/dossier1225.js, Schalter zwilling:dossier_1225) : das Dossier, das mitkam und die Höhe der Seite.
import { dossierLesen } from "../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dossierAn } from "../planspielFassung/direkt/dossierSchalter.js";
import { flaecheVon, hoeheSetzen } from "../zwillingNeu/mein/rollen.js";
import { ausDerStadt, erledigtLesen, schluessel } from "../../components/loesen/erledigt.js";
import { HIER, nachDruck, schrittKey } from "./daten/smartDossier.js";

const FRIST = 6000, RUHE = 700, GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
/** Das Dossier, mit dem diese Person von Smart in die Stadt gegangen ist ; ein anderes, ein fremdes oder keines : null. */
export function mitgebracht() { const d = dossierAn() ? dossierLesen(werJetzt()) : null; return d && d.zurueck && d.zurueck.view === HIER.view && d.zurueck.reiter === HIER.reiter ? d : null; }

const ortVon = (x) => schluessel(x.loesen.ursache, x.loesen.dinge, werJetzt()), BLEIBT = 3; let gemerkt = [];
/** Die Quelle, nachgelesen, sagt : das Problem steht noch da. */
export const wiederOffen = (x) => { const r = x.loesen && erledigtLesen(ortVon(x)); return !!r && !!r.beweis && r.beweis.stand === "offen"; };
/** Nur ein Teil gelöst : er heißt nach seinen eigenen Sachen, nicht « 3 Schichten … ». */
const teilName = (d, dinge) => (dinge.length < d.dinge.length && dinge.every((x) => x.name) ? [...new Set(dinge.map((x) => x.name))].join(", ") : "");
/** In der Stadt gedrückt und zurück : je Druck ein Schritt, der hier schon getan ist. Nur ein Teil gelöst : genau dieser Teil. → [Schritt] | [] */
export function inDerStadtGetan(d = mitgebracht()) { const id = d && d.zurueck.filter.schritt; return id ? ausDerStadt(d.id).map(({ ursache, dinge, stand }) => ({ x: { id, titel: teilName(d, dinge) || d.titel, ort: d.ort, loesen: { ursache, dinge, eigen: true } }, stand })).filter(({ x }) => erledigtLesen(ortVon(x)) && !wiederOffen(x)).flatMap(({ x, stand }) => nachDruck([], x, stand)) : []; }
/** Weg und wieder da (die Stadt, eine andere Seite) : was heute hier geregelt wurde, steht noch mit seinem Ergebnis da, die letzten BLEIBT. */
export const getanMerken = (l) => { gemerkt = l; };
export function schonGetan(d) { const stadt = inDerStadtGetan(d), da = new Set(stadt.map(schrittKey)); return [...gemerkt.filter((x) => !da.has(schrittKey(x)) && erledigtLesen(ortVon(x)) && !wiederOffen(x)), ...stadt].slice(-BLEIBT); }

const smart = () => (typeof document === "undefined" ? null : document.querySelector('[data-anker="wily.smart"]'));
export const hoeheVon = (el = smart()) => { const f = flaecheVon(el); return f ? Math.max(0, Math.round(f.scrollTop)) : 0; };
/** Zur Höhe von vorhin ; solange die Seite noch wächst, noch einmal. Die Person rollt oder tippt : es hört auf. → anhalten */
export function zurHoehe(el, hoehe, { frist = FRIST, ruhe = RUHE } = {}) {
  if (!el || !(hoehe > 0) || typeof window === "undefined") return undefined; const t0 = Date.now(); let gut = 0, uhr = null;
  const halt = () => { window.clearInterval(uhr); for (const g of GESTEN) window.removeEventListener(g, halt, true); };
  const schritt = () => { const t = Date.now(), f = flaecheVon(el); if (!el.isConnected || t - t0 > frist || (gut && t - gut > ruhe)) { halt(); return; } if (!f) return; if (Math.abs(f.scrollTop - hoehe) > 2) { hoeheSetzen(f, hoehe); gut = 0; } if (Math.abs(f.scrollTop - hoehe) <= 2) gut ||= t; };
  for (const g of GESTEN) window.addEventListener(g, halt, { capture: true, passive: true }); uhr = window.setInterval(schritt, 120); schritt(); return halt;
}
