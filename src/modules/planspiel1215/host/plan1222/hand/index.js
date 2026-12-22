// ============================================================
//  PLAN 1222 · HAND — « ÜBERNEHMEN », la seule main (signature : ./_vertrag.js).
//  handPlan lit et dit ; handAusfuehren relit, exécute dans l'ordre, s'arrête au premier refus et dit ce qui est fait ;
//  handZurueck défait, le dernier d'abord. Aucune écriture directe : chaque pas est un geste existant de l'app (katalog.js).
// ============================================================
import { STAND, pflichtVon } from "./_vertrag.js";
import { handgriff } from "./katalog.js";
import { echtePorten } from "./porten.js";
import { txt, isoVon, HandNein } from "./form.js";
import { messungJetzt } from "./tagebuch.js";

export { handAn, handFensterMelden } from "./fenster.js";
export { ART, STAND, WERTE, PLAN_KONZEPT_SCHALTER } from "./_vertrag.js";
export { handFuer } from "./gesten.js";

let ZAEHLER = 0;
const kennung = (v) => `${v}-${Date.now().toString(36)}-${(ZAEHLER += 1).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const mitHilfe = (p, ruf = "") => ({ heute: () => isoVon(p.jetzt()), iso: isoVon, ...p, ruf });
const wertVon = (x, ...a) => (typeof x === "function" ? x(...a) : x);
const gleichText = (a, b) => txt(a) === txt(b);
/** Les champs de `alt` qui ne valent plus pareil dans `neu`. */
export const abweichung = (alt, neu) => Object.keys(alt || {}).filter((k) => !gleichText(alt[k], (neu || {})[k]));
const fehlerText = (e) => (e && (e.name === "HandNein" || e.name === "BefehlFehler" || e.message) ? txt(e.message) : "") || "Das hat nicht geklappt.";

async function lesenSicher(h, w, p) { try { return (await h.lesen(w, p)) || null; } catch (e) { console.warn("[hand] Lesen", h.art, e && e.message); return null; } }

function urteilen(h, w, lage, p) {
  const u = h.pruefen(w, lage, p);
  if (!u) return { stand: STAND.bereit, grund: "" };
  if (typeof u === "string") return { stand: STAND.gesperrt, grund: u };
  if (u.veraltet) return { stand: STAND.veraltet, grund: u.veraltet };
  if (u.schirm) return { stand: STAND.schirm, grund: u.schirm };
  if (u.fehlt) return { stand: STAND.fehlt, grund: u.fehlt };
  return { stand: STAND.ohneRecht, grund: u.ohneRecht || "Dein Profil darf das nicht." };
}

async function pasBauen(aktion, i, p0) {
  const a = aktion || {}, id = txt(a.id) || `a${i + 1}`, w = { ...(a.werte || {}) }, h = handgriff(a.art), ruf = kennung("hand"), p = mitHilfe(p0, ruf);
  const pas = { id, art: a.art || "", aktion: { ...a, id, werte: w }, ruf, titel: h ? h.titel : txt(a.titel) || "Unbekannte Aktion", satz: "", betroffen: [], zurueck: { moeglich: false, satz: "" }, stand: STAND.unbekannt, grund: "Diese Aktion kennt die App nicht.", lage: null, schirm: null, basisFehlt: false };
  if (!h) return pas;
  const fehlt = pflichtVon(a.art).filter((k) => txt(w[k]) === "");
  const satzSetzen = (lage) => {
    try { pas.satz = h.satz(w, lage, p); pas.betroffen = [...new Set(wertVon(h.betroffen, w, lage, p).map(txt).filter(Boolean))]; pas.zurueck = { ...wertVon(h.zurueck, w, lage, p) }; } catch { pas.satz = h.titel; }
    pas.schirm = { ziel: h.ziel(w, lage), name: h.zielName };
  };
  const setzen = (stand, grund) => { pas.stand = stand; pas.grund = grund; return pas; };
  if (fehlt.length) { pas.satz = h.titel; pas.schirm = { ziel: h.ziel(w, null), name: h.zielName }; pas.fehlt = fehlt; return setzen(STAND.fehlt, "Es fehlt noch eine Angabe."); }
  const bereich = h.bereichVon ? h.bereichVon(w) : h.bereich;
  if (bereich && !p.darf(bereich, p.wer().drole)) { satzSetzen(null); return setzen(STAND.ohneRecht, `Dein Profil darf « ${p.bereichName(bereich)} » nicht ändern.`); }
  const lage = await lesenSicher(h, w, p);
  satzSetzen(lage); pas.lage = lage;
  if (!lage) return setzen(STAND.nichtGelesen, "Der Stand ist nicht gelesen. Ohne ihn wird nichts geändert.");
  if (a.basis) { const x = abweichung(a.basis, lage); if (x.length) { pas.geaendert = x; return setzen(STAND.veraltet, "Der Stand hat sich seit der Probe geändert."); } } else pas.basisFehlt = true;
  const u = urteilen(h, w, lage, p);
  return setzen(u.stand, u.grund);
}

const zaehlen = (plan) => {
  const n = (s) => plan.schritte.filter((x) => x.stand === s).length;
  plan.bereit = n(STAND.bereit); plan.veraltet = n(STAND.veraltet); plan.offen = plan.schritte.length - plan.bereit;
  plan.darfStarten = plan.bereit > 0 && plan.veraltet === 0;
  return plan;
};

/** Lit seulement. `simuliertAm` : l'heure de la probe (absente : geste direct, rien à comparer). */
export async function handPlan(aktionen = [], { simuliertAm = null, titel = "", erwartetStunden = null, porten = echtePorten() } = {}) {
  const liste = Array.isArray(aktionen) ? aktionen.filter(Boolean) : [];
  const schritte = await Promise.all(liste.map((a, i) => pasBauen(a, i, { ...porten, davor: liste.slice(0, i) })));
  const plan = { id: kennung("plan"), titel: txt(titel), erwartetStunden, simuliertAm, gelesenAm: porten.jetzt().toISOString(), schritte };
  plan.basisFehlt = !!simuliertAm && schritte.some((s) => s.basisFehlt && s.stand === STAND.bereit);
  return zaehlen(plan);
}

const VERBRAUCHT = new Set();
const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** Le réseau est tombé en route : personne ne sait si c'est écrit. */
const ohneAntwort = (e) => !!e && (e.frist === true || Number(e.status) === 408 || /failed to fetch|networkerror|load failed|timeout/i.test(txt(e.message)));
function ergebnisVon(plan, schritte) {
  const da = schritte.filter((s) => s.stand === STAND.erledigt).length, warten = schritte.filter((s) => s.stand === STAND.wartet).length, teil = schritte.filter((s) => s.stand === STAND.teil).length, unklar = schritte.filter((s) => s.stand === STAND.unklar).length, alle = schritte.length;
  const mit = { titel: plan.titel || "", simuliertAm: plan.simuliertAm || null };
  const stand = da === alle && alle ? "ganz" : da || warten || teil || unklar ? "teilweise" : "nichts";
  const satz = unklar && !da && !warten && !teil ? `Nicht bestätigt: ${n1(unklar, "Schritt ist abgeschickt, aber der Server hat nicht geantwortet", "Schritte sind abgeschickt, aber der Server hat nicht geantwortet")}. Bitte prüfen.`
    : stand === "ganz" ? (alle === 1 ? "Erledigt." : `Alles erledigt: ${alle} Schritte.`)
    : stand === "teilweise" ? `Nur teilweise übernommen: ${da} von ${alle} erledigt${warten ? `, ${n1(warten, "wartet auf Netz", "warten auf Netz")}` : ""}${teil ? `, ${teil} nur zum Teil` : ""}${unklar ? `, ${unklar} nicht bestätigt` : ""}${alle - da - warten - teil - unklar ? `, ${alle - da - warten - teil - unklar} offen` : ""}.` : "Nichts wurde geändert.";
  return { id: kennung("erg"), planId: plan.id, ...mit, stand, satz, schritte };
}

/**
 * Exécute les pas « bereit », dans l'ordre. Rien ne part sans { ja: true }. `ohne` : ids laissés de côté par la personne.
 * L'état de TOUS les pas est relu d'abord : un seul a changé → rien ne part. Un pas refusé arrête la suite (« nicht begonnen »).
 */
export async function handAusfuehren(plan, { ja = false, ohne = [], onSchritt = null, porten = echtePorten() } = {}) {
  const weg = new Set(ohne), aus = (plan.schritte || []).map((s) => ({ ...s, ergebnis: null }));
  const dran = aus.filter((s) => s.stand === STAND.bereit && !weg.has(s.id));
  for (const s of aus) if (weg.has(s.id)) { s.stand = STAND.ausgelassen; s.grund = "Von dir weggelassen."; }
  if (ja !== true || !dran.length || aus.some((s) => s.stand === STAND.veraltet)) return ergebnisVon(plan, aus);
  if (VERBRAUCHT.has(plan.id)) return ergebnisVon(plan, aus.map((s) => (s.stand === STAND.bereit ? { ...s, stand: STAND.ausgelassen, grund: "Diese Liste wurde schon ausgeführt." } : s)));
  VERBRAUCHT.add(plan.id);
  const erwartet = new Map(), hilfe = (s) => mitHilfe(porten, s.ruf), melden = (s) => { if (onSchritt) onSchritt({ ...s }); };
  const frisch = await Promise.all(dran.map((s) => lesenSicher(handgriff(s.art), s.aktion.werte, hilfe(s))));
  let anders = false;
  dran.forEach((s, i) => { erwartet.set(s.id, frisch[i]); if (!frisch[i] || abweichung(s.lage, frisch[i]).length) { anders = true; s.stand = frisch[i] ? STAND.veraltet : STAND.nichtGelesen; s.grund = frisch[i] ? "Der Stand hat sich gerade geändert." : "Der Stand ist nicht gelesen."; } });
  if (anders) { for (const s of dran) if (s.stand === STAND.bereit) { s.stand = STAND.ausgelassen; s.grund = "Nicht begonnen: der Stand hat sich geändert."; } return ergebnisVon(plan, aus); }
  let halt = "";
  plan.messung = messungJetzt();   // la mesure d'AVANT le geste : l'effet réel se lira contre elle (tagebuch.js)
  for (const s of dran) {
    const h = handgriff(s.art), p = hilfe(s), w = s.aktion.werte;
    if (halt) { s.stand = STAND.ausgelassen; s.grund = halt; melden(s); continue; }
    s.stand = STAND.laeuft; s.grund = ""; melden(s);
    try {
      const lage = await lesenSicher(h, w, p);
      if (!lage || abweichung(erwartet.get(s.id), lage).length) throw Object.assign(new HandNein("Der Stand hat sich gerade geändert."), { stand: STAND.veraltet });
      const u = urteilen(h, w, lage, p);
      if (u.stand !== STAND.bereit) throw Object.assign(new HandNein(u.grund), { stand: u.stand });
      const r = (await h.tun(w, lage, p)) || {};
      const wartet = !!(r.schluessel && p.wartet(r.schluessel));
      s.stand = wartet ? STAND.wartet : r.teil ? STAND.teil : STAND.erledigt;
      s.grund = wartet ? "Noch nicht gesendet. Es geht raus, sobald wieder Netz da ist." : r.hinweis || "";
      s.ergebnis = { merk: r.merk === undefined ? null : r.merk }; s.fertigAm = p.jetzt().toISOString();
      if (s.zurueck.moeglich && !s.ergebnis.merk) s.zurueck = { moeglich: false, satz: "Rückgängig geht hier nicht: die App hat keinen Bezug zurückgegeben." };
      try { await p.neuLesen(h.neu || []); } catch { /* l'écran relira de lui-même */ }
      for (const x of dran.slice(dran.indexOf(s) + 1)) erwartet.set(x.id, await lesenSicher(handgriff(x.art), x.aktion.werte, hilfe(x)));   // nos propres gestes ne rendent pas la suite « veraltet »
    } catch (e) { s.stand = e.stand || (ohneAntwort(e) ? STAND.unklar : STAND.fehler); s.grund = s.stand === STAND.unklar && !e.stand ? "Keine Antwort vom Server. Vielleicht ist es gespeichert: bitte prüfen, bevor du es noch einmal machst." : fehlerText(e); halt = "Nicht begonnen, weil ein Schritt davor nicht ging."; }
    melden(s);
  }
  const erg = ergebnisVon(plan, aus);
  await spur(porten, plan.simuliertAm ? "szenario_uebernommen" : "planspiel_geste", plan, erg);
  return erg;
}

/** Une ligne au Verlauf par « Übernehmen » (chaque geste de l'app a déjà la sienne) : ni nom de personne touchée, ni montant. */
async function spur(p, aktion, plan, erg) {
  const wer = p.wer();
  try { await p.verlauf({ domaene: "system", aktion, akteur: wer.name, rolle: p.profilName(wer.drole), ref: plan.planId || plan.id, vorher: null, nachher: erg.stand, details: { simuliertAm: plan.simuliertAm || null, ...(plan.titel ? { titel: plan.titel.slice(0, 120) } : null), ...(Number.isFinite(plan.erwartetStunden) ? { erwartetStunden: plan.erwartetStunden } : null), ...(plan.messung ? { messung: plan.messung } : null), schritte: erg.schritte.map((s) => ({ art: s.art, stand: s.stand })) } }); }
  catch (e) { console.warn("[hand] Verlauf", e && e.message); }
}

export const kannZurueck = (s) => !!(s && s.stand === STAND.erledigt && s.zurueck && s.zurueck.moeglich && s.ergebnis && s.ergebnis.merk);
/** Défait les pas réversibles, le dernier d'abord ; s'arrête au premier refus. `nur` : les ids choisis (absent : tous). */
export async function handZurueck(ergebnis, { nur = null, onSchritt = null, porten = echtePorten() } = {}) {
  const aus = ergebnis.schritte.map((s) => ({ ...s })), wahl = nur ? new Set(nur) : null;
  const dran = aus.filter((s) => kannZurueck(s) && (!wahl || wahl.has(s.id))).reverse();
  let ok = 0, schlecht = 0;
  for (const s of dran) {
    if (schlecht) break;
    const h = handgriff(s.art);
    try { await h.rueck(s.aktion.werte, s.ergebnis.merk, mitHilfe(porten, s.ruf)); s.stand = STAND.zurueck; s.grund = "Zurückgenommen."; ok += 1; try { await porten.neuLesen(h.neu || []); } catch { /* l'écran relira */ } }
    catch (e) { schlecht += 1; s.grund = `Rückgängig ging nicht: ${fehlerText(e)}`; }
    if (onSchritt) onSchritt({ ...s });
  }
  const rest = aus.filter((s) => [STAND.erledigt, STAND.wartet, STAND.teil].includes(s.stand)).length;
  const erg = { ...ergebnis, id: kennung("erg"), schritte: aus, stand: ok && !rest ? "zurueck" : ok ? "teilweise" : ergebnis.stand,
    satz: ok && !rest ? "Alles ist zurückgenommen." : ok ? `Nur teilweise zurückgenommen: ${ok} zurück, ${n1(rest, "bleibt", "bleiben")}.` : schlecht ? "Rückgängig ging nicht." : "Hier lässt sich nichts zurücknehmen." };
  if (ok) await spur(porten, ergebnis.simuliertAm ? "szenario_zurueckgenommen" : "planspiel_geste_zurueck", ergebnis, erg);
  return erg;
}
