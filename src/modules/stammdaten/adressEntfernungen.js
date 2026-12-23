// 23.12.2026 stammdaten:adress_vorschlag_1223 — après le oui : les distances d'une adresse, et la phrase qui dit la suite. Appelé par AdressVorschlaege.jsx.
const schlaf = (ms) => new Promise((ok) => setTimeout(ok, ms));
export const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Les distances de cette adresse, une par seconde. Rend { gemessen, geschaetzt, unbekannt, offen }. `T` : les outils de l'app (remplaçables au banc). */
export async function entfernungenMessen({ adresse, personen, melden = () => {}, weiter = () => true, T }) {
  let m = await T.lesen(), versuche = {}, pannen = 0; const fertig = [], b = { gemessen: 0, geschaetzt: 0, unbekannt: 0, offen: 0 };
  const welt = { mitarbeiter: personen, baustellen: [adresse] }, alle = T.fehlende(m, welt).length;
  try {
    for (let runde = 0; runde < alle * 3; runde++) {
      const offen = T.fehlende(m, welt); if (!offen.length || !weiter()) break;
      if (runde) await T.warten();
      const t = await T.takt({ matrix: m, strecken: offen, versuche, holen: T.holen, weiter, letzterAufruf: 0, jetzt: Date.now(), pauseMs: 0 }); m = t.matrix; versuche = t.versuche;
      const e = m[offen[0].schluessel]; if (e && (e.km != null || e.endgueltig === true)) { fertig.push(offen[0]); if (e.km == null) b.unbekannt++; else if (e.quelle === T.LUFTLINIE) b.geschaetzt++; else b.gemessen++; melden({ ...b, alle }); pannen = 0; } else if (++pannen >= 3) break;   // la carte ne répond pas : on s'arrête, rien n'est écrit comme « introuvable »
    }
  } finally { const paare = fertig.map((s) => ({ kriterien: { art: s.art, von: s.von, nach: s.nach }, eintrag: m[s.schluessel] })); if (paare.length) await T.schreiben(paare); }
  b.offen = T.fehlende(m, welt).length; return b;
}
/** Les outils de l’app, chargés au premier oui. */
export async function werkzeug() {
  const [L, R, H] = await Promise.all([import("../einsatzsteuerung/logic.js"), import("../einsatzsteuerung/repository.js"), import("../einsatzsteuerung/strecke-holen.js")]);
  return { lesen: () => R.distanzRepository.lesen(), schreiben: (p) => R.distanzRepository.setzenViele(p, "geo"), fehlende: L.fehlendeStrecken, takt: L.geoTakt, holen: H.holenMitQuelle, LUFTLINIE: L.DISTANZ_QUELLE.LUFTLINIE, warten: () => schlaf(L.GEO_PAUSE_MS) };
}

/** Ce que dit la ligne après le oui : la suite, pas seulement « gespeichert ». */
export function folgeSatz(s) {
  if (!s) return "";
  if (s.phase === "speichert") return "Die Adresse wird gespeichert …";
  if (s.phase === "misst") return s.stand ? `Gespeichert. Entfernungen: ${s.stand.gemessen + s.stand.geschaetzt + s.stand.unbekannt} von ${s.stand.alle} gemessen …` : "Gespeichert. Die Entfernungen werden gemessen …";
  if (s.phase === "fehler") return s.text;
  const b = s.bilanz, ohne = s.ohne ? ` ${zahl(s.ohne, "Person hat", "Personen haben")} keine Startadresse im Stammblatt.` : "";
  if (s.nurAdresse) return `Gespeichert.${s.nurAdresse === "recht" ? " Die Entfernungen misst die Disposition im Wochenplan." : " Hier ist noch niemand mit Startadresse eingeplant, deshalb gibt es keine Entfernung zu messen."}${ohne}`;
  const teile = [b.gemessen && zahl(b.gemessen, "Entfernung gemessen", "Entfernungen gemessen"), b.geschaetzt && `${b.geschaetzt} geschätzt (Luftlinie)`, b.unbekannt && `${b.unbekannt} nicht gefunden`, b.offen && `${b.offen} noch offen, weil die Karte nicht geantwortet hat`].filter(Boolean);
  return `Gespeichert. ${teile.length ? teile.join(", ") : "Alle Entfernungen waren schon bekannt"}.${ohne}`;
}
