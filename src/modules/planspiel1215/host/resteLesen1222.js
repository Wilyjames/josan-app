// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P8 (22.12.2026) — LES LECTURES des sections de resteOrt1222.js (clé planspiel:reste_orte_1222 ;
//  AUS : jamais chargé). LECTURE SEULE, par les portes et les règles EXISTANTES de l'app :
//   · zuordnung   : lib/v2NichtZugeordnet1222.js (Schicht → projet et Los), sur les semaines déjà chargées ;
//   · material    : state:material, artikelStand et materialVerlauf (module Material), mis en forme par la V2 (materialAusApp) ;
//   · projekte    : lvCockpitLesen + les mêmes cloches que la file (lvAlarme / Tracker / Verbrauch), réunies par cause ;
//   · gedaechtnis : trajets de nuit et Verlauf (sans nom), Schichten des semaines déjà chargées, dossiers de décision.
//  Une lecture tombée → null (« nicht gelesen »), jamais une liste vide. Rien n'est écrit, aucune minuterie.
// ============================================================
import { lvBild, materialBild, nachtBild, zuordnungBild } from "./resteOrt1222.js";

const wochen = (weeks, heute, n) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 7 * n); return Array.isArray(weeks) ? d.toISOString().slice(0, 10) : null; };

async function regelnLaden() {
  const [wo, ep, da] = await Promise.all([import("../../../lib/woche.js"), import("../../projekte/einsatzProjekt.js"), import("../../../lib/dates.js")]);
  return { weekEinsaetze: wo.weekEinsaetze, geplanteSchicht: wo.geplanteSchicht, einsatzProjektLos: ep.einsatzProjektLos,
    tagIso: (m, d) => { const x = m ? da.dayDate(m, d) : null; return x && !isNaN(x) ? da.isoDay(x) : ""; } };
}

export async function zuordnungLesen({ weeks, heute }) {
  if (!Array.isArray(weeks)) return null;
  const [l, m] = await Promise.all([import("../../../lib/v2NichtZugeordnet1222.js"), import("../../v2/stammqualitaet/nichtZugeordnet1222.js")]);
  const von = wochen(weeks, heute, m.RUECKBLICK_WOCHEN);
  const b = zuordnungBild(m.nichtZugeordnet({ zeilen: await l.nichtZugeordnetLaden({ weeks, von }) }));
  return b && { ...b, von };
}

export async function materialLesen({ weeks, heute }) {
  if (!Array.isArray(weeks)) return null;
  const [st, ml, mv, ze] = await Promise.all([import("../../../lib/storage.js"), import("../../material/logic.js"), import("../../v2/ressourcen/lesen/materialLesen.js"), import("../../v2/kern/zeit.js")]);
  const s = await st.sGetStand("state:material", null), w = s && !s.gefallen ? s.wert : null;
  if (!w || !Array.isArray(w.inventar) || !Array.isArray(w.bewegungen)) return null;
  const a = mv.materialAusApp({ inventar: w.inventar, bewegungen: w.bewegungen, weeks }, { artikelStand: ml.artikelStand, materialVerlauf: ml.materialVerlauf });
  return materialBild({ artikel: a.artikel, reservierungen: a.reservierungen.map((r) => ({ artikelId: r.artikelId, menge: r.menge, baustelle: r.baustelle, tag: ze.berlinTeile(r.segment.von).tag })).filter((r) => r.tag >= heute) });
}

export async function projekteLesen({ weeks, heute }) {
  const [c, a, t, te, v, b, u, r, regeln] = await Promise.all([import("../../projekte/lvCockpit.js"), import("../../projekte/lvLose.js"), import("../../projekte/alarmZentrale.js"), import("../../projekte/trackerEinstellungen.js"),
    import("../../projekte/lvVerbrauch1213.js"), import("../../../lib/business1213.js"), import("../../../lib/lvUrsache1220.js"), import("../../../lib/lvReichweite1222.js"), regelnLaden()]);
  const d = await c.lvCockpitLesen(); if (!d || !Array.isArray(d.projekte)) return null;
  const an = te.trackerAn(), basis = (an ? t.lvAlarmeTracker : a.lvAlarme)(d.projekte, { reg: d.reg, zuordnung: d.zuordnung, nachtraege: d.nachtraege, trackerAn: an, heute });
  const m = (b.n3An(b.N3_SCHALTER.lvVerbrauch) ? v.mitVerbrauch(basis, d.projekte, { nachtraege: d.nachtraege }) : basis).meldungen;
  return lvBild(u.lvUrsachen(m, d.projekte), r.lvReichweite({ weeks, projekte: d.projekte.filter((p) => p && !p.geloescht), heute }, regeln));
}

export async function gedaechtnisLesen({ weeks, heute, jetzt }) {
  const [nf, nl, vl, ve, sp, sb] = await Promise.all([import("../../../lib/v2Nachtfahrten1222.js"), import("../../v2/gedaechtnis/nachtAbfahrtEcht1222.js"), import("../../../lib/v2Verlagert1222.js"),
    import("../../v2/ansicht/ergebnis/verlagertEcht1222.js"), import("../../v2/dossier/speicher.js"), import("../../../supabase.js")]);
  const still = (p) => Promise.resolve().then(p).catch(() => null);
  const rpc = async (name, args) => { const { data, error } = await sb.supabase.rpc(name, args); if (error) throw error; return data; };
  const [n, z, d] = await Promise.all([still(() => nf.nachtfahrtenLaden({ jetzt: new Date(jetzt) })), still(() => vl.verlagertLaden({ weeks })), still(() => sp.dossierLesen(null, { rpc }))]);
  return { nacht: n ? nachtBild(nl.nachtAbfahrtEcht(n, Math.floor(jetzt / 60000))) : null, monat: ve.verlagertEcht({ zeilen: z, dossiers: d && d.lief && Array.isArray(d.dossiers) ? d.dossiers : null, heute }) };
}

export const LESER = Object.freeze({ zuordnung: zuordnungLesen, material: materialLesen, projekte: projekteLesen, gedaechtnis: gedaechtnisLesen });

/** La porte de navigation de l'app (adresse, puis popstate) : la même que celle de la ville. */
export function appOeffnen(view) {
  try { history.pushState(history.state, "", `/${view}`); window.dispatchEvent(new PopStateEvent("popstate", { state: history.state })); } catch { /* hors de l'app */ }
}
