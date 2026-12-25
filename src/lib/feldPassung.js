// ============================================================
//  r363.6 · 31.10.2026 — K1-CSS-AUDIT-2 : ZWEI KLEINE PASSUNGEN AM SCHIRM.
//
//  Ursprung : der Auftrag CSS-Qualität (K1-CSS-AUDIT, Fortsetzung). Die offenen
//  Mängel O1, O3 und O6 aus dem RENDU von K1-CSS-AUDIT (#43 6540145470).
//
//  ① useKeinAnschnitt — EIN ROLLKASTEN SCHNEIDET KEINEN KNOPF MITTEN DURCH.
//     Rollkästen tragen eine feste Höchsthöhe (der Rollblock in styles.js,
//     Bank wortlaut-442-scroll-ueberall). Wo diese Höhe endet, ist Zufall :
//     beim Band « Josan denkt mit » am Telefon lag sie 8 px tief im dritten
//     Knopf-Paar, beim Lohn-Monat mitten in « Freigabe zurücknehmen ». Ein
//     halber Knopf liest sich als Fehler, nicht als « weiter unten ».
//     Der Haken lässt den Kasten, seine Höchsthöhe und sein Rollen, wie sie
//     sind, und kürzt nur, in Ruhelage, die Höhe bis knapp ÜBER den Knopf, den
//     die Kante schneiden würde : der Text darüber bleibt als Rollhinweis im
//     Blick (der Schleier am unteren Rand blendet ihn aus), der Knopf steht
//     ganz unter der Kante. Nie kürzer als 40 % der Höchsthöhe. Ohne
//     ResizeObserver (Server, jsdom) tut er nichts.
//
//  ② usePasstPlatzhalter — EIN PLATZHALTER, DER NICHT INS FELD PASST, WIRD
//     DURCH SEINE KURZFORM ERSETZT. Ein <input> bricht nicht um : « Baustelle,
//     Person, Kunde, Nummer, Datei oder KW suchen » wurde in 180 px zu
//     « Baustelle, Person, Kunde, Nu ». Gemessen wird mit der Schrift des
//     Felds ; passt der lange Text, bleibt er (Büro), sonst steht die Kurzform
//     da und der lange Text im title (Tooltip) — aria-label bleibt beim
//     Aufrufer. Ohne Messung (Server, jsdom : Breite 0) bleibt der lange Text.
// ============================================================
import { useEffect, useState } from "react";

const KNOEPFE = "button, a.btn, [role=button], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio])";

/** Kürzt die Höhe des Rollkastens so, dass seine Kante in Ruhelage keinen
 *  Knopf schneidet. Rückgabe : die neue sichtbare Höhe in px, oder null. */
export function kanteSetzen(box) {
  if (!box || typeof getComputedStyle !== "function") return null;
  // r3638 TEMPO-MAT (Deploy-Profil 01:29Z, feldPassung.js:34) : jede Schreibung
  // in den Stil macht das Layout ungültig, und die Lesung danach erzwingt es neu.
  // Nur schreiben, was sich ändert : eine leere Höhe nicht noch einmal leeren,
  // eine gleiche Höhe nicht noch einmal setzen. Das Ergebnis bleibt dasselbe.
  if (box.style.maxHeight) box.style.maxHeight = "";
  const cs = getComputedStyle(box);
  if (cs.maxHeight === "none" || !/auto|scroll|hidden/.test(cs.overflowY)) return null;
  const hoehe = box.clientHeight;
  if (!hoehe || box.scrollHeight <= hoehe + 1) return null;
  const nullpunkt = box.getBoundingClientRect().top + box.clientTop - box.scrollTop;
  const knoepfe = [...box.querySelectorAll(KNOEPFE)].map((k) => k.getBoundingClientRect()).filter((r) => r.height >= 2 && r.width >= 2);
  const kuerzen = (rand) => { let k = hoehe;
  for (let runde = 0; runde < 6; runde++) {
    let neu = k;
    for (const r of knoepfe) {
      const oben = r.top - nullpunkt, unten = r.bottom - nullpunkt;
      if (oben < k - 1 && unten > k + 1) neu = Math.min(neu, oben - rand);
    }
    if (neu === k) break;
    k = neu;
  } return k; }; let kante = kuerzen(6); if (kante < hoehe * 0.8) kante = kuerzen(0); if (kante < hoehe * 0.8) kante = hoehe;   // 25.12.2026 : dicht stehende Knöpfe zogen Schnitt um Schnitt nach — Lohn zeigte 5 statt 9 Personen
  if (kante >= hoehe || kante < hoehe * 0.4) return null;
  const px = (v) => parseFloat(v) || 0;
  const zusatz = cs.boxSizing === "border-box"
    ? px(cs.borderTopWidth) + px(cs.borderBottomWidth)
    : -(px(cs.paddingTop) + px(cs.paddingBottom));
  const neu = `${Math.floor(kante + zusatz)}px`;
  if (box.style.maxHeight !== neu) box.style.maxHeight = neu;
  return Math.floor(kante);
}

/** Ref (Callback) für einen Rollkasten : seine Kante schneidet keinen Knopf.
 *  Als Callback-Ref, damit auch ein Kasten, der erst später erscheint (das
 *  Band liest die Warteschlange, die Tabelle wartet auf Daten), erfasst wird. */
export function useKeinAnschnitt() {
  const [box, setBox] = useState(null);
  useEffect(() => {
    if (!box || typeof ResizeObserver !== "function" || typeof requestAnimationFrame !== "function") return undefined;
    let plan = 0;
    const setzen = () => { plan = 0; kanteSetzen(box); };
    const planen = () => { if (!plan) plan = requestAnimationFrame(setzen); };
    const ro = new ResizeObserver(planen);
    const beobachten = () => { ro.observe(box); for (const k of box.children) ro.observe(k); };
    const mo = typeof MutationObserver === "function" ? new MutationObserver(() => { beobachten(); planen(); }) : null;
    beobachten();
    if (mo) mo.observe(box, { childList: true, subtree: true });
    window.addEventListener("resize", planen);
    setzen();
    return () => {
      ro.disconnect(); if (mo) mo.disconnect();
      window.removeEventListener("resize", planen);
      if (plan) cancelAnimationFrame(plan);
      box.style.maxHeight = "";
    };
  }, [box]);
  return setBox;
}

// r3638 TEMPO-MAT (Deploy-Profil 01:29Z, feldPassung.js:90 1,1 s auf master/Stammdaten) :
// die Messung hängte je Feld und je Größenänderung ein <span> an <body>, las
// seine Breite und nahm es wieder weg — jedes Mal ein erzwungenes Layout des
// GANZEN Dokuments. Gemessen wird jetzt mit derselben Schrift auf einer
// Leinwand (measureText : kein DOM, kein Layout), das Ergebnis je (Schrift,
// Text) gepuffert. Ohne OffscreenCanvas (jsdom, alter Browser) misst das <span> wie
// bisher. Die Regel bleibt : passt, wenn Breite ≤ Innenbreite + 1.
let LEINWAND;   // undefined = noch nicht versucht ; null = keine
const BREITEN = new Map();
function leinwandBreite(schrift, cs, text) {
  if (LEINWAND === undefined) {
    LEINWAND = null;
    try { const ctx = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(1, 1).getContext("2d") : null; if (ctx && typeof ctx.measureText === "function") LEINWAND = ctx; } catch { LEINWAND = null; }   // OffscreenCanvas : nie im DOM ; jsdom kennt es nicht und misst wie bisher
  }
  if (!LEINWAND) return null;
  const font = [schrift.fontStyle, schrift.fontWeight, schrift.fontSize, schrift.fontFamily].filter(Boolean).join(" ") || schrift.font || cs.font;
  const abstand = schrift.letterSpacing && schrift.letterSpacing !== "normal" ? schrift.letterSpacing : "0px";
  const k = `${font}\u0001${abstand}\u0001${text}`;
  const alt = BREITEN.get(k);
  if (alt !== undefined) return alt;
  LEINWAND.font = font;
  let b = LEINWAND.measureText(text).width;
  if (!(b >= 0)) return null;
  b += (parseFloat(abstand) || 0) * [...text].length;   // letter-spacing : nach jedem Zeichen, wie im <span>
  const schriftenDa = typeof document === "undefined" || !document.fonts || document.fonts.status !== "loading";   // R71 : erst puffern, wenn die Webschriften geladen sind (vorher misst die Ersatzschrift)
  if (schriftenDa) { if (BREITEN.size >= 2000) BREITEN.clear(); BREITEN.set(k, b); }
  return b;
}

// PERF 03.11 (Audit : 34–116 ms je geöffneter Ansicht) — die Schrift eines
// Felds hängt an seiner Klasse, nicht an seinem Text : `getComputedStyle`
// (Feld + ::placeholder) wird je Klasse EINMAL gelesen und gepuffert (bei
// Fenstergröße neu, wegen Media-Queries). Die Innenbreite kommt, wo es geht,
// aus dem ResizeObserver (`contentRect.width`) — keine Layout-Lesung mehr.
const SCHRIFTEN = new Map();
let SCHRIFTEN_WACHE = false;
// l-revue-b (11.11.2026) — LA POLICE D'UN CHAMP NE DÉPEND PAS QUE DE SA CLASSE.
// Elle dépend aussi des réglages du POSTE : `ui-schrift.js` pose
// `data-fs-prozent` et `data-schrift` sur <html> (et `applyUi` d'App.jsx
// `data-fs`), et aucun de ces gestes ne déclenche un `resize` de fenêtre — la
// seule chose qui vidait ce cache. Quelqu'un qui agrandissait la police gardait
// donc la décision prise avec la petite : le placeholder long revenait coupé
// (« Baustelle, Person, Kunde, Nu »), c'est-à-dire le défaut même que ce
// fichier corrige, jusqu'au prochain F5. La GÉNÉRATION entre dans la clé : deux
// attributs lus par appel, aucune lecture de mise en page, aucun observateur de
// plus — le gain de PERF 03.11 (une lecture par classe) est gardé, et revenir
// à un réglage déjà vu ne coûte rien.
function schriftGeneration() {
  try {
    const w = typeof document !== "undefined" && document ? document.documentElement : null;
    if (!w || typeof w.getAttribute !== "function") return ""; // n°54 (note en fin de fichier) — UNION avec le 32b fa32f1b221 : pas de repli `|| {}`
    return [w.getAttribute("data-fs-prozent"), w.getAttribute("data-schrift"), w.getAttribute("data-fs")]
      .map((v) => v || "").join("/");
    // n°54 : les trois réglages par la MÊME porte, en attributs ; la clé rendue ne change pas d'un caractère.
  } catch { return ""; }
}
function schriftVon(feld) {
  const gen = schriftGeneration();
  const klasse = typeof feld.className === "string" && feld.className ? (feld.tagName || "") + "." + feld.className + "\u0001" + gen : "";
  if (klasse && SCHRIFTEN.has(klasse)) return SCHRIFTEN.get(klasse);
  const cs = getComputedStyle(feld);
  let ps; try { ps = getComputedStyle(feld, "::placeholder"); } catch { ps = null; }
  const q = ps && ps.fontSize ? ps : cs;
  const s = {
    font: q.font || cs.font, fontSize: q.fontSize, fontFamily: q.fontFamily, fontWeight: q.fontWeight,
    fontStyle: q.fontStyle, letterSpacing: q.letterSpacing,
    padding: (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0),
  };
  if (klasse) {
    if (SCHRIFTEN.size >= 500) SCHRIFTEN.clear();
    SCHRIFTEN.set(klasse, s);
    if (!SCHRIFTEN_WACHE && typeof window !== "undefined" && typeof window.addEventListener === "function") {
      SCHRIFTEN_WACHE = true;
      window.addEventListener("resize", () => SCHRIFTEN.clear());
    }
  }
  return s;
}

/** Passt `text` in die Innenbreite des Felds ? Ohne messbare Breite : ja.
 *  `innenBreite` (optional) : die Inhaltsbreite, schon gemessen (ResizeObserver). */
export function platzhalterPasst(feld, text, innenBreite) {
  if (!feld || !text || typeof getComputedStyle !== "function" || typeof document === "undefined") return true;
  const schrift = schriftVon(feld);
  const innen = typeof innenBreite === "number" ? innenBreite : feld.clientWidth - schrift.padding;
  if (innen <= 0) return true;
  const lb = leinwandBreite(schrift, schrift, text);
  if (lb != null) return !lb || lb <= innen + 1;
  const mass = document.createElement("span");
  mass.setAttribute("aria-hidden", "true");
  mass.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0";
  mass.style.font = schrift.font;
  mass.style.fontSize = schrift.fontSize; mass.style.fontFamily = schrift.fontFamily; mass.style.fontWeight = schrift.fontWeight; mass.style.fontStyle = schrift.fontStyle;
  mass.style.letterSpacing = schrift.letterSpacing;
  mass.textContent = text;
  document.body.appendChild(mass);
  const breite = mass.getBoundingClientRect().width;
  mass.remove();
  return !breite || breite <= innen + 1;
}

/** [ref, placeholder, title] : der lange Platzhalter, oder die Kurzform, wo er nicht passt.
 *  PERF 03.11 : gemessen wird NUR im Rückruf des ResizeObserver (er meldet
 *  sich beim Beobachten ohnehin einmal) — vorher zusätzlich direkt, also
 *  zweimal je Öffnung, mit erzwungenem Layout. Ohne ResizeObserver : einmal. */
export function usePasstPlatzhalter(lang, kurz) {
  const [feld, setFeld] = useState(null);
  const [passt, setPasst] = useState(true);
  useEffect(() => {
    if (!feld || !kurz) return undefined;
    const messen = (b) => setPasst(platzhalterPasst(feld, lang, b));
    const abSchriften = schriftenAbwarten(() => messen()); if (typeof ResizeObserver !== "function") { messen(); return () => { if (abSchriften) abSchriften(); }; } // n°51 : remesure aux polices posées (fin de fichier)
    const ro = new ResizeObserver((eintraege) => {
      const e = eintraege && eintraege[eintraege.length - 1];
      messen(e && e.contentRect ? e.contentRect.width : undefined);
    });
    ro.observe(feld);
    return () => { ro.disconnect(); if (abSchriften) abSchriften(); };
  }, [feld, lang, kurz]);
  const kuerzen = !passt && !!kurz;
  return [setFeld, kuerzen ? kurz : lang, kuerzen ? lang : undefined];
}

// schriftGeneration — note du n°54 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) :
// n°54 (11.11.2026) — PAS DE REPLI SUR `{}` POUR `dataset`. Personne n'écrit
// jamais `dataset` (on écrit `dataset.schrift`), donc `w.dataset || {}` était
// une garde sur un manque qui ne peut pas arriver : elle ne protégeait rien
// et cachait le seul vrai cas, un <html> sans `getAttribute` (environnement
// node). Les trois réglages se lisent maintenant par la MÊME porte, en
// attributs — `dataset.fsProzent` EST l'attribut `data-fs-prozent`
// (ui-schrift.js l.143-144), la clé rendue ne change donc pas d'un caractère.

// l-revue-b · n°51 — repliée en fin de fichier (règle de forme s-lib37) ; déclaration de fonction : remontée.
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°51 — LA DÉCISION PRISE AVEC LA POLICE DE
//  REMPLACEMENT NE SE REPRENAIT JAMAIS.
//
//  Ce fichier existe pour une raison : « ein Platzhalter, der nicht ins Feld
//  passt, wird durch seine Kurzform ersetzt ». La mesure se fait avec la
//  police DU CHAMP — et au premier rendu, cette police n'est pas encore là :
//  c'est la police de remplacement du système qui mesure. `leinwandBreite` le
//  sait déjà et refuse de METTRE EN CACHE une largeur mesurée pendant
//  `document.fonts.status === "loading"` (R71). Mais la décision, elle,
//  partait quand même avec cette largeur-là — et plus rien ne la reprenait :
//  `usePasstPlatzhalter` ne mesure QUE dans le rappel du ResizeObserver, et
//  l'échange de police ne change pas la largeur d'un `<input>` dont le CSS
//  fixe la taille. Aucun `resize`, donc aucune mesure de plus.
//
//  Résultat, selon que la police de remplacement est plus large ou plus
//  étroite que la vraie : la forme courte restait dans un champ où le texte
//  long passe, ou — le défaut même que ce fichier corrige — le texte long
//  restait coupé (« Baustelle, Person, Kunde, Nu »), jusqu'au prochain F5.
//
//  On attend donc UNE fois, et seulement quand il y a quelque chose à
//  attendre (`status === "loading"`) : ni observateur de plus, ni mesure de
//  plus dans le cas normal. `loadingdone` ET `fonts.ready`, parce que les deux
//  n'arrivent pas partout, et la première des deux gagne. Sans
//  `document.fonts` (serveur, jsdom, vieux navigateur) : rien du tout.
// ------------------------------------------------------------
/** Appelle `neuMessen` UNE fois quand les polices du poste sont posées.
 *  Rend la fonction qui se désabonne, ou `null` s'il n'y a rien à attendre. */
export function schriftenAbwarten(neuMessen) {
  if (typeof neuMessen !== "function" || typeof document === "undefined" || !document) return null;
  const f = document.fonts;
  if (!f || f.status !== "loading") return null;
  let fertig = false;
  const ab = () => {
    try { if (typeof f.removeEventListener === "function") f.removeEventListener("loadingdone", einmal); } catch { /* un désabonnement qui échoue ne change rien */ }
  };
  function einmal() {
    if (fertig) return;
    fertig = true;
    ab();
    neuMessen();
  }
  try { if (typeof f.addEventListener === "function") f.addEventListener("loadingdone", einmal); } catch { /* sans écouteur, `ready` suffit */ }
  try { if (f.ready && typeof f.ready.then === "function") f.ready.then(einmal, einmal); } catch { /* une promesse absente n'est pas une panne */ }
  return () => { fertig = true; ab(); };
}
