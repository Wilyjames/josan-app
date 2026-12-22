// ============================================================
//  PLANSPIEL 1222 · MOTOR — ce que disent les moteurs qui calculent sur demande (M.1, M.2, M.4, M.5, M.7) : UNE phrase avec un
//  nombre, ou la raison exacte de son absence. Aucun moteur neuf : les modèles des sections existantes de la ville
//  (konzeptInverseModell1221, konzeptKriseModell1221, app.machbarkeit) sur le Wochenplan déjà chargé par l'app (appStand).
//  Sur une copie ; aucune requête, aucune écriture, aucun nom, aucun montant. Une clé éteinte : rien n'est chargé ni calculé.
// ============================================================
import { mehrzahl } from "./_form.js";

const KEIN_PLAN = "Noch keine Zahl: Der Wochenplan ist in dieser Sitzung nicht geladen. Öffne ihn einmal.";
//  Sans cette clé, le moteur de résilience ne reconnaît aucune personne réelle comme remplaçante (fiche fix-ersatz-echte-personen-1222) : son compte serait faux.
const ERSATZ = "fix:ersatz_echte_personen_1222", OHNE_ERSATZ = "Noch keine Zahl: Die Suche nach Ersatz unter den echten Personen ist noch ausgeschaltet.";
const KEINE = "Noch keine Zahl: Dieser Plan lässt sich gerade nicht berechnen.";
const MODULE = Object.freeze({
  stand: () => import("../../../../v2/anschluss/appStand.js").then((m) => m.appStand()),
  invers: () => import("../../konzeptInverseModell1221.js"),
  krise: () => import("../../konzeptKriseModell1221.js"),
  doppelt: (stand, o) => Promise.all([import("../../../../v2/ansicht/szenarienEcht/modell.js"), import("../../../../v2/kern/index.js")]).then(([W, K]) => { const w = W.wocheLesen(stand, o); return w && w.gelesen ? K.zuteilungKonflikte(w.l.a.eingabe.zuteilungen).length : null; }),
});
const pause = () => new Promise((r) => setTimeout(r, 0));   // un calcul après l'autre : l'écran reste vivant
const uhrzeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const tagBerlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
export const montagVon = (iso) => { const d = new Date(`${iso}T00:00:00Z`); return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10); };

/** M.1 : combien de chemins vers « la semaine tient », combien sont prêts. `z` = zielSuchen(). */
export function zielSatz(z) {
  if (!z || !z.gelesen) return KEINE;
  const v = z.varianten || [], n = v.length, b = v.filter((x) => x.zustand === "bereit").length;
  return n ? `Damit diese Woche hält: ${mehrzahl(n, "Weg", "Wege")} gefunden, ${b} davon sofort möglich.` : "Damit diese Woche hält: kein Weg gefunden.";
}
/** M.4 : `k` = kriseDurchspielen(). Une variante absente ou non jugée n'est jamais comptée comme « hält ». */
export function planSatz(k) {
  if (!k || !k.gelesen) return KEINE;
  if (!k.ausgang || !k.ausgang.datum) return "Keine Zahl: Diese Woche hat keine Nachtschicht zum Durchspielen.";
  const p = k.plaene.filter((x) => !x.fehlt), g = p.filter((x) => x.haelt !== null);
  if (!g.length) return `Engste Nacht: ${k.ausgang.datum}. Keine Absage zum Durchspielen gefunden.`;
  return `Engste Nacht: ${k.ausgang.datum}. ${g.filter((x) => x.haelt).length} von ${mehrzahl(g.length, "Plan", "Plänen")} ${g.filter((x) => x.haelt).length === 1 ? "hält" : "halten"} dort eine Absage aus.`;
}
/** M.5 : `f` = fragilitaet(). Une double affectation empêche le calcul : c'est dit, sans nom (`stellen` = combien, dans tout le plan chargé). */
export function haltSatz(f, stellen = null) {
  if (!f || !f.gelesen) return KEINE;
  if (f.doppelt) return stellen ? `Noch keine Zahl: Im geladenen Wochenplan ist ${stellen === 1 ? "einmal" : `${stellen} Mal`} jemand zur gleichen Zeit doppelt eingeteilt. Das muss zuerst geklärt werden.` : f.doppelt.length ? "Noch keine Zahl: Im Plan ist jemand doppelt eingeteilt. Das muss zuerst geklärt werden." : KEINE;
  if (!f.geprueft) return "Keine Zahl: Diese Woche ist niemand eingeteilt.";
  const n = f.zeilen.length;
  return `${n} von ${mehrzahl(f.geprueft, "Person", "Personen")} ${n === 1 ? "hat" : "haben"} diese Woche keinen Ersatz.`;
}
/** M.2 : `r` = app.machbarkeit.fuer(lundi). */
export function gehtSatz(r) {
  if (!r || r.stand === "ng") return KEIN_PLAN;
  if (r.stand === "keineWoche") return "Noch keine Zahl: Diese Woche ist im Wochenplan nicht geladen.";
  if (r.stand === "laedt") return "Die Prüfung wird gerade geladen.";
  if (r.stand !== "ok" || !r.kurz || !r.kurz.gelesen || !Number.isInteger(r.kurz.posten)) return KEINE;
  const k = r.kurz;
  return k.posten ? `Diese Woche ${k.posten === 1 ? "ist" : "sind"} ${mehrzahl(k.posten, "Posten", "Posten")} offen. Sicher ohne passende Person: ${k.luecken}.` : "Diese Woche ist kein Posten offen.";
}

/** → { ziel, geht, plan, halt, kosten : phrase, um : « 12:07 » }. `karte` = les clés ; une clé éteinte n'a pas de phrase. */
export async function werteLesen(app, { karte = null, profil = "", jetzt = Date.now(), module = MODULE } = {}) {
  const an = (k) => !!karte && karte[k] === "an", heute = tagBerlin.format(new Date(jetzt)), aus = { kosten: "Beträge stehen nur im Bildschirm „Kosten und Erlöse“, hier nicht.", um: uhrzeit.format(new Date(jetzt)) };
  let stand; try { stand = await module.stand(); } catch { stand = null; }
  const da = !!stand && Array.isArray(stand.weeks) && stand.weeks.length > 0;
  const satz = async (id, key, f) => { if (!an(key)) return; if (!da) { aus[id] = KEIN_PLAN; return; } await pause(); try { aus[id] = await f(); } catch { aus[id] = KEINE; } };
  await satz("ziel", "planspiel:konzept_inverse_1221", async () => zielSatz((await module.invers()).zielSuchen(stand, { heute })));
  await satz("halt", "planspiel:konzept_inverse_1221", async () => { if (!an(ERSATZ)) return OHNE_ERSATZ; const f = (await module.invers()).fragilitaet(stand, { heute, profil }); return haltSatz(f, f.doppelt && module.doppelt ? await module.doppelt(stand, { heute, profil }) : null); });
  await satz("plan", "planspiel:konzept_krise_1221", async () => planSatz((await module.krise()).kriseDurchspielen(stand, { heute })));
  await satz("geht", "planspiel:machbarkeit_1221", () => { const M = app && app.machbarkeit; return M && typeof M.fuer === "function" ? gehtSatz(M.fuer(montagVon(heute))) : KEINE; });
  return aus;
}
