// ============================================================
//  Planspiel 1215 · V19 — un petit remplaçant de three.js.
//  Le nouveau dessin est en 2D (SVG) : il n'affiche plus la ville 3D. Mais les couches du relevé (stadt/schicht-*.js) gardent
//  leurs réponses (info, bezug, warum, verlauf, undWenn) et rangent leurs identifiants avec ZS.platz(id, x, y, z).
//  Ce fichier leur donne juste de quoi ranger un point : aucun rendu, aucune bibliothèque chargée de l'extérieur.
//  PL_DREI.fremd compte tout autre appel à THREE (le banc vérifie qu'il reste à 0).
// ============================================================
window.PL_DREI = { fremd: 0, namen: {} };
window.THREE = (() => {
  class V3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; this.isVector3 = true; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    clone() { return new V3(this.x, this.y, this.z); }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
    lerp(v, a) { this.x += (v.x - this.x) * a; this.y += (v.y - this.y) * a; this.z += (v.z - this.z) * a; return this; }
    lerpVectors(a, b, t) { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = a.z + (b.z - a.z) * t; return this; }
    length() { return Math.hypot(this.x, this.y, this.z); }
    distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
    normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
    setX(v) { this.x = v; return this; } setY(v) { this.y = v; return this; } setZ(v) { this.z = v; return this; }
    addVectors(a, b) { this.x = a.x + b.x; this.y = a.y + b.y; this.z = a.z + b.z; return this; }
    subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
    multiply(v) { this.x *= v.x; this.y *= v.y; this.z *= v.z; return this; } divideScalar(s) { return this.multiplyScalar(1 / s); } negate() { return this.multiplyScalar(-1); }
    dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; } equals(v) { return this.x === v.x && this.y === v.y && this.z === v.z; }
    cross(v) { const x = this.y * v.z - this.z * v.y, y = this.z * v.x - this.x * v.z, z = this.x * v.y - this.y * v.x; return this.set(x, y, z); }
    toArray() { return [this.x, this.y, this.z]; } fromArray(a) { return this.set(a[0], a[1], a[2]); } lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; }
  }
  // tout le reste : un objet muet qui accepte tout (jamais appelé par le nouveau dessin ; compté s'il l'est)
  const stumm = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : stumm), apply: () => stumm, construct: () => stumm });
  return new Proxy({ Vector3: V3 }, { get: (t, k) => { if (k in t) return t[k]; if (typeof k === "string") { window.PL_DREI.fremd += 1; window.PL_DREI.namen[k] = (window.PL_DREI.namen[k] || 0) + 1; } return stumm; } });
})();
