// ============================================================
//  08.11.2026 · LAUF 4 · B3 — « MEINE WOCHE · KRAFTSTOFF », la PARTIE PURE.
//  Une ligne `z` (zeileDesMitarbeiters) devient les cinq cases de la maquette v22
//  (Schätzung, Ausgezahlt Schicht, Ausgezahlt ohne Auto, Außerhalb des Plans, Rest).
//  Aucune lecture, aucun SQL : TankMa et VerbrauchMeineWoche lisent la MÊME ligne
//  (hook useMeineWoche) et les chiffres sont ceux de `z`, jamais recalculés.
// ============================================================
import { euro } from "../../lib/format.js";

const zahl = (n) => (Number.isFinite(+n) ? (Math.round(+n * 10) / 10).toString().replace(".", ",") : "0");

/** `[{ key, label, wert, sub, neg }]` — les cinq cases ; `z` null = pas de ligne. `ungewiss` : la lecture des demandes est tombée ou en route → un 0 n'est pas un 0 payé. */
export function meineWocheKacheln(z, { ungewiss = false } = {}) {
  if (!z) return [];
  const s = z.schaetzung || {};
  const schaetzWert = !s.fahrten ? "—" : (!s.vollstaendig && s.offen >= s.fahrten) ? "—" : euro(s.eur);
  const schaetzSub = !s.fahrten ? "keine Fahrt im Plan"
    : (!s.vollstaendig && s.offen >= s.fahrten) ? `${s.offen} × nicht berechnet`
      : `${s.fahrten} ${s.fahrten === 1 ? "Fahrt" : "Fahrten"} mit Auto · ${zahl(s.km)} km` + (s.vollstaendig ? "" : ` · ${s.offen} × nicht berechnet`);
  const ohneBeleg = (z.restOhneBeleg || []).length;
  const geld = (n) => (ungewiss && !+n ? "–" : euro(n || 0)), nichts = ungewiss ? "nicht gelesen" : "noch nichts ausgezahlt";   // MA-3 24.12 (S9)
  return [
    { key: "schaetz", label: "Schätzung", wert: schaetzWert, sub: schaetzSub, neg: false },
    { key: "ausg", label: "Ausgezahlt (Schicht)", wert: geld(z.ausgezahlt), sub: +z.ausgezahlt > 0 ? "ausgezahlt" : nichts, neg: false },
    { key: "ohne", label: "Ausgezahlt (ohne Auto)", wert: geld(z.ohneAuto), sub: "Schicht ohne „Du fährst“", neg: false },
    { key: "auss", label: "Außerhalb des Plans", wert: geld(z.ausserhalb && z.ausserhalb.summe), sub: "Besonderheiten", neg: false },
    { key: "rest", label: "Rest", wert: z.rest == null ? "—" : geld(z.rest),
      sub: ohneBeleg ? `${ohneBeleg} × Tankbeleg fehlt` : (+z.ausgezahlt > 0 ? "Ausgezahlt − Tankbeleg" : nichts), neg: z.rest != null && z.rest < 0 },
  ];
}

/** « KW 46 » depuis l'étiquette de semaine du plan (« 02.11-08.11.26 » ou « KW46-2026 »). */
export function kwLabel(tag) {
  const t = String(tag || "");
  let m = /^KW(\d{1,2})-\d{4}$/.exec(t);
  if (m) return "KW " + +m[1];
  m = /^(\d{2})\.(\d{2})-\d{2}\.(\d{2})\.(\d{2})$/.exec(t);
  if (!m) return "";
  // BA-05 / K-02 (M2.audit-flotte) : l'année de l'étiquette est celle du DIMANCHE ; un lundi de décembre
  // devant un dimanche de janvier appartient à l'année d'avant (« 28.12-03.01.27 » = lundi 28.12.2026).
  const jahrMo = 2000 + +m[4] - (+m[2] > +m[3] ? 1 : 0);
  const d = new Date(Date.UTC(jahrMo, +m[2] - 1, +m[1]));
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const y = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return "KW " + (1 + Math.round(((d - y) / 864e5 - 3 + ((y.getUTCDay() + 6) % 7)) / 7));
}
