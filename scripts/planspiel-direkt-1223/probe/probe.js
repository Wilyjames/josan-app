// Page de banc, jamais dans le build de l'app : la chaîne entière du direct, avec le client et la session de l'app, dans un vrai navigateur.
import { supabase } from "../../../src/supabase.js";
import { alleTeile, laufen, ordnen } from "../../../src/modules/planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../../src/modules/planspielFassung/direkt/kontext.js";
import { dauerlaufNeu } from "../../../src/modules/planspielFassung/direkt/dauerlauf.js";
import { ersterStand } from "../../../src/modules/planspielFassung/direkt/vorn.js";
import { readFromKarte } from "../../../src/lib/schalterKarte.js";
import { leseReadFrom } from "../../../src/data/backendFlag.js";
import { rechteLaden, setRechteProfil } from "../../../src/lib/rechte.js";
import { setVerlaufAkteur } from "../../../src/lib/verlauf.js";
const lang = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lang.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); } catch { /* pas mesurable ici */ }
const profil = new URLSearchParams(location.search).get("profil") || "chefin";
await supabase.auth.getSession(); await leseReadFrom();
// ce que la coque de l'app a déjà fait quand la ville s'ouvre : qui est là, et ses droits
setVerlaufAkteur({ name: "Bank", drole: profil }); setRechteProfil(profil); await rechteLaden(supabase);
const { teile, fehler } = await alleTeile(), passe = [], wahl = new URLSearchParams(location.search);
// ?latenz=80 : jede Anfrage braucht so viel länger (das Netz) ; ?fenster=0 : ohne das gemeinsame Lesen, zum Vergleich
const netz = supabase.rest.fetch, latenz = +(wahl.get("latenz") || 0); let anfragen = 0; supabase.rest.fetch = async (u, o) => { anfragen++; if (latenz) await new Promise((r) => setTimeout(r, latenz)); return netz(u, o); };
// ce que la page montre après un changement, contre un passage tout neuf, chaque lecture faite pour de vrai : les chemins qui diffèrent
// (deux heures de lecture ne sont pas une différence : une valeur gardée garde l'heure où elle a été lue)
const uhr = (x) => typeof x === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(x);
const wege = (a, b, w, aus) => { if (Object.is(a, b) || aus.length > 400 || (uhr(a) && uhr(b))) return aus; const o = (x) => x && typeof x === "object"; if (!o(a) || !o(b) || Array.isArray(a) !== Array.isArray(b)) { if (typeof a !== "function" || typeof b !== "function") aus.push([w, String(a).slice(0, 60), String(b).slice(0, 60)]); return aus; }
  const l = (x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x), p = l(a), q = l(b); for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) wege(p[k], q[k], w + "." + k, aus); return aus; };
const gegenprobe = async () => { const alt = d.stand().K, neu = await kontextNeu({ sb: supabase, profil }); await laufen(neu, teile, {}); const aus = []; for (const n of new Set([...alt.werte.keys(), ...neu.werte.keys()])) wege(alt.werte.get(n), neu.werte.get(n), n, aus); return aus; };
// les 16 scènes dans la page, puis dans un Worker : durée, plus long arrêt de l'écran, même texte ?
const imWorker = async () => {
  const EIN = d.stand().K.werte.get("EIN"), szenen = teile.find((t) => t.name === "szenen"), ruhe = () => new Promise((r) => setTimeout(r, 400)), stau = () => Math.max(0, ...lang.splice(0).map((x) => x[1]));
  const frisch = () => ({ ...EIN, stand: { ...EIN.stand } }); await ruhe(); stau();
  let t = performance.now(); const a = JSON.stringify(await szenen.rechne({ EIN: frisch() }, {})), seite = Math.round(performance.now() - t); await ruhe(); const stauSeite = stau();
  t = performance.now(); const w = new Worker(new URL("./szenen.worker.js", import.meta.url), { type: "module" }), hoeren = () => new Promise((ja, nein) => { w.onmessage = (e) => (e.data.fehler ? nein(new Error(e.data.fehler)) : ja(e.data)); w.onerror = (e) => nein(new Error("Worker: " + e.message)); });
  await hoeren(); const start = Math.round(performance.now() - t); await ruhe(); stau();
  t = performance.now(); const p = hoeren(), t1 = performance.now(); w.postMessage({ EIN: frisch(), karte: { ...readFromKarte() } }); const senden = Math.round(performance.now() - t1); const x = await p, worker = Math.round(performance.now() - t); await ruhe(); const stauWorker = stau(), gleich = JSON.stringify(x.r) === a; w.terminate();
  return { seite, stauSeite, start, senden, worker, rechnen: Math.round(x.ms), stauWorker, gleich, kb: Math.round(a.length / 1024) };
};
const zuerst = ersterStand(teile), offen = new Set(zuerst); let t0 = performance.now(), karte = null, vor = null;
const d = dauerlaufNeu({ teile, fenster: wahl.get("fenster") !== "0", inZweiZeiten: () => wahl.get("zwei") !== "0", melde: (e) => { offen.delete(e.name); if (!offen.size && karte == null) karte = Math.round(performance.now() - t0); }, gleichzeitig: +(new URLSearchParams(location.search).get("g") || 3), kontext: async (alt) => kontextNeu({ sb: supabase, profil, alt }),
  stueck: (x) => { if (window.DIREKT && window.DIREKT.stuecke) window.DIREKT.stuecke.push([x.name, Math.round(performance.now() - window.DIREKT.t0)]); },
  fertig: (s) => {
    // le premier temps : ce que la page reçoit d'abord, et en quoi cela diffère de la fin du passage (les chemins, sans les rangs)
    if (s.erst) { vor = { ms: s.ms, spaeter: teile.filter((x) => !s.erst.includes(x)).map((x) => x.name), text: Object.fromEntries(["D1", "D2", "Z_kern", "FAELLE", "Z_ged", "Z_bew"].filter((n) => s.K.werte.has(n)).map((n) => [n, structuredClone(s.K.werte.get(n))])) }; return; }
    const v = vor; vor = null; if (v) { const aus = []; for (const n of ["D1", "D2", "Z_kern", "FAELLE", "Z_ged", "Z_bew"]) wege(v.text[n], s.K.werte.get(n), n, aus); v.anders = [...new Set(aus.map(([w]) => w.replace(/\.\d+/g, ".#").split(".").slice(0, 3).join(".")))]; delete v.text; }
    passe.push({ vorab: v, ms: s.ms, karte, zuerst: [...zuerst], anfragen, teilweise: s.teilweise, bericht: s.bericht, nichtGelesen: s.nichtGelesen, werte: [...s.K.werte.keys()] }); document.getElementById("stand").textContent = `fertig ${passe.length}`; } });
t0 = performance.now(); window.DIREKT = { d, passe, lang, form: fehler, kette: ordnen(teile).fehler, wert: (n) => d.stand().K.werte.get(n), gegenprobe, imWorker }; await d.start();
