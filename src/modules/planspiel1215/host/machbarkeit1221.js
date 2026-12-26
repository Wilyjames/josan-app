// ============================================================
//  PLANSPIEL · MACHBARKEIT JE BAUSTELLE (compte 2, 21.12.2026, fenêtre C2-PLANSPIEL-KONZEPT-ABDECKUNG, paquet P2).
//  Chef : « Où est-ce qu'on fait la Machbarkeit ? » — elle était nulle part dans le Planspiel (grisée exprès, lesen/wasWaere.js).
//  Clé planspiel:machbarkeit_1221, livrée AUS. Fiche : docs/schalter/planspiel-machbarkeit-1221.md.
//  AN : la fiche d'une Baustelle (onglet Baustellen) et la liste de la KW disent la Machbarkeit des postes OUVERTS, calculée par
//  la MÊME fonction que Wochenplan › « Diese Woche prüfen » (einsatzsteuerung/wochePruefen.js → lib/zwilling/machbarkeit.js),
//  sur l'état DÉJÀ chargé par l'app (v2/anschluss/appStand.js : weeks, sd, verf, antraege, qualis). Rien n'est écrit.
//  Les deux modules sont chargés par import() quand la clé est AN, jamais dans lesen/ ni gesten/ (garde regelMachbarkeit) ;
//  clé AUS : machbarkeitAnlegen ne pose rien, aucun module chargé, la ville d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const MACHBARKEIT_SCHALTER = "planspiel:machbarkeit_1221";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const machbarkeitAn = (an = schalterAn) => { try { return an(MACHBARKEIT_SCHALTER) === true; } catch { return false; } };

/** Recette des 60 cas (22.12), D8 et D13 : fix:planspiel_machbarkeit_echt_1222, livrée AUS. AN : tout le dossier que l'app a déjà lu
 *  (Mitarbeiter-Dokumente, Dokumenttypen, Schulungen, Qualifikationen) va au calcul — hier, seules les Qualifikationen partaient et
 *  tout poste couvrable restait « nicht beurteilbar » ; et le nombre de postes qui manquent (`fehlen`) est dit, plus seulement les lignes. */
export const MACHBARKEIT_ECHT_SCHALTER = "fix:planspiel_machbarkeit_echt_1222";
export const machbarkeitEchtAn = (an = schalterAn) => { try { return an(MACHBARKEIT_ECHT_SCHALTER) === true; } catch { return false; } };
const TEILE = ["maDokumente", "dokumentTypen", "schulungen", "qualis"];
const feld = (v) => (Array.isArray(v) ? v : null);
/** Le dossier de l'état ; une part non lue = null (le calcul la dit « nicht gelesen »). Rien lu du tout : null. */
export const dokumenteAus = (st) => (TEILE.some((k) => feld(st && st[k])) ? { ...Object.fromEntries(TEILE.map((k) => [k, feld(st[k])])), ...(st.maFunktionen ? { maFunktionen: st.maFunktionen } : {}) } : null);
/** Les postes qui manquent sur ces lignes : somme des `fehlt` des Lücken ; un nombre inconnu → null, jamais 0. */
const fehlenVon = (zeilen, stand) => { const L = zeilen.filter((x) => x.status === stand.LUECKE).map((x) => x.fehlt); return L.every((n) => Number.isFinite(n)) ? L.reduce((a, b) => a + b, 0) : null; };
/** Les lignes que le calcul n'a pas pu juger : jamais « alle deckbar » tant qu'il en reste. */
const unklarVon = (zeilen, stand) => zeilen.filter((x) => x.status === stand.NICHT_BEURTEILBAR).length;
const zaehlen = (zeilen, stand) => ({ fehlen: fehlenVon(zeilen, stand), unklar: unklarVon(zeilen, stand) });

export const NG = "nicht gelesen";
export const WO = "Wochenplan › Diese Woche prüfen";
const TAG = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const txt = (v) => (v == null ? "" : String(v)).trim();
const ttmmjjjj = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
//  22.12.2026 (capture Chromium, app montée) : l'app range `monday` en `m.toISOString()` — le lundi 00:00 À BERLIN, donc
//  « 2026-12-20T23:00:00.000Z ». Couper la chaîne donnait le DIMANCHE : aucune semaine ne collait (« diese KW ist in der App
//  nicht geladen »). Le jour se lit au calendrier de Berlin ; seule une date nue « JJJJ-MM-TT » est prise telle quelle.
const BERLIN = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }); } catch { return null; } })();
const isoVon = (d) => {
  if (!d) return "";
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  try { const x = new Date(d); if (Number.isNaN(x.getTime()) || !BERLIN) return ""; const t = {}; for (const p of BERLIN.formatToParts(x)) t[p.type] = p.value; return `${t.year}-${t.month}-${t.day}`; } catch { return ""; }
};

/** La semaine de l'app dont le lundi est `montag` (ISO), ou null. */
export function wocheVon(weeks, montag) {
  if (!Array.isArray(weeks) || !montag) return null;
  return weeks.find((w) => w && isoVon(w.monday) === montag) || null;
}

/** Le résultat de wochePruefen réduit à UNE Baustelle (pur). `texte` : MACHBARKEIT_TEXT / ZEILEN_STAND de l'app.
 *  → { gelesen:false } | { gelesen:true, zeilen:[{ wann, funktion, benoetigt, offen, status, text, mobilisierbar, zuBestaetigen }], luecken, offen } */
export function fuerBaustelle(ergebnis, name, { stand = {}, texte = {}, echt = false } = {}) {
  if (!ergebnis || !ergebnis.gelesen || !Array.isArray(ergebnis.zeilen)) return { gelesen: false };
  const n = txt(name);
  const z = ergebnis.zeilen.filter((x) => txt(x.baustelle) === n).map((x) => ({
    wann: `${TAG[x.tag] || ""} ${ttmmjjjj(x.iso)}`.trim(), funktion: txt(x.label) || txt(x.code) || "Funktion ohne Namen",
    benoetigt: x.benoetigt, offen: x.offen, status: x.status,
    text: x.status === stand.GEDECKT ? texte.GEDECKT : x.status === stand.ZU_BESTAETIGEN ? texte.ZU_BESTAETIGEN : x.status === stand.LUECKE ? texte.LUECKE : texte.NICHT_BEURTEILBAR || NG,
    mobilisierbar: x.mobilisierbar, zuBestaetigen: x.zuBestaetigen,
  })).sort((a, b) => (a.wann < b.wann ? -1 : a.wann > b.wann ? 1 : 0));
  return { gelesen: true, ...(echt ? zaehlen(ergebnis.zeilen.filter((x) => txt(x.baustelle) === n), stand) : {}), zeilen: z, offen: z.every((x) => Number.isFinite(x.offen)) ? z.reduce((s, x) => s + x.offen, 0) : null, luecken: z.filter((x) => x.status === stand.LUECKE).length };   /* un nombre manque : offen = null (« nicht gelesen »), jamais 0 */
}

/** Le résumé de la KW (pur) : → { gelesen:false } | { gelesen:true, posten, luecken, baustellenMitLuecke } */
export function kwKurz(ergebnis, stand = {}, echt = false) {
  if (!ergebnis || !ergebnis.gelesen || !Array.isArray(ergebnis.zeilen)) return { gelesen: false };
  const mit = new Set(ergebnis.zeilen.filter((x) => x.status === stand.LUECKE).map((x) => txt(x.baustelle)));
  return { gelesen: true, posten: ergebnis.posten, luecken: ergebnis.luecken, baustellenMitLuecke: mit.size, ...(echt ? { ...zaehlen(ergebnis.zeilen, stand), ...(Number.isFinite(ergebnis.fehlen) ? { fehlen: ergebnis.fehlen } : {}) } : {}) };
}

const MODULE = () => Promise.all([import("../../einsatzsteuerung/wochePruefen.js"), import("../../../lib/zwilling/machbarkeit.js"), import("../../v2/anschluss/appStand.js")])
  .then(([W, M, A]) => ({ pruefen: W.wochePruefen, stand: M.ZEILEN_STAND, texte: M.MACHBARKEIT_TEXT, appStand: A.appStand }));

/** Pose sur PL_APP l'accesseur NON énumérable `machbarkeit` (clé AN seulement ; AUS : rien). `laden` : bancs. */
export function machbarkeitAnlegen(app, { an = machbarkeitAn, laden = MODULE, jetzt = () => new Date(), echtAn = machbarkeitEchtAn, stand = null } = {}) {   // stand : () => l'état déjà complété par l'appelant (planung:plan_ungeprueft_1226) ; absent : celui de l'app
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "machbarkeit")) return app;
  if (!an()) return app;
  let K = null, fehler = false;
  laden().then((k) => { K = k; }, () => { fehler = true; });
  const cache = new Map();   // montag → { weeks (référence), ergebnis } : recalculé quand l'app dépose une autre semaine
  const rechnen = (montag) => {
    if (fehler) return { stand: "fehler" };
    if (!K) return { stand: "laedt" };
    let st = null; try { st = (stand || K.appStand)(); } catch { st = null; }
    if (!st || !Array.isArray(st.weeks)) return { stand: "ng" };
    const week = wocheVon(st.weeks, montag);
    if (!week) return { stand: "keineWoche" };
    const c = cache.get(montag), echt = echtAn(), quellen = echt ? [st.verf, st.antraege, ...TEILE.map((k) => st[k])] : [];   // AN : une source arrivée après la première lecture refait le calcul
    if (c && c.week === week && c.sd === st.sd && c.quellen.length === quellen.length && c.quellen.every((x, i) => x === quellen[i])) return { stand: "ok", ergebnis: c.ergebnis };
    let ergebnis;
    try { ergebnis = K.pruefen({ week, weeks: st.weeks, sd: st.sd, verf: st.verf, antraege: st.antraege, dokumente: echt ? dokumenteAus(st) : st.qualis ? { qualis: st.qualis } : null, jetzt: jetzt() }); } catch { return { stand: "fehler" }; }
    cache.set(montag, { week, sd: st.sd, quellen, ergebnis });
    return { stand: "ok", ergebnis };
  };
  const machbarkeit = {
    /** → { stand: "ok"|"laedt"|"ng"|"keineWoche"|"fehler", kurz?, baustelle? } */
    fuer(montag, name = null) {
      const r = rechnen(montag);
      if (r.stand !== "ok") return { stand: r.stand };
      return { stand: "ok", kurz: kwKurz(r.ergebnis, K.stand, echtAn()), baustelle: name == null ? null : fuerBaustelle(r.ergebnis, name, { stand: K.stand, texte: K.texte, echt: echtAn() }) };
    },
    wo: WO,
  };
  Object.defineProperty(app, "machbarkeit", { enumerable: false, configurable: true, value: machbarkeit });
  return app;
}
