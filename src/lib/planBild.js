// ============================================================
//  12.10.2026 — LE PLAN DE LA SEMAINE EN IMAGE, EN AGENDA, POUR WHATSAPP.
//
//  Wilfrid : « retravailler le Inhalt du WhatsApp de telle sorte que ce soit
//  le screenshot du Baustellenkasten avec toutes les infos qui sont dans le
//  texte actuel ; qu'ils reçoivent plutôt une image avec tout, là ils ont
//  rapidement l'info ». Premier jet en cartes empilées : « non ça ne me plaît
//  pas … tu peux faire ça en calendrier », puis le choix : l'AGENDA, un jour
//  par ligne, la date en grand à gauche, lisible au téléphone sans zoomer.
//
//  CE QUE L'IMAGE PORTE : exactement ce que porte le texte, lu du MÊME modèle
//  (`planModell`, planNachricht.js) : pour chaque Schicht le chantier,
//  l'horaire, la fonction, le client et l'A-Nr., l'adresse, le Treffpunkt,
//  l'Ansprechpartner, le Sakra, l'équipe avec ses numéros, le véhicule, le
//  matériel, le Hinweis, l'alerte « kritisch » et l'état de la réponse ; et
//  les jours sans travail, « frei ». Les libellés sont ceux du texte
//  (allemands, et traduits là où le texte les traduit).
//
//  CE QU'ELLE NE PORTE PAS : un lien. Une image ne se clique pas ; les routes
//  partent dans le texte qui l'accompagne (`planBildBegleittext`).
//
//  DEUX TEMPS : `planBildLayout` calcule lignes et hauteurs avec une fonction
//  de mesure (pure, testable sans navigateur) ; `zeichnePlanBild` peint sur un
//  canvas. Aucun service extérieur : le plan ne quitte pas l'appareil avant
//  que la Disposition l'envoie.
// ============================================================
import { DAYS_S } from "./dates.js";
import { PLAN_BITTE } from "./planNachricht.js";

export const BILD_BREITE = 1080;
const RAND = 36;
const DATUM_BREITE = 132;
const ABSTAND = 26;
const ZEILE_PAD = 22;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";
const F = (px, gewicht = 400) => `${gewicht} ${px}px ${FONT}`;

export const FARBEN = {
  grund: "#FFFFFF", kopf: "#1A2738", kopfText: "#FFFFFF", kopfLeise: "#B8C4D4",
  linie: "#DDE3EA", text: "#1A2738", leise: "#5B6B80", frei: "#9AA6B5",
  gruen: "#3E7A4C", gruenGrund: "#E3F1E6", offen: "#B7472A", offenGrund: "#FBE7E3",
  ausfall: "#7C8796", ausfallGrund: "#ECEFF3", freiGrund: "#F4F6F9",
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

/** Les lignes d'UNE Schicht, dans l'ordre du texte. `T` traduit ce que le
 *  texte traduit, et seulement cela. Chaque information tient sur une ligne
 *  « symbole Libellé: valeur », sans case vide. */
export function kartenFelder(e, T) {
  if (e.ausfall) return [
    { art: "ausfall", text: `🚫 ${T("Fällt aus")} — ${T(e.ausfall)}` },
    { art: "titel", text: e.baustelle },
    { art: "zeile", text: `ℹ️ ${T("Bitte nicht anreisen.")}` },
  ];
  const f = [
    { art: "titel", text: `${e.uhrzeit || "bitte prüfen"} · ${e.baustelle}` },
    { art: "funktion", text: e.funktion || "" },
  ];
  const feld = (label, wert) => { if (wert) f.push({ art: "feld", label, text: `${label}: ${wert}` }); };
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
  titel: { px: 30, w: 700, farbe: "text", luft: 4 },
  funktion: { px: 22, w: 600, farbe: "leise", luft: 8 },
  feld: { px: 23, w: 400, farbe: "text", luft: 4 },
  zeile: { px: 23, w: 400, farbe: "text", luft: 4 },
  ausfall: { px: 25, w: 700, farbe: "ausfall", luft: 6 },
  hinweis: { px: 23, w: 600, farbe: "hinweisText", luft: 6, grund: "hinweisGrund" },
  kritisch: { px: 23, w: 700, farbe: "kritischText", luft: 6, grund: "kritischGrund" },
  frei: { px: 26, w: 600, farbe: "frei", luft: 0 },
};
const zeilenHoehe = (px) => Math.round(px * 1.3);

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

/** L'état d'un jour pour la pastille de date : une réponse attendue passe
 *  devant tout (c'est ce que l'homme doit faire), puis le refus, puis le vert,
 *  puis l'annulé ; un état inconnu reste neutre. */
const tagZustand = (einsaetze) => {
  if (!einsaetze.length) return "frei";
  const st = einsaetze.map(antwortVon);
  if (st.some((s) => WARTET.has(s))) return "offen";
  if (st.some((s) => s === "abgelehnt")) return "abgelehnt";
  const echte = einsaetze.filter((e) => !e.ausfall);
  if (echte.length && echte.every((e) => antwortVon(e) === "bestaetigt")) return "gruen";
  if (!echte.length) return "ausfall";
  return "neutral";
};

/** La pastille à droite de l'horaire : ce que l'homme doit faire, ou ce
 *  qu'il a répondu. Rien quand on ne le sait pas. */
const markeVon = (e, T) => {
  const s = antwortVon(e);
  if (!s) return null;
  if (s === "bestaetigt") return { text: `✓ ${T("bestätigt")}`, farbe: "gruen", grund: "gruenGrund" };
  if (s === "abgelehnt") return { text: `✕ ${T("abgelehnt")}`, farbe: "offen", grund: "offenGrund" };
  return { text: `❗ ${T("Noch nicht bestätigt")}`, farbe: "offen", grund: "offenGrund" };
};

/** Calcule l'image entière sans la peindre. `messe(text, font)` rend une
 *  largeur en pixels. Rend { breite, hoehe, bloecke } ; un bloc « tag » par
 *  jour de la semaine, du lundi au dimanche. */
export function planBildLayout(P, T, messe, breite = BILD_BREITE) {
  const innen = breite - 2 * RAND;
  const bloecke = [];
  // En-tête : la même phrase que l'en-tête du message.
  const kopf = [
    { text: `JOSAN-BAHNBETRIEB · Einsatzplan KW ${P.kw}`, px: 26, w: 700, farbe: "kopfText" },
    { text: P.name, px: 40, w: 700, farbe: "kopfText" },
    { text: `${P.woche} · ${P.anzahl} Einsätze · ${P.stunden} h netto${P.ausfaelle ? ` · ${P.ausfaelle}× ${T("Ausfall")}` : ""}`, px: 22, w: 400, farbe: "kopfLeise" },
  ];
  let kh = 30;
  const kopfZeilen = kopf.map((k) => {
    const zeilen = umbrechen(k.text, innen, (s) => messe(s, F(k.px, k.w)));
    const z = { ...k, zeilen, y: kh };
    kh += zeilen.length * zeilenHoehe(k.px) + 4;
    return z;
  });
  kh += 26;
  bloecke.push({ art: "kopf", y: 0, hoehe: kh, zeilen: kopfZeilen });
  let y = kh;
  const textX = RAND + DATUM_BREITE + ABSTAND;
  const textBreite = breite - textX - RAND;
  const tage = P.wochentage || P.tage.map((t) => ({ tag: t.tag, datum: t.datum }));
  for (const wt of tage) {
    const einsaetze = ((P.tage.find((t) => t.tag === wt.tag) || {}).einsaetze) || [];
    const zustand = tagZustand(einsaetze);
    const teile = [];
    let h = ZEILE_PAD;
    if (!einsaetze.length) {
      teile.push({ text: T("frei"), px: STIL.frei.px, w: STIL.frei.w, farbe: STIL.frei.farbe, y: h, zeilen: [T("frei")], hoehe: zeilenHoehe(STIL.frei.px) });
      h += zeilenHoehe(STIL.frei.px);
    }
    einsaetze.forEach((e, i) => {
      if (i > 0) { teile.push({ trenner: true, y: h + 6 }); h += 18; }
      if (e.nr) {
        const n = `Einsatz ${e.nr}`;
        teile.push({ text: n, px: 18, w: 700, farbe: "leise", y: h, zeilen: [n], hoehe: zeilenHoehe(18) });
        h += zeilenHoehe(18);
      }
      // l'état de la réponse, à droite de l'horaire : ce que l'homme doit faire
      const marke = markeVon(e, T);
      const markeBreite = marke ? messe(marke.text, F(19, 700)) + 28 : 0;
      kartenFelder(e, T).forEach((fd, j) => {
        const s = STIL[fd.art] || STIL.zeile;
        const platz = textBreite - (s.grund ? 24 : 0) - (j === 0 && marke ? markeBreite + 12 : 0);
        const zeilen = umbrechen(fd.text, platz, (x) => messe(x, F(s.px, s.w)));
        const hoehe = zeilen.length * zeilenHoehe(s.px);
        teile.push({ text: fd.text, px: s.px, w: s.w, farbe: s.farbe, grund: s.grund || null,
          y: h + (s.grund ? 8 : 0), zeilen, hoehe, marke: j === 0 ? marke : null, markeBreite });
        h += hoehe + s.luft + (s.grund ? 16 : 0);
      });
    });
    h = Math.max(h + ZEILE_PAD, 118);
    bloecke.push({ art: "tag", tag: wt.tag, datum: wt.datum, zustand, y, hoehe: h, teile });
    y += h;
  }
  const fuss = [`${T(PLAN_BITTE)}`, "Josan-Bahnbetrieb · Disposition"];
  bloecke.push({ art: "fuss", y: y + 22, zeilen: fuss });
  y += 22 + zeilenHoehe(24) + 4 + zeilenHoehe(20) + 30;
  return { breite, hoehe: Math.ceil(y), textX, bloecke };
}

const rundRechteck = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const PASTILLE = {
  offen: { grund: "offenGrund", text: "offen" }, abgelehnt: { grund: "offenGrund", text: "offen" },
  gruen: { grund: "gruenGrund", text: "gruen" }, neutral: { grund: "freiGrund", text: "text" },
  ausfall: { grund: "ausfallGrund", text: "ausfall" }, frei: { grund: "freiGrund", text: "frei" },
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
  const zentriert = (text, cx, y, px, w, farbe) => {
    ctx.font = F(px, w); ctx.fillStyle = FARBEN[farbe] || farbe;
    ctx.fillText(text, cx - ctx.measureText(text).width / 2, y);
  };
  const textBreite = L.breite - L.textX - RAND;
  for (const b of L.bloecke) {
    if (b.art === "kopf") {
      ctx.fillStyle = FARBEN.kopf; ctx.fillRect(0, 0, L.breite, b.hoehe);
      for (const z of b.zeilen) schreibe(z.zeilen, RAND, z.y, z.px, z.w, z.farbe);
    } else if (b.art === "tag") {
      // la ligne du jour, et la pastille de date à gauche
      ctx.fillStyle = FARBEN.linie; ctx.fillRect(RAND, b.y + b.hoehe - 1, L.breite - 2 * RAND, 2);
      const p = PASTILLE[b.zustand];
      const px = RAND, py = b.y + ZEILE_PAD - 4, pw = DATUM_BREITE, ph = 96;
      ctx.fillStyle = FARBEN[p.grund]; rundRechteck(ctx, px, py, pw, ph, 16); ctx.fill();
      const [tag, monat] = String(b.datum || "").split(".");
      zentriert(T(DAYS_S[b.tag]).toUpperCase(), px + pw / 2, py + 10, 22, 700, p.text);
      zentriert(tag || "", px + pw / 2, py + 36, 40, 700, b.zustand === "frei" ? "frei" : "text");
      zentriert(monat ? `.${monat}.` : "", px + pw / 2, py + 76, 15, 600, "leise");
      for (const t of b.teile) {
        if (t.trenner) { ctx.fillStyle = FARBEN.linie; ctx.fillRect(L.textX, b.y + t.y, textBreite, 2); continue; }
        if (t.grund) {
          ctx.fillStyle = FARBEN[t.grund];
          rundRechteck(ctx, L.textX - 10, b.y + t.y - 8, textBreite + 10, t.hoehe + 16, 10); ctx.fill();
        }
        schreibe(t.zeilen, L.textX + (t.grund ? 6 : 0), b.y + t.y, t.px, t.w, t.farbe);
        if (t.marke) {
          const mx = L.breite - RAND - t.markeBreite;
          ctx.fillStyle = FARBEN[t.marke.grund]; rundRechteck(ctx, mx, b.y + t.y, t.markeBreite, 34, 17); ctx.fill();
          ctx.font = F(19, 700); ctx.fillStyle = FARBEN[t.marke.farbe];
          ctx.fillText(t.marke.text, mx + 14, b.y + t.y + 7);
        }
      }
    } else if (b.art === "fuss") {
      schreibe([b.zeilen[0]], RAND, b.y, 24, 700, "text");
      schreibe([b.zeilen[1]], RAND, b.y + zeilenHoehe(24) + 4, 20, 400, "leise");
    }
  }
  return canvas;
}

/** Le PNG du plan, prêt à partager. */
export function planBildBlob(P, T, doc = globalThis.document) {
  const canvas = zeichnePlanBild(P, T, doc);
  return new Promise((ok, fehler) => canvas.toBlob((b) => (b ? ok(b) : fehler(new Error("Bild konnte nicht erzeugt werden"))), "image/png"));
}
