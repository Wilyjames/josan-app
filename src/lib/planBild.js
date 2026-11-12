// ============================================================
//  13.10.2026 — LE PLAN DE LA SEMAINE EN UNE SEULE PHOTO, POUR WHATSAPP.
//
//  le propriétaire, dans l'ordre : « qu'ils reçoivent plutôt une image avec tout » ;
//  « tu peux faire ça en calendrier » ; « l'agenda ne doit pas montrer les
//  jours vides » ; « la photo doit être premium, le titre c'est Josan-Cockpit,
//  personnalisée au Mitarbeiter » ; puis, le 13.10 : « les jours du
//  Mitarbeiter doivent SUFFIRE SUR UNE PHOTO » ; « c'est trop serré » ; « tu
//  ne peux pas mettre la photo sur l'HORIZONTAL ? chaque journée est une
//  COLONNE, pas une ligne » ; « la photo n'est pas premium » ; et enfin
//  « ON DOIT POUVOIR LIRE TRÈS BIEN CE QUI SE PASSE ».
//
//  CE QUE « PREMIUM » VEUT DIRE ICI, APRÈS SON REFUS. La première colonne
//  essayée était juste : une journée, une colonne. Elle n'était pas premium
//  pour quatre raisons nommables, et chacune a sa réponse dans ce fichier :
//   ① les colonnes avaient des hauteurs inégales et laissaient un grand vide
//     en bas à droite → elles tiennent maintenant toutes dans un PANNEAU DE
//     MÊME HAUTEUR, posé sur la même ligne de base ;
//   ② une émoticône devant chaque ligne, qui répétait un mot déjà écrit
//     (« 📍 Point de rencontre: … ») → les émoticônes sortent de la feuille ;
//     c'est le LIBELLÉ qui porte le sens, en petites capitales, et la valeur
//     qui porte l'information ;
//   ③ tout avait le même poids, donc rien ne se lisait d'abord → l'heure est
//     la plus grande chose de la carte, le chantier vient après, le reste est
//     une liste de couples libellé/valeur, et une règle fine sépare les
//     groupes sans les nommer ;
//   ④ le texte était petit → il est GRAND, et c'est la largeur de la feuille
//     qui cède, jamais la taille des lettres : la densité ne descend pas sous
//     son plancher, et quand ça ne tient pas, la colonne s'élargit.
//
//  CE QUE L'IMAGE PORTE : ce que porte le texte, lu du MÊME modèle
//  (`planModell`, planNachricht.js), jour TRAVAILLÉ par jour. CE QU'ELLE NE
//  PORTE PAS : un lien — une image ne se clique pas.
//
//  DEUX TEMPS : `planBildLayout` calcule tout (pur, mesurable sans
//  navigateur) ; `zeichnePlanBild` peint. Aucun service extérieur : le plan ne
//  quitte pas l'appareil avant que la Disposition l'envoie. Les mots sont ceux
//  du dictionnaire (aucune clé neuve) ou ceux du texte WhatsApp.
// ============================================================
import { DAYS_S, MONATE } from "./dates.js";
import { PLAN_BITTE, teamText, kontaktText, einweisungText, materialText } from "./planNachricht.js";

/** La largeur d'une colonne de jour, à densité 1. Elle est large parce qu'on
 *  doit « très bien lire ce qui se passe » : une valeur tient sur une ligne,
 *  pas sur trois. */
export const SPALTE_BREITE = 560;
/** La largeur minimale de la feuille : en dessous, une photo n'est plus nette
 *  quand on l'agrandit du pouce. */
export const BILD_BREITE = 1800;
/** La proportion qu'une photo ne doit pas dépasser : un téléphone l'ouvre
 *  alors en entier ET pleine largeur. La feuille est en PAYSAGE, donc elle est
 *  presque toujours bien en dessous. */
export const MAX_VERHAELTNIS = 1.05;
/** De la plus aérée à la plus serrée. La feuille garde la première qui tient.
 *  Le plancher est HAUT : plus serré, on ne lirait plus bien, et le propriétaire a dit
 *  qu'on devait très bien lire. */
export const DICHTEN = [1, 0.94, 0.88, 0.82];

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji'";
const F = (px, gewicht = 400) => `${gewicht} ${Math.round(px)}px ${FONT}`;
const zeilenHoehe = (px) => Math.round(px * 1.34);
/** L'interligne du texte courant : large, parce qu'une liste tassée ne se lit
 *  pas (le propriétaire, 13.10 : « c'est trop serré »). */
const weit = (px) => Math.round(px * 1.5);

export const FARBEN = {
  grund: "#F2F5F9", karte: "#FFFFFF", kopfA: "#0D1829", kopfB: "#1C3454",
  gold: "#C9A54C", goldHell: "#F7EFD9", weiss: "#FFFFFF", weissLeise: "#AFC0D6",
  text: "#121E33", leise: "#6E7E96", linie: "#E6EBF2", schatten: "rgba(13,24,41,0.10)",
  gruen: "#1F6E42", gruenGrund: "#E2F2E8", offen: "#A82E22", offenGrund: "#FBE7E3",
  ausfall: "#788498", ausfallGrund: "#EBEEF3", neutralGrund: "#F2F5F9",
  hinweisGrund: "#FDF4DC", hinweisText: "#6F4D00", kritischGrund: "#FCE4E0", kritischText: "#96271F",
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
const KRITISCH = "KRITISCHER EINSATZ — besondere Vorsicht!";
// 21.10.2026 : la ligne de matériel (unité, Box d'un ATWS, statut du jour)
// s'écrit avec la fonction du texte, `materialText` de planNachricht.js : une
// seconde copie avait déjà divergé d'un champ dès le premier ajout.

/** Les rubriques d'UNE Schicht, dans l'ordre du texte, sans rubrique vide.
 *  Chaque ligne est un couple { label, wert } — le libellé porte le sens, la
 *  valeur porte l'information — plus `text` (les deux réunis, pour qui lit la
 *  carte d'un trait) et `art` : "zeile", "hinweis" (surligné), "kritisch"
 *  (bandeau rouge) ou "ausfall". `wer` : le prénom de l'homme, pour les lignes
 *  qui parlent de lui (il conduit, il est Sakra). */
export function kartenRubriken(e, T, wer = "Du") {
  const paar = (label, wert, art = "zeile") => (wert
    ? { label: label || "", wert: String(wert), art, text: label ? `${label}: ${wert}` : String(wert) }
    : null);
  if (e.ausfall) return [{ titel: "", zeilen: [
    paar(T("Fällt aus"), T(e.ausfall), "ausfall"),
    paar("", T("Bitte nicht anreisen."))] }];
  const R = [];
  const rubrik = (titel, zeilen) => { const z = zeilen.filter(Boolean); if (z.length) R.push({ titel, zeilen: z }); };
  rubrik(T("Kunde"), [
    paar(T("Kunde"), e.kunde || e.anr ? `${e.kunde}${e.kunde && e.anr ? " · " : ""}${e.anr ? `A-Nr. ${e.anr}` : ""}` : ""),
    paar(T("Art der Arbeit"), e.artDerArbeit)]);
  // BUGS-947 / S076-6 — DEFAUT REFUSE, ET LE MOTIF RESTE ICI.
  // L'audit demande d'ajouter `paar(T("Route"), e.route)` : la carte oublierait
  // la route que le texte WhatsApp donne. C'est une OMISSION VOULUE, decidee
  // le 12.10.2026 par le propriétaire — « un texte lunaire qui n'a rien a voir » : les
  // routes en longues URL noyaient l'image. Le banc `plan-als-bild` le tient
  // mot pour mot : « ni l'image ni sa legende ne portent d'URL », et il
  // interdit jusqu'au libelle « Route » sur la carte. L'image porte le plan,
  // la legende la nomme, et le lien vit dans le TEXTE, ou il est cliquable —
  // sur une image il ne le serait pas. Ajouter la ligne rendrait ce banc
  // rouge ; la faire taire serait pire que le defaut.
  rubrik(T("Ort"), [
    paar(T("Adresse"), e.addr),
    paar(T("Treffpunkt"), e.treffpunkt)]);
  rubrik(T("Kontakte"), [
    paar(T("Ansprechpartner"), e.ap),
    ...(e.kontakte || []).map((k) => paar(T(k.art), kontaktText(k))),
    paar(T("Sakra"), e.sakra ? (e.sakra.du ? `${wer} (${e.sakra.funktion})`
      : `${e.sakra.name}${e.sakra.tel ? ` (+${e.sakra.tel})` : ""}`) : "")]);
  rubrik(T("Team"), (e.team || []).map((p, i) => paar(i ? "" : T("Team"), teamText(p, { marken: false }))));
  // 21.10.2026 (Wortlaut 552) : « chaque schicht doit tjrs souligner qui a la
  // voiture ». La rubrique est donc toujours là : lui, les autres, ou personne.
  const fz = e.fahrzeug || { du: false, mit: [], keins: true };
  rubrik(T("Fahrzeug"), [fz.du
    ? paar(T("Fahrer"), `${wer} · ${T("Fahrgemeinschaft")}${fz.mit.length ? ` · ${T("mit Auto")}: ${fz.mit.map(mitTel).join(", ")}` : ""}`)
    : fz.mit.length ? paar(T("Fahrgemeinschaft"), fz.mit.map(mitTel).join(", "))
      : paar(T("Fahrzeug"), T("Ohne Fahrzeug"))]);
  rubrik(T("Material"), (e.material || []).map((mm, i) => paar(i ? "" : T("Material"), materialText(mm, T))));
  rubrik(T("Sicherheit"), [
    paar(T("Einweisung"), e.einweisung ? einweisungText(e.einweisung) : ""),
    paar("Betra", e.betra),
    paar("SiPla", e.sipla),
    paar(T("Unterlagen"), e.unterlagen)]);
  rubrik(T("Hinweise"), [
    e.kritisch ? paar("", KRITISCH, "kritisch") : null,
    paar("", e.hinweis, "hinweis"),
    ...(e.zusatzHinweise || []).map((h) => paar("", h.text, h.kritisch ? "kritisch" : "hinweis")),
    ...(e.bemerkungen || []).map((b) => paar("", b))]);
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
/** La marque d'état, en tête de carte : ce que l'homme doit faire, ou ce qu'il
 *  a répondu. Rien quand on ne le sait pas. */
const markeVon = (e, T) => {
  const s = antwortVon(e);
  if (!s) return null;
  if (s === "bestaetigt") return { text: T("bestätigt"), farbe: "gruen", grund: "gruenGrund" };
  if (s === "abgelehnt") return { text: T("abgelehnt"), farbe: "offen", grund: "offenGrund" };
  return { text: T("Noch nicht bestätigt"), farbe: "offen", grund: "offenGrund" };
};
const STREIFEN = { gruen: "gruen", offen: "offen", abgelehnt: "offen", ausfall: "ausfall", neutral: "linie" };

/** Les initiales du médaillon : prénom et nom de famille. */
export const initialen = (name) => {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || "?").slice(0, 2)).toUpperCase();
};

/** Le récapitulatif d'une Schicht MIS À PLAT : ce qui se lit en suite
 *  (`lauf`), et, à part, ce qui doit sauter aux yeux (`marken`). */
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
function feuille(P, T, messe, minBreite, d, monatsName) {
  const RAND = Math.round(48 * d);
  const PAD = Math.round(30 * d);
  const GAP = Math.round(22 * d);
  const vorname = String(P.name || "").trim().split(/\s+/)[0] || P.name;
  // UNE COLONNE PAR JOUR TRAVAILLÉ — les jours vides n'en ont pas.
  const tage = (P.tage || []).filter((t) => (t.einsaetze || []).length);
  const n = Math.max(1, tage.length);
  let spalte = Math.round(SPALTE_BREITE * d);
  let breite = 2 * RAND + n * spalte + (n - 1) * GAP;
  if (breite < minBreite) {           // peu de jours : les colonnes s'élargissent
    breite = minBreite;
    spalte = Math.floor((breite - 2 * RAND - (n - 1) * GAP) / n);
  }
  const ops = [];
  const karten = [];
  const innen = breite - 2 * RAND;
  // ---- l'en-tête, à son nom, sur toute la largeur
  const kopfH = Math.round(196 * d);
  ops.push({ art: "kopf", y: 0, h: kopfH });
  ops.push({ art: "text", x: RAND, y: Math.round(32 * d), px: 19 * d, w: 700, farbe: "gold", zeilen: ["JOSAN-COCKPIT"], sperren: 5 * d });
  ops.push({ art: "text", x: RAND, y: Math.round(70 * d), px: 44 * d, w: 300, farbe: "weiss", zeilen: [`${T("Hallo")} ${vorname},`] });
  ops.push({ art: "text", x: RAND, y: Math.round(132 * d), px: 22 * d, w: 500, farbe: "weissLeise",
    zeilen: [`${T("Einsatzplan")} · ${T("KW")} ${P.kw} · ${P.woche}`] });
  const chips = [`${P.anzahl} ${T("Einsätze")}`, `${P.stunden} h netto`];
  if (P.ausfaelle) chips.push(`${P.ausfaelle}× ${T("Ausfall")}`);
  const r0 = Math.round(48 * d);
  let cx = breite - RAND - 2 * r0 - Math.round(28 * d);
  for (const c of chips.slice().reverse()) {
    const w = messe(c, F(20 * d, 700)) + Math.round(36 * d);
    cx -= w;
    ops.push({ art: "pille", x: cx, y: Math.round(78 * d), w, h: Math.round(42 * d), grund: "goldHell", farbe: "kopfA", text: c, px: 20 * d, gewicht: 700 });
    cx -= Math.round(12 * d);
  }
  ops.push({ art: "avatar", cx: breite - RAND - r0, cy: Math.round(96 * d), r: r0, text: initialen(P.name) });
  const y0 = kopfH + Math.round(30 * d);
  // ---- UNE COLONNE PAR JOUR : on compose d'abord, on peint ensuite, pour que
  //      TOUS les panneaux aient la MÊME hauteur (c'est ce qui fait tenir la
  //      feuille ensemble : sans cela, un grand vide s'ouvre à droite).
  const tagKopfH = Math.round(70 * d);
  const spalten = tage.map((t, i) => {
    const x = RAND + i * (spalte + GAP);
    let y = tagKopfH + Math.round(16 * d);
    const stuecke = [];
    const meine = [];
    for (const e of t.einsaetze) {
      const zustand = zustandVon(e);
      const marke = markeVon(e, T);
      const karte = [];
      const tx = PAD;
      const tB = spalte - 2 * PAD;
      let h = PAD;
      if (marke) {
        karte.push({ art: "punkt", x: tx + Math.round(7 * d), y: h + Math.round(9 * d), r: Math.round(7 * d), farbe: marke.farbe });
        karte.push({ art: "text", x: tx + Math.round(24 * d), y: h, px: 17 * d, w: 800, farbe: marke.farbe, zeilen: [marke.text.toUpperCase()], sperren: 1.2 * d });
        h += Math.round(34 * d);
      }
      if (!e.ausfall) {
        karte.push({ art: "text", x: tx, y: h, px: 40 * d, w: 800, farbe: "text", zeilen: [e.uhrzeit || "bitte prüfen"] });
        h += zeilenHoehe(40 * d) + Math.round(2 * d);
      }
      const bZ = umbrechen(`${e.baustelle}${e.nr ? ` · ${e.nr}` : ""}`, tB, (s) => messe(s, F(26 * d, 700)));
      karte.push({ art: "text", x: tx, y: h, px: 26 * d, w: 700, farbe: e.ausfall ? "ausfall" : "text", zeilen: bZ, hoehe: weit(26 * d) });
      h += bZ.length * weit(26 * d) + Math.round(12 * d);
      if (!e.ausfall && e.funktion) {
        const f = `${e.funktion}${e.zweitfunktion ? ` / ${e.zweitfunktion}` : ""}`;
        const fw = Math.min(tB, messe(f, F(19 * d, 800)) + Math.round(30 * d));
        karte.push({ art: "pille", x: tx, y: h, w: fw, h: Math.round(36 * d), grund: "goldHell", farbe: "kopfA", text: f, px: 19 * d, gewicht: 800 });
        h += Math.round(52 * d);
      }
      // le détail : des couples LIBELLÉ / valeur, groupe par groupe, séparés
      // par une règle fine — on lit d'abord ce que c'est, puis ce que c'est
      const gruppen = kartenRubriken(e, T, vorname);
      gruppen.forEach((g, gi) => {
        if (gi) {
          karte.push({ art: "linie", x: tx, y: h, w: tB, farbe: "linie" });
          h += Math.round(16 * d);
        }
        for (const z of g.zeilen) {
          const stark = z.art === "kritisch" || z.art === "ausfall";
          const hinweis = z.art === "hinweis";
          const px = 20 * d;
          if (stark || hinweis) {
            const farbe = z.art === "hinweis" ? "hinweisText" : z.art === "ausfall" ? "ausfall" : "kritischText";
            const grund = z.art === "hinweis" ? "hinweisGrund" : z.art === "ausfall" ? "ausfallGrund" : "kritischGrund";
            const zeilen = umbrechen(z.text, tB - Math.round(24 * d), (s) => messe(s, F(px, 800)));
            const zh = zeilen.length * weit(px);
            karte.push({ art: "flaeche", x: tx - Math.round(8 * d), y: h - Math.round(9 * d), w: tB + Math.round(16 * d), h: zh + Math.round(18 * d), grund });
            karte.push({ art: "text", x: tx + Math.round(4 * d), y: h, px, w: 800, farbe, zeilen, hoehe: weit(px) });
            h += zh + Math.round(22 * d);
            continue;
          }
          if (z.label) {
            karte.push({ art: "text", x: tx, y: h, px: 14 * d, w: 800, farbe: "leise", zeilen: [z.label.toUpperCase()], sperren: 1.4 * d });
            h += Math.round(22 * d);
          }
          const zeilen = umbrechen(z.wert, tB, (s) => messe(s, F(px, 400)));
          karte.push({ art: "text", x: tx, y: h, px, w: 400, farbe: "text", zeilen, hoehe: weit(px) });
          h += zeilen.length * weit(px) + Math.round(8 * d);
        }
      });
      h += PAD - Math.round(8 * d);
      stuecke.push({ art: "karte", x, y, w: spalte, h, streifen: STREIFEN[zustand] || "linie", d });
      for (const o of karte) stuecke.push({ ...o, x: x + o.x, y: y + o.y });
      meine.push({ tag: t.tag, spalte: i, zustand, marke, x, y, hoehe: h,
        texte: karte.filter((o) => o.art === "text" || o.art === "pille").map((o) => (o.zeilen ? o.zeilen.join(" ") : o.text)) });
      y += h + Math.round(16 * d);
    }
    return { t, x, hoehe: y - Math.round(16 * d), stuecke, meine };
  });
  // la même hauteur pour tous : la feuille se tient
  // DEFAUT S076-5 — UNE SEMAINE SANS EINSATZ RENDAIT UNE HAUTEUR -INFINITY.
  // `tage` ne garde que les journees PORTANT une Schicht ; une semaine qui
  // n'en a aucune laisse `spalten` vide, et `Math.max()` sans argument rend
  // -Infinity. La hauteur du pied devenait -Infinity, `Math.ceil` la gardait,
  // `planBildLayout` trouvait son rapport satisfait du premier coup, et
  // `zeichnePlanBild` posait `canvas.height = -Infinity` : aucune image.
  // Le plancher est 0 : sans colonne, il n'y a pas de grille a tenir, et
  // l'en-tete comme le pied gardent leurs hauteurs propres.
  const gitterH = Math.max(0, ...spalten.map((s) => s.hoehe));
  for (const s of spalten) {
    ops.push({ art: "panel", x: s.x, y: y0, w: spalte, h: gitterH, d });
    const [tagNr, monat] = String(s.t.datum || "").split(".");
    const monatText = monat ? String(monatsName(Number(monat) - 1) || monat).replace(/\.$/, "").toUpperCase() : "";
    ops.push({ art: "tagkopf", x: s.x, y: y0, w: spalte, h: tagKopfH, d });
    ops.push({ art: "text", x: s.x + Math.round(22 * d), y: y0 + Math.round(16 * d), px: 32 * d, w: 800, farbe: "weiss",
      zeilen: [`${T(DAYS_S[s.t.tag]).toUpperCase()} ${tagNr || ""}`] });
    const mw = messe(monatText, F(17 * d, 700));
    ops.push({ art: "text", x: s.x + spalte - Math.round(22 * d) - mw, y: y0 + Math.round(26 * d), px: 17 * d, w: 700, farbe: "gold", zeilen: [monatText], sperren: 2 * d });
    for (const o of s.stuecke) ops.push({ ...o, y: y0 + o.y });
    for (const k of s.meine) karten.push({ ...k, y: y0 + k.y });
  }
  // ---- le pied : la demande, puis la signature
  let y = y0 + gitterH + Math.round(40 * d);
  ops.push({ art: "linie", x: RAND + innen / 2 - Math.round(56 * d), y, w: Math.round(112 * d), farbe: "gold" });
  y += Math.round(28 * d);
  const bitte = umbrechen(T(PLAN_BITTE), innen, (s) => messe(s, F(28 * d, 800)));
  ops.push({ art: "text", x: RAND, y, px: 28 * d, w: 800, farbe: "text", zeilen: bitte, mitte: breite / 2 });
  y += bitte.length * zeilenHoehe(28 * d) + Math.round(8 * d);
  ops.push({ art: "text", x: RAND, y, px: 18 * d, w: 600, farbe: "leise", zeilen: ["Josan-Cockpit · Disposition"], mitte: breite / 2 });
  y += zeilenHoehe(18 * d) + RAND;
  return { breite, hoehe: Math.ceil(y), spalten: n, ops, karten, fuss: bitte.join(" "), dichte: d };
}

/** Calcule l'image entière sans la peindre. `messe(text, font)` rend une
 *  largeur en pixels. Rend { breite, hoehe, spalten, ops, karten, fuss,
 *  dichte } : `ops` est la liste des gestes de peinture, `karten` une entrée
 *  par Schicht { tag, spalte, zustand, marke, x, y, hoehe, texte }.
 *  `minBreite` est une largeur PLANCHER : la feuille s'élargit avec le nombre
 *  de journées. `opts.monatsName(i)` nomme le mois dans la langue de l'homme ;
 *  `opts.maxVerhaeltnis` borne la proportion de la photo. */
export function planBildLayout(P, T, messe, minBreite = BILD_BREITE, opts = {}) {
  const monatsName = opts.monatsName || ((i) => MONATE[i] || "");
  const max = opts.maxVerhaeltnis || MAX_VERHAELTNIS;
  let letzte = null;
  for (const d of DICHTEN) {
    letzte = feuille(P, T, messe, minBreite, d, monatsName);
    if (letzte.hoehe <= letzte.breite * max) return letzte;
  }
  return letzte;   // le plancher : plus serré, on ne lirait plus bien
}

const rund = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};
const obenRund = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h); ctx.closePath();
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
      ctx.fillStyle = FARBEN.gold; ctx.fillRect(0, o.y + o.h - 4, L.breite, 4);
    } else if (o.art === "panel") {
      const r = Math.round(20 * (o.d || 1));
      ctx.save(); ctx.shadowColor = FARBEN.schatten; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
      ctx.fillStyle = FARBEN.karte; rund(ctx, o.x, o.y, o.w, o.h, r); ctx.fill(); ctx.restore();
    } else if (o.art === "tagkopf") {
      const r = Math.round(20 * (o.d || 1));
      ctx.fillStyle = FARBEN.kopfA; obenRund(ctx, o.x, o.y, o.w, o.h, r); ctx.fill();
      ctx.fillStyle = FARBEN.gold; ctx.fillRect(o.x, o.y + o.h - 3, o.w, 3);
    } else if (o.art === "karte") {
      // la carte d'une Schicht vit DANS le panneau : un liseré d'état à gauche
      ctx.fillStyle = farbe(o.streifen); ctx.fillRect(o.x, o.y + Math.round(6 * (o.d || 1)), Math.round(5 * (o.d || 1)), o.h - Math.round(12 * (o.d || 1)));
    } else if (o.art === "linie") {
      ctx.fillStyle = farbe(o.farbe || "linie"); ctx.fillRect(o.x, o.y, o.w, 1);
    } else if (o.art === "flaeche") {
      ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, 10); ctx.fill();
    } else if (o.art === "punkt") {
      ctx.fillStyle = farbe(o.farbe); ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
    } else if (o.art === "pille") {
      ctx.fillStyle = farbe(o.grund); rund(ctx, o.x, o.y, o.w, o.h, o.h / 2); ctx.fill();
      ctx.font = F(o.px, o.gewicht); ctx.fillStyle = farbe(o.farbe);
      ctx.fillText(o.text, o.x + Math.round(o.h * 0.42), o.y + (o.h - o.px) / 2 - 1);
    } else if (o.art === "avatar") {
      ctx.fillStyle = FARBEN.gold; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = FARBEN.kopfA; ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r - Math.max(3, o.r * 0.07), 0, Math.PI * 2); ctx.fill();
      const px = Math.round(o.r * 0.72);
      ctx.font = F(px, 800); ctx.fillStyle = FARBEN.gold;
      const w = ctx.measureText(o.text).width; ctx.fillText(o.text, o.cx - w / 2, o.cy - Math.round(px * 0.56));
    } else if (o.art === "text") {
      ctx.font = F(o.px, o.w); ctx.fillStyle = farbe(o.farbe); sperren(o.sperren);
      const zh = o.hoehe || zeilenHoehe(o.px);
      o.zeilen.forEach((z, i) => {
        const x = o.mitte ? o.mitte - ctx.measureText(z).width / 2 : o.x;
        ctx.fillText(z, x, o.y + i * zh);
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
