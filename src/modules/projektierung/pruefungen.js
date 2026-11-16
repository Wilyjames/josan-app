// ============================================================
//  PROJEKTIERUNG · LES CONTRÔLES (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 9.
//  Chaque contrôle vient d'un écart RENCONTRÉ dans les plans lus : une
//  Räumzeit annoncée et non reprise, une consigne de la BzS absente de la
//  feuille, un point de travail hors de la plage de km…
//
//  Un contrôle ne corrige rien : il rend un code, la voie concernée et la
//  valeur lue, pour que le planificateur décide et que l'écran l'affiche.
// ============================================================
import { STANDARD } from "./regeln.js";

/** Au-delà, le signal ne dépasse plus le bruit de 3 dB(A). */
const STOERSCHALL_RESERVE_DB = 3;

export function pruefen(modell, optionen = {}) {
  const aus = [];
  const melden = (code, mehr = {}) => aus.push({ code, ...mehr });
  const warn = modell.gleise.filter((g) => g.massnahme === 5);

  for (const g of modell.gleise) {
    const k = `${g.art}${g.nr}`;
    if (g.massnahme === 5 && g.fahrten === false) melden("warnung_ohne_fahrten", { gleis: k });
    if (g.vArbeitKmh != null && g.vZulKmh != null && g.vArbeitKmh > g.vZulKmh) {
      melden("geschwindigkeit_ueber_vzul", { gleis: k, vArbeitKmh: g.vArbeitKmh, vZulKmh: g.vZulKmh });
    }
    if (g.massnahme === 5 && g.gelegentlich && g.gelegentlich.erhoehungSicherheitsfrist) {
      melden("erhoehung_sicherheitsfrist_angekreuzt", { gleis: k });
    }
    if (g.unter && g.unter.sicherungspostenOhneWarnsystem) melden("sicherungsposten_ohne_regel", { gleis: k });
  }

  if (warn.length) {
    for (const a of modell.abschnitte1) {
      if (a.raeumzeitS != null && a.raeumzeitS > 0) melden("raeumzeit_nicht_in_frist", { raeumzeitS: a.raeumzeitS });
      if (a.art === "wandernd" && a.laengeM == null) melden("laenge_wandernd_fehlt");
      for (const m of a.maschinen || []) {
        if (m.dbA > (optionen.warnsignalpegelDbA ?? STANDARD.warnsignalpegelDbA) - STOERSCHALL_RESERVE_DB) {
          melden("stoerschall_zu_hoch", { maschine: m.maschine, dbA: m.dbA });
        }
      }
    }
    // Ce que la BzS écrit en 2.14 et 2.16 doit être lu en regard de la feuille.
    for (const nr of ["2.14", "2.16"]) {
      const t = (modell.texte && modell.texte[nr]) || "";
      if (t && !/^entfällt$/i.test(t.trim())) melden("vorgabe_beachten", { abschnitt: nr, text: t });
    }
  }

  // Un chantier ponctuel dont un point sort de la plage de km annoncée.
  for (const a of modell.abschnitte1) {
    if (a.art !== "punktuell" || a.kmVon == null || a.kmBis == null) continue;
    const klein = Math.min(a.kmVon, a.kmBis);
    const gross = Math.max(a.kmVon, a.kmBis);
    for (const p of a.punkte) if (p.km < klein || p.km > gross) melden("arbeitsort_ausserhalb", { km: p.km, kmVon: klein, kmBis: gross });
  }

  // Une même voie citée deux fois avec deux vitesses.
  const nachName = new Map();
  for (const g of modell.gleise) {
    if (!g.name || g.vZulKmh == null) continue;
    const alt = nachName.get(g.name);
    if (alt != null && alt !== g.vZulKmh) melden("gleis_mit_zwei_geschwindigkeiten", { name: g.name });
    nachName.set(g.name, g.vZulKmh);
  }

  if (optionen.eigenerName && modell.sicherungsunternehmen
    && !modell.sicherungsunternehmen.toLowerCase().includes(String(optionen.eigenerName).toLowerCase())) {
    melden("anderes_sicherungsunternehmen");
  }
  return aus;
}
