// ============================================================
//  13.10.2026 — LE PLAN DE LA SEMAINE EN UNE SEULE PHOTO, POUR WHATSAPP.
//
//  Wilfrid, dans l'ordre : « qu'ils reçoivent plutôt une image avec tout, là
//  ils ont rapidement l'info » ; « tu peux faire ça en calendrier » ;
//  « l'agenda ne doit pas montrer les jours vides » ; « la photo doit être
//  encore plus premium, le titre c'est Josan-Cockpit, personnalisée au
//  Mitarbeiter, pas trop serrée, spacieuse » ; puis, l'urgence du 13.10 :
//  « les jours du Mitarbeiter doivent SUFFIRE SUR UNE PHOTO, la photo doit
//  être très agréable, les Schichten peuvent être alignées sur l'HORIZONTALE,
//  le récapitulatif de Schicht se fait sur l'horizontal, et la photo ne doit
//  pas être de mauvaise qualité ».
//
//  CE QUI CHANGE CE JOUR-LÀ, ET POURQUOI. La semaine partait en PAGES : une
//  carte haute par Schicht, et cinq images pour six Schichten. Deux prix :
//  l'homme devait feuilleter pour savoir sa semaine, et la Disposition devait
//  coller cinq fois. Le récapitulatif d'une Schicht tient maintenant sur une
//  BANDE HORIZONTALE — la date à gauche, l'heure et le chantier en grand, puis
//  tout le reste en ligne, séparé par des points médians. Six bandes tiennent
//  sur une feuille ; la semaine entière part donc en UNE photo, et un seul
//  geste l'envoie.
//
//  COMMENT ELLE TIENT TOUJOURS, SANS JAMAIS DEVENIR ILLISIBLE. La feuille se
//  calcule à plusieurs DENSITÉS (`DICHTEN`, de la plus aérée à la plus serrée)
//  et garde la première qui respecte la proportion d'une photo que WhatsApp
//  ouvre pleine largeur. Une semaine de deux Schichten reste donc aérée ; une
//  semaine chargée se resserre au lieu de déborder. La densité ne descend
//  jamais sous un plancher : en dessous, l'image serait une mauvaise photo, et
//  Wilfrid a dit qu'elle ne devait pas l'être. La largeur de rendu est haute
//  (1480 px) pour que le texte reste net quand on l'agrandit du pouce.
//
//  CE QUE L'IMAGE PORTE : ce que porte le texte, lu du MÊME modèle
//  (`planModell`, planNachricht.js), jour TRAVAILLÉ par jour, rubriques
//  comprises (`kartenRubriken`). CE QU'ELLE NE PORTE PAS : un lien — une
//  image ne se clique pas.
//
//  DEUX TEMPS : `planBildLayout` calcule tout (pur, mesurable sans
//  navigateur) ; `zeichnePlanBild` peint. Aucun service extérieur : le plan ne
//  quitte pas l'appareil avant que la Disposition l'envoie. Les mots sont ceux
//  du dictionnaire (aucune clé neuve) ou ceux du texte WhatsApp.
// ============================================================
import { DAYS_S, MONATE } from "./dates.js";
import { PLAN_BITTE, teamText, kontaktText, einweisungText } from "./planNachricht.js";

export const BILD_BREITE = 1480;
/** La proportion qu'une photo ne doit pas dépasser pour s'ouvrir pleine
 *  largeur sur un téléphone : au-delà, WhatsApp l'ajuste à la HAUTEUR de
 *  l'écran et l'image se réduit à une bande (mesuré le 12.10). */
export const MAX_VERHAELTNIS = 1.5;
/** De la plus aérée à la plus serrée. La feuille garde la première qui tient ;
 *  la dernière est le plancher : on ne descend pas plus bas, une photo doit
 *  rester lisible. */
export const DICHTEN = [1, 0.92, 0.84, 0.76, 0.68, 0.62];

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";
const F = (px, gewicht = 400) => `${gewicht} ${Math.round(px)}px ${FONT}`;
const zeilenHoehe = (px) => Math.round(px * 1.34);

export const FARBEN = {
  grund: "#EEF1F5", karte: "#FFFFFF", kopfA: "#101B33", kopfB: "#1E3A5F",
  gold: "#C9A54C", goldHell: "#F5ECD3", weiss: "#FFFFFF", weissLeise: "#C5D0E0",
  text: "#14213D", leise: "#6B7A90", linie: "#E4E9F0", schatten: "rgba(16,27,51,0.08)",
  gruen: "#2E7D4F", gruenGrund: "#E3F3E8", offen: "#B9382B", offenGrund: "#FCE8E5",
  ausfall: "#7C8796", ausfallGrund: "#ECEFF3", neutralGrund: "#EEF1F5",
  hinweisGrund: "#FFF6DD", hinweisText: "#7A5600", kritischGrund: "#FDE7E4", kritischText: "#A2332F",
};

/** Coupe un texte en lignes qui tiennent dans `breite`, mot par mot ; un mot
 *  plus long que la ligne (une adresse sans espace) est coupé lettre à lettre. */
export function umbrechen(text, breite, messe) {
  const zeilen = [];
  for (const absatz of String(text || "").split("\n")) {
    let z = "";
    for (const wort of absatz.split(/\s+/).filter(Boolean)) {
      const probe = z ? `${z} ${wort}` : wort;
      if (messe(probe) <= breite) { z = probe; continue; }
      if (z) zeilen.push(z);
      if (messe(wort) <= breite) { z = wort; continue; }
      let stueck = "";
      for (const ch of wort) {
        if (messe(stueck + ch) > breite && stueck) { zeilen.push(stueck); stueck = ch; }
        else stueck += ch;
      }
      z = stueck;
    }
    zeilen.push(z);
  }
  return zeilen;
}

const mitTel = (p) => (p.tel ? `${p.name} (+${p.tel})` : p.name);
// La phrase du texte WhatsApp, mot pour mot (planNachricht.js) : le texte ne
// la traduit pas, l'image non plus — les deux disent la même chose.
const KRITISCH = "⚠️ KRITISCHER EINSATZ — besondere Vorsicht!";
const materialText = (mm) => `${mm.name}${mm.menge ? ` ×${mm.menge}` : ""}${mm.standort ? ` (${mm.standort})` : ""}`;

/** Les rubriques d'UNE Schicht, dans l'ordre du texte, sans rubrique vide.
 *  Chaque rubrique : { titel, zeilen: [{ text, art }] } ; `art` = "zeile",
 *  "hinweis" (surligné) ou "kritisch" (bandeau rouge). `wer` : le prénom de
 *  l'homme, pour les lignes qui parlent de lui (il conduit, il est Sakra). */
export function kartenRubriken(e, T, wer = "Du") {
  if (e.ausfall) return [{ titel: "", zeilen: [
    { art: "ausfall", text: `🚫 ${T("Fällt aus")} — ${T(e.ausfall)}` },
    { art: "zeile", text: `ℹ️ ${T("Bitte nicht anreisen.")}` }] }];
  const R = [];
  const rubrik = (titel, zeilen) => { const z = zeilen.filter((x) => x && x.text); if (z.length) R.push({ titel, zeilen: z }); };
  const zeile = (text, art = "zeile") => (text ? { text, art } : null);
  rubrik(T("Kunde"), [
    zeile(e.kunde || e.anr ? `🧾 ${e.kunde}${e.kunde && e.anr ? " · " : ""}${e.anr ? `A-Nr. ${e.anr}` : ""}` : ""),
    zeile(e.artDerArbeit ? `🛠 ${e.artDerArbeit}` : "")]);
  rubrik(T("Ort"), [
    zeile(e.addr ? `🗺 ${T("Adresse")}: ${e.addr}` : ""),
    zeile(e.treffpunkt ? `📍 ${T("Treffpunkt")}: ${e.treffpunkt}` : "")]);
  rubrik(T("Kontakte"), [
    zeile(e.ap ? `👤 ${T("Ansprechpartner")}: ${e.ap}` : ""),
    ...(e.kontakte || []).map((k) => zeile(`📞 ${T(k.art)}: ${kontaktText(k)}`)),
    zeile(e.sakra ? (e.sakra.du ? `⭐ ${T("Sakra")}: ${wer} (${e.sakra.funktion})`
      : `⭐ ${T("Sakra")}: ${e.sakra.name}${e.sakra.tel ? ` (+${e.sakra.tel})` : ""}`) : "")]);
  rubrik(T("Team"), (e.team || []).map((p) => zeile(`👥 ${teamText(p)}`)));
  rubrik(T("Fahrzeug"), [zeile(e.fahrzeug ? (e.fahrzeug.du
    ? `🚗 ${T("Fahrer")}: ${wer} · ${T("Fahrgemeinschaft")}`
    : `🚗 ${T("Fahrgemeinschaft")}: ${e.fahrzeug.mit.map(mitTel).join(", ")}`) : "")]);
  rubrik(T("Material"), (e.material || []).map((mm) => zeile(`🧰 ${materialText(mm)}`)));
  rubrik(T("Sicherheit"), [
    zeile(e.einweisung ? `🎓 ${T("Einweisung")}: ${einweisungText(e.einweisung)}` : ""),
    zeile(e.betra ? `📑 Betra: ${e.betra}` : ""),
    zeile(e.sipla ? `📐 SiPla: ${e.sipla}` : ""),
    zeile(e.unterlagen ? `📎 ${T("Unterlagen")}: ${e.unterlagen}` : "")]);
  rubrik(T("Hinweise"), [
    zeile(e.kritisch ? KRITISCH : "", "kritisch"),
    zeile(e.hinweis ? `⚑ ${e.hinweis}` : "", "hinweis"),
    ...(e.zusatzHinweise || []).map((h) => zeile(`${h.kritisch ? "⚠️" : "⚑"} ${h.text}`, h.kritisch ? "kritisch" : "hinweis")),
    ...(e.bemerkungen || []).map((b) => zeile(`📝 ${b}`))]);
  return R;
}

// ------------------------------------------------------------
//  12.10.2026 — L'ÉTAT DE LA RÉPONSE VIENT DU TRI-ÉTAT, JAMAIS D'UNE
//  ABSENCE. Mesuré sur le premier rendu : lu de la seule porte
//  (`unbestaetigt`), un jour « offen » au board sortait « ✓ bestätigt » quand
//  la porte n'était pas encore posée. L'image n'affirme donc le vert que si
//  le tri-état le dit (`antwort`, le juge du board) ; sans état connu, elle
//  ne dit rien, sauf l'attente que la porte signale déjà.
// ------------------------------------------------------------
const antwortVon = (e) => (e.ausfall ? null : e.antwort || (e.unbestaetigt ? "offen" : null));
const WARTET = new Set(["offen", "pendeln", "geaendert"]);
const zustandVon = (e) => {
  if (e.ausfall) return "ausfall";
  const s = antwortVon(e);
  if (WARTET.has(s)) return "offen";
  if (s === "abgelehnt") return "abgelehnt";
  if (s === "bestaetigt") return "gruen";
  return "neutral";
};
/** La pastille d'état, au bout de la bande : ce que l'homme doit faire, ou ce
 *  qu'il a répondu. Rien quand on ne le sait pas. */
const markeVon = (e, T) => {
  const s = antwortVon(e);
  if (!s) return null;
  if (s === "bestaetigt") return { text: `✓ ${T("bestätigt")}`, farbe: "gruen", grund: "gruenGrund" };
  if (s === "abgelehnt") return { text: `✕ ${T("abgelehnt")}`, farbe: "offen", grund: "offenGrund" };
  return { text: `❗ ${T("Noch nicht bestätigt")}`, farbe: "offen", grund: "offenGrund" };
};
const STREIFEN = { gruen: "gruen", offen: "offen", abgelehnt: "offen", ausfall: "ausfall", neutral: "linie" };

/** Les initiales du médaillon : prénom et nom de famille. */
export const initialen = (name) => {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || "?").slice(0, 2)).toUpperCase();
};

/** Le récapitulatif d'une Schicht MIS À PLAT, dans l'ordre des rubriques :
 *  ce qui se lit d'un trait sur l'horizontale (`lauf`), et, à part, ce qui doit
 *  sauter aux yeux (`marken` : critique, consigne, annulation). */
export function bandStuecke(e, T, wer = "Du") {
  const lauf = [];
  const marken = [];
  for (const r of kartenRubriken(e, T, wer))
    for (const z of r.zeilen) {
      if (z.art === "kritisch" || z.art === "hinweis" || z.art === "ausfall") marken.push({ text: z.text, art: z.art });
      else lauf.push(z.text);
    }
  return { lauf, marken };
}

/** Calcule la feuille à UNE densité donnée. Même forme que `planBildLayout`. */
function feuille(P, T, messe, breite, d, monatsName) {
  const RAND = Math.round(46 * d);
  const PAD = Math.round(34 * d);
  const ABSTAND = Math.round(20 * d);
  const ops = [];
  const karten = [];
  const innen = breite - 2 * RAND;
  const vorname = String(P.name || "").trim().split(/\s+/)[0] || P.name;
  // ---- l'en-tête, à son nom
  const kopfH = Math.round(236 * d);
  ops.push({ art: "kopf", y: 0, h: kopfH });
  ops.push({ art: "text", x: RAND, y: Math.round(36 * d), px: 20 * d, w: 800, farbe: "gold", zeilen: ["JOSAN-COCKPIT"], sperren: 4 * d });
  ops.push({ art: "text", x: RAND, y: Math.round(80 * d), px: 46 * d, w: 800, farbe: "weiss", zeilen: [`${T("Hallo")} ${vorname},`] });
  ops.push({ art: "text", x: RAND, y: Math.round(144 * d), px: 23 * d, w: 500, farbe: "weissLeise",
    zeilen: [`${T("Einsatzplan")} · ${T("KW")} ${P.kw} · ${P.woche}`] });
  const chips = [`${P.anzahl} ${T("Einsätze")}`, `${P.stunden} h netto`];
  if (P.ausfaelle) chips.push(`${P.ausfaelle}× ${T("Ausfall")}`);
  let cx = RAND;
  for (const c of chips) {
    const w = messe(c, F(20 * d, 700)) + Math.round(36 * d);
    ops.push({ art: "pille", x: cx, y: Math.round(184 * d), w, h: Math.round(40 * d), grund: "goldHell", farbe: "kopfA", text: c, px: 20 * d, gewicht: 700 });
    cx += w + Math.round(12 * d);
  }
  const r0 = Math.round(50 * d);
  ops.push({ art: "avatar", cx: breite - RAND - r0, cy: Math.round(112 * d), r: r0, text: initialen(P.name) });
  let y = kopfH + Math.round(30 * d);
  // ---- une BANDE HORIZONTALE par Schicht
  const datumB = Math.round(132 * d);        // la colonne de gauche : la date
  for (const t of P.tage) for (const e of t.einsaetze) {
    const zustand = zustandVon(e);
    const marke = markeVon(e, T);
    const band = [];
    const bx = RAND + PAD;                   // le bord gauche du texte
    const kx = bx + datumB;                  // le début du récapitulatif
    const kB = innen - 2 * PAD - datumB;     // sa largeur
    let h = PAD;
    // la date, en colonne, lue d'un coup d'œil
    const [tagNr, monat] = String(t.datum || "").split(".");
    band.push({ art: "text", x: bx, y: h + Math.round(2 * d), px: 20 * d, w: 800, farbe: "gold", zeilen: [T(DAYS_S[t.tag]).toUpperCase()], sperren: 2 * d });
    band.push({ art: "text", x: bx, y: h + Math.round(28 * d), px: 46 * d, w: 800, farbe: e.ausfall ? "ausfall" : "text", zeilen: [tagNr || ""] });
    const monatText = monat ? String(monatsName(Number(monat) - 1) || monat).replace(/\.$/, "").toUpperCase() : "";
    band.push({ art: "text", x: bx + Math.round(2 * d), y: h + Math.round(88 * d), px: 18 * d, w: 700, farbe: "leise", zeilen: [monatText], sperren: 2 * d });
    // la première ligne du récapitulatif : l'heure, le chantier, l'état
    let kh = h;
    let mw = 0;
    if (marke) {
      mw = messe(marke.text, F(18 * d, 800)) + Math.round(32 * d);
      band.push({ art: "pille", x: RAND + innen - PAD - mw, y: kh, w: mw, h: Math.round(38 * d), grund: marke.grund, farbe: marke.farbe, text: marke.text, px: 18 * d, gewicht: 800 });
    }
    const kopfTeile = [];
    if (!e.ausfall) kopfTeile.push(`🕒 ${e.uhrzeit || "bitte prüfen"}`);
    kopfTeile.push(`🏗 ${e.baustelle}`);
    if (e.nr) kopfTeile.push(`#${e.nr}`);
    const kopfZeilen = umbrechen(kopfTeile.join("   "), kB - (mw ? mw + Math.round(16 * d) : 0), (s) => messe(s, F(32 * d, 700)));
    band.push({ art: "text", x: kx, y: kh, px: 32 * d, w: 700, farbe: e.ausfall ? "ausfall" : "text", zeilen: kopfZeilen });
    kh += kopfZeilen.length * zeilenHoehe(32 * d) + Math.round(8 * d);
    // la fonction, en pastille : ce qu'il est sur ce chantier
    if (!e.ausfall && e.funktion) {
      const f = `${T("Funktion")}: ${e.funktion}${e.zweitfunktion ? ` / ${e.zweitfunktion}` : ""}`;
      const fw = messe(f, F(19 * d, 700)) + Math.round(30 * d);
      band.push({ art: "pille", x: kx, y: kh, w: fw, h: Math.round(36 * d), grund: "goldHell", farbe: "kopfA", text: f, px: 19 * d, gewicht: 700 });
      kh += Math.round(48 * d);
    }
    // LE RÉCAPITULATIF SUR L'HORIZONTALE : tout en ligne, séparé par « · »
    const { lauf, marken } = bandStuecke(e, T, vorname);
    if (lauf.length) {
      const px = 21 * d;
      const zeilen = umbrechen(lauf.join("   ·   "), kB, (s) => messe(s, F(px, 400)));
      band.push({ art: "text", x: kx, y: kh, px, w: 400, farbe: "text", zeilen });
      kh += zeilen.length * zeilenHoehe(px) + Math.round(6 * d);
    }
    // ce qui doit sauter aux yeux garde sa bande de couleur
    for (const m of marken) {
      const px = 21 * d;
      const gewicht = m.art === "zeile" ? 400 : 800;
      const farbe = m.art === "kritisch" ? "kritischText" : m.art === "hinweis" ? "hinweisText" : "ausfall";
      const grund = m.art === "kritisch" ? "kritischGrund" : m.art === "hinweis" ? "hinweisGrund" : "ausfallGrund";
      const zeilen = umbrechen(m.text, kB - Math.round(28 * d), (s) => messe(s, F(px, gewicht)));
      const zh = zeilen.length * zeilenHoehe(px);
      band.push({ art: "flaeche", x: kx - Math.round(4 * d), y: kh - Math.round(6 * d), w: kB + Math.round(8 * d), h: zh + Math.round(12 * d), grund });
      band.push({ art: "text", x: kx + Math.round(10 * d), y: kh, px, w: gewicht, farbe, zeilen });
      kh += zh + Math.round(16 * d);
    }
    h = Math.max(kh, h + Math.round(118 * d)) + PAD - Math.round(8 * d);
    ops.push({ art: "karte", x: RAND, y, w: innen, h, streifen: STREIFEN[zustand] || "linie", d });
    for (const o of band) ops.push({ ...o, y: y + o.y });
    karten.push({ tag: t.tag, zustand, marke, y, hoehe: h,
      texte: band.filter((o) => o.art === "text" || o.art === "pille").map((o) => (o.zeilen ? o.zeilen.join(" ") : o.text)) });
    y += h + ABSTAND;
  }
  // ---- le pied : la demande, puis la signature
  y += Math.round(14 * d);
  ops.push({ art: "linie", x: RAND + innen / 2 - Math.round(54 * d), y, w: Math.round(108 * d), farbe: "gold" });
  y += Math.round(26 * d);
  const bitte = umbrechen(T(PLAN_BITTE), innen, (s) => messe(s, F(27 * d, 800)));
  ops.push({ art: "text", x: RAND, y, px: 27 * d, w: 800, farbe: "text", zeilen: bitte, mitte: breite / 2 });
  y += bitte.length * zeilenHoehe(27 * d) + Math.round(6 * d);
  ops.push({ art: "text", x: RAND, y, px: 18 * d, w: 600, farbe: "leise", zeilen: ["Josan-Cockpit · Disposition"], mitte: breite / 2 });
  y += zeilenHoehe(18 * d) + RAND;
  return { breite, hoehe: Math.ceil(y), ops, karten, fuss: bitte.join(" "), dichte: d };
}

/** Calcule l'image entière sans la peindre. `messe(text, font)` rend une
 *  largeur en pixels. Rend { breite, hoehe, ops, karten, fuss, dichte } :
 *  `ops` est la liste des gestes de peinture, `karten` une entrée par Schicht
 *  { tag, zustand, marke, y, hoehe, texte }.
 *  `opts.monatsName(i)` nomme le mois (0 à 11) dans la langue de l'homme ;
 *  `opts.maxVerhaeltnis` borne la proportion de la photo. */
export function planBildLayout(P, T, messe, breite = BILD_BREITE, opts = {}) {
  const monatsName = opts.monatsName || ((i) => MONATE[i] || "");
  const max = opts.maxVerhaeltnis || MAX_VERHAELTNIS;
  let letzte = null;
  for (const d of DICHTEN) {
    letzte = feuille(P, T, messe, breite, d, monatsName);
    if (letzte.hoehe <= breite * max) return letzte;
  }
  return letzte;   // le plancher : plus serré serait une mauvaise photo
}

const rund = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

/** Peint le plan sur un canvas neuf et le rend. */
export function zeichnePlanBild(P, T, doc = globalThis.document, opts = {}) {
  const canvas = doc.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const messe = (s, font) => { ctx.font = font; return ctx.measureText(s).width; };
  const L = planBildLayout(P, T, messe, opts.breite || BILD_BREITE, opts);
  canvas.width = L.breite; canvas.height = L.hoehe;
  ctx.textBaseline = "top";
  ctx.fillStyle = FARBEN.grund; ctx.fillRect(0, 0, L.breite, L.hoehe);
  const farbe = (f) => FARBEN[f] || f;
  const sperren = (px) => { if ("letterSpacing" in ctx) ctx.letterSpacing = `${px || 0}px`; };
  for (const o of L.ops) {
    if (o.art === "kopf") {
      const g = ctx.createLinearGradient(0, 0, L.breite, o.h);
      g.addColorStop(0, FARBEN.kopfA); g.addColorStop(1, FARBEN.kopfB);
      ctx.fillStyle = g; ctx.fillRect(0, o.y, L.breite, o.h);
      ctx.fillStyle = FARBEN.gold; ctx.fillRect(0, o.y + o.h - 5, L.breite, 5);
    } else if (o.art === "karte") {
      const r = Math.round(22 * (o.d || 1));
      ctx.save(); ctx.shadowColor = FARBEN.schatten; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = FARBEN.karte; rund(ctx, o.x, o.y, o.w, o.h, r); ctx.fill(); ctx.restore();
      ctx.save(); rund(ctx, o.x, o.y, o.w, o.h, r); ctx.clip();
      ctx.fillStyle = farbe(o.streifen); ctx.fillRect(o.x, o.y, Math.round(9 * (o.d || 1)), o.h); ctx.restore();
    } else if (o.art === "linie") {
      ctx.fillStyle = farbe(o.farbe || "linie"); ctx.fillRect(o.x, o.y, o.w, 2);
    } else if (o.art === "flaeche") {
      ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, 12); ctx.fill();
    } else if (o.art === "pille") {
      ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, o.h / 2); ctx.fill();
      ctx.font = F(o.px, o.gewicht); ctx.fillStyle = farbe(o.farbe);
      ctx.fillText(o.text, o.x + Math.round(o.h * 0.4), o.y + (o.h - o.px) / 2 - 1);
    } else if (o.art === "avatar") {
      ctx.fillStyle = FARBEN.gold; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = FARBEN.kopfA; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r - Math.max(3, o.r * 0.08), 0, Math.PI * 2); ctx.fill();
      const px = Math.round(o.r * 0.74);
      ctx.font = F(px, 800); ctx.fillStyle = FARBEN.gold;
      const w = ctx.measureText(o.text).width; ctx.fillText(o.text, o.cx - w / 2, o.cy - Math.round(px * 0.56));
    } else if (o.art === "text") {
      ctx.font = F(o.px, o.w); ctx.fillStyle = farbe(o.farbe); sperren(o.sperren);
      o.zeilen.forEach((z, i) => {
        const x = o.mitte ? o.mitte - ctx.measureText(z).width / 2 : o.x;
        ctx.fillText(z, x, o.y + i * zeilenHoehe(o.px));
      });
      sperren(0);
    }
  }
  return canvas;
}

/** LE PNG DU PLAN : une seule photo, prête à partir d'un geste. */
export function planBildBlob(P, T, doc = globalThis.document, opts = {}) {
  const canvas = zeichnePlanBild(P, T, doc, opts);
  return new Promise((ok, fehler) => canvas.toBlob((b) => (b ? ok(b) : fehler(new Error("Bild konnte nicht erzeugt werden"))), "image/png"));
}
