// ============================================================
//  LA RECONNAISSANCE VOCALE SUR L'APPAREIL (SRV2, 24.12.2026) — le modèle et le moteur, servis par nous sous /stimme/, gardés sur l'appareil.
//
//  · RIEN NE SORT : ni le son ni le texte. Ce fichier n'ouvre jamais le micro, ne garde aucun son, n'écrit aucune transcription : l'appelant donne des
//    échantillons, il reçoit du texte.
//  · RIEN AU DÉMARRAGE : importer ce fichier ne charge rien. laden() se demande après l'accord de la personne (LISTE : 47 Mo, une fois).
//  · UNE FOIS : chaque morceau de 4 Mio est contrôlé (SHA-256) puis gardé dans son propre cache, que ni le service worker ni « neu laden » ne vident.
//    Une coupure ne fait reprendre que le morceau en cours ; un morceau abîmé se recharge. Sans réseau, tout ce qui est gardé suffit.
//  · À PART : le moteur tourne dans un Worker ; il se ferme après RUHE_MS sans écoute, à cause de sa mémoire.
//  Les morceaux et le moteur sont faits par scripts/stimme/vosk-packen.mjs.
// ============================================================
import { LISTE } from "./geraet-liste.js";

export const LAGER = "josan-stimme-geraet";
export const RUHE_MS = 180000;
const START_MS = 90000, ANTWORT_MS = 30000, VERSUCHE = 3;
const bytesAlle = (l) => l.motor.bytes + l.teile.reduce((s, t) => s + t.bytes, 0);
const fehler = (code, text) => Object.assign(new Error(text), { code });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function geraetBauen(welt = globalThis, L = LISTE) {
  const adresse = (d) => new URL(L.basis + d, welt.location.href).href;
  const stuecke = [L.motor, ...L.teile];
  let ladend = null, motor = null, zuhoerer = 0, ruhe = null, nr = 0;

  function grund() {
    if (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || typeof welt.DecompressionStream !== "function" || !welt.caches || !welt.crypto?.subtle) return "browser";
    if (welt.navigator?.deviceMemory && welt.navigator.deviceMemory < 3) return "speicher";   // le moteur demande jusqu'à 440 Mo
    return null;
  }
  const lager = () => welt.caches.open(L.lager || LAGER);   // FONCTIONS-2 24.12. : jede Liste hat ihr eigenes Lager (die Stimme von Wily : wily-liste.js), sonst räumt laden() die andere weg

  /** Cet appareil peut-il, et qu'a-t-il déjà ? Ne charge rien. */
  async function stand() {
    const g = grund(), mb = Math.ceil(bytesAlle(L) / 1e6); if (g) return { kann: false, grund: g, da: false, mb, fehltMb: mb };
    try {
      const c = await lager(), da = await Promise.all(stuecke.map((s) => c.match(adresse(s.datei)))), fehlt = stuecke.reduce((n, s, i) => n + (da[i] ? 0 : s.bytes), 0);
      return { kann: true, grund: null, da: fehlt === 0, mb, fehltMb: Math.ceil(fehlt / 1e6) };
    } catch { return { kann: false, grund: "browser", da: false, mb, fehltMb: mb }; }
  }

  async function holen(c, s, signal) {
    for (let v = 1; ; v++) {
      try {
        const r = await welt.fetch(adresse(s.datei), { cache: "no-store", signal }); if (!r.ok) throw fehler("server", `Antwort ${r.status}`);
        const b = await r.arrayBuffer(); if (b.byteLength !== s.bytes || hex(await welt.crypto.subtle.digest("SHA-256", b)) !== s.sha) throw fehler("beschaedigt", "Ein Teil der Spracherkennung kam nicht richtig an.");
        await c.put(adresse(s.datei), new welt.Response(b, { headers: { "content-type": "application/octet-stream" } })); return;
      } catch (e) {
        if (signal?.aborted || e?.name === "AbortError") throw fehler("abgebrochen", "Abgebrochen");
        if (e?.name === "QuotaExceededError") throw fehler("platz", "Auf diesem Gerät ist nicht genug Platz frei.");
        if (v >= VERSUCHE) throw e?.code ? e : fehler("netz", "Keine Verbindung.");
        await new Promise((ok) => welt.setTimeout(ok, 700 * v));
      }
    }
  }

  /** Charge ce qui manque, une seule fois à la fois. onFortschritt(0…1). */
  function laden({ onFortschritt, signal } = {}) {
    if (ladend) { if (onFortschritt) ladend.hoert.add(onFortschritt); return ladend.p; }
    const hoert = new Set(onFortschritt ? [onFortschritt] : []), gesamt = bytesAlle(L);
    const p = (async () => {
      const g = grund(); if (g) throw fehler(g, g === "speicher" ? "Dieses Gerät hat zu wenig Speicher für die Spracherkennung." : "Dieser Browser kann die Spracherkennung auf dem Gerät nicht.");
      const c = await lager(); let fertig = 0; const melden = () => { for (const f of hoert) { try { f(fertig / gesamt); } catch { /* l'écran de l'appelant */ } } };
      const offen = []; for (const s of stuecke) if (await c.match(adresse(s.datei))) fertig += s.bytes; else offen.push(s);
      melden();
      if (offen.length) {
        const brauche = offen.reduce((n, s) => n + s.bytes, 0), e = await Promise.resolve(welt.navigator?.storage?.estimate?.()).catch(() => null);
        if (e?.quota && e.quota - (e.usage || 0) < brauche * 1.1) throw fehler("platz", "Auf diesem Gerät ist nicht genug Platz frei.");
        const reihe = offen.slice(), eins = async () => { for (let s = reihe.shift(); s; s = reihe.shift()) { await holen(c, s, signal); fertig += s.bytes; melden(); } };
        await Promise.all([eins(), eins()]);   // deux à la fois : les demandes de l'app gardent leur place
      }
      const gut = new Set(stuecke.map((s) => adresse(s.datei))); for (const k of await c.keys()) if (!gut.has(k.url)) await c.delete(k);   // l'ancienne version
      try { await welt.navigator?.storage?.persist?.(); } catch { /* le navigateur décide */ }
      return true;
    })();
    ladend = { p, hoert }; const ende = () => { ladend = null; }; p.then(ende, ende); return p;
  }

  const beenden = () => { welt.clearTimeout(ruhe); const m = motor; motor = null; if (m) m.zu(); };

  function motorHolen() {
    welt.clearTimeout(ruhe); if (motor) return motor.p;
    const m = { arbeiter: null, warten: new Map(), zu() { this.tot = true; this.arbeiter?.terminate(); for (const f of this.warten.values()) f({ event: "error", error: "Die Spracherkennung wurde beendet." }); this.warten.clear(); } }; motor = m;
    m.p = (async () => {
      const c = await lager(), lies = async (s) => { const r = await c.match(adresse(s.datei)); if (!r) throw fehler("fehlt", "Die Spracherkennung ist noch nicht geladen."); return r; };
      const programm = await (await lies(L.motor)).blob(), blobs = []; for (const t of L.teile) blobs.push(await (await lies(t)).blob());
      if (m.tot) throw fehler("abgebrochen", "Abgebrochen");
      const u = welt.URL.createObjectURL(new welt.Blob([programm], { type: "text/javascript" })); m.arbeiter = new welt.Worker(u);
      try {
        await new Promise((ok, nein) => {
          const zeit = welt.setTimeout(() => nein(fehler("start", "Die Spracherkennung startet nicht.")), START_MS), aus = (f, x) => { welt.clearTimeout(zeit); f(x); };
          m.warten.set("start", (x) => aus(nein, fehler("start", x.error)));
          m.arbeiter.onerror = (e) => { e.preventDefault?.(); aus(nein, fehler("start", e.message || "Die Spracherkennung startet nicht.")); if (motor === m) beenden(); };
          m.arbeiter.onmessage = ({ data: x }) => { if (!x) return; if (x.recognizerId) m.warten.get(x.recognizerId)?.(x); else if (x.event === "load") aus(ok, true); else if (x.event === "error") aus(nein, fehler("start", x.error)); };
          m.arbeiter.postMessage({ action: "load", modelUrl: { alles: new welt.Blob(blobs), dateien: L.dateien } });
        });
      } finally { m.warten.delete("start"); welt.URL.revokeObjectURL(u); }
      return m;
    })();
    m.p.catch(() => { if (motor === m) beenden(); }); return m.p;
  }
  const ausruhen = () => { welt.clearTimeout(ruhe); if (!zuhoerer) ruhe = welt.setTimeout(beenden, RUHE_MS); };

  /** Prépare le moteur (2 s sur un ordinateur, 8 s sur un appareil lent) : à l'ouverture du micro, en même temps que la demande d'accord. */
  const bereit = () => motorHolen().then(() => { ausruhen(); return true; });

  /** Une écoute, prête tout de suite : ce qui est dit pendant la préparation du moteur attend et n'est pas perdu.
   *  `woerter` : la liste des mots attendus (réponse bien plus rapide et plus juste), ou null pour tout le vocabulaire.
   *  ton(Float32Array, takt) · fertig() → tout le texte, ou l'erreur · zu() : abandonner. */
  function hoerer({ woerter = null, onTeil, onText } = {}) {
    const id = `h${++nr}`, texte = [], ruf = (f, x) => { try { f?.(x); } catch { /* l'écran de l'appelant */ } };
    let zu = false, m = null, takt = 0, ende = null, bruch = null, wartend = []; zuhoerer++;
    const brechen = (e) => { bruch = bruch || e; ende?.nein(bruch); };
    const senden = (daten, t) => {
      if (!takt) { takt = t; m.arbeiter.postMessage({ action: "create", recognizerId: id, sampleRate: t, grammar: woerter ? JSON.stringify([...new Set([...woerter, "[unk]"])]) : undefined }); }
      m.arbeiter.postMessage({ action: "audioChunk", recognizerId: id, data: daten, sampleRate: t }, [daten.buffer]);
    };
    const weg = () => { if (zu) return; zu = true; wartend = []; if (m) { m.warten.delete(id); if (takt && !m.tot) m.arbeiter.postMessage({ action: "remove", recognizerId: id }); } zuhoerer--; ausruhen(); };
    const start = motorHolen().then((x) => {
      if (zu) return; m = x;
      m.warten.set(id, (n) => {
        if (n.event === "error") { brechen(fehler("erkennung", n.error)); return; }
        if (n.event === "partialresult") { if (n.result.partial) ruf(onTeil, n.result.partial); return; }
        const t = String(n.result?.text || "").replace(/\[unk\]/g, " ").replace(/\s+/g, " ").trim(); if (t) { texte.push(t); ruf(onText, t); }
        if (n.schluss) ende?.ok(texte.join(" "));
      });
      for (const [d, t] of wartend.splice(0)) senden(d, t);
    }).catch(brechen);
    return {
      ton(daten, t) { if (zu || ende || bruch) return false; const kopie = Float32Array.from(daten, (x) => x * 32768);   // le moteur attend l'échelle d'un son de 16 bits
        if (m) senden(kopie, t); else wartend.push([kopie, t]); return true; },
      async fertig() {
        if (zu) return texte.join(" ");
        try {
          const antwort = new Promise((ok, nein) => { ende = { ok, nein }; }); antwort.catch(() => {}); await start; if (bruch) throw bruch; if (!takt || zu) return texte.join(" ");
          m.arbeiter.postMessage({ action: "retrieveFinalResult", recognizerId: id });
          const zeit = welt.setTimeout(() => brechen(fehler("erkennung", "Keine Antwort der Spracherkennung.")), ANTWORT_MS); try { return await antwort; } finally { welt.clearTimeout(zeit); }
        } finally { weg(); }
      },
      zu: weg,
    };
  }

  /** Enlève le modèle de l'appareil. */
  async function loeschen() { beenden(); return welt.caches ? welt.caches.delete(L.lager || LAGER) : false; }

  /** Ein behaltenes Stück als Blob, oder null (FONCTIONS-2 24.12. : die Stimme von Wily liest ihre Teile so). */
  async function stueck(datei) { try { const r = await (await lager()).match(adresse(datei)); return r ? await r.blob() : null; } catch { return null; } }

  return { stand, laden, bereit, hoerer, loeschen, beenden, stueck };
}

const G = geraetBauen();
export const { stand, laden, bereit, hoerer, loeschen, beenden } = G;
