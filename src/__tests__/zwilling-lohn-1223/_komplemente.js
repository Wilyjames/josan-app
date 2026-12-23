// ============================================================
//  Z1 · « Zwilling · Lohn » (23.12.2026, clé zwilling:nach_planspiel_1223, AUS) — LA LISTE FERMÉE de ses ajouts dans ZwillingModulBand.jsx, que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], ligne pour ligne, chacune trouvée EXACTEMENT une fois. Composée dans c2-parcours-1222/_komplemente.js.
// ============================================================
export const LOHN_BAND = Object.freeze([
  Object.freeze(["import { zwillingMelden } from \"./zwillingStand.js\"; import { lohnFall, useLohnStand } from \"../../zwillingZustand/lohnStand1223.js\"; import { zwillingNeuAn } from \"../../zwillingNeu/kern/schalter.js\";", "import { zwillingMelden } from \"./zwillingStand.js\";"]),
  Object.freeze(["  const [ww, setWw] = useState(!!wasWaereOffen); const lohnS = useLohnStand(), lohnF = useMemo(() => (zwillingNeuAn() ? lohnFall(view, ansichten, lohnS) : null), [view, ansichten, lohnS]);   // Z1 Zeile 201 ; Lohn : ce que le Prüfassistent a trouvé (clé zwilling:nach_planspiel_1223 ; AUS : null)", "  const [ww, setWw] = useState(!!wasWaereOffen);   // Z1 Zeile 201"]),
  Object.freeze(["  const s0 = useMemo(() => (ein ? bandStand({ profil: drole, view, welt, ansichten, jetzt, faelle, lohn: lohnF }) : null), [ein, drole, view, welt, ansichten, jetzt, faelle, lohnF]); const { s, reste } = useBandReste(ein, s0);; const prognose = useBandPrognose(ein, view, { schutz: s0 && s0.schutz, ansichten });   // Z1 C16 · Z1 Q2 ligne 83 (prévision du Vorausblick, AUS : null) : AUS → s = s0", "  const s0 = useMemo(() => (ein ? bandStand({ profil: drole, view, welt, ansichten, jetzt, faelle }) : null), [ein, drole, view, welt, ansichten, jetzt, faelle]); const { s, reste } = useBandReste(ein, s0);; const prognose = useBandPrognose(ein, view, { schutz: s0 && s0.schutz, ansichten });   // Z1 C16 · Z1 Q2 ligne 83 (prévision du Vorausblick, AUS : null) : AUS → s = s0"]),
  Object.freeze(["  const gehe = (e) => { if (typeof go === \"function\") go((e && e.sicht) || view, e && e.anker ? { anker: e.anker } : undefined); };", "  const gehe = (e) => { if (typeof go === \"function\") go(view, e && e.anker ? { anker: e.anker } : undefined); };"]),
]);
/** Le bandeau sans ces lignes : toutes ou aucune ; un mot changé reste dans le texte, et la garde tombe. */
export function ohneLohnBand(t) {
  const n = LOHN_BAND.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`ZwillingModulBand.jsx : complément du Lohn inconnu (${n.join(", ")})`);
  return LOHN_BAND.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
}
