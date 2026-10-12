// ============================================================
//  12.10.2026 — LE PLAN DE LA SEMAINE EN IMAGE, POUR WHATSAPP.
//
//  Wilfrid : « retravailler le Inhalt du WhatsApp de telle sorte que ce soit
//  le screenshot du Baustellenkasten avec toutes les infos qui sont dans le
//  texte actuel ; qu'ils reçoivent plutôt une image avec tout, là ils ont
//  rapidement l'info ».
//
//  CE QUE L'IMAGE PORTE : exactement ce que porte le texte, lu du MÊME modèle
//  (`planModell`, planNachricht.js) : une carte par Schicht, comme le
//  Baustellenkasten du Wochenplan, avec le jour, le chantier, la fonction,
//  l'horaire, le client et l'A-Nr., l'adresse, le Treffpunkt,
//  l'Ansprechpartner, le Sakra, l'équipe avec ses numéros, le véhicule, le
//  matériel, le Hinweis, l'alerte « kritisch » et l'état de la réponse. Les
//  libellés sont ceux du texte (allemands, et traduits là où le texte les
//  traduit) : l'image ne raconte pas une autre semaine que le message.
//
//  CE QU'ELLE NE PORTE PAS : un lien. Une image ne se clique pas ; les routes
//  partent dans le texte qui l'accompagne (`planBildBegleittext`).
//
//  DEUX TEMPS : `planBildLayout` calcule les lignes et les hauteurs avec une
//  fonction de mesure (pure, testable sans navigateur) ; `zeichnePlanBild`
//  peint sur un canvas. Aucun service extérieur, aucune bibliothèque : le
//  plan ne quitte pas l'appareil avant que la Disposition l'envoie.
// ============================================================
import { DAYS } from "./dates.js";

export const BILD_BREITE = 1080;
const RAND = 40;
const KARTE_PAD = 28;
const STREIFEN = 12;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";
const F = (px, gewicht = 400) => `${gewicht} ${px}px ${FONT}`;

export const FARBEN = {
  grund: "#EEF2F6", kopf: "#1A2738", kopfText: "#FFFFFF", kopfLeise: "#B8C4D4",
  karte: "#FFFFFF", rand: "#D5DDE7", text: "#1A2738", leise: "#5B6B80",
  gruen: "#3E7A4C", offen: "#B7472A", ausfall: "#8A95A5",
  hinweisGrund: "#FFF4D6", hinweisText: "#6B4A00",
  kritischGrund: "#FDE3E1", kritischText: "#A2332F",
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

/** Les champs d'une carte, dans l'ordre du texte. `T` traduit ce que le
 *  texte traduit, et seulement cela. */
export function kartenFelder(e, T) {
  if (e.ausfall) return [
    { art: "ausfall", text: `🚫 ${T("Fällt aus")} — ${T(e.ausfall)}` },
    { art: "titel", text: `🏗 ${e.baustelle}` },
    { art: "zeile", text: `ℹ️ ${T("Bitte nicht anreisen.")}` },
  ];
  const f = [
    { art: "titel", text: `🏗 ${e.baustelle}` },
    { art: "funktion", text: e.funktion || "" },
    { art: "zeit", text: `🕒 ${e.uhrzeit || "bitte prüfen"}` },
  ];
  const feld = (label, wert) => { if (wert) f.push({ art: "feld", label, text: wert }); };
  feld("🧾 Kunde", `${e.kunde}${e.kunde && e.anr ? " · " : ""}${e.anr ? `A-Nr. ${e.anr}` : ""}`);
  feld("🗺 Adresse", e.addr);
  feld("📍 Treffpunkt", e.treffpunkt);
  if (e.route) feld("➡️ Route", "Link in der Nachricht");
  feld("👤 Ansprechpartner", e.ap);
  if (e.sakra) feld("⭐ Sakra", e.sakra.du ? `Du bist Sakra dieser Schicht (${e.sakra.funktion})`
    : `${e.sakra.name}${e.sakra.tel ? ` (+${e.sakra.tel})` : ""}`);
  if (e.team.length) feld("👥 Team", e.team.map(mitTel).join(", "));
  if (e.fahrzeug && e.fahrzeug.du) feld("🚗 Fahrzeug", "Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren");
  else if (e.fahrzeug) feld("🚗 Fahrgemeinschaft", `mit ${e.fahrzeug.mit.map(mitTel).join(", ")}`);
  if (e.material.length) feld("🧰 Material", e.material.map(materialText).join(" · "));
  if (e.hinweis) f.push({ art: "hinweis", text: `⚑ Hinweis: ${e.hinweis}` });
  if (e.kritisch) f.push({ art: "kritisch", text: KRITISCH });
  return f;
}

const STIL = {
  titel: { px: 34, w: 700, farbe: "text", luft: 6 },
  funktion: { px: 24, w: 600, farbe: "leise", luft: 10 },
  zeit: { px: 32, w: 700, farbe: "text", luft: 14 },
  label: { px: 20, w: 600, farbe: "leise", luft: 2 },
  feld: { px: 25, w: 400, farbe: "text", luft: 12 },
  zeile: { px: 25, w: 400, farbe: "text", luft: 10 },
  ausfall: { px: 28, w: 700, farbe: "ausfall", luft: 10 },
  hinweis: { px: 25, w: 600, farbe: "hinweisText", luft: 12, grund: "hinweisGrund" },
  kritisch: { px: 25, w: 700, farbe: "kritischText", luft: 12, grund: "kritischGrund" },
};
const zeilenHoehe = (px) => Math.round(px * 1.32);

/** Calcule l'image entière sans la peindre : chaque bloc avec ses lignes,
 *  sa police, sa position. `messe(text, font)` rend une largeur en pixels. */
export function planBildLayout(P, T, messe, breite = BILD_BREITE) {
  const innen = breite - 2 * RAND;
  const bloecke = [];
  // En-tête : la même phrase que l'en-tête du message.
  const kopf = [
    { text: `JOSAN-BAHNBETRIEB · Einsatzplan KW ${P.kw}`, px: 30, w: 700, farbe: "kopfText" },
    { text: P.woche, px: 22, w: 400, farbe: "kopfLeise" },
    { text: P.name, px: 40, w: 700, farbe: "kopfText" },
    { text: `${P.anzahl} Einsätze · ${P.stunden} h netto${P.ausfaelle ? ` · ${P.ausfaelle}× ${T("Ausfall")}` : ""}`, px: 24, w: 600, farbe: "kopfLeise" },
  ];
  let kh = RAND;
  const kopfZeilen = kopf.map((k) => {
    const zeilen = umbrechen(k.text, innen, (s) => messe(s, F(k.px, k.w)));
    const z = { ...k, zeilen, y: kh };
    kh += zeilen.length * zeilenHoehe(k.px) + 6;
    return z;
  });
  kh += RAND - 6;
  bloecke.push({ art: "kopf", y: 0, hoehe: kh, zeilen: kopfZeilen });
  let y = kh + 28;
  const textBreite = innen - STREIFEN - 2 * KARTE_PAD;
  for (const t of P.tage) for (const e of t.einsaetze) {
    const zustand = e.ausfall ? "ausfall" : e.unbestaetigt ? "offen" : "gruen";
    const tagKopf = `${T(DAYS[t.tag])}, ${t.datum}${e.nr ? ` · Einsatz ${e.nr}` : ""}`;
    const marke = e.ausfall ? "" : e.unbestaetigt ? `❗ ${T("Noch nicht bestätigt")}` : "";
    let h = KARTE_PAD;
    const teile = [];
    teile.push({ text: tagKopf, px: 26, w: 700, farbe: "leise", y: h, zeilen: [tagKopf] });
    h += zeilenHoehe(26) + 8;
    for (const fd of kartenFelder(e, T)) {
      if (fd.art === "feld") {
        teile.push({ text: fd.label, px: STIL.label.px, w: STIL.label.w, farbe: STIL.label.farbe, y: h, zeilen: [fd.label] });
        h += zeilenHoehe(STIL.label.px) + STIL.label.luft;
      }
      const s = STIL[fd.art] || STIL.zeile;
      const zeilen = umbrechen(fd.text, textBreite - (s.grund ? 24 : 0), (x) => messe(x, F(s.px, s.w)));
      const hoehe = zeilen.length * zeilenHoehe(s.px);
      teile.push({ text: fd.text, px: s.px, w: s.w, farbe: s.farbe, grund: s.grund || null, y: h + (s.grund ? 10 : 0), zeilen, hoehe });
      h += hoehe + s.luft + (s.grund ? 20 : 0);
    }
    h += KARTE_PAD - 10;
    bloecke.push({ art: "karte", zustand, marke, y, hoehe: h, teile });
    y += h + 22;
  }
  const fuss = [`${T("Bitte kurz in der App bestätigen. Danke!")}`, "Josan-Bahnbetrieb · Disposition"];
  bloecke.push({ art: "fuss", y: y + 6, hoehe: 2 * zeilenHoehe(24) + 10, zeilen: fuss });
  y += 2 * zeilenHoehe(24) + 10 + RAND;
  return { breite, hoehe: Math.ceil(y), bloecke };
}

const rundRechteck = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

/** Peint le plan sur un canvas neuf et le rend. */
export function zeichnePlanBild(P, T, doc = globalThis.document) {
  const canvas = doc.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const messe = (s, font) => { ctx.font = font; return ctx.measureText(s).width; };
  const L = planBildLayout(P, T, messe);
  canvas.width = L.breite; canvas.height = L.hoehe;
  ctx.textBaseline = "top";
  ctx.fillStyle = FARBEN.grund; ctx.fillRect(0, 0, L.breite, L.hoehe);
  const schreibe = (zeilen, x, y, px, w, farbe) => {
    ctx.font = F(px, w); ctx.fillStyle = FARBEN[farbe] || farbe;
    zeilen.forEach((z, i) => ctx.fillText(z, x, y + i * zeilenHoehe(px)));
  };
  for (const b of L.bloecke) {
    if (b.art === "kopf") {
      ctx.fillStyle = FARBEN.kopf; ctx.fillRect(0, 0, L.breite, b.hoehe);
      for (const z of b.zeilen) schreibe(z.zeilen, RAND, z.y, z.px, z.w, z.farbe);
    } else if (b.art === "karte") {
      const x = RAND; const w = L.breite - 2 * RAND;
      ctx.fillStyle = FARBEN.karte; rundRechteck(ctx, x, b.y, w, b.hoehe, 18); ctx.fill();
      ctx.strokeStyle = FARBEN.rand; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); rundRechteck(ctx, x, b.y, w, b.hoehe, 18); ctx.clip();
      ctx.fillStyle = FARBEN[b.zustand]; ctx.fillRect(x, b.y, STREIFEN, b.hoehe);
      ctx.restore();
      const tx = x + STREIFEN + KARTE_PAD;
      if (b.marke) {
        ctx.font = F(22, 700); const mw = ctx.measureText(b.marke).width;
        ctx.fillStyle = FARBEN.kritischGrund; rundRechteck(ctx, x + w - KARTE_PAD - mw - 24, b.y + KARTE_PAD - 4, mw + 24, 38, 19); ctx.fill();
        ctx.fillStyle = FARBEN.offen; ctx.fillText(b.marke, x + w - KARTE_PAD - mw - 12, b.y + KARTE_PAD + 4);
      }
      for (const t of b.teile) {
        if (t.grund) {
          ctx.fillStyle = FARBEN[t.grund];
          rundRechteck(ctx, tx - 12, b.y + t.y - 10, w - STREIFEN - 2 * KARTE_PAD + 24, t.hoehe + 20, 12); ctx.fill();
        }
        schreibe(t.zeilen, tx, b.y + t.y, t.px, t.w, t.farbe);
      }
    } else if (b.art === "fuss") {
      schreibe([b.zeilen[0]], RAND, b.y, 24, 700, "text");
      schreibe([b.zeilen[1]], RAND, b.y + zeilenHoehe(24) + 4, 22, 400, "leise");
    }
  }
  return canvas;
}

/** Le PNG du plan, prêt à partager. */
export function planBildBlob(P, T, doc = globalThis.document) {
  const canvas = zeichnePlanBild(P, T, doc);
  return new Promise((ok, fehler) => canvas.toBlob((b) => (b ? ok(b) : fehler(new Error("Bild konnte nicht erzeugt werden"))), "image/png"));
}
