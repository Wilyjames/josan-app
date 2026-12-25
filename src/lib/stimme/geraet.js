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
import { SPRACH_LISTEN } from "./geraet-sprachen.js";
import { fehler, lagerBauen } from "./lager.js";
import { vokabelnLesen } from "./hausSprache.js";

export const LAGER = "josan-stimme-geraet";
export const RUHE_MS = 180000;
const START_MS = 90000, ANTWORT_MS = 30000;
const WORTE = { fehlt: "Die Spracherkennung ist noch nicht geladen.", beschaedigt: "Ein Teil der Spracherkennung kam nicht richtig an.",
  speicher: "Dieses Gerät hat zu wenig Speicher für die Spracherkennung.", browser: "Dieser Browser kann die Spracherkennung auf dem Gerät nicht." };

/** `welt` : seulement pour les essais ; dans l'app, la fenêtre. */
export function geraetBauen(welt = globalThis, L = LISTE, name = LAGER) {
  let motor = null, zuhoerer = 0, ruhe = null, nr = 0;

  function grund() {
    if (typeof welt.WebAssembly !== "object" || typeof welt.Worker !== "function" || typeof welt.DecompressionStream !== "function" || !welt.caches || !welt.crypto?.subtle) return "browser";
    if (welt.navigator?.deviceMemory && welt.navigator.deviceMemory < 3) return "speicher";   // le moteur demande jusqu'à 440 Mo
    return null;
  }
  const { stand, laden, lies, leeren } = lagerBauen({ welt, name, L, grund, worte: WORTE });

  const beenden = () => { welt.clearTimeout(ruhe); const m = motor; motor = null; if (m) m.zu(); };

  function motorHolen() {
    welt.clearTimeout(ruhe); if (motor) return motor.p;
    const m = { arbeiter: null, warten: new Map(), zu() { this.tot = true; this.arbeiter?.terminate(); for (const f of this.warten.values()) f({ event: "error", error: "Die Spracherkennung wurde beendet." }); this.warten.clear(); } }; motor = m;
    m.p = (async () => {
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
   *  onText(texte, { sicher }) : `sicher` = la confiance moyenne des mots (0…1), ou null si le moteur ne la dit pas.
   *  `woerter` : la liste des mots attendus (réponse bien plus rapide et plus juste), ou null pour tout le vocabulaire.
   *  `saetze` : des phrases entières (hausSprache.js) ; une phrase répétée pèse plus lourd. onText reçoit aussi `woerter` : [{ word, conf, start, end }].
   *  ton(Float32Array, takt) · fertig() → tout le texte, ou l'erreur · zu() : abandonner. */
  function hoerer({ woerter = null, saetze = null, onTeil, onText } = {}) {
    const id = `h${++nr}`, texte = [], ruf = (f, x) => { try { f?.(x); } catch { /* l'écran de l'appelant */ } };
    let zu = false, m = null, takt = 0, ende = null, bruch = null, wartend = []; zuhoerer++;
    const brechen = (e) => { bruch = bruch || e; ende?.nein(bruch); };
    const senden = (daten, t) => {
      if (!takt) { takt = t; m.arbeiter.postMessage({ action: "create", recognizerId: id, sampleRate: t, grammar: saetze ? JSON.stringify([...saetze, "[unk]"]) : woerter ? JSON.stringify([...new Set([...woerter, "[unk]"])]) : undefined });
        m.arbeiter.postMessage({ action: "set", recognizerId: id, key: "words", value: true }); }   // FONCTIONS-2, 24.12. : la confiance de chaque mot, pour le second écouteur
      m.arbeiter.postMessage({ action: "audioChunk", recognizerId: id, data: daten, sampleRate: t }, [daten.buffer]);
    };
    const weg = () => { if (zu) return; zu = true; wartend = []; if (m) { m.warten.delete(id); if (takt && !m.tot) m.arbeiter.postMessage({ action: "remove", recognizerId: id }); } zuhoerer--; ausruhen(); };
    const start = motorHolen().then((x) => {
      if (zu) return; m = x;
      m.warten.set(id, (n) => {
        if (n.event === "error") { brechen(fehler("erkennung", n.error)); return; }
        if (n.event === "partialresult") { if (n.result.partial) ruf(onTeil, n.result.partial); return; }
        const t = String(n.result?.text || "").replace(/\[unk\]/g, " ").replace(/\s+/g, " ").trim(); if (t) { texte.push(t); const ws = n.result?.result, sicher = ws?.length ? ws.reduce((s, x) => s + (Number(x.conf) || 0), 0) / ws.length : null; try { onText?.(t, { sicher, woerter: ws || [] }); } catch { /* l'écran de l'appelant */ } }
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

  /** Les mots que le modèle connaît (FONCTIONS-2, 24.12.), lus une fois dans ses propres fichiers déjà gardés : rien n'est chargé. → Set, ou null. */
  let worte = null;
  function vokabeln() {
    if (!worte) { worte = (async () => {
      const d = L.dateien.find((x) => /(^|\/)Gr\.fst$/.test(x.pfad)), T = L.teilGroesse, von = Math.floor(d.ab / T), stueck = []; for (const t of L.teile.slice(von, von + 2)) stueck.push(await (await lies(t)).blob());   // les mots sont au début du fichier
      const leser = new welt.Blob(stueck).slice(d.ab - von * T).stream().pipeThrough(new welt.DecompressionStream("gzip")).getReader(), teile = []; let n = 0;
      try { while (n < 8e6) { const { done, value } = await leser.read(); if (done) break; teile.push(value); n += value.length; } } catch { /* coupé exprès avant la fin */ } leser.cancel().catch(() => {});
      const b = new Uint8Array(n); let o = 0; for (const t of teile) { b.set(t, o); o += t.length; }
      return vokabelnLesen(b, () => new Promise((ok) => welt.setTimeout(ok, 0)));
    })(); worte.catch(() => { worte = null; }); }
    return worte;
  }

  /** Enlève le modèle de l'appareil. */
  async function loeschen() { beenden(); return leeren(); }

  return { stand, laden, bereit, hoerer, vokabeln, loeschen, beenden };
}

const G = geraetBauen(), SPRACHEN = { de: G };
/** Der Motor für eine andere Sprache des Mitarbeiters (josan:stimme_sprachen_1224), mit seinem eigenen Lager ; `null` : dafür gibt es kein Modell. Lädt nichts. */
export const geraetFuer = (sprache) => { if (!SPRACHEN[sprache] && SPRACH_LISTEN[sprache]) SPRACHEN[sprache] = geraetBauen(globalThis, SPRACH_LISTEN[sprache], `${LAGER}-${sprache}`); return SPRACHEN[sprache] || null; };
/** Ein Modell je Gerät : ist eine Sprache geladen, gehen die anderen. */
export const nurSprache = (sprache) => Promise.all(["de", ...Object.keys(SPRACH_LISTEN)].filter((s) => s !== sprache).map((s) => geraetFuer(s).loeschen().catch(() => false)));
export const { stand, laden, bereit, hoerer, vokabeln, loeschen, beenden } = G;
