// ============================================================
//  LE TAUX D'ÉCLAIRCISSEMENT DES SIX TEINTES TOPIC_C (commission TOPIC_C).
//
//  M6 a posé un pont de feuille, INERTE pour l'instant :
//    [data-theme=dark] .tchip i, .mi-dot {
//      background: color-mix(in oklab, var(--tc) var(--tc-aufhellung), white) }
//  avec `--tc-aufhellung: 55%` au :root, valeur PROVISOIRE qui attend cette
//  mesure. Le taux vit à un seul endroit, donc il n'y a qu'UN chiffre à donner.
//
//  CE QUE JE CALCULE, et pourquoi en OKLab. `color-mix(in oklab, C p%, white)`
//  n'est PAS un mélange sRGB : il passe par l'espace OKLab, où l'interpolation
//  préserve la teinte perçue. Mélanger en sRGB donnerait un autre résultat et
//  une autre réponse. L'implémentation suit la définition d'OKLab (Björn
//  Ottosson) : sRGB → linéaire → LMS → cube root → Lab, interpolation linéaire
//  dans Lab, puis le retour. Un pourcentage p dans `color-mix(in oklab, C p%,
//  white)` donne à C le poids p et à blanc le poids 1-p.
//
//  LES SEUILS DE LA MAISON : un point de donnée est un élément NON TEXTUEL,
//  donc 3:1 contre le fond peint. Le texte serait à 4,5 — je mesure les deux et
//  je le dis, mais c'est 3:1 qui décide ici (le marqueur ne porte pas de texte).
//
//  LA CONTRAINTE DE SENS, qui est la vraie difficulté : les six doivent rester
//  DISTINGUABLES entre elles. Un taux trop bas les laisse sous le seuil, un
//  taux trop haut les délave toutes vers le blanc et le sens se perd. Je rends
//  donc le plus PETIT taux qui met les six au-dessus de 3:1, et je mesure ce
//  qu'il reste de distance entre elles.
//
//   node scripts/v10/lauf4/harmonie/tc-aufhellung.mjs
// ============================================================

// Les six teintes, lues dans src/lib/roles.js:1008 (TOPIC_C).
const TEINTES = {
  allgemein: "#31598A",
  problem: "#8B1E1E",
  lohn: "#8F7434",
  kraftstoff: "#B45A1B",
  material: "#5B3E7A",
  ln: "#2F6B33",
};

// Les fonds FINAUX d'aujourd'hui, lus dans la feuille :
//   styles.js:1458  [data-theme=dark] .tchip{background:#1B222D}  ← le chip sombre
//   styles.js:1357  .tchip{background:#fff}                       ← le chip clair
// Le marqueur `.mi-dot` se lit sur le fond de la liste, qui est le même #1B222D
// en sombre (112 occurrences de ce ton dans la feuille sombre).
const FONDS = { "sombre (#1B222D)": "#1B222D", "clair (#FFFFFF)": "#FFFFFF" };

const SEUIL_NON_TEXTE = 3;
const SEUIL_TEXTE = 4.5;

// ---------- sRGB ----------
const hex = (h) => { const s = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); };
const versHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

// ---------- OKLab (Ottosson) ----------
const versOklab = ([r, g, b]) => {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const depuisOklab = ([L, a, bb]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * bb) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * bb) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * bb) ** 3;
  return [
    delin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    delin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    delin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};
/** `color-mix(in oklab, teinte p%, white)` : poids p a la teinte, 1-p au blanc. */
const melange = (teinteHex, p) => {
  const A = versOklab(hex(teinteHex)), B = versOklab([1, 1, 1]);
  const t = p / 100;
  return versHex(depuisOklab([0, 1, 2].map((i) => A[i] * t + B[i] * (1 - t))));
};

// ---------- contraste WCAG ----------
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const arr = (x) => Math.round(x * 100) / 100;

/** La distance perçue entre deux couleurs, dans OKLab : c'est elle qui dit si
 *  les six restent reconnaissables entre elles. */
const distance = (h1, h2) => {
  const A = versOklab(hex(h1)), B = versOklab(hex(h2));
  return Math.sqrt((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2);
};

const noms = Object.keys(TEINTES);
const mesurer = (p, fondHex) => noms.map((n) => {
  const m = melange(TEINTES[n], p);
  return { nom: n, teinte: TEINTES[n], melange: m, ratio: arr(ratio(m, fondHex)) };
});
const distanceMin = (p) => {
  let min = Infinity, paire = null;
  for (let i = 0; i < noms.length; i++) for (let j = i + 1; j < noms.length; j++) {
    const d = distance(melange(TEINTES[noms[i]], p), melange(TEINTES[noms[j]], p));
    if (d < min) { min = d; paire = [noms[i], noms[j]]; }
  }
  return { min: Math.round(min * 1000) / 1000, paire };
};

console.log("### LE TAUX --tc-aufhellung · six teintes TOPIC_C · color-mix(in oklab, C p%, white)\n");

// 1. Le provisoire de M6 : 55 %.
for (const [nomFond, fond] of Object.entries(FONDS)) {
  console.log(`-- 55 % (le provisoire), fond ${nomFond} --`);
  for (const r of mesurer(55, fond)) {
    const ok = r.ratio >= SEUIL_NON_TEXTE;
    console.log(`   ${ok ? "✔" : "✗"} ${r.nom.padEnd(11)} ${r.teinte} → ${r.melange}  ratio ${String(r.ratio).padEnd(5)} (seuil ${SEUIL_NON_TEXTE})`);
  }
  const sous = mesurer(55, fond).filter((r) => r.ratio < SEUIL_NON_TEXTE);
  console.log(`   ${sous.length ? "SOUS LE SEUIL : " + sous.map((r) => r.nom + " " + r.ratio).join(", ") : "les six passent"}\n`);
}

// 2. Le plus PETIT taux qui met les six au-dessus de 3:1 en sombre, par pas de 1 %.
// LE SENS DE LA RECHERCHE COMPTE. `p` est le poids de la TEINTE : p=100 la
// laisse nue, p=0 la remplace par du blanc. Sur un fond sombre, plus p baisse,
// plus le contraste MONTE. Le taux juste est donc le PLUS GRAND p qui met les
// six au-dessus du seuil : c'est celui qui éclaircit le moins, donc qui garde
// le plus de teinte, donc le plus de sens. Ma première boucle descendait de 100
// en s'arrêtant au premier échec, et comme les teintes nues (p=100) échouent
// par définition — c'est le défaut qu'on répare — elle ne trouvait rien.
let juste = null;
for (let p = 100; p >= 0; p -= 1) {
  const m = mesurer(p, FONDS["sombre (#1B222D)"]);
  if (m.every((r) => r.ratio >= SEUIL_NON_TEXTE)) { juste = p; break; }
}
console.log(`-- LE PLUS PETIT TAUX qui met les six au-dessus de ${SEUIL_NON_TEXTE}:1 sur #1B222D --`);
if (juste == null) {
  console.log("   AUCUN taux entre 0 et 100 % n'y parvient : le melange avec du blanc ne suffit pas.");
} else {
  console.log(`   ${juste} %`);
  for (const r of mesurer(juste, FONDS["sombre (#1B222D)"])) console.log(`     ${r.nom.padEnd(11)} ${r.teinte} → ${r.melange}  ratio ${r.ratio}`);
  const d0 = distanceMin(100), dJ = distanceMin(juste);
  console.log(`   distinguables : la paire la plus proche passe de ${d0.min} (teintes nues, ${d0.paire.join("/")}) a ${dJ.min} (${dJ.paire.join("/")}) dans OKLab`);
  const clair = mesurer(juste, FONDS["clair (#FFFFFF)"]);
  const sousClair = clair.filter((r) => r.ratio < SEUIL_NON_TEXTE);
  console.log(`   et EN CLAIR a ce taux : ${sousClair.length ? "ATTENTION, sous le seuil : " + sousClair.map((r) => r.nom + " " + r.ratio).join(", ") : "les six passent aussi"}`);
  console.log(`   (le pont ne vit que sous [data-theme=dark], donc le clair garde ses teintes nues : ${mesurer(100, FONDS["clair (#FFFFFF)"]).filter((r) => r.ratio < SEUIL_NON_TEXTE).length} des six sous le seuil en clair, inchange)`);
}
