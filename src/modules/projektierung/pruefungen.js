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
import { STANDARD, entscheidung } from "./regeln.js";
import { PARAMETER } from "./regelwerk.js";

export function pruefen(modell, optionen = {}) {
  const aus = [];
  const melden = (code, mehr = {}) => aus.push({ code, ...mehr });
  const werte = optionen.werte || {};
  const pegel = werte.warnsignalpegelDbA ?? optionen.warnsignalpegelDbA ?? STANDARD.warnsignalpegelDbA;
  // Au-delà, le signal ne dépasse plus le bruit de la réserve exigée (3 dB).
  const reserve = werte.warnsignalUeberStoerschallDb ?? PARAMETER.warnsignalUeberStoerschallDb.wert;
  const gewarnt = (g) => entscheidung(g.art, g.massnahme, g.unter).warnung === true;
  const warn = modell.gleise.filter(gewarnt);

  for (const g of modell.gleise) {
    const k = `${g.art}${g.nr}`;
    if (gewarnt(g) && g.fahrten === false) melden("warnung_ohne_fahrten", { gleis: k });
    if (g.vArbeitKmh != null && g.vZulKmh != null && g.vArbeitKmh > g.vZulKmh) {
      melden("geschwindigkeit_ueber_vzul", { gleis: k, vArbeitKmh: g.vArbeitKmh, vZulKmh: g.vZulKmh });
    }
    if (gewarnt(g) && g.gelegentlich && g.gelegentlich.erhoehungSicherheitsfrist && g.raeumzeitS == null) {
      melden("erhoehung_sicherheitsfrist_angekreuzt", { gleis: k });
    }
  }

  if (warn.length) {
    // La Räumzeit annoncée n'entre pas dans la Frist d'une voie voisine : le dire.
    const nglOhneRaeumzeit = warn.some((g) => g.art === "ngl" && g.raeumzeitS == null && !(werte.raeumzeitNglS > 0));
    for (const a of modell.abschnitte1) {
      if (nglOhneRaeumzeit && a.raeumzeitS != null && a.raeumzeitS > 0) melden("raeumzeit_nicht_in_frist", { raeumzeitS: a.raeumzeitS });
      if (a.art === "wandernd" && a.laengeM == null) melden("laenge_wandernd_fehlt");
      for (const m of a.maschinen || []) {
        if (m.dbA > pegel - reserve) {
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
