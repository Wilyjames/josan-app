// ============================================================
//  r363.6 · 31.10.2026 — K1-CSS-AUDIT-2 : ZWEI KLEINE PASSUNGEN AM SCHIRM.
//
//  Ursprung : der Inhaber am 31.10. : « Le CSS est défaillant ». Die offenen
//  Mängel O1, O3 und O6 aus dem RENDU von K1-CSS-AUDIT (#43 6540145470).
//
//  ① useKeinAnschnitt — EIN ROLLKASTEN SCHNEIDET KEINEN KNOPF MITTEN DURCH.
//     Rollkästen tragen eine feste Höchsthöhe (Wortlaut 442 : « il doit avoir
//     partout un system pour scroller »). Wo diese Höhe endet, ist Zufall :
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
  box.style.maxHeight = "";
  const cs = getComputedStyle(box);
  if (cs.maxHeight === "none" || !/auto|scroll|hidden/.test(cs.overflowY)) return null;
  const hoehe = box.clientHeight;
  if (!hoehe || box.scrollHeight <= hoehe + 1) return null;
  const nullpunkt = box.getBoundingClientRect().top + box.clientTop - box.scrollTop;
  const knoepfe = [...box.querySelectorAll(KNOEPFE)].map((k) => k.getBoundingClientRect()).filter((r) => r.height >= 2 && r.width >= 2);
  let kante = hoehe;
  for (let runde = 0; runde < 6; runde++) {
    let neu = kante;
    for (const r of knoepfe) {
      const oben = r.top - nullpunkt, unten = r.bottom - nullpunkt;
      if (oben < kante - 1 && unten > kante + 1) neu = Math.min(neu, oben - 6);
    }
    if (neu === kante) break;
    kante = neu;
  }
  if (kante >= hoehe || kante < hoehe * 0.4) return null;
  const px = (v) => parseFloat(v) || 0;
  const zusatz = cs.boxSizing === "border-box"
    ? px(cs.borderTopWidth) + px(cs.borderBottomWidth)
    : -(px(cs.paddingTop) + px(cs.paddingBottom));
  box.style.maxHeight = `${Math.floor(kante + zusatz)}px`;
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

/** Passt `text` in die Innenbreite des Felds ? Ohne messbare Breite : ja. */
export function platzhalterPasst(feld, text) {
  if (!feld || !text || typeof getComputedStyle !== "function" || typeof document === "undefined") return true;
  const cs = getComputedStyle(feld);
  const px = (v) => parseFloat(v) || 0;
  const innen = feld.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight);
  if (innen <= 0) return true;
  const mass = document.createElement("span");
  mass.setAttribute("aria-hidden", "true");
  mass.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0";
  let ps; try { ps = getComputedStyle(feld, "::placeholder"); } catch { ps = null; }
  const schrift = ps && ps.fontSize ? ps : cs;
  mass.style.font = schrift.font || cs.font;
  mass.style.fontSize = schrift.fontSize; mass.style.fontFamily = schrift.fontFamily; mass.style.fontWeight = schrift.fontWeight; mass.style.fontStyle = schrift.fontStyle;
  mass.style.letterSpacing = schrift.letterSpacing;
  mass.textContent = text;
  document.body.appendChild(mass);
  const breite = mass.getBoundingClientRect().width;
  mass.remove();
  return !breite || breite <= innen + 1;
}

/** [ref, placeholder, title] : der lange Platzhalter, oder die Kurzform, wo er nicht passt. */
export function usePasstPlatzhalter(lang, kurz) {
  const [feld, setFeld] = useState(null);
  const [passt, setPasst] = useState(true);
  useEffect(() => {
    if (!feld || !kurz) return undefined;
    const messen = () => setPasst(platzhalterPasst(feld, lang));
    messen();
    if (typeof ResizeObserver !== "function") return undefined;
    const ro = new ResizeObserver(messen);
    ro.observe(feld);
    return () => ro.disconnect();
  }, [feld, lang, kurz]);
  const kuerzen = !passt && !!kurz;
  return [setFeld, kuerzen ? kurz : lang, kuerzen ? lang : undefined];
}
