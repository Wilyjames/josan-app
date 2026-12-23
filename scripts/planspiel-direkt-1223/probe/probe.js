// Page de banc, jamais dans le build de l'app : la chaîne entière du direct, avec le client et la session de l'app, dans un vrai navigateur.
import { supabase } from "../../../src/supabase.js";
import { alleTeile, ordnen } from "../../../src/modules/planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../../src/modules/planspielFassung/direkt/kontext.js";
import { dauerlaufNeu } from "../../../src/modules/planspielFassung/direkt/dauerlauf.js";
import { ersterStand } from "../../../src/modules/planspielFassung/direkt/vorn.js";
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
const zuerst = ersterStand(teile), offen = new Set(zuerst); let t0 = performance.now(), karte = null;
const d = dauerlaufNeu({ teile, fenster: wahl.get("fenster") !== "0", melde: (e) => { offen.delete(e.name); if (!offen.size && karte == null) karte = Math.round(performance.now() - t0); }, gleichzeitig: +(new URLSearchParams(location.search).get("g") || 3), kontext: async (alt) => kontextNeu({ sb: supabase, profil, alt }),
  stueck: (x) => { if (window.DIREKT && window.DIREKT.stuecke) window.DIREKT.stuecke.push([x.name, Math.round(performance.now() - window.DIREKT.t0)]); },
  fertig: (s) => { passe.push({ ms: s.ms, karte, zuerst: [...zuerst], anfragen, teilweise: s.teilweise, bericht: s.bericht, nichtGelesen: s.nichtGelesen, werte: [...s.K.werte.keys()] }); document.getElementById("stand").textContent = `fertig ${passe.length}`; } });
t0 = performance.now(); window.DIREKT = { d, passe, lang, form: fehler, kette: ordnen(teile).fehler, wert: (n) => d.stand().K.werte.get(n) }; await d.start();
