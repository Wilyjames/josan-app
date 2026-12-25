// ============================================================
//  PLAN 1222 · REGLER — ENREGISTRER ET REVENIR EN ARRIÈRE. Aucune écriture directe, aucune fonction serveur neuve : chaque
//  sorte appelle la fonction que l'app a déjà (les gestes de la ville, ou la porte de l'écran Regler), avec ses droits et son
//  Verlauf. Avant d'écrire, la valeur en vigueur est RELUE : si elle a changé depuis l'affichage, rien ne part.
//  « Rückgängig » remet la valeur d'avant (jamais le vide), et refuse si quelqu'un a réglé autre chose entre-temps.
// ============================================================
import { TEXT } from "./_vertrag.js"; import { nurAnsehen } from "../../../../../lib/planspielRechtPult1223.js";
import { reglerLesen, reglerRechte, REGLER_LESER } from "./lesen.js";
import { reglerKatalog, reglerNach } from "./katalog.js";
import * as soll from "../../../gesten/soll.js";
import * as selbst from "../../../gesten/selbst.js";
import * as fristen from "../../../gesten/fristen.js";
import * as vertretung from "../../../gesten/vertretung.js";
import * as autonomie from "../../../gesten/autonomie.js";
import * as netz from "../../../gesten/netzSteuerung.js";
import { sollZielePorten, profilSollNeu } from "../../../../zwillingRegler/eineSeite/sollZiele.js";
import { traegerSetzen } from "../../../../zwillingRegler/traeger.js";
import { zeileSetzen, refusText as verteilungNein } from "../../../../zwillingRegler/laden.js";
import { reglerPorten, refusText as reglerNein } from "../../../../zwillingRegler/etape7/stand.js";
import { zahlenPorten, refusZahl } from "../../../../zwillingRegler/selbst/schwellenZahlen.js";
import { FRIST_PORTEN, FRIST_NEIN } from "../../../../zwillingRegler/einstellungen1225/fristen1225.js"; import { betriebswerteMerken } from "../../../../../lib/betriebswerte1225.js";
import { stufe5Porten, refus5Text } from "../../../../zwillingRegler/stufe5/stand.js";
import { pultPorten } from "../../../../zwillingRegler/vernetzung/pultPorten.js";
import { globalSetzen, leererEntwurf } from "../../../../tagesbericht/netzSteuerung.js";
import { werteVon } from "../../../../../lib/zwilling/reglerSimulation.js";
import { PULT_FEHLER } from "../../pupitre/regeln.js";
import { schalterAn } from "../../../../../data/backendFlag.js";
import { grundFrei, grundSatz } from "../../../../../lib/grundFrei.js";

/** C2-EINSTELLEN (23.12.2026) : « Rückgängig » d'une Stufe héritée la libère (20261223150800) au lieu de la réécrire comme Stufe propre. */
export const STUFE_LOESEN = "fix:stufe_loesen_1223";
const loesenAn = () => { try { return schalterAn(STUFE_LOESEN) === true; } catch { return false; } };
async function stufeLoesen({ ziel, grund, kette = null }) {
  const { supabase } = await import("../../../../../supabase.js");
  const { data, error } = await supabase.rpc("zwilling_stufe_loesen", { p_ziel: ziel, p_grund: grund, p_kette: kette });
  if (error) return { fehler: true, code: String(error.code || "") };
  if (ziel.startsWith("ablauf:")) await pultPorten().fertig();
  return data || { fehler: true, code: "" };
}

/** Les portes réelles ; les bancs en remplacent autant qu'ils veulent (`porten`). */
export const PORTEN = Object.freeze({
  leser: REGLER_LESER, soll: null, selbst: null, regler: null, vertretungSetzen: null, netz: undefined,
  profilSetzen: async (a) => { const r = await sollZielePorten().profilSetzen(a); profilSollNeu(); return r; },
  bedingungSetzen: (a) => sollZielePorten().bedingungSetzen(a),
  traegerSetzen, zeileSetzen, stufeLoesen,
  schwelleSetzen: (a) => stufe5Porten().setzen(a),
  betriebswertSetzen: async ({ key, wert, erwartet }) => { try { const r = await FRIST_PORTEN.setzen(key, wert, erwartet); betriebswerteMerken([{ key, value: wert }]); return r || {}; } catch (e) { return { fehler: true, code: String((e && e.code) || ""), hint: e && e.hint }; } },
  schwelleZahl: (a) => zahlenPorten().setzen(a),
  schwelleAus: (a) => reglerPorten().autonomieSetzen(a),
  ablauf: async (a) => { const P = pultPorten(), r = await P.ablauf(a); await P.fertig(); return r; },
});

const nein = (text, code = "") => ({ ok: false, text, code });
const gleich = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const norm = (x) => (Array.isArray(x) ? [...x].map(String).sort() : x && typeof x === "object" ? { max: Number(x.max), min: Number(x.min) } : x == null ? null : String(x));
const auf4 = (x) => Math.round(x * 10000) / 10000;
const QUELLE = { soll: ["soll"], profilziel: ["profilziel"], frist: ["regler"], vertretung: ["regler"], traeger: ["traeger"], verteilung: ["katalog"], selbst: ["selbst"], autonomie: ["autonomie"], ablauf: ["pult"], schwelle: ["stufe5", "autonomie"], netz: ["netzVerlauf"], betriebswert: ["betriebswerte"] };
/** Die drei Zahlen « Ab wie vielen Fällen? » : gleiche Art wie die Grenzen der Stufe 5, eigene Tabelle. */
const istZahl = (r) => r.id.startsWith("schwelle.zahl."), quelleVon = (r) => (istZahl(r) ? ["schwellen"] : QUELLE[r.art]);
const teil = (id, n) => id.split(".").slice(n).join(".");

/** Le premier contrôle qui refuse la valeur, en clair ; "" si elle peut partir. */
export function wertPruefen(r, wert) {
  const g = r.grenzen || {};
  if (r.form === "zahl") {
    const n = wert == null || wert === "" ? NaN : Number(wert);
    if (!Number.isFinite(n)) return "Bitte eine Zahl eingeben.";
    if ((g.min != null && n < g.min) || (g.max != null && n > g.max)) return `Bitte einen Wert von ${g.min} bis ${g.max} ${g.einheitText} wählen.`;
    if ((g.einheit === "faelle" || r.art === "betriebswert") && !Number.isInteger(n)) return "Bitte eine ganze Zahl eingeben.";
  } else if (r.form === "spanne") {
    const a = Number(wert && wert.min), b = Number(wert && wert.max);
    if (!(a >= g.min && b <= g.max && a < b)) return `Bitte zwei Werte von ${g.min} bis ${g.max} ${g.einheitText} wählen, der erste kleiner als der zweite.`;
  } else {
    const l = Array.isArray(wert) ? wert : [wert];
    if (r.form === "profile" && !l.length) return "Mindestens ein Profil muss die Aufgabe bekommen.";
    for (const w of l) { const o = (g.optionen || []).find((x) => gleich(x.wert, w)); if (!o) return "Diese Auswahl gibt es nicht."; if (o.gesperrt) return "Diese Auswahl geht hier nicht."; }
  }
  return gleich(wert, r.heute.wert) && !(r.art === "soll" && r.heute.herkunft && r.heute.herkunft.key !== "leitung") ? "Das gilt schon." : "";
}

// ---------- une sorte → la fonction de l'app. `vorher` : le réglage relu juste avant ; `zurueck` : on remet sa valeur ----------
const TUN = {
  soll: (r, w, o) => {
    if (r.id.startsWith("soll.bedingung.")) return o.P.bedingungSetzen({ key: teil(r.id, 2), wert: w });
    const ziel = r.id.slice(5).replace(".", ":"), a = r.abgeleitet && r.abgeleitet.quelle !== "leitung" ? r.abgeleitet : null;
    const da = { profil: o.profil, rechte: o.rechte, porten: o.P.soll };
    if (w === null) return soll.ja({ ziel, geste: "zuruecksetzen" }, da);
    const best = !!a && Math.abs(a.wert * 100 - w) < 0.06;   // la valeur dérivée telle quelle (pas son arrondi) : « bestätigen », comme le Leitstand
    return soll.ja({ ziel, geste: best ? "bestaetigen" : "ersetzen", wert: best ? a.wert : auf4(w / 100), abgeleitet: a }, da);
  },
  profilziel: (r, w, o) => { const [profil, ziel] = teil(r.id, 2).split("."); return o.P.profilSetzen({ profil, ziel, wert: w }); },
  frist: (r, w, o) => fristen.ja({ art: r.frist.art, element: r.frist.element, portee: r.frist.portee, ref: r.frist.ref, wert: w && typeof w === "object" ? w.wert : w, einheit: w && typeof w === "object" ? w.einheit : r.frist.einheit }, { profil: o.profil, rechte: o.rechte, porten: o.P.regler }),
  vertretung: (r, w, o) => vertretung.ja({ profil: teil(r.id, 1), vertretung: w }, { profil: o.profil, rechte: o.rechte, setzen: o.P.vertretungSetzen }),
  traeger: (r, w, o) => o.P.traegerSetzen({ profil: teil(r.id, 1), konten: w }),
  verteilung: (r, w, o) => o.P.zeileSetzen({ id: teil(r.id, 1), profile: w, grund: o.grund }),
  selbst: (r, w, o) => { const b = r.id === "selbst.global" ? null : teil(r.id, 2); return selbst.ja({ stufe: w === "wie_ueberall" ? null : w, ...(b ? { bereich: b } : {}) }, { profil: o.profil, rechte: o.rechte, porten: o.P.selbst, lesen: o.quellen.selbst }); },
  autonomie: (r, w, o) => autonomie.ja({ id: teil(r.id, 1), stufe: w }, { profil: o.profil, rechte: o.rechte, porten: o.P.regler, lesen: o.quellen.autonomie }),
  ablauf: (r, w, o) => o.P.ablauf({ ablauf: teil(r.id, 1), stufe: w, grund: o.grund }),
  schwelle: (r, w, o) => (istZahl(r) ? o.P.schwelleZahl({ schluessel: teil(r.id, 2), wert: w, grund: o.grund }) : w === null ? o.P.schwelleAus({ id: teil(r.id, 1), stufe: Math.min(4, o.stufeVorher || 4), grund: o.grund }) : o.P.schwelleSetzen({ id: teil(r.id, 1), min: w.min, max: w.max, grund: o.grund })),
  betriebswert: (r, w, o) => o.P.betriebswertSetzen({ key: teil(r.id, 1), wert: w, erwartet: r.heute.wert }),
  netz: async (r, w, o) => {
    const v = o.quellen.netzVerlauf, entwurf = globalSetzen(leererEntwurf(), werteVon(v && v.einstellungen && v.einstellungen.werte), teil(r.id, 1), w), e = { entwurf, grund: o.grund };
    const p = netz.probe(e, { verlauf: v });
    return p.ok ? netz.ja(e, { profil: o.profil, rechte: o.rechte, verlauf: v, probe: p, ...(o.P.netz ? { repo: o.P.netz } : {}) }) : { fehler: true, lokal: true, text: p.nein };
  },
};
const NEIN = { betriebswert: FRIST_NEIN, soll: soll.neinText, frist: fristen.neinText, vertretung: vertretung.neinText, selbst: selbst.neinText, autonomie: autonomie.neinText, netz: netz.neinText,
  traeger: verteilungNein, verteilung: verteilungNein, profilziel: reglerNein, schwelle: refus5Text, ablauf: (r) => (r && r.code === "42501" ? nurAnsehen(PULT_FEHLER["42501"]) : PULT_FEHLER[r && r.code]) || TEXT.nichtGespeichert };
const BED_NEIN = "Für diese Bedingung gibt es noch keine Messung. Ohne Messung gibt es kein Ziel.";
const neinText = (art, r) => { try { return (r && r.lokal && r.text) || NEIN[art](r) || TEXT.nichtGespeichert; } catch { return TEXT.nichtGespeichert; } };

/** Relire la source du réglage, et le réglage tel qu'il est maintenant. */
async function frisch(r, { quellen, profil, rechte, P, heute }) {
  // le Soll dérivé dépend du Verlauf des semaines : lu seulement si l'écran ne l'avait pas
  const nur = r.art === "soll" && !r.id.startsWith("soll.bedingung.") && !(quellen && quellen.leitstand) ? [...QUELLE.soll, "leitstand"] : quelleVon(r);
  const q = await reglerLesen({ profil, heute, quellen, leser: P.leser, nur });
  if (q[quelleVon(r)[0]] == null) return { q, r: null };
  // les droits : ceux de la relecture ; `rechte` ne peut qu'en RETIRER, jamais en ajouter
  const jetzt = reglerRechte(q, profil), eng = Object.fromEntries(Object.entries(jetzt).map(([n, v]) => [n, v && !(rechte && rechte[n] === false)]));
  return { q, rechte: eng, r: reglerNach(reglerKatalog({ quellen: q, profil, rechte: eng }), r.id) };
}
async function tun(art, r, wert, o) {
  let a;
  try { a = await TUN[art](r, wert, o); } catch { a = { fehler: true }; }
  if (a && !a.fehler) return { a };
  const code = String((a && a.code) || "");
  // Sans code du serveur, le refus n'est pas sûr : quand une Frist sans standard est enlevée, le serveur répond « null » et la porte
  // de l'app le rend comme une erreur alors que c'est fait. On relit : la valeur demandée est-elle en vigueur ?
  if (!code && a && !a.lokal) {
    const f = await frisch(r, { quellen: o.quellen, profil: o.profil, P: o.P, heute: o.heute });
    if (f.r && !f.r.heute.nichtGelesen && steht(f.r, r, wert)) return { a: {} };
  }
  return { nein: nein(code === "23514" && r.id.startsWith("soll.bedingung.") ? BED_NEIN : istZahl(r) ? refusZahl(a) : neinText(art, a), code) };
}
/** Le réglage relu porte-t-il la valeur demandée ? (null = plus rien de réglé à cet endroit) */
function steht(neu, alt, wert) {
  if (neu.art === "frist") return wert === null ? neu.frist.zeile === null && alt.frist.zeile !== null : !!neu.frist.zeile && gleich(neu.frist.zeile.wert, typeof wert === "object" ? wert.wert : wert);
  return wert !== null && gleich(neu.heute.wert, wert) && !gleich(alt.heute.wert, wert);
}
const nachlesen = async (r, o) => { try { return await reglerLesen({ profil: o.profil, heute: o.heute, quellen: o.quellen, leser: o.P.leser, nur: [...quelleVon(r), "dossier"] }); } catch { return o.quellen; } };

/**
 * « Übernehmen ». → { ok, text, beleg, quellen } ; `quellen` = les lectures à jour (l'écran reconstruit son catalogue avec).
 * beleg = { id, art, name, vorher, nachher, vorherText, nachherText, am, grund } : ce que « Rückgängig » demande.
 */
export async function reglerUebernehmen(regler, wert, { quellen = {}, profil = null, rechte = null, grund = "", heute = "", porten = {}, jetzt = () => new Date() } = {}) {
  const P = { ...PORTEN, ...porten };
  if (!regler || !TUN[regler.art]) return nein("Das wird hier nicht eingestellt.");
  if (!regler.darf.ja) return nein(regler.darf.warum, "42501");
  const falsch = wertPruefen(regler, wert); if (falsch) return nein(falsch);
  const g = grundSatz(grund || regler.grundVorschlag);
  if (regler.grundNoetig && !grundFrei(g)) return nein(TEXT.grundFehlt);
  const f = await frisch(regler, { quellen, profil, rechte, P, heute });
  if (!f.r || f.r.heute.nichtGelesen) return nein("Der heutige Wert ist gerade nicht lesbar. Es wurde nichts geändert.");
  if (!f.r.darf.ja) return nein(f.r.darf.warum, "42501");
  if (!gleich(f.r.heute.wert, regler.heute.wert)) return { ...nein(TEXT.geaendert, "PT409"), quellen: f.q };
  const w = regler.form === "zahl" ? Number(wert) : wert, o = { profil, rechte: f.rechte, quellen: f.q, P, heute, grund: g };
  const t = await tun(regler.art, f.r, w, o); if (t.nein) return t.nein;
  const neu = await nachlesen(regler, o), nr = reglerNach(reglerKatalog({ quellen: neu, profil }), regler.id);
  // un objectif standard (20261223150300) est une valeur gardée au serveur : « Rückgängig » la remet, il ne l'efface pas
  const vorher = regler.art === "frist" ? f.r.frist.zeile : ["soll", "profilziel"].includes(regler.art) && f.r.heute.herkunft.key !== "leitung" && !f.r.heute.herkunft.gespeichert ? null : regler.art === "ablauf" && Number.isInteger(t.a.vorher) ? t.a.vorher : f.r.heute.wert;
  const beleg = { id: regler.id, art: regler.art, name: regler.name, vorher, nachher: w, vorherText: f.r.heute.text, nachherText: nr && !nr.heute.nichtGelesen ? nr.heute.text : null, am: jetzt().toISOString(), grund: g,
    ...(regler.art === "schwelle" ? { stufeVorher: f.r.stufeVorher } : {}), ...(["ablauf", "autonomie"].includes(regler.art) && f.r.heute.herkunft && f.r.heute.herkunft.key !== "leitung" ? { geerbt: true, ...(f.r.ausKette != null ? { ausKette: f.r.ausKette } : {}) } : {}), moeglich: !(regler.id === "soll.gesamt" && vorher === null) };
  return { ok: true, text: TEXT.gespeichert, beleg, quellen: neu };
}

/** « Rückgängig » : la valeur d'avant, par la même fonction. Refuse si le réglage ne vaut plus ce que ce geste avait posé. */
export async function reglerZurueck(beleg, { quellen = {}, profil = null, rechte = null, heute = "", porten = {} } = {}) {
  const P = { ...PORTEN, ...porten };
  if (!beleg || !TUN[beleg.art] || beleg.moeglich === false) return nein("Das lässt sich nicht rückgängig machen.");
  const f = await frisch(beleg, { quellen, profil, rechte, P, heute });
  if (!f.r || f.r.heute.nichtGelesen) return nein("Der heutige Wert ist gerade nicht lesbar. Es wurde nichts geändert.");
  if (!f.r.darf.ja) return nein(f.r.darf.warum, "42501");
  if (!gleich(f.r.heute.wert, beleg.nachher)) return { ...nein(TEXT.geaendert, "PT409"), quellen: f.q };
  const o = { profil, rechte: f.rechte, quellen: f.q, P, heute, stufeVorher: beleg.stufeVorher, grund: `Rückgängig: ${beleg.grund || beleg.name}`.slice(0, 300) };
  if (beleg.geerbt && loesenAn()) {
    let a; try { a = await P.stufeLoesen({ ziel: `${beleg.art === "ablauf" ? "ablauf" : "zeile"}:${teil(beleg.id, 1)}`, grund: o.grund, kette: beleg.ausKette ?? null }); } catch { a = { fehler: true }; }
    if (!a || a.fehler) return nein(neinText(beleg.art, a), String((a && a.code) || ""));
    return { ok: true, text: TEXT.zurueck, quellen: await nachlesen(beleg, o) };
  }
  const t = await tun(beleg.art, f.r, beleg.vorher, o); if (t.nein) return t.nein;
  return { ok: true, text: TEXT.zurueck, quellen: await nachlesen(beleg, o) };
}
