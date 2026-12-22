// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LA LECTURE : ce que l'app a DÉJÀ chargé, sans une requête de plus sauf deux :
//  les Nachträge (state:nachtraege, comme l'écran Projekte ; seulement quand les projets ont été lus pour ce profil) et les dossiers des
//  chaînes (state:ketten, la même lecture que la fenêtre ABLAEUFE).
//   · app._q.leitstand        la lecture du Leitstand (Wochenplan, LN, Freigabe, projets)  — host/appDaten.jsx
//   · appStand()              l'état déposé pour la V2 (Fuhrpark, Unterkünfte, Material, Qualifikationen…) — v2/anschluss/appStand.js
//   · laufImHintergrund       la semaine jugée, dans le Worker existant : l'écran ne bloque pas — v2/anschluss/laufHintergrund.js
//   · k.stand                 l'état commun de la fenêtre STUNDE (register.js) quand il est là
//  Une lecture tombée laisse le reste : ce qui manque est dit « nicht gelesen ».
// ============================================================
import { appStand, appStandSelbst } from "../../../../v2/anschluss/appStand.js";
import { laufImHintergrund } from "../../../../v2/anschluss/laufHintergrund.js";
import { weltAusApp, montagVon } from "./ausApp.js";
import { graphBauen } from "./graph.js";
import { tagPlus } from "./_form.js";

/** Les dossiers en cours, jugés par la fenêtre ABLAEUFE sur ce que la ville a déjà lu ; null = pas lus. */
export async function vorgaengeLesen({ q, stand, profil, heute }) {
  const [A, V, L] = await Promise.all([import("../ablaeufe/index.js"), import("./vorgaenge.js"), import("../ablaeufe/laden.js")]);
  const { kettenDossiers } = await L.ablaeufeQuellen({ leser: { kettenDossiers: L.LESER_ABLAEUFE.kettenDossiers } });
  const { punkte } = A.ablaeufeLesen({ ...q, kettenDossiers }, stand, { heute, profil });
  return V.vorgaengeAus({ punkte, dossiers: q.dossiers, kettenDossiers, stand });
}

const sicher = (p) => Promise.resolve().then(p).catch(() => null);

export async function nachtraegeLesen() {
  const [S, L] = await Promise.all([import("../../../../../lib/storage.js"), import("../../../../../lib/leseFehler.js")]);
  const { NACHTRAG_KEY } = await import("../../../../projekte/logic.js");
  const r = await S.sGet(NACHTRAG_KEY, null);
  return L.leseFehlerFuer(NACHTRAG_KEY) ? null : Array.isArray(r) ? r : null;
}

/** L'état pour le moteur V2 : celui de l'app ; sans Wochenplan ouvert, les semaines que le Leitstand vient de lire. */
export function motorStand(daten, montag, abgelegt = appStand() || appStandSelbst()) {
  const weeks = abgelegt && Array.isArray(abgelegt.weeks) && abgelegt.weeks.some((w) => montagVon(w) === montag) ? abgelegt.weeks : daten && Array.isArray(daten.weeks) ? daten.weeks : null;
  const week = weeks && weeks.find((w) => montagVon(w) === montag);
  return week ? { ...(abgelegt || {}), weeks, week } : null;
}

const MERK = new WeakMap();   // une lecture du Leitstand → { schluessel, p } : le même graphe pour tous les panneaux
let OHNE = null;

/** → Promise<graph>. `porten` : les bancs. */
export function dingeLaden({ app = {}, stand: stand0 = null, profil = null, montag: gewaehlt = null } = {}, porten = {}) {
  const q = app._q || {}, daten = q.leitstand || null, heute = app._heute || "";
  const woche = app.zeit && app.zeit.jetzt === false && /^\d{4}-\d{2}-\d{2}$/.test(String(app.zeit.montag || "")) ? app.zeit.montag : null;
  // une autre semaine que celle de l'état commun (curseur de KW de la ville) : lue dans le plan, jamais mêlée à l'état commun
  const stand = gewaehlt && stand0 && stand0.fenster && stand0.fenster.montag !== gewaehlt ? null : stand0;
  const montag = gewaehlt || woche || (stand && stand.fenster && stand.fenster.montag) || (/^\d{4}-\d{2}-\d{2}$/.test(heute) ? tagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)) : null);
  const abgelegt = (porten.appStand || (() => appStand() || appStandSelbst()))();
  const schluessel = [daten, stand && stand.schichten, abgelegt, montag, profil, heute];
  const alt = daten ? MERK.get(daten) : OHNE;
  if (alt && alt.schluessel.every((x, i) => x === schluessel[i])) return alt.p;
  const p = (async () => {
    const s = motorStand(daten, montag, abgelegt);
    const mitProjekten = !!daten && (Array.isArray(daten.lvMeldungen) || (Array.isArray(daten.projekte) && daten.projekte.length > 0));
    const [lauf, nachtraege, vorgaenge] = await Promise.all([s ? sicher(() => (porten.lauf || laufImHintergrund)(s, { heute })) : null, mitProjekten ? sicher(porten.nachtraege || nachtraegeLesen) : null,
      sicher(() => (porten.vorgaenge || vorgaengeLesen)({ q, stand, profil, heute }))]);
    return graphBauen(weltAusApp({ daten, lauf, app: s || abgelegt, stand, nachtraege, vorgaenge }, { heute, montag, profil }));
  })();
  const eintrag = { schluessel, p };
  if (daten) MERK.set(daten, eintrag); else OHNE = eintrag;
  p.catch(() => { if (daten) MERK.delete(daten); else OHNE = null; });
  return p;
}
