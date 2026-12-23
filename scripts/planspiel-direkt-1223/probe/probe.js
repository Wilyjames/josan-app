// Page de banc, jamais dans le build de l'app : la chaîne entière du direct, avec le client et la session de l'app, dans un vrai navigateur.
import { supabase } from "../../../src/supabase.js";
import { alleTeile, ordnen } from "../../../src/modules/planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../../src/modules/planspielFassung/direkt/kontext.js";
import { dauerlaufNeu } from "../../../src/modules/planspielFassung/direkt/dauerlauf.js";
import { leseReadFrom } from "../../../src/data/backendFlag.js";
const lang = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lang.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); } catch { /* pas mesurable ici */ }
await supabase.auth.getSession(); await leseReadFrom();
const { teile, fehler } = await alleTeile(), passe = [];
const d = dauerlaufNeu({ teile, gleichzeitig: +(new URLSearchParams(location.search).get("g") || 3), kontext: async (alt) => kontextNeu({ sb: supabase, profil: new URLSearchParams(location.search).get("profil") || "chefin", alt }),
  fertig: (s) => { passe.push({ ms: s.ms, teilweise: s.teilweise, bericht: s.bericht, nichtGelesen: s.nichtGelesen, werte: [...s.K.werte.keys()] }); document.getElementById("stand").textContent = `fertig ${passe.length}`; } });
window.DIREKT = { d, passe, lang, form: fehler, kette: ordnen(teile).fehler, wert: (n) => d.stand().K.werte.get(n) }; await d.start();
