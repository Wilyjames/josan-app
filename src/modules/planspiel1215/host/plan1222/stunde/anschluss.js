// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — LE BRANCHEMENT : app.stunde (l'état commun) et sa mise à jour quand un fait arrive.
//  Clé planspiel:plan_konzept_1222 ; AUS : stundeAnlegen rend `app` tel quel, rien n'est posé ni écouté.
//  Deux lectures de plus, une fois par lecture du plan : state:conf2 et state:wa (temps mort du maillon 3). Le reste : app._q.leitstand (déjà lu par la ville, relu par les sonnettes de host/puls.js) et la file des cas
//  du serveur déjà tenue par l'app (zwillingZustand : zwilling_fakten_lesen, au signal du serveur puis toutes les 2 minutes).
//   · app.stunde                 l'état du moment (calculé une fois par lecture, le même objet tant que rien n'a changé) ;
//   · stundeAbonnieren(app, f)   f(stand) à chaque CHANGEMENT (cas nouveau ou clos, plan relu) ; rend la fonction d'arrêt ;
//   · app.faelleLesen()          porte facultative : l'hôte qui tient la file du Kompass la donne telle quelle (array | null).
//  Un cas mis de côté (« Später ») quitte l'état comme il quitte le Leitstand : même liste (josan:smart:aufschuebe), même règle.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { aufschubFuer } from "../../../../../lib/kompass.js";
import { aufschuebeLesen } from "../../../../../lib/smart/aufschub.js";
import { zustandStand, zustandNurServer, zustandAbonnieren, gemesseneRegeln } from "../../../../zwillingZustand/zustand.js";
import { neuMalen } from "../../neuMalen.js";
import { standBauen } from "./stand.js";
import { zieleAnhaengen } from "./ziele.js";
import { bestaetigungsTorLesen } from "../../../../../lib/woche.js";
import { einsatzWeltStand, einsatzWeltAbonnieren } from "../../../../../lib/einsatzWelt.js";
import { lesungVollstaendigAn, weltFehlt } from "../../../../../lib/lesungVollstaendig1222.js";   // un repli vide posé sur une lecture tombée n'est pas une porte lue
import { planKonzeptAn } from "../konzept.js";

/** Une entrée qui n'arrive pas : « wird gelesen » ce temps-là, puis « nicht gelesen ». */
export const WARTEN_MS = 45 * 1000;
/** L'âge des mesures en attente avance avec l'heure : l'état est refait au plus tard après ce délai, même sans fait nouveau. */
export const ALTER_MS = 10 * 60 * 1000;

const geraet = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
/** Sans les cas que la personne a mis de côté (« Später ») : la règle du Kompass (aufschubFuer). Reports illisibles : la file entière. */
export const ohneVertagte = (faelle, aufschuebe, jetzt) => (Array.isArray(faelle) && Array.isArray(aufschuebe) && aufschuebe.length
  ? faelle.filter((e) => { const a = e && !e.nichtGemessen ? aufschubFuer(e, aufschuebe, jetzt) : null; return !(a && a.vertagt); }) : faelle);
/** Les envois du plan et les réponses (temps mort du maillon 3) : lus comme le tableau des confirmations ; refusé ou tombé : null. */
async function versandLesen() {
  const { sGet } = await import("../../../../../lib/storage.js");
  const [conf2, wa] = await Promise.all(["state:conf2", "state:wa"].map((k) => sGet(k, null).catch(() => null)));
  return { conf2, wa };
}

/** Ce que l'app a vraiment mesuré, règle par règle : « leer » (regardé, rien trouvé, ou tout mis de côté) ou « offen » (des faits existent, la file de ce profil ne les
 *  montre pas encore). Règle absente = pas regardée : la condition dira « nicht gelesen », jamais 0. */
export function regelStandVon(alle, gemessen = gemesseneRegeln()) {
  const da = new Set((Array.isArray(alle) ? alle : []).filter((f) => f && !f.nichtGemessen).map((f) => f.regel));
  return Object.fromEntries([...Object.entries(gemessen || {}).map(([r, n]) => [r, n > 0 && !da.has(r) ? "offen" : "leer"]), ...[...da].map((r) => [r, "leer"])]);
}

/** La porte de confirmation est-elle là ? Elle n'est PAS dans q.leitstand : lib/woche.js la garde, l'app la pose après le plan. */
const torDa = () => { try { return bestaetigungsTorLesen() != null && !(lesungVollstaendigAn() && weltFehlt().length); } catch { return false; } };
/** L'app ne l'a pas encore posée : le chemin de l'app (lecture seule), une fois. */
const torHolen = async (weekTag) => { const { v2BestaetigungLaden } = await import("../../../../../lib/v2Zufuhr.js"); return v2BestaetigungLaden(weekTag); };

/** La file que voit ce profil → { faelle, am } ; faelle null = pas lue (jamais « aucun cas »). */
export function faelleDesProfils(profil, stand = zustandStand(), { speicher = geraet(), jetzt = new Date() } = {}) {
  let faelle, alle = null;
  try { alle = zustandNurServer(profil, new Set(ansichtenVon(profil)), stand); faelle = ohneVertagte(alle, aufschuebeLesen(speicher), jetzt.toISOString()); } catch { faelle = null; }
  return { faelle, regelStand: regelStandVon(alle), am: faelle && stand ? stand.gelesenAm || null : null };
}
const abdruck = (l) => (Array.isArray(l) ? l.map((f) => [f.id, f.regel, f.anzahl, f.sid, f.tag, f.baustelle, f.nichtGemessen ? 1 : 0].join("|")).sort().join("\n") : "nicht gelesen");

/** Prévenir la scène (bild/host.jsx écoute l'écriture de app.lesen) et repeindre la ville. */
function allesMalen(app) { const l = app.lesen; if (l !== undefined) app.lesen = l; neuMalen(); }

/** Ce que les réponses changent : l'état de chaque Schicht. Le même (la porte seulement reposée) : rien à repeindre. */
const wegDruck = (w) => (w && Array.isArray(w.schichten) ? w.schichten.map((s) => `${s.id}${Object.values(s.stufen || {}).join("")}`).join("|") : "");

/** Pose app.stunde. `bauen`, `malen`, `jetzt`, `an`, `lebt` : les portes des bancs. */
export function stundeAnlegen(app, { an = schalterAn, bauen = standBauen, malen = allesMalen, jetzt = () => new Date(), versand = typeof document === "undefined" ? null : versandLesen, tor = torDa, torLaden = typeof document === "undefined" ? null : torHolen, welt = einsatzWeltStand,
  spaeter = (f, ms) => { const t = setTimeout(f, ms); return () => clearTimeout(t); },
  lebt = () => typeof document === "undefined" || !!document.querySelector(".ps1215") } = {}) {
  if (!app || !planKonzeptAn(an)) return app;
  if (app._stunde) return app;   // déjà posé (la ville relit)
  const Z = { wert: null, daten: undefined, file: null, heute: null, zeitraum: null, t: 0, versand: null, versandFuer: null, alt: false, hoerer: new Set(), ab: null, seit: null, uhr: null, torGeholt: false };
  app._stunde = Z;
  const file = () => { if (typeof app.faelleLesen === "function") { let l; try { l = app.faelleLesen(); } catch { l = null; } return { faelle: Array.isArray(l) ? l : null, regelStand: regelStandVon(l), am: null }; } return faelleDesProfils(app._profil, undefined, { jetzt: jetzt() }); };
  const versandHolen = async (daten) => {   // l'état s'affiche sans attendre ; il est refait quand la lecture arrive
    Z.versandFuer = daten; let v; try { v = await versand(); } catch { v = null; }
    if (app._stunde !== Z || Z.versandFuer !== daten || !v || !v.conf2 || !v.wa) return;
    Z.versand = v; Z.alt = true; if (Z.wert && Z.melden()) malen(app);
  };
  const holen = () => {
    const q = app._q || null, daten = q ? q.leitstand || null : null, heute = app._heute || "";
    const zeitraum = app.zeit && app.zeit.jetzt === false ? app.zeit.wert || null : null;   // le Zeitregler de la ville : la même semaine
    // ce qui manque encore : jamais un chiffre calculé sans son entrée
    const da = tor(), jt = jetzt().getTime(); if (Z.seit == null) Z.seit = jt;
    const f = file(), fehlt = [...(q ? [] : ["Wochenplan"]), ...(da ? [] : ["Bestätigungen"]), ...(f.faelle ? [] : ["Offene Fälle"])];
    if (!fehlt.length) Z.seit = jt;   // une entrée perdue plus tard a de nouveau son délai
    const wirdGelesen = jt - Z.seit < WARTEN_MS ? fehlt : [];
    if (wirdGelesen.length && !Z.uhr) Z.uhr = spaeter(() => { Z.uhr = null; if (app._stunde === Z && Z.wert && Z.melden()) malen(app); }, WARTEN_MS - (jt - Z.seit) + 50);
    if (!da && torLaden && daten && !Z.torGeholt) { Z.torGeholt = true; const w = (daten.weeks || []).find((x) => x && x.tag); Promise.resolve(torLaden(w ? w.tag : null)).then(() => { if (app._stunde === Z && Z.wert && Z.melden()) malen(app); }, () => {}); }
    const a = `${abdruck(f.faelle)}\n${JSON.stringify([f.regelStand || null, da, wirdGelesen, welt()])}`, j = jetzt();
    if (daten && versand && Z.versandFuer !== daten) versandHolen(daten);
    if (Z.wert && !Z.alt && Z.daten === daten && Z.file === a && Z.heute === heute && Z.zeitraum === zeitraum && j.getTime() - Z.t < ALTER_MS) return Z.wert;
    let w; try { w = bauen({ daten, faelle: f.faelle, faelleAm: f.am, regelStand: f.regelStand, bestaetigungen: da, wirdGelesen, heute, jetzt: j, zeitraum, ...(Z.versand || {}) }); zieleAnhaengen(w, { profil: app._profil, daten, faelle: f.faelle, heute, jetzt: j }); } catch (e) { console.error(e); w = bauen({ daten: null }); }
    // un lecteur (fiche, question) refait l'état avant le signal : « melden » ne verrait plus de changement et la carte garderait l'ancien nombre à côté du nouveau
    const bild = JSON.stringify([da, welt()]);
    if (Z.wert && !Z.meldet && !Z.torMalt && ((Z.daten === daten && Z.torBild !== bild) || wegDruck(Z.wert) !== wegDruck(w))) { Z.torMalt = true; Promise.resolve().then(() => { Z.torMalt = false; if (app._stunde !== Z) return; for (const h of [...Z.hoerer]) { try { h(Z.wert); } catch (e) { console.error(e); } } malen(app); }); }
    Object.assign(Z, { alt: false, wert: w, daten, torBild: bild, file: a, heute, zeitraum, t: j.getTime() });
    return w;
  };
  Object.defineProperty(app, "stunde", { configurable: true, enumerable: true, get: holen });
  Z.melden = () => {
    const vorher = Z.wert; let w; Z.meldet = true; try { w = holen(); } finally { Z.meldet = false; }
    if (w === vorher) return false;
    for (const f of [...Z.hoerer]) { try { f(w); } catch (e) { console.error(e); } }
    return true;
  };
  // ① un cas arrive ou se ferme : la file du serveur vient d'être relue
  Z.ab = zustandAbonnieren(() => { if (!lebt()) { stundeAbbauen(app); return; } if (Z.wert && Z.melden()) malen(app); });
  // ③ les confirmations, le constat, la règle de pause arrivent (lib/einsatzWelt.js) : appelé pendant le setter, donc remis à une microtâche
  let weltGeplant = false;
  Z.weltAb = einsatzWeltAbonnieren(() => { if (weltGeplant) return; weltGeplant = true; Promise.resolve().then(() => { weltGeplant = false; if (app._stunde !== Z) return; if (!lebt()) { stundeAbbauen(app); return; } if (Z.wert && Z.melden()) malen(app); }); });
  // ② le plan, un LN, une Durchführung : la ville pose de nouvelles lectures sur app._q (sonnettes, relecture, « Ja ») — appDaten écrit app.lesen
  //    AVANT app._q : sans ce second signal, la scène garderait les heures de la lecture d'avant
  let q = app._q; let geplant = false;
  Object.defineProperty(app, "_q", { configurable: true, enumerable: true, get: () => q, set: (neu) => {
    const anders = (neu && neu.leitstand) !== (q && q.leitstand); q = neu;
    if (anders && Z.wert && !geplant) { geplant = true; Promise.resolve().then(() => { geplant = false; if (app._stunde === Z && Z.melden()) malen(app); }); }
  } });
  return app;
}
/** Écouter les changements ; rend la fonction d'arrêt. Clé AUS : rien à écouter. */
export function stundeAbonnieren(app, f) {
  const Z = app && app._stunde; if (!Z || typeof f !== "function") return () => {};
  Z.hoerer.add(f); return () => Z.hoerer.delete(f);
}
/** Tout défaire (la ville est quittée) : app._q redevient un champ ordinaire. */
export function stundeAbbauen(app) {
  const Z = app && app._stunde; if (!Z) return;
  if (Z.ab) Z.ab(); if (Z.weltAb) Z.weltAb(); if (Z.uhr) Z.uhr(); Z.hoerer.clear();
  Object.defineProperty(app, "_q", { configurable: true, enumerable: true, writable: true, value: app._q });
  delete app.stunde; delete app._stunde;
}
