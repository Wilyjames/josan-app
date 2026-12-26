// ============================================================
//  PLAN 1222 · HAND — « ÜBERNEHMEN », la seule main (signature : ./_vertrag.js).
//  handPlan lit et dit ; handAusfuehren relit, exécute dans l'ordre, s'arrête au premier refus et dit ce qui est fait ;
//  handZurueck défait, le dernier d'abord. Aucune écriture directe : chaque pas est un geste existant de l'app (katalog.js).
// ============================================================
import { ART, STAND, pflichtVon } from "./_vertrag.js"; import { alsGetan } from "../../../../planspielFassung/vorschlagWort.js";
import { villePrognoseAn } from "../ville-prognose/schalter.js";
import { handgriff } from "./katalog.js";
import { echtePorten } from "./porten.js";
import { txt, datum, isoVon, HandNein } from "./form.js";
import { urteil } from "../../../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../../../lib/antwortSpur.js";
import { messungJetzt, wegMerken } from "./tagebuch.js";
import { villeFristenAn } from "../ville-fristen/schalter.js"; import { aenderungenVon, accordVon, wasGeht, lageErgaenzen } from "../ville-fristen/accord.js"; import { planFrisch, planFrischJetzt } from "../ville-fristen/planFrisch.js";   // VILLE-FRISTEN 22.12 (planspiel:ville_fristen_1222 ; AUS : la relecture d'avant, à l'identique) — §14.3, §16.8
import { villePassationAn } from "../ville-passation/schalter.js"; import { fallVon } from "../ville-passation/fall.js";   // K5 22.12 (planspiel:ville_passation_1222 ; AUS : la ligne du Verlauf d'avant)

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

async function lesenSicher(h, w, p) { try { const l = (await h.lesen(w, p)) || null; return p.accord ? await lageErgaenzen(h.art, w, p, l) : l; } catch (e) { console.warn("[hand] Lesen", h.art, e && e.message); return null; } }

function urteilen(h, w, lage, p) {
  const u = h.pruefen(w, lage, p);
  if (!u) return { stand: STAND.bereit, grund: "" };
  if (typeof u === "string") return { stand: STAND.gesperrt, grund: u };
  if (u.veraltet) return { stand: STAND.veraltet, grund: u.veraltet };
  if (u.nichtGelesen) return { stand: STAND.nichtGelesen, grund: u.nichtGelesen };
  if (u.schirm) return { stand: STAND.schirm, grund: u.schirm };
  if (u.fehlt) return { stand: STAND.fehlt, grund: u.fehlt };
  return { stand: STAND.ohneRecht, grund: u.ohneRecht || "Dein Profil darf das nicht." };
}

/** Ce pas est-il déjà en place (la bonne personne, le bon véhicule, l'Aufgabe ouverte, le plan déjà chez tous) ? La phrase, sinon "". « Plan senden » : seulement si aucun pas d'avant ne change encore le plan. */
const planDavor = (p) => (p.davor || []).some((a) => a && (a.art === ART.besetzen || a.art === ART.ersatz));
const schonDa = (h, w, lage, p) => (h.art === ART.planSenden ? (planDavor(p) || !p.frisch ? "" : h.schonGut(w, lage, p)) : h.schonDa ? h.schonDa(w, lage, p) : "");
/** Les pas d'une liste. Avec `schonFertig`, un pas déjà en place ne compte plus « avant » les suivants : ils sont relus sans lui. */
async function pasListe(liste, porten) {
  const l = await Promise.all(liste.map((a, i) => pasBauen(a, i, { ...porten, davor: liste.slice(0, i) })));
  if (!porten.schonFertig || !l.some((s) => s.stand === STAND.erledigt)) return l;
  return Promise.all(l.map((s, i) => (s.stand === STAND.erledigt || !l.slice(0, i).some((x) => x.stand === STAND.erledigt) ? s : pasBauen(liste[i], i, { ...porten, davor: liste.slice(0, i).filter((_, j) => l[j].stand !== STAND.erledigt) }))));
}

async function pasBauen(aktion, i, p0) {
  const a = aktion || {}, id = txt(a.id) || `a${i + 1}`, w = { ...(a.werte || {}) }, h = handgriff(a.art), ruf = kennung("hand"), p = mitHilfe(p0, ruf);
  const pas = { id, art: a.art || "", aktion: { ...a, id, werte: w }, ruf, titel: h ? h.titel : txt(a.titel) || "Unbekannte Aktion", satz: "", betroffen: [], zurueck: { moeglich: false, satz: "" }, stand: STAND.unbekannt, grund: "Diese Aktion kennt die App nicht.", lage: null, schirm: null, basisFehlt: false };
  if (!h) return pas;
  const fehlt = pflichtVon(a.art).filter((k) => txt(w[k]) === "");
  const satzSetzen = (lage, vor = null) => {   // `vor` : ce que les pas d'avant auront changé quand celui-ci viendra (facultatif, jamais dans `lage`)
    try { pas.satz = h.satz(w, lage, p, vor); pas.betroffen = [...new Set(wertVon(h.betroffen, w, lage, p, vor).map(txt).filter(Boolean))]; pas.zurueck = { ...wertVon(h.zurueck, w, lage, p) }; } catch { pas.satz = h.titel; }
    pas.schirm = { ziel: h.ziel(w, lage), name: h.zielName };
  };
  const setzen = (stand, grund) => { pas.stand = stand; pas.grund = grund; return pas; };
  if (fehlt.length) { try { pas.satz = (h.satzOhne && h.satzOhne(w, p, fehlt)) || h.titel; } catch { pas.satz = h.titel; } pas.schirm = { ziel: h.ziel(w, null), name: h.zielName }; pas.fehlt = fehlt; return setzen(STAND.fehlt, "Es fehlt noch eine Angabe."); }
  const bereich = h.bereichVon ? h.bereichVon(w) : h.bereich;
  if (bereich && !p.darf(bereich, p.wer().drole)) { satzSetzen(null); return setzen(STAND.ohneRecht, `Dein Profil darf „${p.bereichName(bereich)}“ nicht ändern.`); }
  if (p0.schonFertig && h.art === ART.planSenden) p.frisch = await planFrischJetzt(w.weekTag, p);
  const lage = await lesenSicher(h, w, p);
  satzSetzen(lage, lage && h.vorschau ? await h.vorschau(w, lage, p).catch(() => null) : null); pas.lage = lage;
  if (!lage) return setzen(STAND.nichtGelesen, "Der Stand ist nicht gelesen. Ohne ihn wird nichts geändert.");
  const schon = p0.schonFertig ? schonDa(h, w, lage, p) : ""; if (schon) { pas.zurueck = { moeglich: false, satz: "" }; pas.ergebnis = { merk: null }; return setzen(STAND.erledigt, schon); }   // ce qui est déjà en place compte comme fait, jamais comme « geht so nicht »
  if (a.basis) { const x = abweichung(a.basis, lage); if (x.length && p0.accord) { pas.aenderungen = aenderungenVon(a.art, Object.fromEntries(Object.keys(a.basis).map((k) => [k, a.basis[k]])), lage); pas.accord = accordVon(pas.aenderungen); } else if (x.length) { pas.geaendert = x; return setzen(STAND.veraltet, "Der Stand hat sich seit der Probe geändert."); } } else pas.basisFehlt = true;
  const u = urteilen(h, w, lage, p);
  return setzen(p0.accord && u.stand === STAND.veraltet ? STAND.gesperrt : u.stand, u.grund);   // AN : ce pas vise quelqu'un d'autre ; les autres pas gardent leur accord
}

const zaehlen = (plan) => {
  const n = (s) => plan.schritte.filter((x) => x.stand === s).length;
  plan.bereit = n(STAND.bereit); plan.veraltet = n(STAND.veraltet); plan.offen = plan.schritte.length - plan.bereit;
  plan.darfStarten = plan.bereit > 0 && plan.veraltet === 0;
  return plan;
};

/** Lit seulement. `simuliertAm` : l'heure de la probe (absente : geste direct, rien à comparer). */
export async function handPlan(aktionen = [], { simuliertAm = null, titel = "", weg = null, erwartetStunden = null, schonFertig = false, porten: p1 = echtePorten(), accord = villeFristenAn() } = {}) {
  const porten = { ...p1, ...(accord ? { accord: true } : null), ...(schonFertig ? { schonFertig: true } : null) }, liste = Array.isArray(aktionen) ? aktionen.filter(Boolean) : [];
  const schritte = await pasListe(liste, porten);
  // 24.12 (Z3) : la personne n'a pas pu être vérifiée ou lue → la suite (« Plan senden », tâches) attend avec elle, jamais seule
  const ab = schritte.findIndex((s) => [ART.besetzen, ART.ersatz].includes(s.art) && s.stand === STAND.nichtGelesen);
  if (ab >= 0) for (const s of schritte.slice(ab + 1)) if (s.stand === STAND.bereit) { s.stand = STAND.nichtGelesen; s.grund = "Wartet auf den Schritt davor."; }
  const plan = { id: kennung("plan"), titel: txt(titel), erwartetStunden, simuliertAm, gelesenAm: porten.jetzt().toISOString(), schritte };
  if (schonFertig) plan.schonFertig = true;
  if (weg) plan.weg = { titel: txt(weg.titel), grund: txt(weg.grund) };   // le chemin choisi et sa raison : le Verlauf les garde (absent : la trace d'hier)
  plan.basisFehlt = !!simuliertAm && schritte.some((s) => s.basisFehlt && s.stand === STAND.bereit);
  return zaehlen(plan);
}

const VERBRAUCHT = new Set();
const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** Le réseau est tombé en route : personne ne sait si c'est écrit. */
const OHNE_ANTWORT = "Keine Antwort vom Server. Vielleicht ist es gespeichert: bitte prüfen, bevor du es noch einmal machst.";
const STUMM = "Der Server antwortet gerade nicht. Es wurde nichts geändert, deine Auswahl bleibt hier stehen. Bitte noch einmal versuchen.";
const ohneAntwort = (e, ab) => !!e && urteil(e, ab).art === "unklar";   // 24.12 : aussi un 502, 503, 504, et l'erreur d'un dépôt qui a perdu le statut (lib/antwortSpur.js)
function ergebnisVon(plan, schritte) {
  const da = schritte.filter((s) => s.stand === STAND.erledigt).length, warten = schritte.filter((s) => s.stand === STAND.wartet).length, teil = schritte.filter((s) => s.stand === STAND.teil).length, unklar = schritte.filter((s) => s.stand === STAND.unklar).length, alle = schritte.length;
  const mit = { titel: alsGetan(plan.titel), simuliertAm: plan.simuliertAm || null, ...(plan.weg ? { weg: { ...plan.weg, titel: alsGetan(plan.weg.titel) } } : null) };
  const stand = da === alle && alle ? "ganz" : da || warten || teil || unklar ? "teilweise" : "nichts";
  const satz = unklar && !da && !warten && !teil ? `Nicht bestätigt: ${n1(unklar, "Schritt ist abgeschickt, aber der Server hat nicht geantwortet", "Schritte sind abgeschickt, aber der Server hat nicht geantwortet")}. Bitte prüfen.`
    : stand === "ganz" ? (alle === 1 ? "Erledigt." : `Alles erledigt: ${alle} Schritte.`)
    : stand === "teilweise" ? `Nur teilweise übernommen: ${da} von ${alle} erledigt${warten ? `, ${n1(warten, "wartet auf Netz", "warten auf Netz")}` : ""}${teil ? `, ${teil} nur zum Teil` : ""}${unklar ? `, ${unklar} nicht bestätigt` : ""}${alle - da - warten - teil - unklar ? `, ${alle - da - warten - teil - unklar} offen` : ""}.` : "Nichts wurde geändert.";
  return { id: kennung("erg"), planId: plan.id, ...mit, stand, satz, schritte };
}

/** Une relecture (« Offene Schritte neu prüfen ») où tout ce qui peut être fait l'est déjà → le résultat, sans rien écrire ; null : il reste un Ja à donner. */
export const handSchonFertig = (plan) => (plan && plan.schonFertig && plan.schritte.some((s) => s.stand === STAND.erledigt) && !plan.schritte.some((s) => [STAND.bereit, STAND.veraltet, STAND.fehlt, STAND.nichtGelesen].includes(s.stand)) ? ergebnisVon(plan, plan.schritte) : null);

/**
 * AN (§14.3) : tout est relu, droits compris. Rien n'a changé (ou un simple libellé) → null, on exécute. Sinon un NOUVEAU plan, à montrer :
 * les pas touchés portent leurs écarts et attendent un nouveau Ja ; les autres gardent le leur. Rien n'est parti.
 */
const RECHT_WEG = [{ feld: "recht", name: "Dein Recht", alt: "erlaubt", neu: "nicht mehr erlaubt", zeile: "recht" }];   // sans droit, l'état n'est pas lu : on dit le droit, pas des valeurs « leer »
async function neuVorlegen(plan, dran, porten) {
  if (typeof porten.rechteNeu === "function") { try { await porten.rechteNeu(); } catch (e) { console.warn("[hand] Rechte", e && e.message); } }
  const frisch = await pasListe(dran.map((s) => ({ ...s.aktion, basis: undefined })), plan.schonFertig ? { ...porten, schonFertig: true } : porten);
  if (frisch.some((f) => f.stand === STAND.nichtGelesen)) return { ...plan, id: kennung("plan"), stumm: true };   // 24.12 : une panne n'est pas un changement. La même liste, entière : jamais « Plan senden » seul, sans la personne
  let anders = false; const neu = new Map();
  dran.forEach((s, i) => {
    const f = frisch[i], ae = f.stand === STAND.ohneRecht ? RECHT_WEG : f.lage ? aenderungenVon(s.art, s.lage, f.lage) : [], accord = accordVon(ae), weg = f.stand !== STAND.bereit;
    if (weg || accord === "neu") anders = true;
    neu.set(s.id, { ...f, id: s.id, ruf: s.ruf, aktion: s.aktion, aenderungen: f.stand === STAND.erledigt ? [] : ae, accord: weg ? "neu" : accord });
  });
  if (!anders) { for (const s of dran) { const f = neu.get(s.id); if (f.aenderungen.length) Object.assign(s, { lage: f.lage, satz: f.satz, aenderungen: f.aenderungen, accord: "gilt" }); } return null; }
  return zaehlen({ ...plan, id: kennung("plan"), runde: (plan.runde || 0) + 1, gelesenAm: porten.jetzt().toISOString(), schritte: plan.schritte.map((s) => neu.get(s.id) || s) });
}

/**
 * Exécute les pas « bereit », dans l'ordre. Rien ne part sans { ja: true }. `ohne` : ids laissés de côté par la personne.
 * L'état de TOUS les pas est relu d'abord : un seul a changé → rien ne part. Un pas refusé arrête la suite (« nicht begonnen »).
 * AN : `zugestimmt` = les pas changés qui ont reçu un nouveau Ja ; `neuerPlan` dans le résultat = à montrer, rien n'est parti.
 */
export async function handAusfuehren(plan, { ja = false, ohne: ohne0 = [], zugestimmt = [], onSchritt = null, porten: p1 = echtePorten(), accord = villeFristenAn() } = {}) {
  const porten = accord ? { ...p1, accord: true } : p1, geht = accord ? wasGeht(plan.schritte, { ohne: ohne0, zugestimmt }) : null;
  const ohne = geht ? (plan.schritte || []).filter((s) => s.stand === STAND.bereit && !geht.ids.has(s.id)).map((s) => s.id) : ohne0;
  const weg = new Set(ohne), aus = (plan.schritte || []).map((s) => ({ ...s, ergebnis: s.stand === STAND.erledigt ? s.ergebnis : null }));
  const dran = aus.filter((s) => s.stand === STAND.bereit && !weg.has(s.id));
  for (const s of aus) if (weg.has(s.id)) { s.stand = STAND.ausgelassen; s.grund = geht && geht.wartet.has(s.id) ? `Wartet auf „${geht.wartet.get(s.id)}“.` : geht && !ohne0.includes(s.id) ? "Ohne dein neues Ja nicht gemacht." : "Von dir weggelassen."; }
  if (ja !== true || !dran.length || aus.some((s) => s.stand === STAND.veraltet)) return ergebnisVon(plan, aus);
  if (VERBRAUCHT.has(plan.id)) return ergebnisVon(plan, aus.map((s) => (s.stand === STAND.bereit ? { ...s, stand: STAND.ausgelassen, grund: "Diese Liste wurde schon ausgeführt." } : s)));
  VERBRAUCHT.add(plan.id);
  if (accord) { const neuerPlan = await neuVorlegen(plan, dran, porten); if (neuerPlan && neuerPlan.stumm) { delete neuerPlan.stumm; return { ...ergebnisVon(plan, aus.map((s) => (s.stand === STAND.bereit ? { ...s, stand: STAND.ausgelassen, grund: STUMM } : s))), neuerPlan, stumm: STUMM }; } if (neuerPlan) return { ...ergebnisVon(plan, aus.map((s) => (s.stand === STAND.bereit ? { ...s, stand: STAND.ausgelassen, grund: "Nicht begonnen: der Stand hat sich geändert." } : s))), neuerPlan }; }
  const erwartet = new Map(), hilfe = (s) => mitHilfe(porten, s.ruf), melden = (s) => { if (onSchritt) onSchritt({ ...s }); };
  const frisch = await Promise.all(dran.map((s) => lesenSicher(handgriff(s.art), s.aktion.werte, hilfe(s))));
  let anders = false;
  dran.forEach((s, i) => { erwartet.set(s.id, frisch[i]); if (!frisch[i] || abweichung(s.lage, frisch[i]).length) { anders = true; s.stand = frisch[i] ? STAND.veraltet : STAND.nichtGelesen; s.grund = frisch[i] ? "Der Stand hat sich gerade geändert." : "Der Stand ist nicht gelesen."; } });
  if (anders) { const blind = !dran.some((s) => s.stand === STAND.veraltet); for (const s of dran) if (s.stand === STAND.bereit) { s.stand = STAND.ausgelassen; s.grund = blind ? "Nicht begonnen: der Stand ist nicht gelesen." : "Nicht begonnen: der Stand hat sich geändert."; } return ergebnisVon(plan, aus); }
  let halt = "";
  plan.messung = messungJetzt();   // la mesure d'AVANT le geste : l'effet réel se lira contre elle (tagebuch.js)
  for (const s of dran) {
    const h = handgriff(s.art), p = hilfe(s), w = s.aktion.werte;
    if (halt) { s.stand = STAND.ausgelassen; s.grund = halt; melden(s); continue; }
    s.stand = STAND.laeuft; s.grund = ""; melden(s); let ab = spurJetzt();
    try {
      const lage = await lesenSicher(h, w, p);
      if (accord && lage && abweichung(erwartet.get(s.id), lage).length) { s.aenderungen = aenderungenVon(s.art, erwartet.get(s.id), lage); s.accord = accordVon(s.aenderungen); }
      if (!lage) throw Object.assign(new HandNein("Der Stand ist nicht gelesen. Ohne ihn wird nichts geändert."), { stand: STAND.nichtGelesen });
      if ((abweichung(erwartet.get(s.id), lage).length && !(accord && s.accord === "gilt"))) throw Object.assign(new HandNein("Der Stand hat sich gerade geändert."), { stand: STAND.veraltet });
      const schon = h.schonGut ? h.schonGut(w, lage, p) : "";   // 24.12 : rien à faire n'est pas « nicht gegangen » ; la suite du Weg continue
      if (schon) { s.stand = STAND.erledigt; s.grund = schon; s.ergebnis = { merk: null }; s.fertigAm = p.jetzt().toISOString(); melden(s); continue; }
      const u = urteilen(h, w, lage, p);
      if (u.stand !== STAND.bereit) throw Object.assign(new HandNein(u.grund), { stand: u.stand });
      await planFrisch(s.art, w, p); ab = spurJetzt();
      const r = (await h.tun(w, lage, p)) || {};
      const wartet = !!(r.schluessel && p.wartet(r.schluessel));
      s.stand = wartet ? STAND.wartet : r.teil ? STAND.teil : STAND.erledigt;
      s.grund = wartet ? "Noch nicht gesendet. Es geht raus, sobald wieder Netz da ist." : r.hinweis || "";
      s.ergebnis = { merk: r.merk === undefined ? null : r.merk, ...(r.schluessel ? { schluessel: r.schluessel } : null) }; s.fertigAm = p.jetzt().toISOString();
      if (s.zurueck.moeglich && !s.ergebnis.merk) s.zurueck = { moeglich: false, satz: "Rückgängig geht hier nicht: die App hat keinen Bezug zurückgegeben." };
      try { await p.neuLesen(h.neu || []); } catch { /* l'écran relira de lui-même */ }
      for (const x of dran.slice(dran.indexOf(s) + 1)) erwartet.set(x.id, await lesenSicher(handgriff(x.art), x.aktion.werte, hilfe(x)));   // nos propres gestes ne rendent pas la suite « veraltet »
    } catch (e) { s.stand = e.stand || (ohneAntwort(e, ab) ? STAND.unklar : STAND.fehler); s.grund = s.stand === STAND.unklar && !e.stand ? OHNE_ANTWORT : fehlerText(e); halt = "Nicht begonnen, weil ein Schritt davor nicht ging."; }
    melden(s);
  }
  const erg = ergebnisVon(plan, aus);
  await spur(porten, plan.simuliertAm ? "szenario_uebernommen" : "planspiel_geste", plan, erg);
  return erg;
}

/** C4-PROGNOSE (clé planspiel:ville_prognose_1222) : la case du plan touchée (« weekTag|block|tag|pi »), jamais une personne : après la Schicht,
 *  le résultat se compare ainsi à la promesse (ville-prognose/promise.js). Clé AUS : la ligne du Verlauf reste celle d'hier. */
export function postenVon(s) { const w = (s && s.aktion && s.aktion.werte) || {}; return [ART.ersatz, ART.besetzen, ART.bestaetigen].includes(s && s.art) && txt(w.weekTag) && [w.block, w.tag, w.pi].every((x) => Number.isInteger(Number(x)) && x !== "" && x != null) ? [w.weekTag, w.block, w.tag, w.pi].join("|") : null; }
/** Une ligne au Verlauf par « Übernehmen » (chaque geste de l'app a déjà la sienne) : ni nom de personne touchée, ni montant. */
async function spur(p, aktion, plan, erg) {
  const wer = p.wer(), weg = plan.weg ? wegMerken(plan.weg, erg.schritte) : null;
  try { await p.verlauf({ domaene: "system", aktion, akteur: wer.name, rolle: p.profilName(wer.drole), ref: plan.planId || plan.id, vorher: null, nachher: erg.stand, ...(weg && weg.grund && !/zurueck/.test(aktion) ? { grund: weg.grund } : null), details: { ...(weg && weg.titel ? { weg: weg.titel } : null), simuliertAm: plan.simuliertAm || null, ...(plan.titel ? { titel: plan.titel.slice(0, 120) } : null), ...(Number.isFinite(plan.erwartetStunden) ? { erwartetStunden: plan.erwartetStunden } : null), ...(plan.messung ? { messung: plan.messung } : null), schritte: erg.schritte.map((s) => { const fall = villePassationAn() ? fallVon(s.aktion) : null; return { art: s.art, stand: s.stand, ...(villePrognoseAn() && postenVon(s) ? { posten: postenVon(s) } : null), ...(fall ? { fall } : null) }; }) } }); }
  catch (e) { console.warn("[hand] Verlauf", e && e.message); }
}

/**
 * « wartet auf Netz » : une fois la file de l'appareil vide, l'état est RELU ; lui seul dit si c'est arrivé (une file vide peut aussi venir d'un refus).
 * → null : ça attend encore, ou pas lisible (redemander plus tard) ; sinon le même résultat, chaque pas « erledigt », « zurückgenommen » ou « nicht bestätigt ». N'écrit que la ligne du Verlauf, quand tout est arrivé.
 */
export async function handNachziehen(erg, { porten = echtePorten() } = {}) {
  const w = ((erg && erg.schritte) || []).filter((s) => s.stand === STAND.wartet);
  if (!w.length || w.some((s) => porten.wartet((s.ergebnis && s.ergebnis.schluessel) || []))) return null;
  try { await porten.neuLesen(w.flatMap((s) => handgriff(s.art).neu || [])); } catch { /* la relecture suit */ }
  const frisch = await Promise.all(w.map((s, i) => pasBauen({ ...s.aktion, basis: undefined }, i, { ...porten, schonFertig: true })));
  if (frisch.some((f) => f.stand === STAND.nichtGelesen)) return null;
  const neu = new Map(w.map((s, i) => { const da = frisch[i].stand === STAND.erledigt; return [s.id, s.rueckWartet === da || (!da && !handgriff(s.art).schonDa && s.art !== ART.planSenden)
    ? { ...s, stand: STAND.unklar, grund: "Abgeschickt, aber nicht bestätigt. Bitte prüfen." }
    : s.rueckWartet ? { ...s, stand: STAND.zurueck, grund: "Zurückgenommen.", rueckWartet: false } : da ? { ...s, stand: STAND.erledigt, grund: "Das Netz war kurz weg. Jetzt ist es auf dem Server." }
      : { ...s, stand: STAND.unklar, grund: "Nicht auf dem Server angekommen. Bitte prüfen." }]; }));
  const schritte = erg.schritte.map((s) => neu.get(s.id) || s), e = { ...ergebnisVon({ ...erg, id: erg.planId }, schritte), id: erg.id };
  if (!schritte.some((s) => [STAND.wartet, STAND.unklar].includes(s.stand)) && schritte.some((s) => s.stand === STAND.zurueck)) Object.assign(e, schritte.some((s) => s.stand === STAND.erledigt) ? { stand: "teilweise", satz: "Das Zurücknehmen ist jetzt auf dem Server. Ein Teil bleibt." } : { stand: "zurueck", satz: "Alles ist zurückgenommen." });
  if (e.stand === "ganz") await spur(porten, erg.simuliertAm ? "szenario_uebernommen" : "planspiel_geste", { ...erg, id: erg.planId }, e);
  return e;
}

export const kannZurueck = (s) => !!(s && s.stand === STAND.erledigt && s.zurueck && s.zurueck.moeglich && s.ergebnis && s.ergebnis.merk);
/** Les Schichten que ce résultat a données à la personne du lit, encore au plan, et que ce lit couvre : tant qu'il en reste, le lit reste (AU-8.6). */
function schichtenZumBett(bett, alle) {
  const w = bett.aktion.werte, gleich = (x) => (txt(x.maId) && txt(w.maId) ? txt(x.maId) === txt(w.maId) : !!txt(x.name) && txt(x.name).toLowerCase() === txt(w.name).toLowerCase());
  const deckt = (tag) => !tag || !txt(w.von) || (tag >= txt(w.von) && (!txt(w.bis) || tag <= tagDanach(w.bis)));   // la nuit du `bis` finit le lendemain ; date pas lue : on garde le lit
  return alle.filter((s) => [STAND.erledigt, STAND.wartet, STAND.teil, STAND.unklar].includes(s.stand) && (s.art === ART.besetzen ? gleich(s.aktion.werte) : s.art === ART.ersatz && gleich({ maId: s.aktion.werte.ersatzMaId, name: s.aktion.werte.ersatz })) && deckt(txt((s.lage || {}).datum)));
}
const tagDanach = (iso) => { const d = new Date(`${txt(iso)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
/** Défait les pas réversibles, le dernier d'abord, les lits après les Schichten ; s'arrête au premier refus. `nur` : les ids choisis (absent : tous). */
export async function handZurueck(ergebnis, { nur = null, onSchritt = null, porten = echtePorten() } = {}) {
  const aus = ergebnis.schritte.map((s) => ({ ...s })), wahl = nur ? new Set(nur) : null;
  const reihe = aus.filter((s) => kannZurueck(s) && (!wahl || wahl.has(s.id))).reverse(), istBett = (s) => s.art === ART.belegen, dran = [...reihe.filter((s) => !istBett(s)), ...reihe.filter(istBett)];
  let ok = 0, schlecht = 0, bett = 0, stumm = 0, offline = 0, halt = false;
  for (const s of dran) {
    const noch = istBett(s) ? schichtenZumBett(s, aus) : [];
    if (noch.length) {
      const tage = [...new Set(noch.map((x) => txt((x.lage || {}).datum)).filter(Boolean))].sort().map(datum);
      bett += 1; s.grund = `Das Bett bleibt: ${txt(s.aktion.werte.name) || "die Person"} steht noch im Plan${tage.length ? ` (${tage.join(", ")})` : ""}. Erst die Schicht zurücknehmen.`;
      if (onSchritt) onSchritt({ ...s });
      continue;
    }
    if (halt) continue;
    const h = handgriff(s.art); let ab = spurJetzt();
    try { await planFrisch(s.art, s.aktion.werte, porten); ab = spurJetzt(); await h.rueck(s.aktion.werte, s.ergebnis.merk, mitHilfe(porten, s.ruf));
      if (s.ergebnis.schluessel && porten.wartet && porten.wartet(s.ergebnis.schluessel)) { offline += 1; s.stand = STAND.wartet; s.rueckWartet = true; s.grund = "Das Zurücknehmen ist noch nicht gesendet. Es geht raus, sobald wieder Netz da ist."; if (onSchritt) onSchritt({ ...s }); continue; }   // 24.12 : déposé sur l'appareil, pas encore au serveur
      s.stand = STAND.zurueck; s.grund = "Zurückgenommen."; ok += 1; try { await porten.neuLesen(h.neu || []); } catch { /* l'écran relira */ } }
    catch (e) { if (e.stand === STAND.unklar || ohneAntwort(e, ab)) { stumm += 1; halt = true; s.stand = STAND.unklar; s.grund = "Rückgängig nicht bestätigt: Der Server hat nicht geantwortet. Bitte prüfen, ob es zurückgenommen ist."; if (onSchritt) onSchritt({ ...s }); continue; }   // 24.12 : ni « zurückgenommen » ni « ging nicht »
      schlecht += 1; halt = s.art !== ART.aufgabe; s.grund = `Rückgängig ging nicht: ${fehlerText(e)}`; }
    if (onSchritt) onSchritt({ ...s });
  }
  const rest = aus.filter((s) => [STAND.erledigt, STAND.wartet, STAND.teil, STAND.unklar].includes(s.stand)).length, zurueck = aus.filter((s) => s.stand === STAND.zurueck).length;   // tous les pas revenus, pas seulement ceux de ce clic
  const bleibt = bett ? " Das Bett bleibt, solange die Person noch im Plan steht." : "";
  //  l'ancien plan est déjà parti : sans un nouvel envoi, la personne retirée croit toujours travailler
  const nochmal = ok && aus.some((s) => s.art === ART.planSenden && s.stand === STAND.erledigt) && aus.some((s) => (s.art === ART.besetzen || s.art === ART.ersatz) && s.stand === STAND.zurueck) ? " Der Plan mit der Änderung ist aber schon gesendet. Bitte den Plan noch einmal senden, damit alle den richtigen Stand haben." : "";
  const erg = { ...ergebnis, id: kennung("erg"), schritte: aus, stand: ok && !rest ? "zurueck" : ok ? "teilweise" : ergebnis.stand,
    satz: stumm ? `Rückgängig nicht bestätigt: Der Server hat nicht geantwortet. Bitte prüfen.${ok ? ` ${n1(ok, "Schritt ist", "Schritte sind")} zurückgenommen.` : ""}${bleibt}` : offline ? `Das Zurücknehmen wartet auf Netz (${n1(offline, "Schritt", "Schritte")}). Es geht von selbst raus.${ok ? ` ${n1(ok, "Schritt ist", "Schritte sind")} zurückgenommen.` : ""}${bleibt}` : ok && !rest ? "Alles ist zurückgenommen." : ok ? `Nur teilweise zurückgenommen: ${zurueck} zurück, ${n1(rest, "bleibt", "bleiben")}.${bleibt}${nochmal}` : schlecht ? `Rückgängig ging nicht.${bleibt}` : bett ? `Noch nichts zurückgenommen.${bleibt}` : "Hier lässt sich nichts zurücknehmen." };
  if (ok) await spur(porten, ergebnis.simuliertAm ? "szenario_zurueckgenommen" : "planspiel_geste_zurueck", ergebnis, erg);
  return erg;
}
