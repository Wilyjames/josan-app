// ============================================================
//  12.10.2026 — LE PLAN DE LA SEMAINE EN IMAGE, POUR WHATSAPP.
//
//  Wilfrid, dans l'ordre : « qu'ils reçoivent plutôt une image avec tout, là
//  ils ont rapidement l'info » ; « tu peux faire ça en calendrier » (l'agenda,
//  un jour par ligne) ; « l'agenda ne doit pas montrer les jours vides » ;
//  puis, le soir : « la photo doit être encore plus premium et le titre c'est
//  plutôt Josan-Cockpit ; la photo doit être personnalisée au Mitarbeiter ;
//  pas trop serrée, spacieuse, premium », et « les noms de la Team doivent
//  avoir également leur fonction ; toutes les infos autour de la Schicht ».
//
//  CE QUE L'IMAGE PORTE : ce que porte le texte, lu du MÊME modèle
//  (`planModell`, planNachricht.js), jour TRAVAILLÉ par jour : une carte par
//  Schicht, sa date, son horaire, son chantier, la fonction de l'homme, puis
//  des rubriques aérées (Kunde, Ort, Kontakt, Team, Fahrzeug, Material,
//  Sicherheit, Hinweise). L'en-tête l'appelle par son prénom.
//
//  CE QU'ELLE NE PORTE PAS : un lien (une image ne se clique pas).
//
//  DEUX TEMPS : `planBildLayout` calcule tout (pur, mesurable sans
//  navigateur) ; `zeichnePlanBilder` peint une toile par page. Aucun service
//  extérieur : le plan ne quitte pas l'appareil avant que la Disposition
//  l'envoie. Les mots sont ceux du dictionnaire (aucune clé neuve) ou ceux du
//  texte WhatsApp (allemands, comme lui).
// ============================================================
import { DAYS_S, MONATE } from "./dates.js";
import { PLAN_BITTE, teamText, kontaktText, einweisungText } from "./planNachricht.js";

export const BILD_BREITE = 1080;
const RAND = 56;
const PAD = 44;
const KARTEN_ABSTAND = 34;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";
const F = (px, gewicht = 400) => `${gewicht} ${px}px ${FONT}`;
const zeilenHoehe = (px) => Math.round(px * 1.38);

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
 *  l'homme, pour les lignes qui parlent de lui (il conduit, il est Sakra) dans
 *  des mots que le dictionnaire traduit. */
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
/** La pastille d'état, en haut à droite : ce que l'homme doit faire, ou ce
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

// ------------------------------------------------------------
//  12.10.2026 (soir) — L'IMAGE PREND LA LARGEUR DU TÉLÉPHONE.
//  Wilfrid : « la photo ne prend pas la largeur du téléphone ». Une seule
//  image de 1080 × 6800 s'ouvre dans WhatsApp ajustée à la HAUTEUR de
//  l'écran : une bande d'un tiers de sa largeur, illisible sans zoom. Le
//  plan se découpe donc en PAGES au format d'un téléphone (au plus
//  1080 × 2160, soit 1 : 2), qui s'ouvrent pleine largeur et se
//  feuillettent. Une carte ne se coupe jamais entre deux pages ; chaque page
//  porte l'en-tête à son nom et son numéro (« 2/3 »), la dernière la demande.
// ------------------------------------------------------------
export const SEITE_MAX_HOEHE = 2160;
const KOPF_GROSS = 330;
const KOPF_KLEIN = 150;
const SEITEN_FUSS_H = 92;

/** Calcule les pages sans les peindre. `messe(text, font)` rend une largeur
 *  en pixels. Rend { breite, seiten: [{ hoehe, ops }], karten, fuss } :
 *  `ops` est la liste des gestes de peinture d'une page, `karten` une entrée
 *  par Schicht { tag, zustand, marke, seite, y, hoehe, texte }.
 *  `opts.monatsName(i)` nomme le mois (0 à 11) dans la langue de l'homme ;
 *  par défaut, l'abrégé allemand. `opts.maxHoehe` borne une page. */
export function planBildLayout(P, T, messe, breite = BILD_BREITE, opts = {}) {
  const monatsName = opts.monatsName || ((i) => MONATE[i] || "");
  const maxHoehe = opts.maxHoehe || SEITE_MAX_HOEHE;
  const innen = breite - 2 * RAND;
  const vorname = String(P.name || "").trim().split(/\s+/)[0] || P.name;
  // ---- une carte par Schicht, chacune dans son propre repère
  const textX = RAND + PAD;
  const textBreite = innen - 2 * PAD;
  const bloecke = [];
  for (const t of P.tage) for (const e of t.einsaetze) {
    const zustand = zustandVon(e);
    const marke = markeVon(e, T);
    const karte = [];
    let h = PAD;
    // la date : le jour en court, le numéro en grand
    const [tagNr, monat] = String(t.datum || "").split(".");
    karte.push({ art: "text", x: textX, y: h, px: 22, w: 800, farbe: "gold", zeilen: [T(DAYS_S[t.tag]).toUpperCase()], sperren: 2 });
    karte.push({ art: "text", x: textX, y: h + 30, px: 52, w: 800, farbe: "text", zeilen: [tagNr || ""] });
    const monatText = monat ? String(monatsName(Number(monat) - 1) || monat).replace(/\.$/, "").toUpperCase() : "";
    karte.push({ art: "text", x: textX + 2, y: h + 100, px: 20, w: 700, farbe: "leise", zeilen: [monatText], sperren: 2 });
    const kx = textX + 140;
    const kBreite = textBreite - 140;
    let kh = h;
    if (marke) {
      const mw = messe(marke.text, F(20, 800)) + 36;
      karte.push({ art: "pille", x: RAND + innen - PAD - mw, y: h - 4, w: mw, h: 44, grund: marke.grund, farbe: marke.farbe, text: marke.text, px: 20, gewicht: 800 });
      kh += 56;
    }
    if (e.nr) { karte.push({ art: "text", x: kx, y: kh, px: 20, w: 700, farbe: "leise", zeilen: [`${T("Schicht")} ${e.nr}`] }); kh += zeilenHoehe(20); }
    if (!e.ausfall) {
      karte.push({ art: "text", x: kx, y: kh, px: 40, w: 800, farbe: "text", zeilen: [`🕒 ${e.uhrzeit || "bitte prüfen"}`] });
      kh += zeilenHoehe(40) + 2;
    }
    const bZeilen = umbrechen(`🏗 ${e.baustelle}`, kBreite, (s) => messe(s, F(32, 700)));
    karte.push({ art: "text", x: kx, y: kh, px: 32, w: 700, farbe: e.ausfall ? "ausfall" : "text", zeilen: bZeilen });
    kh += bZeilen.length * zeilenHoehe(32) + 8;
    if (!e.ausfall && e.funktion) {
      const f = `${T("Funktion")}: ${e.funktion}${e.zweitfunktion ? ` / ${e.zweitfunktion}` : ""}`;
      const fw = messe(f, F(22, 700)) + 36;
      karte.push({ art: "pille", x: kx, y: kh + 4, w: fw, h: 44, grund: "goldHell", farbe: "kopfA", text: f, px: 22, gewicht: 700 });
      kh += 60;
    }
    h = Math.max(kh, h + 140) + 18;
    // les rubriques, aérées
    for (const r of kartenRubriken(e, T, vorname)) {
      karte.push({ art: "linie", x: textX, y: h, w: textBreite });
      h += 26;
      if (r.titel) {
        karte.push({ art: "text", x: textX, y: h, px: 19, w: 800, farbe: "leise", zeilen: [r.titel.toUpperCase()], sperren: 2 });
        h += zeilenHoehe(19) + 8;
      }
      for (const z of r.zeilen) {
        const px = z.art === "ausfall" ? 28 : 25;
        const gewicht = z.art === "kritisch" || z.art === "ausfall" ? 800 : z.art === "hinweis" ? 600 : 400;
        const farbe = z.art === "kritisch" ? "kritischText" : z.art === "hinweis" ? "hinweisText" : z.art === "ausfall" ? "ausfall" : "text";
        const grund = z.art === "kritisch" ? "kritischGrund" : z.art === "hinweis" ? "hinweisGrund" : null;
        // la suite d'une ligne coupée s'aligne sous le texte, pas sous l'icône
        const kopf = /^[^\p{L}\p{N}]\S*\s/u.exec(z.text);
        const einzug = kopf ? Math.round(messe(kopf[0], F(px, gewicht))) : 0;
        const zeilen = umbrechen(z.text, textBreite - (grund ? 36 : 0) - einzug, (s) => messe(s, F(px, gewicht)));
        const zh = zeilen.length * zeilenHoehe(px);
        if (grund) karte.push({ art: "flaeche", x: textX - 2, y: h - 8, w: textBreite + 4, h: zh + 16, grund });
        karte.push({ art: "text", x: textX + (grund ? 16 : 0), y: h, px, w: gewicht, farbe, zeilen, einzug });
        h += zh + (grund ? 18 : 10);
      }
      h += 6;
    }
    h += PAD - 10;
    bloecke.push({ tag: t.tag, zustand, marke, h, ops: karte,
      texte: karte.filter((o) => o.art === "text" || o.art === "pille").map((o) => (o.zeilen ? o.zeilen.join(" ") : o.text)) });
  }
  // ---- le pied de la dernière page : la demande, puis la signature
  const bitte = umbrechen(T(PLAN_BITTE), innen, (s) => messe(s, F(30, 800)));
  const fussH = 40 + bitte.length * zeilenHoehe(30) + 8 + zeilenHoehe(20);
  // ---- la mise en pages : une carte entière, ou la page suivante
  const seiten = [];
  const karten = [];
  let seite = null;
  let y = 0;
  const neueSeite = () => {
    seite = { kopfH: seiten.length ? KOPF_KLEIN : KOPF_GROSS, ops: [], ende: 0 };
    seiten.push(seite);
    y = seite.kopfH + 40;
  };
  neueSeite();
  bloecke.forEach((b, i) => {
    const letzte = i === bloecke.length - 1;
    const braucht = b.h + (letzte ? KARTEN_ABSTAND + fussH : 0) + SEITEN_FUSS_H;
    if (y > seite.kopfH + 40 && y + braucht > maxHoehe) neueSeite();
    seite.ops.push({ art: "karte", x: RAND, y, w: innen, h: b.h, streifen: STREIFEN[b.zustand] || "linie" });
    for (const o of b.ops) seite.ops.push({ ...o, y: y + o.y });
    karten.push({ tag: b.tag, zustand: b.zustand, marke: b.marke, seite: seiten.length - 1, y, hoehe: b.h, texte: b.texte });
    seite.ende = y + b.h;
    y += b.h + KARTEN_ABSTAND;
  });
  let fy = bloecke.length ? seite.ende + KARTEN_ABSTAND + 10 : y;
  seite.ops.push({ art: "linie", x: RAND + innen / 2 - 60, y: fy, w: 120, farbe: "gold" });
  fy += 30;
  seite.ops.push({ art: "text", x: RAND, y: fy, px: 30, w: 800, farbe: "text", zeilen: bitte, mitte: breite / 2 });
  fy += bitte.length * zeilenHoehe(30) + 8;
  seite.ops.push({ art: "text", x: RAND, y: fy, px: 20, w: 600, farbe: "leise", zeilen: ["Josan-Cockpit · Disposition"], mitte: breite / 2 });
  seite.ende = fy + zeilenHoehe(20);
  // ---- l'en-tête de chaque page, à son nom, et son numéro
  const anzahl = seiten.length;
  const chips = [`${P.anzahl} ${T("Einsätze")}`, `${P.stunden} h netto`];
  if (P.ausfaelle) chips.push(`${P.ausfaelle}× ${T("Ausfall")}`);
  const kopfOps = (nr) => {
    const k = [];
    if (nr === 0) {
      k.push({ art: "kopf", y: 0, h: KOPF_GROSS });
      k.push({ art: "text", x: RAND, y: 48, px: 22, w: 800, farbe: "gold", zeilen: ["JOSAN-COCKPIT"], sperren: 4 });
      k.push({ art: "text", x: RAND, y: 104, px: 54, w: 800, farbe: "weiss", zeilen: [`${T("Hallo")} ${vorname},`] });
      k.push({ art: "text", x: RAND, y: 182, px: 26, w: 500, farbe: "weissLeise",
        zeilen: [`${T("Einsatzplan")} · ${T("KW")} ${P.kw} · ${P.woche}`] });
      let cx = RAND;
      for (const c of chips) {
        const w = messe(c, F(22, 700)) + 40;
        k.push({ art: "pille", x: cx, y: 238, w, h: 46, grund: "goldHell", farbe: "kopfA", text: c, px: 22, gewicht: 700 });
        cx += w + 14;
      }
      k.push({ art: "avatar", cx: breite - RAND - 62, cy: 150, r: 62, text: initialen(P.name) });
    } else {
      k.push({ art: "kopf", y: 0, h: KOPF_KLEIN });
      k.push({ art: "text", x: RAND, y: 34, px: 20, w: 800, farbe: "gold", zeilen: ["JOSAN-COCKPIT"], sperren: 4 });
      k.push({ art: "text", x: RAND, y: 70, px: 34, w: 800, farbe: "weiss",
        zeilen: [`${vorname} · ${T("KW")} ${P.kw}`] });
      k.push({ art: "avatar", cx: breite - RAND - 42, cy: 72, r: 42, text: initialen(P.name) });
    }
    return k;
  };
  const fertig = seiten.map((s, nr) => {
    const ops = [...kopfOps(nr), ...s.ops];
    let hoehe = s.ende;
    if (anzahl > 1) {
      ops.push({ art: "text", x: RAND, y: hoehe + 34, px: 22, w: 700, farbe: "leise", zeilen: [`${nr + 1} / ${anzahl}`], mitte: breite / 2, sperren: 2 });
      hoehe += SEITEN_FUSS_H;
    } else hoehe += RAND;
    return { hoehe: Math.ceil(hoehe), ops };
  });
  return { breite, seiten: fertig, karten, fuss: bitte.join(" ") };
}

const rund = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

/** Peint les pages du plan, une toile par page, et les rend. */
export function zeichnePlanBilder(P, T, doc = globalThis.document, opts = {}) {
  const mess = doc.createElement("canvas").getContext("2d");
  const messe = (s, font) => { mess.font = font; return mess.measureText(s).width; };
  const L = planBildLayout(P, T, messe, BILD_BREITE, opts);
  return L.seiten.map((S) => {
    const canvas = doc.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = L.breite; canvas.height = S.hoehe;
    ctx.textBaseline = "top";
    ctx.fillStyle = FARBEN.grund; ctx.fillRect(0, 0, L.breite, S.hoehe);
    const farbe = (f) => FARBEN[f] || f;
    const sperren = (px) => { if ("letterSpacing" in ctx) ctx.letterSpacing = `${px || 0}px`; };
    for (const o of S.ops) {
      if (o.art === "kopf") {
        const g = ctx.createLinearGradient(0, 0, L.breite, o.h);
        g.addColorStop(0, FARBEN.kopfA); g.addColorStop(1, FARBEN.kopfB);
        ctx.fillStyle = g; ctx.fillRect(0, o.y, L.breite, o.h);
        ctx.fillStyle = FARBEN.gold; ctx.fillRect(0, o.y + o.h - 6, L.breite, 6);
      } else if (o.art === "karte") {
        ctx.save(); ctx.shadowColor = FARBEN.schatten; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
        ctx.fillStyle = FARBEN.karte; rund(ctx, o.x, o.y, o.w, o.h, 28); ctx.fill(); ctx.restore();
        ctx.save(); rund(ctx, o.x, o.y, o.w, o.h, 28); ctx.clip();
        ctx.fillStyle = farbe(o.streifen); ctx.fillRect(o.x, o.y, 10, o.h); ctx.restore();
      } else if (o.art === "linie") {
        ctx.fillStyle = farbe(o.farbe || "linie"); ctx.fillRect(o.x, o.y, o.w, 2);
      } else if (o.art === "flaeche") {
        ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, 14); ctx.fill();
      } else if (o.art === "pille") {
        ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, o.h / 2); ctx.fill();
        ctx.font = F(o.px, o.gewicht); ctx.fillStyle = farbe(o.farbe);
        ctx.fillText(o.text, o.x + 18, o.y + (o.h - o.px) / 2 - 1);
      } else if (o.art === "avatar") {
        ctx.fillStyle = FARBEN.gold; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = FARBEN.kopfA; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r - 5, 0, Math.PI * 2); ctx.fill();
        const px = Math.round(o.r * 0.74);
        ctx.font = F(px, 800); ctx.fillStyle = FARBEN.gold;
        const w = ctx.measureText(o.text).width; ctx.fillText(o.text, o.cx - w / 2, o.cy - Math.round(px * 0.56));
      } else if (o.art === "text") {
        ctx.font = F(o.px, o.w); ctx.fillStyle = farbe(o.farbe); sperren(o.sperren);
        o.zeilen.forEach((z, i) => {
          const x = o.mitte ? o.mitte - ctx.measureText(z).width / 2 : o.x + (i && o.einzug ? o.einzug : 0);
          ctx.fillText(z, x, o.y + i * zeilenHoehe(o.px));
        });
        sperren(0);
      }
    }
    return canvas;
  });
}

/** Les PNG du plan, une par page, prêtes à partager. */
export function planBildBlobs(P, T, doc = globalThis.document, opts = {}) {
  return Promise.all(zeichnePlanBilder(P, T, doc, opts).map((canvas) => new Promise((ok, fehler) =>
    canvas.toBlob((b) => (b ? ok(b) : fehler(new Error("Bild konnte nicht erzeugt werden"))), "image/png"))));
}
