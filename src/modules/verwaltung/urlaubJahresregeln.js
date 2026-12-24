// ============================================================
//  A3-PERSONAL (23.12.2026) — DREI REGELN DES URLAUBSKONTOS ÜBER DEN JAHRESWECHSEL
//  (Entscheide : docs/plan-1217/compte4/DECISIONS-1223.md). Jede hinter ihrem Schalter in
//  `app_config.read_from`, Wert « an » ; fehlt er : wie gestern, auf den Tag genau.
//   ① urlaub:dezember_korrektur_1223 : ein Dezember-Urlaub, der NACH dem Jahreswechsel storniert, verkürzt oder nachgetragen wird,
//     korrigiert auch den Übertrag. Der Wechsel merkt sich dafür den Rest am 31.12. und die Tage, die er schon zurückgegeben hatte
//     (`dezemberStand`) ; Krankheit mit AU, die erst danach gemeldet wird, zählt beim Lesen genauso. Ein Konto, das ohne diesen Merker gewechselt hat, bleibt wie gestern — es wird nichts geraten.
//   ② urlaub:volles_jahr_1223 : nach einem unvollständigen Jahr (Eintritt im Jahr) gilt wieder der ganze Jahresanspruch der Fiche.
//     Nur wenn der erfasste Anspruch KLEINER ist : eine großzügigere Absprache wird nie gekürzt. Die alte Zahl bleibt in `anspruchJahre`.
//   ③ urlaub:uebertrag_minus_1223 : ein negativer Übertrag (im Voraus genommen) wird gespeichert, zählt im Rest und verfällt nicht.
//  Kein Import aus logic.js oder repository.js (sie importieren von hier). Fiche : docs/schalter/urlaub-jahresregeln-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { volleMonate } from "./urlaubAnteilig.js"; import { einheitBeimWechsel } from "./urlaubTage1224.js";

export const DEZEMBER_KORREKTUR = "urlaub:dezember_korrektur_1223";
export const VOLLES_JAHR = "urlaub:volles_jahr_1223";
export const UEBERTRAG_MINUS = "urlaub:uebertrag_minus_1223";

const forciert = new Map();
/** Nur für Tests : true/false erzwingt, null gibt die Karte zurück. */
export function jahresregelSetzen(k, an) { if (an == null) forciert.delete(k); else forciert.set(k, !!an); }
const an = (k) => { if (forciert.has(k)) return forciert.get(k); try { return schalterAn(k) === true; } catch { return false; } };

const leer = (v) => v == null || String(v).trim() === "";
const rund = (n) => Math.round(n * 1e6) / 1e6;

export const uebertragMinusAn = () => an(UEBERTRAG_MINUS);
/** Der im Voraus genommene Teil : die negative Zahl, sonst 0. */
export const uebertragMinus = (konto) => (konto && +konto.uebertrag < 0 && uebertragMinusAn() ? +konto.uebertrag : 0);

/** ② Was der Bildschirm dem Wechsel mitgibt : der ganze Anspruch des Folgejahres, wenn `jahr` unvollständig war. */
export function vollesJahrOpt(ma, jahr, standardFuer) {
  if (!an(VOLLES_JAHR) || !ma || !(+jahr > 0)) return {};
  const n = volleMonate(ma.eintritt, null, +jahr);
  const voll = n != null && n < 12 ? standardFuer(ma, +jahr + 1) : null;
  if (voll == null && (leer(ma.austritt) ? 9999 : +String(ma.austritt).slice(0, 4)) <= +jahr && +standardFuer(ma, +jahr + 1) === 0 && standardFuer(ma, +jahr + 1) !== null) return { vollesJahr: 0 };   // 24.12. : ausgetreten, das nächste Jahr gibt nichts mehr
  return leer(voll) || !Number.isFinite(+voll) ? {} : { vollesJahr: +voll };
}

/** Das Ergebnis von `jahresUebergangRechnen`, um die Merker ① und ② ergänzt. Rein. `verdraengteTage(konto, belegtDurch)`. */
export function mitJahresregeln(erg, konto, opts, verdraengteTage) {
  if (!erg || !erg.gewechselt) return erg;
  const alt = konto || {}, von = +erg.vonJahr, nach = +erg.konto.jahr;
  const k = { ...erg.konto };
  if (nach < von) {   // Rückweg : das wiedergefundene Jahr bekommt seine Zahl zurück
    delete k.dezemberStand;
    const jahre = { ...(k.anspruchJahre || {}) };
    if (jahre[String(nach)] == null) return "dezemberStand" in alt ? { ...erg, konto: k } : erg;
    k.anspruch = jahre[String(nach)]; delete jahre[String(nach)]; k.anspruchJahre = jahre;
    return { ...erg, konto: k };
  }
  const einheit = einheitBeimWechsel(alt); let neu = !!einheit.einheit; Object.assign(k, einheit);   // urlaub:einheit_jahreswechsel_1224
  if (nach === von + 1 && an(DEZEMBER_KORREKTUR) && erg.restVorjahr != null) {
    k.dezemberStand = { jahr: von, rest: rund(erg.restVorjahr), verdraengt: opts && opts.belegtDurch ? verdraengteTage(alt, opts.belegtDurch).map((x) => x.tag) : [] }; neu = true;
  } else if ("dezemberStand" in k) { delete k.dezemberStand; neu = true; }
  const voll = opts ? opts.vollesJahr : null;
  if (nach === von + 1 && an(VOLLES_JAHR) && voll != null && !leer(alt.anspruch) && (+alt.anspruch < +voll || (+voll === 0 && +alt.anspruch > 0))) {
    k.anspruchJahre = { ...(k.anspruchJahre || {}), [String(von)]: alt.anspruch }; k.anspruch = ""; neu = true;
  }
  return neu ? { ...erg, konto: k } : erg;
}

/** ② über mehrere Jahre auf einmal (2026 → 2028) : Jahr für Jahr, damit schon 2027 mit dem ganzen Anspruch rechnet. Ohne ② oder bei
 *  einem Jahr : der eine Schritt von gestern. `schritt(konto, jahr, opts)` = der Wechsel selbst. */
export function jahrFuerJahr(konto, jahr, opts, schritt) {
  const von = konto ? +konto.jahr : 0;
  if (!an(VOLLES_JAHR) || !opts || opts.vollesJahr == null || !(von > 0) || !(+jahr > von + 1)) return schritt(konto, jahr, opts);
  let erg = schritt(konto, von + 1, opts);
  for (let y = von + 2; y <= +jahr; y++) erg = schritt(erg.konto, y, { ...opts, standard: opts.vollesJahr, belegtDurch: null, vollesJahr: null });   // die Fakten gelten, wie gestern, nur für das verlassene Jahr
  return { ...erg, vonJahr: von, uebertragAlt: +konto.uebertrag || 0 };
}

/** Die Merker, die das Formular beim Speichern mitnimmt (es baut das Konto Feld für Feld). */
export function jahresregelFelder(ueb, bisher = {}) {
  if (!ueb || !ueb.gewechselt) return {};
  const { dezemberStand, anspruchJahre, einheit, convertiRegel } = ueb.konto;
  return { ...(einheit && einheit !== bisher.einheit ? { einheit, convertiRegel } : {}), ...(dezemberStand ? { dezemberStand } : bisher.dezemberStand ? { dezemberStand: null } : {}), ...(anspruchJahre ? { anspruchJahre } : {}) };
}

/** Der Übertrag folgt dem Rest am 31.12., nie unter 0. Ein von Hand negativer (③) nimmt die Tage selbst auf : hier fehlten sie. */
function uebertragMitRest(konto, alt, rest) {
  const u = +konto.uebertrag || 0;
  return uebertragMinus(konto) < 0 ? rund(u + rest - alt) : Math.max(0, rund(u + Math.max(0, rest) - Math.max(0, alt)));
}
const dezemberOffen = (konto) => { const st = konto && konto.dezemberStand; return st && an(DEZEMBER_KORREKTUR) && +st.jahr === (+konto.jahr || 0) - 1 ? st : null; };

/** ① Nach dem Wechsel : `tage` = die Tage des Vorjahres, die zurückkommen (`richtung` +1) oder dazukommen (−1), `anteil` 1 oder 0,5.
 *  Gibt die geänderten Felder des Kontos zurück, `{}` wenn nichts zu tun ist. */
export function uebertragNachDezember(konto, tage, richtung, anteil = 1) {
  const st = dezemberOffen(konto);
  if (!st) return {};
  const schonZurueck = new Set(st.verdraengt || []);
  const n = (tage || []).filter((t) => String(t).slice(0, 4) === String(st.jahr) && !schonZurueck.has(t)).length * anteil;
  if (!n) return {};
  const rest = rund(+st.rest + richtung * n);
  return { uebertrag: uebertragMitRest(konto, +st.rest, rest), dezemberStand: { ...st, rest } };
}

/** ① Krankheit (mit AU), die erst NACH dem Wechsel für Urlaubstage des Vorjahres gemeldet wird : diese Tage gehören zurück in den
 *  Übertrag. Wie n°235 beim LESEN gerechnet, nichts wird geschrieben ; fällt die Meldung weg, fällt auch die Korrektur weg.
 *  Zweimal angewandt = einmal (die Tage stehen danach in `verdraengt`). Nur Krankheit : andere späte Fakten bleiben wie gestern. */
export function mitSpaeterKrankheit(konto, belegtDurch, verdraengteTage) {
  const st = belegtDurch ? dezemberOffen(konto) : null;
  if (!st) return konto;
  const schon = new Set(st.verdraengt || []);
  const neu = verdraengteTage({ ...konto, jahr: +st.jahr }, belegtDurch).filter((x) => x.statt === "Krank" && !schon.has(x.tag));
  if (!neu.length) return konto;
  const rest = rund(+st.rest + neu.reduce((s, x) => s + (x.anteil == null ? 1 : x.anteil), 0));
  return { ...konto, uebertrag: uebertragMitRest(konto, +st.rest, rest), dezemberStand: { ...st, rest, verdraengt: [...schon, ...neu.map((x) => x.tag)] } };
}

/** Wie viele Tage der gezeigte Übertrag über dem gespeicherten liegt : der Bildschirm nennt die Zahl, nie den Grund. */
export const ausDezemberZurueck = (gespeichert, gezeigt) => (dezemberOffen(gespeichert) ? Math.max(0, rund((+gezeigt || 0) - (+gespeichert.uebertrag || 0))) : 0);
