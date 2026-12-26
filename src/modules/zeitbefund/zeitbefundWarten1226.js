// Z3 · 26.12.2026 (netz:nicht_warten_1226) — « anwesend », « abwesend » und die echten Zeiten liegen auf dem Gerät, sobald gedrückt wird (lib/zuerstGelegt1226.js). Gemessen : der Sakra meldet einen
//  Kollegen abwesend, Netz stumm, Telefon 2 s später aus : der Verlauf kam an, die Abwesenheit und die Glocke der Einsatzleitung nirgends. Nachgeholt durch DIESELBE Tür (Recht, Monat, Grund), und nur,
//  wenn niemand inzwischen etwas Neueres gesetzt hat ; ein Nein dort geht als Glocke an die Einsatzleitung, sie entscheidet. AUS : wie bisher.
import { tt } from "../../i18n.js";
import { kontoHier } from "../../lib/letzterStand1225.js";
import { ausstehendeSchreibungen, DEMO, frischGelesen, sGet } from "../../lib/storage.js";
import { zuerstGelegt } from "../../lib/zuerstGelegt1226.js";
import { nichtsEntschieden } from "../durchfuehrung/folgenWarten1226.js";
import { nichtWarten } from "../antraege/statusVorlegen1226.js";
import { eKey } from "./adapter.js";
import { tagDeutsch } from "./zeitTag.js";

export const ZEITBEFUND_WARTET = "josan:zeitbefund:warten:", ZIEL = { melden: "state:anwesen", qualifizieren: "state:anwesen", istSetzen: "state:ist", durchfuehrungSetzen: "state:durchfuehrung" };   // durchfuehrungSetzen : das Büro (Zeiterfassung) ; die Tür kennt « schon so gesetzt » und « inzwischen anders » selbst
const ortSchluessel = (o) => (o && o.weekTag != null && o.bi != null && o.d != null && o.pi != null ? eKey(o.weekTag, o.bi, o.d, o.pi) : "");
async function eines(uid, e) {
  const key = ZIEL[e.befehl], { args } = e; if (!key) return true;
  if (ausstehendeSchreibungen().some((x) => !x.wartetAufBestaetigung && /state:(anwesen|ist|durchfuehrung|zeitbefunde)$/.test(String(x.key)))) return false;   // er kann schon in der Schlange liegen : sie zuerst
  const alle = (await sGet(key, {})) || {}, da = alle[ortSchluessel(args.ort)], um = da && (da.ts || da.am); if (!frischGelesen(key)) return false;
  const txt = (x) => String(x ?? "").trim(), meins = !!da && (key === "state:ist" ? txt(da.von) === txt(args.von) && txt(da.bis) === txt(args.bis) && txt(da.st) === txt(args.abgleich) : txt(da.st) === txt(args.status) && (e.befehl === "melden" || txt(da.grund) === (args.status === "abwesend" ? txt(args.grund) : "")));
  if (um && new Date(um) > new Date(e.am) && !(meins && e.nr)) return true;   // jemand hat inzwischen entschieden. Steht dort aber dieser Druck selbst (die Schlange war schneller), fehlen vielleicht noch Verlauf und Glocke : dieselbe Tür holt sie nach, mit seiner Nummer nie doppelt
  const { zeitbefundRepository } = await import("./repository.js");
  try { await zeitbefundRepository[e.befehl](e.nr ? { ...args, druck: { id: e.nr, nachtrag: true } } : args); return true; }
  catch (x) {
    if (nichtsEntschieden(x)) return false; const grund = String((x && x.message) || "").slice(0, 200), name = String((args.person && args.person.name) || "");
    try { const { notificationsRepository } = await import("../notifications/repository.js"); await notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "zeitbefund_gemeldet", prioritaet: "wichtig", id: `zeitbefund-spaet:${e.id}:${e.am}`, titel: tt("Meldung ohne Netz nicht übernommen, bitte prüfen"), text: [name, args.tag ? tagDeutsch(args.tag) : "", args.status || "", grund].filter(Boolean).join(" · ") }); return true; }
    catch (y) { console.warn("[zeitbefund] späte Meldung", y); return false; }   // auch das Nein geht nicht verloren
  }
}
const L = zuerstGelegt({ vorn: ZEITBEFUND_WARTET, eines });
export const zeitbefundeHier = L.hier, zeitbefundeNachholen = L.nachholen;
/** `tun(x)` : die Tür selbst (App.jsx, Zeiterfassung.jsx) ; `x` = { druck } geht mit in ihre Angaben, damit der Verlauf die Nummer des Drucks trägt. Ein neuerer Druck auf dieselbe Person und Schicht ersetzt den älteren. */
export function zeitbefundZuerstLegen(befehl, args, tun) {
  const uid = !DEMO && args && nichtWarten() ? kontoHier() : null, ort = uid && ortSchluessel(args.ort); if (!ort) return tun({});
  return L.legen(uid, { id: `${ZIEL[befehl]}|${ort}`, am: new Date().toISOString(), befehl, args, nr: `zb-${globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)}` }, (e) => tun(e ? { druck: { id: e.nr } } : {}));
}
/** « Alle anwesend », « nachgetragen » : JEDE Zeile liegt, bevor die erste geht ; dann eine nach der anderen durch dieselbe Tür, wie bisher. `beiFehler(e, args)` → true : diese Zeile überspringen.
 *  Bricht die Reihe ab, warten die übrigen nicht im Verborgenen weiter : das Nein steht am Schirm, und was gesetzt ist, sagt `gelegt`. */
export async function zeitbefundReiheLegen(befehl, reihe, tun, beiFehler = () => false) {
  const gelegt = []; let vorher = Promise.resolve(), halt = null;
  const alle = reihe.map((args) => { const dran = vorher; const p = zeitbefundZuerstLegen(befehl, args, async (x) => { await dran; if (halt) throw halt; const r = await tun(args, x); gelegt.push(args); return r; });
    vorher = p.catch((e) => { if (e !== halt && !beiFehler(e, args)) halt = e; }); return p.catch(() => null); });
  await Promise.all(alle); await vorher; return { gelegt, fehler: halt };
}
