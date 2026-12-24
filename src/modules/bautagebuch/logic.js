// ============================================================
//  T48 · BAUTAGEBUCH DE CHANTIER — les règles, sans écran ni réseau.
//
//  Décisions du propriétaire (12.11 07:45Z, travail/concepts/T48.md) :
//   ① le Sakra l'écrit chaque jour, hors ligne compris ; l'Einsatzleitung complète ;
//   ② le client voit Behinderungen et photos dans « Bautagebuch für den Auftraggeber »
//     APRÈS validation du bureau, qui choisit élément par élément ;
//   ③ (A) une Behinderung saisie part d'office comme Meldung à l'Einsatzleitung.
//
//  Le serveur (migration 20261113432760) juge tout : qui écrit, quelle Baustelle (lue dans le
//  plan), la forme. Les mots ci-dessous sont ceux du serveur, pour que l'écran dise la même
//  chose AVANT l'envoi — et surtout hors ligne, où le serveur ne répond pas.
// ============================================================

export const BAUTAGEBUCH_SCHALTER = "doku:bautagebuch";

export const WETTER = Object.freeze(["sonnig", "bewölkt", "Regen", "Schnee", "Frost", "Sturm"]);

export const BEHINDERUNG_ARTEN = Object.freeze([
  { k: "zug_verspaetet", t: "Zug verspätet" },
  { k: "sperrpause_verkuerzt", t: "Sperrpause verkürzt" },
  { k: "material_fehlt", t: "Material fehlt" },
  { k: "wetter", t: "Wetter" },
  { k: "sonstiges", t: "Sonstiges" },
]);
export const behinderungLabel = (k) => (BEHINDERUNG_ARTEN.find((a) => a.k === k) || { t: k || "—" }).t;

export const FOTOS_JE_EINTRAG_SAKRA = 6;
export const OHNE_NETZ_TEXT = "Bautagebuch auf dem Gerät gespeichert — es wird automatisch gesendet, sobald Netz da ist und der Server antwortet.";
export const FOTOS_NACHREICHEN_TEXT = "Ohne Netz können keine Fotos hochgeladen werden: bitte die Fotos mit Netz nachreichen.";

const clean = (s) => String(s == null ? "" : s).trim();

export function elementId(prefix = "e") {
  const r = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}${r}`;
}
export const neueEintragId = () => (typeof crypto !== "undefined" && crypto.randomUUID
  ? crypto.randomUUID()
  : "00000000-0000-4000-8000-" + Date.now().toString(16).padStart(12, "0").slice(-12));

/** Les mots du serveur (bautagebuch_pruefen), dans le même ordre. "" = rien à redire. */
export function eintragFehler(e) {
  if (!e || typeof e !== "object") return "Eingabe ungültig — kein Eintrag";
  if (e.wetter != null && e.wetter !== "" && !WETTER.includes(e.wetter)) return "Wetter: bitte aus der Liste wählen";
  if (e.temperatur != null && e.temperatur !== "" && (typeof e.temperatur !== "number" || !Number.isFinite(e.temperatur) || e.temperatur < -40 || e.temperatur > 60))
    return "Temperatur: eine Zahl zwischen -40 und 60 °C";
  if (clean(e.leistung).length > 4000) return "Leistung: höchstens 4000 Zeichen";
  const beh = e.behinderungen || [];
  if (beh.length > 20) return "Behinderungen: höchstens 20";
  for (const b of beh) {
    if (!clean(b && b.id) || !BEHINDERUNG_ARTEN.some((a) => a.k === (b && b.art)) || clean(b.text).length > 1000)
      return "Behinderung: Art aus der Liste wählen, Text höchstens 1000 Zeichen";
    if (b.art === "sonstiges" && !clean(b.text)) return "Behinderung „Sonstiges“: bitte kurz beschreiben";
  }
  const mg = e.maengel || [];
  if (mg.length > 20) return "Mängel: höchstens 20";
  for (const m of mg) if (!clean(m && m.id) || !clean(m.text) || clean(m.text).length > 1000) return "Mangel: bitte kurz beschreiben (höchstens 1000 Zeichen)";
  const ft = e.fotos || [];
  if (ft.length > 12) return "Fotos: höchstens 12 je Tag";
  for (const f of ft) if (!clean(f && f.id) || !clean(f.datei)) return "Foto: ungültige Datei";
  const ps = e.personal || [];
  if (ps.length > 60) return "Personal: höchstens 60 Personen";
  for (const p of ps) if (!clean(p && p.name)) return "Personal: jeder Eintrag braucht einen Namen";
  const ids = [...beh, ...mg, ...ft].map((x) => x.id);
  if (new Set(ids).size !== ids.length) return "Eingabe ungültig — doppelte Element-Id";
  return "";
}

/** Ce que l'écran envoie : seulement des champs propres (le serveur remplace champ par champ). */
export function eintragFormen(f) {
  const t = f && f.temperatur;
  const temp = t === "" || t == null ? null : Number(String(t).replace(",", "."));
  return {
    wetter: clean(f && f.wetter) || null,
    temperatur: temp == null || Number.isNaN(temp) ? (t === "" || t == null ? null : NaN) : temp,
    leistung: clean(f && f.leistung),
    behinderungen: ((f && f.behinderungen) || []).map((b) => ({ id: b.id, art: b.art, text: clean(b.text) })),
    maengel: ((f && f.maengel) || []).filter((m) => clean(m.text)).map((m) => ({ id: m.id, text: clean(m.text) })),
    fotos: ((f && f.fotos) || []).map((x) => ({ id: x.id, datei: x.datei, name: clean(x.name) })),
    personal: ((f && f.personal) || []).filter((p) => clean(p.name)).map((p) => ({ name: clean(p.name), funktion: clean(p.funktion) })),
  };
}

/** Le Personal repris du plan (la Schicht du jour et son équipe), modifiable ensuite. */
export function personalAusSchicht(schicht, ich) {
  const out = [];
  if (ich && clean(ich.name)) out.push({ name: clean(ich.name), funktion: clean(schicht && schicht.funktion) });
  // audit modA 08.12 — HOMONYMES : l'id avant le nom. Deux collègues du même nom (deux Einsätze, deux ids) sont deux
  // personnes ; le dédoublonnage par nom en effaçait un du Personal. Sans id (appelant ancien) : la règle d'avant.
  const ids = new Set();
  for (const t of (schicht && schicht.team) || []) {
    if (!clean(t && t.name)) continue;
    const id = t.id == null ? "" : String(t.id);
    if (id ? ids.has(id) : out.some((p) => p.name === clean(t.name))) continue;
    if (id) ids.add(id);
    out.push({ name: clean(t.name), funktion: clean(t.funktion) });
  }
  return out;
}

/** Les éléments libérables d'une entrée (même liste que le serveur, bautagebuch_elemente). */
export function elemente(e) {
  if (!e) return [];
  const out = [];
  if (e.wetter || (e.temperatur != null && e.temperatur !== "")) out.push({ k: "wetter", art: "Wetter", text: wetterText(e) });
  if (clean(e.leistung)) out.push({ k: "leistung", art: "Leistung", text: clean(e.leistung) });
  if ((e.personal || []).length) out.push({ k: "personal", art: "Personal", text: e.personal.map((p) => p.name + (p.funktion ? ` (${p.funktion})` : "")).join(", ") });
  for (const b of e.behinderungen || []) out.push({ k: "behinderung:" + b.id, art: "Behinderung", text: behinderungLabel(b.art) + (clean(b.text) ? ": " + clean(b.text) : "") });
  for (const m of e.maengel || []) out.push({ k: "mangel:" + m.id, art: "Mangel", text: clean(m.text) });
  for (const f of e.fotos || []) out.push({ k: "foto:" + f.id, art: "Foto", text: clean(f.name) || "Foto", datei: f.datei });
  return out;
}

export function wetterText(e) {
  const t = e && e.temperatur != null && e.temperatur !== "" ? `${String(Number(e.temperatur)).replace(".", ",")} °C` : "";
  return [clean(e && e.wetter), t].filter(Boolean).join(", ");
}

/** La version « für den Auftraggeber » d'une entrée : SEULS les éléments libérés par le bureau.
 *  Rien de libéré → null (la journée n'apparaît pas chez le client). */
export function fuerAuftraggeber(e) {
  if (!e) return null;
  const frei = new Set(Array.isArray(e.freigaben) ? e.freigaben : []);
  const out = {
    baustelle: e.baustelle, tag: e.tag,
    wetter: frei.has("wetter") ? e.wetter || null : null,
    temperatur: frei.has("wetter") ? e.temperatur ?? null : null,
    leistung: frei.has("leistung") ? clean(e.leistung) : "",
    personal: frei.has("personal") ? e.personal || [] : [],
    behinderungen: (e.behinderungen || []).filter((b) => frei.has("behinderung:" + b.id)),
    maengel: (e.maengel || []).filter((m) => frei.has("mangel:" + m.id)),
    fotos: (e.fotos || []).filter((f) => frei.has("foto:" + f.id)),
  };
  const leer = !out.wetter && out.temperatur == null && !out.leistung && !out.personal.length
    && !out.behinderungen.length && !out.maengel.length && !out.fotos.length;
  return leer ? null : out;
}

/** Une ligne du livre : « Wetter … · Leistung … · Behinderungen … · Mängel … · n Fotos ». */
export function tagesZeile(e, { mitPersonal = true } = {}) {
  if (!e) return "";
  const teile = [];
  const w = wetterText(e); if (w) teile.push(`Wetter: ${w}`);
  if (clean(e.leistung)) teile.push(`Leistung: ${clean(e.leistung)}`);
  if ((e.behinderungen || []).length) teile.push(`Behinderungen: ${e.behinderungen.map((b) => behinderungLabel(b.art) + (clean(b.text) ? " (" + clean(b.text) + ")" : "")).join("; ")}`);
  if ((e.maengel || []).length) teile.push(`Mängel: ${e.maengel.map((m) => clean(m.text)).join("; ")}`);
  if (mitPersonal && (e.personal || []).length) teile.push(`Personal: ${e.personal.length}`);
  if ((e.fotos || []).length) teile.push(`${e.fotos.length} ${e.fotos.length === 1 ? "Foto" : "Fotos"}`);
  return teile.join(" · ");
}

/** ③ La Meldung d'une Behinderung à l'Einsatzleitung. Id fixe : le rejeu ne fait pas une seconde cloche. */
export function behinderungMeldung(eintrag, b) {
  return {
    id: `bautagebuch-behinderung:${eintrag.id}:${b.id}`,
    an: "dispo:einsatzleiter", typ: "bautagebuch_behinderung", prioritaet: "wichtig",
    titel: `Behinderung: ${behinderungLabel(b.art)}`,
    text: `${clean(eintrag.baustelle)} · ${tagDe(eintrag.tag)}${clean(b.text) ? " · " + clean(b.text) : ""}`,
    ziel: { view: "dokumentation" },
  };
}

export function tagDe(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : clean(iso);
}

/** L'écran du bureau : les entrées par Baustelle, puis par jour. */
export function nachBaustelle(liste) {
  const m = new Map();
  for (const e of liste || []) { const k = e.baustelle || "—"; if (!m.has(k)) m.set(k, []); m.get(k).push(e); }
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([baustelle, l]) => ({ baustelle, tage: l.sort((x, y) => String(x.tag).localeCompare(String(y.tag))) }));
}
