// « RECHNUNG FEHLT » NACH WOCHEN (A2-TERRAIN, 23.12.2026) — la KW est nommée ; cette semaine et la dernière, une ligne par Kasten ;
// plus ancien : une seule ligne par Baustelle, qui dit combien de semaines, lesquelles, et quoi faire. PUR : aucune lecture, aucune écriture.
// Le menu ne compte rien d'avant le 01.11.2026 (Inhaber, stichtag.js) : ces semaines-là ont leur propre ligne, pour que son nombre reste exact.
// Le COMPTE reste celui des semaines (`zaehlt`) : dix lignes ou quatre-vingts, la Lage, le LN-Management et le menu disent le même nombre.
import { ZAEHL_STICHTAG } from "../notifications/stichtag.js";
import { isoWeek, isoJahr, isoDay } from "../../lib/dates.js";

const s = (x) => String(x ?? "").trim();
const mittag = (iso) => new Date(`${iso}T12:00:00`);
const montagVon = (iso) => { const d = mittag(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const kwVon = (iso) => ({ kw: isoWeek(mittag(iso)), jahr: isoJahr(mittag(iso)) });
/** Le serveur n'accepte dans un identifiant ni espace ni umlaut (messungAus, zustand.js) : la ligne s'y perdrait sans un mot. Chaque autre signe devient son code. */
const sicher = (k) => k.replace(/[^a-z0-9]/g, (c) => (c === "|" ? c : c === " " ? "-" : `.${c.codePointAt(0).toString(16)}.`)).slice(0, 170);
const TUN = "Gibt es die Rechnung in Lexoffice schon, trag ihre Nummer am Kasten der Woche ein.";
/** Le début de l'identifiant d'une ligne qui réunit les semaines anciennes d'une Baustelle. */
export const AELTER = "aelter|";
/** L'état d'une telle ligne : elle passe après les semaines d'aujourd'hui (entscheidungRang). */
export const AELTER_STAND = "aeltere_wochen";

const eine = (x) => { const k = x.tag ? `KW ${kwVon(x.tag).kw}` : ""; return { ...x, ...(k ? { woche: k } : {}), satz: `${k ? `${k}: ` : ""}${x.grund === "storniert" ? `Die Rechnung${s(x.nr) ? ` ${s(x.nr)}` : ""} ist storniert, eine neue fehlt.` : "Am Kasten steht keine Rechnungsnummer."} ${TUN}` }; };

/** @param liste [{ id, baustelle, tag: "JJJJ-MM-TT", grund?, nr? }] ; @param heute "JJJJ-MM-TT" ; sans jour lisible : la ligne reste seule. */
export function nachWochen(liste, heute) {
  if (!Array.isArray(liste) || !/^\d{4}-\d{2}-\d{2}$/.test(s(heute))) return liste;
  const ab = montagVon(heute); ab.setDate(ab.getDate() - 7); const grenze = isoDay(ab), neu = [], alt = new Map();
  for (const x of liste) {
    if (!x.tag || x.tag >= grenze) { neu.push(eine(x)); continue; }
    const b = s(x.baustelle).toLowerCase(), k = b && x.tag < ZAEHL_STICHTAG.slice(0, 10) ? `vor|${b}` : b; if (!alt.has(k)) alt.set(k, []); alt.get(k).push(x);
  }
  for (const [k, l] of alt) {
    if (l.length === 1 || !k) { neu.push(...l.map(eine)); continue; }
    l.sort((a, b) => a.tag.localeCompare(b.tag));
    const w = [...new Map(l.map((x) => { const z = kwVon(x.tag); return [`${z.jahr}|${z.kw}`, z]; })).values()], a = w[0], z = w[w.length - 1], jahre = a.jahr !== z.jahr;
    const bis = w.length === 1 ? `KW ${a.kw}` : `KW ${a.kw}${jahre ? `/${a.jahr}` : ""} bis KW ${z.kw}${jahre ? `/${z.jahr}` : ""}`, n = w.length === l.length ? `${w.length} ältere Wochen` : `${l.length} ältere Kästen`;
    neu.push({ id: `${AELTER}${sicher(k)}`, baustelle: l[0].baustelle, tag: l[0].tag, woche: `${n}, ${bis}`, stand: AELTER_STAND, zaehlt: l.length, wochen: l.map((x) => ({ id: x.id, tag: x.tag, kw: kwVon(x.tag).kw })),
      satz: `${n} ohne Rechnungsnummer: KW ${w.map((y) => (jahre ? `${y.kw}/${y.jahr}` : y.kw)).join(", ")}. ${TUN}` });
  }
  return neu;
}

// 24.12.2026 — LE REGISTRE EST VIDE : sans une seule facture dans l'app, chaque Kasten « manque » pour la même raison. Elle se dit une fois.
export const REGISTER_LEER = "register-leer", REGISTER_STAND = "register_leer", REGISTER_TITEL = "Rechnungsregister ist leer";
export const istRegisterLeer = (f) => /(^|:)rechnung_fehlt:register-leer$/.test(s(f && f.id));
/** Vrai seulement si le registre a été LU et ne contient rien : pas lu, illisible ou clé absente (`ungelesen`) ne disent pas « vide ». */
const leerGelesen = (r) => !!r && !r.ungelesen && Array.isArray(r.rows) && r.rows.length === 0;
const PLATZ = 300;   // le serveur coupe une phrase à 300 signes (zwilling_daten_filtern) : l'action d'abord, puis autant de Kästen qu'il en tient
/** Les lignes de nachWochen, ou une seule qui nomme la cause ; elle garde ses Kästen dans `alle` (kaestenVon). */
export function registerZuerst(zeilen, rechnreg) {
  if (!Array.isArray(zeilen) || !zeilen.length || !leerGelesen(rechnreg)) return zeilen;
  const n = zeilen.reduce((m, x) => m + (x.zaehlt || 1), 0);
  const reihe = [...zeilen].sort((a, b) => s(b.tag).localeCompare(s(a.tag))), orte = reihe.map((x) => `${s(x.baustelle) || "ohne Namen"}${x.woche ? ` (${x.woche})` : ""}`);   // les vrais cas restent nommés, le plus récent d'abord
  const kopf = `Keine einzige Rechnung ist in der App. Zuerst die Rechnungsliste importieren. ${n === 1 ? "Ein Kasten" : `${n} Kästen`} mit angenommenem Leistungsnachweis ohne Rechnungsnummer: `;
  const satz = (k) => `${kopf}${orte.slice(0, k).join("; ")}${k < orte.length ? `; und ${reihe.slice(k).reduce((m, x) => m + (x.zaehlt || 1), 0)} weitere` : ""}.`;
  let k = orte.length; while (k > 1 && satz(k).length > PLATZ) k -= 1;
  return [{ id: REGISTER_LEER, baustelle: "", tag: "", stand: REGISTER_STAND, alle: zeilen, satz: satz(k) }];
}
/** Pour qui répond sur une Baustelle (Josan) : les Kästen un à un, comme si la ligne « leer » n'existait pas. */
export const kaestenVon = (liste) => (Array.isArray(liste) ? liste.flatMap((x) => (x && x.alle) || [x]) : liste);
/** Jede Woche einzeln, auch die in einer Zeile « 6 ältere Wochen » : wer nach einem Monat fragt oder zählt, braucht jede (Z2, 26.12.2026). */
export const wochenEinzeln = (liste) => { const l = kaestenVon(liste); return Array.isArray(l) ? l.flatMap((x) => (x && Array.isArray(x.wochen) && x.wochen.length ? x.wochen.map((w) => ({ ...x, id: w.id, tag: w.tag, zaehlt: 1, wochen: undefined })) : [x])) : l; };

/** « KW 45 » ou « 12 ältere Wochen » : le début de la phrase d'une ligne, là où l'écran n'a que peu de place. Rien pour une autre phrase. */
export const wocheKurz = (ursache) => (/^(KW \d+(?=:)|\d+ ältere (?:Wochen|Kästen))/.exec(s(ursache)) || [""])[0];
