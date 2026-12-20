// ============================================================
//  TAGESBERICHT · LE FORMAT DU TEXTE RICHE (lot A11, 24.11.2026, ordre du propriétaire :
//  « beaucoup d'espace pour écrire, des paragraphes, souligner, des feutres »).
//
//  Le serveur garde du TEXTE, jamais du HTML. La mise en forme est une petite syntaxe de
//  marques, lue ici et rendue par components/TextAnzeige.jsx en éléments React (jamais de
//  HTML injecté) : un « <script> » tapé reste du texte, partout.
//
//  LA SYNTAXE (contrat §2 bis, docs/tagesbericht/VERTRAG-STUFE-A.md) :
//   · paragraphe        une ligne vide (ou de blancs) sépare deux paragraphes ;
//   · retour à la ligne  un saut simple reste un saut dans le paragraphe ;
//   · **fett**  //kursiv//  __unterstrichen__
//   · Textmarker        ==gelb==  =g=grün=g=  =b=blau=b=  =r=rosa=r=
//   · listes (en début de ligne, suivies d'une espace) : « - » puce (Spiegelstrich),
//     « 1. » numérotée (le numéro tapé est gardé), « [ ] » point ouvert, « [x] » fait.
//  Une marque ne compte que si elle « tient » : l'ouvrante n'est pas collée à une lettre ou un
//  chiffre avant elle et elle est suivie d'un non-blanc ; la fermante suit un non-blanc et n'est
//  pas suivie d'une lettre ou d'un chiffre ; entre les deux, au moins un caractère. Sinon les
//  signes restent du texte tels quels (« 5 * 3 », « a == b », « https://… », « datei__v2 »).
//  Une étoile simple n'est jamais une marque : un texte nu écrit avant se lit comme avant.
//
//  Fonctions (pures, sans React) :
//   · parse(text) → [bloc]  bloc = { typ:"absatz", zeilen:[[inline]] }
//                               | { typ:"liste", art:"punkt"|"nummer"|"check", punkte:[{ nr, erledigt, inhalt:[inline] }] }
//                           inline = "texte" | { art:"fett"|"kursiv"|"unterstrichen"|"marker", farbe?, kinder:[inline] }
//   · reinText(text)  le texte sans les marques en ligne (préfixes de liste et sauts gardés tels quels)
//   · istLeer(text)   true s'il n'y a que des blancs, des marques et des préfixes de liste
//   · hatFormat(text) true dès qu'une marque tient ou qu'une liste existe
//   · laenge(text) (ce que compte le serveur) · nutzLaenge(text) (= reinText(text).length)
//   · aktiveArten(text, a, b) → Set des formats actifs à la sélection (pour aria-pressed)
//   · umschliessen(text, a, b, art, { max }) → { text, selStart, selEnd } (bascule : re-cliquer retire)
//   · zeilePraefix(text, a, b, art, { max }) → idem pour "punkt" | "nummer" | "check" (bascule)
//   · absatz(text, a, b, { max }) · zeilenUmbruch(text, a, b, { max }) (Entrée dans une liste, ou null)
//   · einfuegen(text, a, b, roh, { max }) : le collage, en texte nu normalisé
// ============================================================

/** Les marques en ligne. `art` est la clé de l'API (umschliessen, aktiveArten). */
export const MARKEN = Object.freeze([
  { art: "fett", typ: "fett", auf: "**" },
  { art: "kursiv", typ: "kursiv", auf: "//" },
  { art: "unterstrichen", typ: "unterstrichen", auf: "__" },
  { art: "gelb", typ: "marker", farbe: "gelb", auf: "==" },
  { art: "gruen", typ: "marker", farbe: "gruen", auf: "=g=" },
  { art: "blau", typ: "marker", farbe: "blau", auf: "=b=" },
  { art: "rosa", typ: "marker", farbe: "rosa", auf: "=r=" },
]);
/** Les quatre teintes du Textmarker, dans l'ordre de la palette. */
export const MARKER_FARBEN = Object.freeze(["gelb", "gruen", "blau", "rosa"]);
const MARKE_VON = Object.fromEntries(MARKEN.map((m) => [m.art, m]));
const istMarker = (art) => MARKE_VON[art] && MARKE_VON[art].typ === "marker";

const WORT = /[\p{L}\p{N}]/u;
const BLANK = /\s/;
const wort = (ch) => ch != null && ch !== "" && WORT.test(ch);
const blank = (ch) => ch == null || ch === "" || BLANK.test(ch);
const s = (t) => (t == null ? "" : String(t));

function oeffnetBei(z, i, m) {
  if (!z.startsWith(m.auf, i)) return false;
  if (i > 0 && (wort(z[i - 1]) || (m.auf === "//" && z[i - 1] === ":"))) return false;   // https://… n'ouvre rien
  const nach = z[i + m.auf.length];
  return nach !== undefined && !blank(nach);
}
function schliesstBei(z, j, m) {
  if (!z.startsWith(m.auf, j)) return false;
  if (j === 0 || blank(z[j - 1])) return false;
  return !wort(z[j + m.auf.length]);
}

/** Le texte en ligne d'une ligne → nœuds, chacun avec ses positions (absolues : + basis). */
function zeileInline(z, basis = 0, von = 0, bis = z.length) {
  const raus = [];
  let txt = "";
  let i = von;
  const flush = () => { if (txt) { raus.push(txt); txt = ""; } };
  while (i < bis) {
    let treffer = null;
    if (z[i] === "*" || z[i] === "/" || z[i] === "_" || z[i] === "=") {
      for (const m of MARKEN) {
        if (!oeffnetBei(z, i, m)) continue;
        const L = m.auf.length;
        for (let j = i + L + 1; j + L <= bis; j++) {
          if (schliesstBei(z, j, m)) { treffer = { m, j }; break; }
        }
        if (treffer) break;
      }
    }
    if (!treffer) { txt += z[i]; i++; continue; }
    flush();
    const { m, j } = treffer;
    const L = m.auf.length;
    const knoten = { art: m.typ, kinder: zeileInline(z, basis, i + L, j), start: basis + i, innen: basis + i + L, innenEnde: basis + j, ende: basis + j + L, marke: m.art };
    if (m.farbe) knoten.farbe = m.farbe;
    raus.push(knoten);
    i = j + L;
  }
  flush();
  return raus;
}

const LISTE = /^([ \t]{0,3})(?:(-)|(\d{1,4})\.|\[( |x|X)\])[ \t]/;
/** Une ligne : son préfixe de liste (ou rien) et le début de son contenu. */
function zeileLesen(zeile) {
  const m = LISTE.exec(zeile);
  if (!m) return { art: null, praefix: "", inhalt: 0 };
  const art = m[2] ? "punkt" : m[3] ? "nummer" : "check";
  return { art, praefix: m[0], inhalt: m[0].length, nr: m[3] ? Number(m[3]) : null, erledigt: m[4] ? m[4] !== " " : false, einzug: m[1] };
}

/** Les lignes du texte avec leur position de départ. */
function zeilen(text) {
  const t = s(text);
  const raus = [];
  let pos = 0;
  for (const z of t.split("\n")) { raus.push({ z, pos }); pos += z.length + 1; }
  return raus;
}

/** Sans les positions : la forme publique de l'arbre. */
function nackt(knoten) {
  return knoten.map((k) => (typeof k === "string" ? k : { art: k.art, ...(k.farbe ? { farbe: k.farbe } : {}), kinder: nackt(k.kinder) }));
}

/** Le texte → blocs (paragraphes et listes). Un texte vide → []. */
export function parse(text) {
  const bloecke = [];
  let akt = null;
  for (const { z } of zeilen(text)) {
    if (z.trim() === "") { akt = null; continue; }
    const l = zeileLesen(z);
    if (l.art) {
      if (!akt || akt.typ !== "liste" || akt.art !== l.art) { akt = { typ: "liste", art: l.art, punkte: [] }; bloecke.push(akt); }
      akt.punkte.push({ nr: l.nr, erledigt: l.erledigt, inhalt: nackt(zeileInline(z, 0, l.inhalt)) });
    } else {
      if (!akt || akt.typ !== "absatz") { akt = { typ: "absatz", zeilen: [] }; bloecke.push(akt); }
      akt.zeilen.push(nackt(zeileInline(z)));
    }
  }
  return bloecke;
}

const flach = (knoten) => knoten.map((k) => (typeof k === "string" ? k : flach(k.kinder))).join("");

/** Le texte nu : les marques en ligne retirées, tout le reste (sauts, préfixes de liste) tel quel. */
export function reinText(text) {
  return zeilen(text).map(({ z }) => { const l = zeileLesen(z); return z.slice(0, l.inhalt) + flach(zeileInline(z, 0, l.inhalt)); }).join("\n");
}

const NUR_MARKEN = /\*\*|\/\/|__|==|=[gbr]=/g;
const NUR_PRAEFIX = /^\s*(?:-|\d{1,4}\.|\[[ xX]?\])(?=\s|$)/;
/** Vide : rien que des blancs, des marques (même orphelines) et des préfixes de liste. */
export function istLeer(text) {
  return !zeilen(text).some(({ z }) => /\S/.test(z.replace(NUR_MARKEN, "").replace(NUR_PRAEFIX, "")));
}

/** Une marque qui tient, ou une liste. */
export function hatFormat(text) {
  return parse(text).some((b) => b.typ === "liste" || b.zeilen.some((z) => z.some((k) => typeof k !== "string")));
}

export const laenge = (text) => s(text).length;
export const nutzLaenge = (text) => reinText(text).length;

/** Toutes les marques qui tiennent, avec leurs positions absolues (récursif). */
function spannen(text) {
  const raus = [];
  const geh = (knoten) => { for (const k of knoten) if (typeof k !== "string") { raus.push(k); geh(k.kinder); } };
  for (const { z, pos } of zeilen(text)) { const l = zeileLesen(z); geh(zeileInline(z, pos, l.inhalt)); }
  return raus;
}

/** La marque de cette famille qui contient la sélection (la plus intérieure), ou null. */
function umgebend(alle, a, b, familie) {
  let best = null;
  for (const k of alle) {
    if (familie === "marker" ? k.art !== "marker" : k.marke !== familie) continue;
    const drin = (k.innen <= a && b <= k.innenEnde) || (k.start <= a && a <= k.innen && k.innenEnde <= b && b <= k.ende);
    if (drin && (!best || k.start >= best.start)) best = k;
  }
  return best;
}

/** Les formats actifs à la sélection : marques et liste de la ligne du curseur. */
export function aktiveArten(text, a, b = a) {
  const t = s(text);
  [a, b] = ordnen(t, a, b);
  const raus = new Set();
  const alle = spannen(t);
  for (const fam of ["fett", "kursiv", "unterstrichen"]) if (umgebend(alle, a, b, fam)) raus.add(fam);
  const mk = umgebend(alle, a, b, "marker");
  if (mk) raus.add(mk.farbe);
  const start = t.lastIndexOf("\n", a - 1) + 1;
  const ende = t.indexOf("\n", a);
  const l = zeileLesen(t.slice(start, ende < 0 ? t.length : ende));
  if (l.art) raus.add(l.art);
  return raus;
}

function ordnen(t, a, b) {
  let x = Number.isFinite(a) ? Math.max(0, Math.min(t.length, a)) : t.length;
  let y = Number.isFinite(b) ? Math.max(0, Math.min(t.length, b)) : x;
  if (y < x) [x, y] = [y, x];
  return [x, y];
}

/** Applique des remplacements { pos, del, ins, seite } (positions d'origine) et déplace la sélection. */
function anwenden(t, edits, a, b, max) {
  const neuLaenge = t.length + edits.reduce((n, e) => n + e.ins.length - e.del, 0);
  if (Number.isFinite(max) && neuLaenge > max && neuLaenge > t.length) return { text: t, selStart: a, selEnd: b, abgelehnt: true };
  const sortiert = [...edits].sort((x, y) => y.pos - x.pos || (x.seite === "zu" ? -1 : 1));
  let out = t;
  for (const e of sortiert) out = out.slice(0, e.pos) + e.ins + out.slice(e.pos + e.del);
  const map = (p) => {
    let d = 0;
    for (const e of edits) {
      if (e.del > 0) {
        if (p >= e.pos + e.del) d += e.ins.length - e.del;
        else if (p > e.pos || (p === e.pos && e.seite === "auf")) d += e.pos + (e.seite === "auf" ? e.ins.length : 0) - p;
      } else if (p > e.pos || (p === e.pos && e.seite === "auf")) d += e.ins.length;
    }
    return p + d;
  };
  return { text: out, selStart: map(a), selEnd: Math.max(map(a), map(b)) };
}

/** Les morceaux de la sélection, ligne par ligne, sans blancs ni préfixe de liste aux bords. */
function stuecke(t, a, b) {
  const raus = [];
  for (const { z, pos } of zeilen(t)) {
    const zEnde = pos + z.length;
    if (zEnde < a || pos > b) continue;
    let x = Math.max(a, pos), y = Math.min(b, zEnde);
    const inhalt = pos + zeileLesen(z).inhalt;
    if (x < inhalt && y > inhalt) x = inhalt;
    while (x < y && blank(t[x])) x++;
    while (y > x && blank(t[y - 1])) y--;
    if (y > x) raus.push([x, y]);
  }
  return raus;
}

/** Mettre en forme la sélection, ou retirer la forme si elle y est déjà (bascule).
 *  Sans sélection : dans un mot, le mot entier ; sinon une paire vide, le curseur au milieu. */
export function umschliessen(text, a, b, art, { max = Infinity } = {}) {
  const t = s(text);
  const m = MARKE_VON[art];
  [a, b] = ordnen(t, a, b);
  if (!m) return { text: t, selStart: a, selEnd: b };
  const familie = istMarker(art) ? "marker" : art;
  const L0 = m.auf.length;
  if (a === b && a >= L0 && t.slice(a - L0, a) === m.auf && t.slice(a, a + L0) === m.auf) {   // la paire vide : re-cliquer la retire
    return anwenden(t, [{ pos: a - L0, del: L0, ins: "", seite: "auf" }, { pos: a, del: L0, ins: "", seite: "zu" }], a, b, max);
  }
  const alle = spannen(t);
  if (a === b && wort(t[a - 1]) && wort(t[a]) && !umgebend(alle, a, b, familie)) {
    let x = a, y = a;
    while (x > 0 && wort(t[x - 1])) x--;
    while (y < t.length && wort(t[y])) y++;
    const r = umschliessen(t, x, y, art, { max });
    return r.abgelehnt ? { ...r, selStart: a, selEnd: a } : { ...r, selStart: a + m.auf.length, selEnd: a + m.auf.length };
  }
  const teile = a === b ? [[a, a]] : stuecke(t, a, b);
  if (!teile.length) return { text: t, selStart: a, selEnd: b };
  const gefunden = teile.map(([x, y]) => umgebend(alle, x, y, familie));
  const edits = [];
  const weg = (k) => { const L = k.innen - k.start; edits.push({ pos: k.start, del: L, ins: "", seite: "auf" }, { pos: k.innenEnde, del: L, ins: "", seite: "zu" }); };
  if (gefunden.every(Boolean)) {
    const einzeln = [...new Set(gefunden)];
    for (const k of einzeln) {
      if (k.marke === art) weg(k);
      else {   // une autre teinte : on change de feutre
        const L = k.innen - k.start;
        edits.push({ pos: k.start, del: L, ins: m.auf, seite: "auf" }, { pos: k.innenEnde, del: L, ins: m.auf, seite: "zu" });
      }
    }
  } else {
    teile.forEach(([x, y], n) => {
      if (gefunden[n]) return;
      edits.push({ pos: x, del: 0, ins: m.auf, seite: "auf" }, { pos: y, del: 0, ins: m.auf, seite: "zu" });
    });
  }
  return anwenden(t, edits, a, b, max);
}

/** Les lignes touchées par la sélection : [{ start, z }]. */
function beruehrteZeilen(t, a, b) {
  const bis = b > a && t[b - 1] === "\n" ? b - 1 : b;
  return zeilen(t).filter(({ z, pos }) => pos + z.length >= a && pos <= bis);
}

/** Puce, numéro ou case en tête des lignes touchées ; retirés si toutes les portent déjà. */
export function zeilePraefix(text, a, b, art, { max = Infinity } = {}) {
  const t = s(text);
  [a, b] = ordnen(t, a, b);
  if (!["punkt", "nummer", "check"].includes(art)) return { text: t, selStart: a, selEnd: b };
  let liste = beruehrteZeilen(t, a, b);
  if (liste.length > 1) liste = liste.filter(({ z }) => z.trim() !== "");
  if (!liste.length) return { text: t, selStart: a, selEnd: b };
  const gelesen = liste.map(({ z, pos }) => ({ pos, l: zeileLesen(z) }));
  const alleSchon = gelesen.every(({ l }) => l.art === art);
  // une numérotation continue celle de la ligne juste au-dessus
  let nr = 1;
  const vor = zeilen(t).filter(({ pos }) => pos < liste[0].pos).pop();
  if (vor) { const lv = zeileLesen(vor.z); if (lv.art === "nummer") nr = lv.nr + 1; }
  const edits = gelesen.map(({ pos, l }) => {
    let ins = "";
    if (!alleSchon) ins = (l.einzug || "") + (art === "punkt" ? "- " : art === "nummer" ? `${nr++}. ` : l.art === "check" && l.erledigt ? "[x] " : "[ ] ");
    return { pos, del: l.inhalt, ins, seite: "auf" };
  });
  return anwenden(t, edits, a, b, max);
}

/** Un nouveau paragraphe au curseur : exactement une ligne vide. */
export function absatz(text, a, b, { max = Infinity } = {}) {
  const t = s(text);
  [a, b] = ordnen(t, a, b);
  const vor = t.slice(0, a).replace(/[ \t]+$/, "");
  const ins = a === 0 || vor === "" ? "" : vor.endsWith("\n\n") ? "" : vor.endsWith("\n") ? "\n" : "\n\n";
  const r = anwenden(t, [{ pos: vor.length, del: b - vor.length, ins, seite: "auf" }], vor.length, vor.length, max);
  return r.abgelehnt ? { ...r, selStart: a, selEnd: b } : { ...r, selStart: vor.length + ins.length, selEnd: vor.length + ins.length };
}

/** Entrée dans un point de liste : le point suivant ; Entrée sur un point vide : fin de la liste.
 *  Hors liste (ou avec une sélection) : null — le navigateur fait son saut de ligne. */
export function zeilenUmbruch(text, a, b, { max = Infinity } = {}) {
  const t = s(text);
  [a, b] = ordnen(t, a, b);
  if (a !== b) return null;
  const start = t.lastIndexOf("\n", a - 1) + 1;
  const endeRoh = t.indexOf("\n", a);
  const ende = endeRoh < 0 ? t.length : endeRoh;
  const z = t.slice(start, ende);
  const l = zeileLesen(z);
  if (!l.art || a < start + l.inhalt) return null;
  if (z.slice(l.inhalt).trim() === "") {
    return anwenden(t, [{ pos: start, del: z.length, ins: "", seite: "auf" }], a, b, max);
  }
  const naechster = l.einzug + (l.art === "punkt" ? "- " : l.art === "nummer" ? `${l.nr + 1}. ` : "[ ] ");
  const r = anwenden(t, [{ pos: a, del: 0, ins: "\n" + naechster, seite: "auf" }], a, a, max);
  return r.abgelehnt ? null : r;
}

/** Les classes de caractères du collage, écrites par leurs codes (aucun invisible dans la source). */
const zeichen = (...codes) => codes.map((c) => (Array.isArray(c) ? String.fromCharCode(c[0]) + "-" + String.fromCharCode(c[1]) : String.fromCharCode(c))).join("");
const ZEILENTRENNER = new RegExp("[" + zeichen(0x2028, 0x2029) + "]", "g");
const HARTE_LEERE = new RegExp("[" + zeichen(0xa0, 0x202f) + "]", "g");
const UNSICHTBAR = new RegExp("[" + zeichen([0x200b, 0x200d], 0x2060, 0xfeff) + "]", "g");
const STEUER = new RegExp("[" + zeichen([0, 8], 11, 12, [14, 31], 127) + "]", "g");
const FREMDE_PUNKTE = new RegExp("^[ \\t]*[" + zeichen(0x2022, 0xb7, 0x25aa, 0x25e6, 0x2023, 0x2043, 0xf0b7, 0xf0a7) + "][ \\t]+", "gm");

/** Un texte collé, en texte nu : sauts normalisés, caractères invisibles retirés, puces de
 *  traitement de texte ramenées à « - », au plus une ligne vide entre deux paragraphes. */
export function eingefuegterText(roh) {
  return s(roh)
    .replace(/\r\n?/g, "\n")
    .replace(ZEILENTRENNER, "\n")
    .replace(HARTE_LEERE, " ")
    .replace(UNSICHTBAR, "")
    .replace(STEUER, "")
    .replace(FREMDE_PUNKTE, "- ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** Coller : le texte nu remplace la sélection, coupé à la limite ; le curseur après lui. */
export function einfuegen(text, a, b, roh, { max = Infinity } = {}) {
  const t = s(text);
  [a, b] = ordnen(t, a, b);
  let ein = eingefuegterText(roh);
  if (Number.isFinite(max)) ein = ein.slice(0, Math.max(0, max - (t.length - (b - a))));
  const neu = t.slice(0, a) + ein + t.slice(b);
  return { text: neu, selStart: a + ein.length, selEnd: a + ein.length, gekuerzt: ein.length < eingefuegterText(roh).length };
}
