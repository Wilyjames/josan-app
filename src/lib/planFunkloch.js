// ============================================================
//  23.12.2026 · K11 — LA SAISIE DU WOCHENPLAN PENDANT UNE COUPURE N'EST PLUS PERDUE.
//  read_from["fix:plan_funkloch_1223"] === "an" (AUS par défaut ; fiche docs/schalter/fix-plan-funkloch-1223.md).
//
//  Mesuré à deux navigateurs (1440 et 390) : 8 s sans réseau, un champ tapé, retour du réseau → l'écran revient seul à
//  l'ancienne valeur et le serveur n'a jamais rien reçu. L'écriture tombait à sa relecture, la file (schreibfile.js)
//  oubliait la valeur, et le bandeau promettait « Deine Eingaben werden gespeichert und später gesendet ».
//
//  Sous AN, une écriture qui tombe FAUTE DE RÉSEAU (istNetzAusfall ; un refus du serveur garde son chemin) attend et
//  repart au retour. Tant qu'elle attend elle est « en vol » pour la file : la relecture de l'écran ne la recouvre pas,
//  une saisie plus récente attend derrière elle, et le dernier souffle la dépose sur l'appareil si la page se ferme.
//  La base de fusion est celle du moment de la saisie : une relecture faite entre-temps ne fait pas passer le travail
//  d'un collègue pour le mien. Même champ des deux côtés : le conflit se montre, comme toujours.
//  Page rechargée ou fermée pendant la coupure : la saisie ET sa base restent sur l'appareil (24 h, même compte). À la
//  première lecture du plan, la même fusion ; si un champ se contredit, la valeur enregistrée reste et le bandeau nomme les
//  deux (`funklochStreitText`) jusqu'à « Verstanden ».
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { istNetzAusfall } from "./netzAusfall.js"; import { konfliktOrt } from "./planMerge.js";

export const PLAN_FUNKLOCH_SCHALTER = "fix:plan_funkloch_1223";
export function planFunklochAn() { try { return schalterAn(PLAN_FUNKLOCH_SCHALTER) === true; } catch { return false; } }

let anschluss = null;          // { basis(tag), konto(), erledigt(tag, semaine) : le dépôt du dernier souffle s'efface } — posé par planung.js : ce fichier n'importe pas le magasin
const gehalten = new Map();    // semaine → base de fusion du moment de la saisie, seulement pendant l'attente
export function planFunklochAnschliessen(a) { anschluss = a; }
/** La base que l'écriture qui a attendu doit employer ; null hors attente (chemin d'hier). */
export function gehalteneBasis(tag) { return gehalten.get(String(tag)) || null; }

const FACH = "v2:planung:funkloch", TAG_MS = 24 * 60 * 60 * 1000;
const ablage = () => { try { return JSON.parse(localStorage.getItem(FACH) || "{}") || {}; } catch { return {}; } };
const ablegen = (o) => { try { if (Object.keys(o).length) localStorage.setItem(FACH, JSON.stringify(o)); else localStorage.removeItem(FACH); } catch { /* plus de place : le dépôt du dernier souffle reste */ } };
const vergessen = (tag) => { const o = ablage(); if (!o[tag]) return; delete o[tag]; ablegen(o); };
/** La saisie qui attend, sur l'appareil. Hors attente (aucune base tenue) : rien. Appelée aussi par le dernier souffle, avec la plus neuve. */
export function funklochAblegen(tag, woche) {
  const basis = gehalteneBasis(tag); if (!basis || !anschluss || !anschluss.packen) return;
  ablegen({ ...ablage(), [String(tag)]: { konto: anschluss.konto() || null, am: Date.now(), basis: anschluss.packen(basis), meins: anschluss.packen(woche) } });
}
const laeuft = new Set();
/** Après un rechargement : la semaine `tag` vient d'être lue au serveur. Rend « gesendet », « strittig » ou null (rien à faire). */
export async function funklochNachholen(tag) {
  const t = String(tag), e = planFunklochAn() && anschluss && anschluss.nachholen ? ablage()[t] : null;
  if (!e || gehalten.has(t) || laeuft.has(t) || e.konto !== (anschluss.konto() || null)) return null;
  if (!(Date.now() - e.am < TAG_MS)) { vergessen(t); return null; }
  laeuft.add(t);
  try { const r = await anschluss.nachholen(t, e.basis, e.meins); vergessen(t); return r; }
  catch (f) { if (!istNetzAusfall(f)) vergessen(t); console.warn("[plan] Funkloch nachholen", f); return null; }
  finally { laeuft.delete(t); }
}

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** Ce que le bandeau dit d'une saisie d'avant le rechargement qui contredit ce qui est enregistré. */
export function funklochStreitText(woche, konflikte) {
  const wert = (v) => (v == null || v === "" ? "leer" : typeof v === "object" ? "geändert" : `„${v}“`);
  const teile = konflikte.slice(0, 3).map((k) => {
    const o = konfliktOrt(k.pfad), b = o.bi != null && woche && woche.blocks ? woche.blocks[o.bi] : null, name = (b && b.titles && b.titles.find((t) => t)) || "";
    return `${[name, o.d != null ? TAGE[o.d] : ""].filter(Boolean).join(", ") || "Wochenplan"}: deine Eingabe ${wert(k.meins)} wurde nicht übernommen, gespeichert ist ${wert(k.server)}`;
  });
  return `Während der Unterbrechung hat noch jemand dieselbe Stelle geändert. ${teile.join(" · ")}${konflikte.length > 3 ? ` · und ${konflikte.length - 3} weitere` : ""}. Bitte im Wochenplan prüfen.`;
}
/** Le plan vient d'être lu au serveur : tout ce que l'appareil garde encore, une semaine après l'autre, après le rendu. */
export function funklochAlleNachholen() { if (!planFunklochAn()) return; const tags = Object.keys(ablage()); if (tags.length) setTimeout(async () => { for (const t of tags) await funklochNachholen(t); }, 0); }

/** Tenue au retour du réseau, ou après `ms` : sans événement « online » (Wi-Fi sans Internet), on réessaie quand même. */
export function netzAbwarten(ms = 5000, fenster = typeof window !== "undefined" ? window : null) {
  return new Promise((fertig) => {
    let t = null; const los = () => { clearTimeout(t); try { fenster && fenster.removeEventListener("online", los); } catch { /* sans fenêtre */ } fertig(); };
    t = setTimeout(los, ms); try { fenster && fenster.addEventListener("online", los); } catch { /* sans fenêtre */ }
  });
}

/** Écrit, et attend le réseau au lieu d'oublier. `sagen(e)` : une seule fois, quand l'appareil se croit en ligne (sinon le bandeau le dit déjà). */
export async function mitFunkloch(tag, wert, schreiben, { sagen = null, an = planFunklochAn, warten = netzAbwarten } = {}) {
  const basis = an() && anschluss ? anschluss.basis(tag) : null;
  if (!basis) return schreiben(tag, wert);   // AUS, ou aucune lecture de confiance : comme hier
  const konto = anschluss.konto(); let gesagt = false;
  try {
    for (;;) {
      try { const r = await schreiben(tag, wert); if (anschluss.erledigt) anschluss.erledigt(tag, wert); return r; }
      catch (e) {
        if (!istNetzAusfall(e) || anschluss.konto() !== konto) throw e;   // un refus du serveur, ou un autre compte : jamais rejoué
        gehalten.set(String(tag), basis); funklochAblegen(tag, wert);
        if (!gesagt && sagen && !(typeof navigator !== "undefined" && navigator && navigator.onLine === false)) { gesagt = true; sagen(e); }
        await warten();
        if (anschluss.konto() !== konto) throw e;
      }
    }
  } finally { if (gehalten.delete(String(tag))) vergessen(String(tag)); }
}
