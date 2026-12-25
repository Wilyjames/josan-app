// MA-2 (24.12.2026) — une phrase, comme `stellen` d'AssistentFrage.jsx la lit : les mêmes lecteurs, dans le même ordre, sans écran.
// Rend { ziel: [ids], art, text } : « g:… » un geste du bureau, « kat:… » un ordre du catalogue, « fz-f1 » une question, « ? » une question en retour.
import { alsBefehl } from "../../lib/assistent/hoeflich1224.js";
import { katalogOrdre, katalogSchirm } from "../../lib/assistent/katalogOrdre1224.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { frageStellen, woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js";
import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js";
import { vollBefehl, auftragVorWissen } from "../../lib/assistent/wissen/vollHandeln.js";
import { bueroAuftraegeAn, BUERO_ZUSATZ } from "../../lib/assistent/auftragKatalog.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
import { bueroBefehl } from "../../modules/assistent/handelnBuero.js";
import { dauerBefehl, wacheBefehl, kontoHandelnAn } from "../../modules/assistent/handelnKonto.js";
import { empfaengerBefehl, satzDeutsch } from "../../modules/assistent/handelnEmpfaenger.js";
import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { antragArtenAn } from "../../modules/assistent/handeln.js";
import { briefKopf } from "../../modules/assistent/fadenRegeln.js";
import { zwillingFragt } from "../../modules/planspielFassung/josan/kopf.js";
import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
import { welt as frageWelt, JETZT } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { mitMaterial } from "../../lib/assistent/wissen/fragen/__tests__/welt-material.js";

export const KARTE = Object.freeze({ ...PROD, "josan:zwilling_eins_1223": "an" });
export const laden = fragenTuerLaden;
export function welt() {
  const w = mitMaterial(frageWelt()), q = (n) => w.fragen[n].wert;
  return { ...w, wissen: { r_fuhrpark: q("fuhrpark"), r_kraftstoff: q("kraftstoff"), r_material: q("material"), r_unterkuenfte: q("unterkunft").liste } };
}
/** Les portes que l'app donne à Josan (App.jsx) : ici elles ne font rien. */
const TUEREN = Object.fromEntries(["sende", "logEreignis", "gehZu", "empfaengerFuer", "unterkunftEntscheiden"].map((n) => [n, () => true]));
const T = (f) => (f && f.saetze ? f.saetze.map((s) => s.text).join(" / ") : "");
/** Was AssistentFrage.jsx dem Leser `unterwegs` mitgibt (A4, 25.12.) : ohne das liest die Auftragstafel hier nie, in der App schon. */
const wieApp = (w, kontext, jetzt) => {
  const W = { welt: w, kontext, jetzt }, d = (s) => satzDeutsch(s, w);
  return {
    ordre: (s) => !!(katalogOrdre(s) || bueroBefehl(s, W) || (!nurFrage(s) && empfaengerBefehl(auftragAusSatz(d(s), { erkannt: false, tueren: TUEREN, woerter: woerterDerWelt(w), jetzt: jetzt.toISOString() }), d(s), W))),
    karte: (s) => ((bueroBefehl(s, W) || {}).buero || {}).id || null,
    kennt: (s) => { const y = frageStellen(s, kontext, w); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); },
  };
};
export function lauf(satz, drole, w = welt(), tiefe = 0, { app = false } = {}) {
  const kontext = { drole, person: { name: "Muster Büro" } }, jetzt = new Date(`${JETZT}+01:00`), iso = jetzt.toISOString(), q = satz.trim(), qB = alsBefehl(q), qs = qB || q;
  const kat = katalogOrdre(qs), k = kat ? [`kat:${kat.id}`] : [];
  const uw = !kat && tiefe < 3 ? unterwegs(q, { welt: w, kontext, faden: [], jetzt, ...(app ? wieApp(w, kontext, jetzt) : {}) }, tiefe > 0) : null;
  if (uw && uw.satz) return lauf(uw.satz, drole, w, tiefe + 1, { app });
  if (uw) return { ziel: ["unterwegs"], art: "unterwegs", text: T(uw.f) };
  const zwei = kat ? null : zwillingFragt(schriftlich(qs, woerterDerWelt(w), drole), kontext); if (zwei && zwei.q) return { ziel: ["zwilling"], art: "zwilling", text: String(zwei.q) };
  const e = frageStellen(q, kontext, w), brief = briefKopf(qs), W = { welt: w, kontext, jetzt }, wo = woerterDerWelt(w);
  const zusatz = [...(antragArtenAn() ? ["antrag"] : []), ...(bueroAuftraegeAn() ? [BUERO_ZUSATZ] : [])];
  const befehl = nurFrage(qs) ? null : brief ? vollBefehl(empfaengerBefehl(auftragAusSatz(brief, { tueren: TUEREN, woerter: wo, jetzt: iso }), qs, W), { welt: w })
    : dauerBefehl(qs) || (kontoHandelnAn() ? wacheBefehl(qs, { baustellen: wo.baustellen, stammdaten: w.data.stammdaten, jetzt }) : null) || bueroBefehl(qs, W) || (kat && !kat.genau ? bueroBefehl(kat.satz, W) : null)
      || vollBefehl(empfaengerBefehl(auftragAusSatz(kat && kat.regel ? kat.satz : satzDeutsch(qs, w), { erkannt: !kat && !!e.erkannt && !auftragVorWissen(e, qs), tueren: TUEREN, woerter: wo, jetzt: iso, ...(zusatz.length ? { zusatz } : {}) }), satzDeutsch(qs, w), W), { welt: w }) || katalogSchirm(kat);
  if (befehl) return { ziel: [befehl.buero ? `g:${befehl.buero.id}` : (befehl.auftrag && befehl.auftrag.id.replace(/:vorbereitet$/, "")) || `ohne:${befehl.titel}`, ...k], art: "befehl", text: `${befehl.titel || ""} ${befehl.auftrag ? "" : `OHNE fehlt=${JSON.stringify(befehl.fehlt)} pr=${JSON.stringify(befehl.pruefungen)}`}` };
  if (e.praezisierung && e.frage === "wissen:frage_nah") return { ziel: ["?"], art: "nachfrage", text: e.vorschlaege.map((v) => v.text || v.satz || JSON.stringify(v)).join(" | ") };
  const id = (e.frageStand && e.frageStand.id) || e.frage || "nichts";
  return { ziel: [id], art: e.refus ? "refus" : "antwort", text: e.refus ? `${e.refus.code}: ${e.refus.text}` : (e.antwort ? [e.antwort.kopf, ...(e.antwort.zeilen || []).slice(0, 2).map((z) => z.text)].join(" / ") : e.praezisierung || "") };
}
