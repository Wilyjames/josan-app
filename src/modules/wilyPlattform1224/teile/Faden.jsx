// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE DESSIN AU FIL D'OR d'une porte (Tor.jsx). Un décor : caché au lecteur d'écran, les
//  mots à côté disent la même chose. Les couleurs viennent de la feuille (stil/smart.css) : clair et sombre tombent tout seuls.
//
//  Props :
//   · bild : "drei" (un but, des plans : fils pleins) ou "wenn" (une probe : fils pointillés) ;
//   · wege : les chemins de la porte, dans l'ordre ([{ leise }]) ; `leise` = le plan de maintenant, à l'encre, sans halo.
//  Le faisceau entre à gauche (13 cheveux), passe un nœud, et s'ouvre vers un point par chemin : ces points sont à la hauteur des mots.
// ============================================================
const HAARE = [0, 1, 2, 3, 4, 5, 6], MITTE = 69, OBEN = 22, UNTEN = 116;
const z = (n) => +n.toFixed(1);

/** La hauteur du bout de chaque chemin : un seul au milieu, sinon répartis de haut en bas. */
const enden = (n) => (n < 2 ? [MITTE] : Array.from({ length: n }, (_, i) => OBEN + ((UNTEN - OBEN) * i) / (n - 1)));
const links = (d) => `M0 ${z(MITTE + d * 4.2)}C24.4 ${z(MITTE + d * 4.2)} 36 ${z(MITTE + d * 0.32)} 58 ${z(MITTE + d * 0.32)}`;
const rechts = (d, ende, weite) => `M58 ${z(MITTE + d * 0.32)}C92 ${z(MITTE + d * 0.32)} 96 ${z(ende + d * weite)} 141 ${z(ende + d * weite)}`;
const beide = (d, zug) => (d ? zug(-d) + zug(d) : zug(0));
const faden = (ende) => `M0 82C24.4 45 36 69 58 69C92 69 96 ${z(ende)} 141 ${z(ende)}`;

export default function Faden({ bild = "drei", wege = [] }) {
  const punkte = enden(wege.length).map((y, i) => ({ y, leise: !!(wege[i] && wege[i].leise) })), probe = bild === "wenn";
  const gold = punkte.filter((p) => !p.leise), heute = punkte.filter((p) => p.leise);
  return (
    <svg className="wpl-faden" viewBox="0 0 150 138" width="150" height="138" aria-hidden="true" focusable="false">
      {HAARE.map((d) => <path key={"l" + d} className="wpl-faden-h" opacity={z((1 - (0.48 + d * 0.07) ** punkte.length) * 100) / 100} d={beide(d, links)} />)}
      {HAARE.map((d) => <path key={"r" + d} className="wpl-faden-h" opacity={z((0.52 - d * 0.07) * 100) / 100} d={punkte.map((p) => beide(d, (e) => rechts(e, p.y, p.leise ? 0.7 : probe ? 1.9 : 1.25))).join("")} />)}
      {gold.length ? <path className={"wpl-faden-g" + (probe ? " wpl-faden-p" : "")} d={gold.map((p) => faden(p.y)).join("")} /> : null}
      {heute.map((p) => <path key={"n" + p.y} className="wpl-faden-n" d={faden(p.y)} />)}
      <circle className="wpl-faden-hof" cx="58" cy={MITTE} r="9" /><circle className="wpl-faden-k" cx="58" cy={MITTE} r="3.6" />
      {gold.map((p) => <circle key={"h" + p.y} className="wpl-faden-hof" cx="141" cy={z(p.y)} r="8" />)}
      {punkte.map((p) => <circle key={"k" + p.y} className={p.leise ? "wpl-faden-kn" : "wpl-faden-k"} cx="141" cy={z(p.y)} r="3.2" />)}
    </svg>
  );
}
