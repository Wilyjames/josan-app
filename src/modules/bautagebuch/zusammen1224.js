// MA-3 · 24.12.2026 (F2) — EIN BAUTAGEBUCH, ZWEI GERÄTE. Le serveur tient UNE entrée par Baustelle et par jour et remplace
//  champ par champ : la feuille d'un appareil resté sans réseau, partie plus tard, effaçait le texte et les photos écrits
//  entre-temps sur l'autre. Avant l'envoi, on relit l'entrée et on réunit les deux.
//  Pur, sans import. `basis` = ce que la feuille montrait à l'ouverture ; `meins` = la feuille envoyée ; `dort` = le serveur.
const LISTEN = Object.freeze({ behinderungen: "id", maengel: "id", fotos: "id", personal: "name" });
const FELDER = Object.freeze({ behinderungen: ["art", "text"], maengel: ["text"], fotos: ["datei"], personal: ["funktion"] });
const ZWEIT = "-g2";   // l'identité fixe de la seconde version d'un même élément : un rejeu n'en fait pas une troisième
const s = (v) => String(v == null ? "" : v).trim();
const zahl = (v) => { const t = s(v).replace(",", "."); return t === "" ? "" : String(Number(t)); };
const zeilen = (v) => s(v).split(/\r?\n/).map((z) => z.trim()).filter(Boolean);
const gleich = (feld, a, b) => FELDER[feld].every((k) => s(a && a[k]) === s(b && b[k]));

function textVereinen(basis, meins, dort) {
  const b = s(basis), m = s(meins), d = s(dort);
  if (m === d || m === b) return d;
  if (d === b) return m;
  const da = new Set([...zeilen(d), ...zeilen(b)]);
  const neu = zeilen(m).filter((z) => !da.has(z));
  return neu.length ? [d, ...neu].filter(Boolean).join("\n") : d;
}

function listeVereinen(feld, basis, meins, dort) {
  const k = LISTEN[feld], id = (x) => s(x && x[k]);
  const karte = (l) => new Map((l || []).map((x) => [id(x), x]));
  const B = karte(basis), M = karte(meins), D = karte(dort), aus = [];
  for (const x of dort || []) {
    const m = M.get(id(x)), b = B.get(id(x));
    if (!m) { if (!b || !gleich(feld, b, x)) aus.push(x); continue; }          // retiré ici : seulement si l'autre n'y a pas touché
    if (gleich(feld, m, x) || (b && gleich(feld, b, m))) { aus.push(x); continue; }
    if (b && gleich(feld, b, x)) { aus.push(m); continue; }
    if (k === "name") { aus.push({ ...x, funktion: [...new Set([...s(x.funktion).split(" / "), ...s(m.funktion).split(" / ")])].filter(Boolean).join(" / ") }); continue; }
    aus.push(x);                                                               // changé des deux côtés : les deux restent
    if ( !D.has(id(x) + ZWEIT)) aus.push({ ...m, id: id(x) + ZWEIT });
  }
  for (const m of meins || []) {
    if (D.has(id(m))) continue;
    const b = B.get(id(m));
    if (!b || !gleich(feld, b, m)) aus.push(m);                                // neuf ici ; retiré là-bas et pas retouché ici : reste retiré
  }
  return aus;
}

/** → `{ eintrag, zusammen, verworfen }`. `zusammen` : l'autre appareil avait écrit autre chose, les deux sont réunis.
 *  Wetter et Temperatur n'ont qu'une valeur : la plus récente reste ; `verworfen` nomme l'autre, pour le dire. */
export function eintragVereinen(basis, meins, dort, { meinsNeuer = true } = {}) {
  if (!dort || typeof dort !== "object") return { eintrag: meins, zusammen: false, verworfen: [] };
  const b = basis || {}, eintrag = { ...meins }, verworfen = [];
  let fremd = false;
  for (const feld of ["wetter", "temperatur"]) {
    const norm = feld === "temperatur" ? zahl : s;
    const B = norm(b[feld]), M = norm(meins[feld]), D = norm(dort[feld]);
    if (M === D) continue;
    if (D === B) continue;
    if (M === B || M === "") { eintrag[feld] = dort[feld] == null ? null : dort[feld]; fremd = true; continue; }
    if (D === "") continue;
    fremd = true;
    if (meinsNeuer) verworfen.push({ feld, gilt: M, nicht: D });
    else { eintrag[feld] = dort[feld]; verworfen.push({ feld, gilt: D, nicht: M }); }
  }
  eintrag.leistung = textVereinen(b.leistung, meins.leistung, dort.leistung);
  if (eintrag.leistung !== s(meins.leistung)) fremd = true;
  for (const feld of Object.keys(LISTEN)) {
    eintrag[feld] = listeVereinen(feld, b[feld], meins[feld], dort[feld]);
    const k = LISTEN[feld], hier = new Map((meins[feld] || []).map((x) => [s(x[k]), x]));
    if (eintrag[feld].length !== hier.size || eintrag[feld].some((x) => !hier.has(s(x[k])) || !gleich(feld, x, hier.get(s(x[k]))))) fremd = true;
  }
  return { eintrag, zusammen: fremd, verworfen };
}

/** Le serveur tient-il exactement cette feuille ? (un envoi arrivé dont la réponse s'est perdue) */
export function gleicherEintrag(a, b) {
  if (!a || !b) return false;
  return s(a.wetter) === s(b.wetter) && zahl(a.temperatur) === zahl(b.temperatur) && s(a.leistung) === s(b.leistung)
    && Object.keys(LISTEN).every((feld) => {
      const k = LISTEN[feld], x = a[feld] || [], y = b[feld] || [], hier = new Map(y.map((e) => [s(e[k]), e]));
      return x.length === y.length && x.every((e) => hier.has(s(e[k])) && gleich(feld, e, hier.get(s(e[k]))));
    });
}
