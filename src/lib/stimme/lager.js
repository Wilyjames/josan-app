// ============================================================
//  CE QUI SE GARDE SUR L'APPAREIL POUR LA VOIX (SRV2, 24.12.2026) : une liste de morceaux servis par nous sous /stimme/, contrôlés, gardés une fois.
//  Le même garde pour l'oreille (geraet.js) et pour la voix de Wily (sprecher.js), chacun son cache.
//  · chaque morceau est contrôlé (SHA-256) avant d'être gardé ; une coupure ne fait reprendre que le morceau en cours ;
//  · deux demandes à la fois : l'app garde sa place ; pas assez de place : dit avant de charger ; l'ancienne version s'en va à la fin.
// ============================================================
const VERSUCHE = 3;
export const fehler = (code, text) => Object.assign(new Error(text), { code });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

/** `grund()` : null si cet appareil peut, sinon le code du refus ; `worte` : ce qu'on dit à la personne. */
export function lagerBauen({ welt, name, L, grund, worte }) {
  const adresse = (d) => new URL(L.basis + d, welt.location.href).href;
  const stuecke = [L.motor, ...L.teile], gesamt = stuecke.reduce((n, s) => n + s.bytes, 0);
  let ladend = null;
  const lager = () => welt.caches.open(name);

  /** Cet appareil peut-il, et qu'a-t-il déjà ? Ne charge rien. */
  async function stand() {
    const g = grund(), mb = Math.ceil(gesamt / 1e6); if (g) return { kann: false, grund: g, da: false, mb, fehltMb: mb };
    try {
      const c = await lager(), da = await Promise.all(stuecke.map((s) => c.match(adresse(s.datei)))), fehlt = stuecke.reduce((n, s, i) => n + (da[i] ? 0 : s.bytes), 0);
      return { kann: true, grund: null, da: fehlt === 0, mb, fehltMb: Math.ceil(fehlt / 1e6) };
    } catch { return { kann: false, grund: "browser", da: false, mb, fehltMb: mb }; }
  }

  /** Le chargement discret (josan:stimme_bereit_1225) : lu par petits bouts, chacun attend `lauf.warten` ; une coupure reprend à l'octet où elle est tombée. */
  async function leise(s, signal, lauf, teil) {
    if (!lauf.eilig) await lauf.warten();
    const r = await welt.fetch(adresse(s.datei), { cache: "no-store", signal, priority: "low", ...(teil.n ? { headers: { range: `bytes=${teil.n}-` } } : {}) });
    if (r.status === 416) { teil.l = []; teil.n = 0; } if (!r.ok) throw fehler("server", `Antwort ${r.status}`);
    if (teil.n && r.status !== 206) { teil.l = []; teil.n = 0; }   // le serveur recommence au début
    if (!r.body || !r.body.getReader) { teil.l = [new Uint8Array(await r.arrayBuffer())]; } else {
      const leser = r.body.getReader();
      for (;;) {
        const t = Date.now(), { done, value } = await leser.read(); if (done) break;
        teil.l.push(value); teil.n += value.length; if (!lauf.eilig) { lauf.sanft.gelesen(value.length, Date.now() - t); await lauf.warten(); }
      }
    }
    const b = await new Blob(teil.l).arrayBuffer(); teil.l = []; teil.n = 0; return b;
  }

  async function holen(c, s, signal, lauf) {
    const teil = { l: [], n: 0 };
    for (let v = 1; ; v++) {
      try {
        let b; if (lauf.sanft) b = await leise(s, signal, lauf, teil); else { const r = await welt.fetch(adresse(s.datei), { cache: "no-store", signal }); if (!r.ok) throw fehler("server", `Antwort ${r.status}`); b = await r.arrayBuffer(); }
        if (b.byteLength !== s.bytes || hex(await welt.crypto.subtle.digest("SHA-256", b)) !== s.sha) throw fehler("beschaedigt", worte.beschaedigt);
        await c.put(adresse(s.datei), new welt.Response(b, { headers: { "content-type": "application/octet-stream" } })); return;
      } catch (e) {
        if (signal?.aborted || e?.name === "AbortError") throw fehler("abgebrochen", "Abgebrochen");
        if (e?.name === "QuotaExceededError") throw fehler("platz", "Auf diesem Gerät ist nicht genug Platz frei.");
        if (v >= VERSUCHE) throw e?.code ? e : fehler("netz", "Keine Verbindung.");
        await new Promise((ok) => welt.setTimeout(ok, 700 * v));
      }
    }
  }

  /** Charge ce qui manque, une seule fois à la fois. onFortschritt(0…1). `sanft` : le rythme du chargement discret (bereitHalten1225.js) ; dès qu'une
   *  autre demande arrive sans lui (la personne parle), le même chargement finit sans attendre, à deux. */
  function laden({ onFortschritt, signal, sanft = null } = {}) {
    if (ladend) { if (!sanft) ladend.lauf.eilen(); if (onFortschritt) ladend.hoert.add(onFortschritt); return ladend.p; }
    const hoert = new Set(onFortschritt ? [onFortschritt] : []), lauf = { sanft, eilig: !sanft }; lauf.eilt = new Promise((ok) => { lauf.eilen = () => { lauf.eilig = true; ok(); }; }); lauf.warten = () => Promise.race([sanft.warten(), lauf.eilt]);
    const p = (async () => {
      const g = grund(); if (g) throw fehler(g, g === "speicher" ? worte.speicher : worte.browser);
      const c = await lager(); let fertig = 0; const melden = () => { for (const f of hoert) { try { f(fertig / gesamt); } catch { /* l'écran de l'appelant */ } } };
      const offen = []; for (const s of stuecke) if (await c.match(adresse(s.datei))) fertig += s.bytes; else offen.push(s);
      melden();
      if (offen.length) {
        const brauche = offen.reduce((n, s) => n + s.bytes, 0), e = await Promise.resolve(welt.navigator?.storage?.estimate?.()).catch(() => null);
        if (e?.quota && e.quota - (e.usage || 0) < brauche * 1.1) throw fehler("platz", "Auf diesem Gerät ist nicht genug Platz frei.");
        const reihe = offen.slice(), eins = async () => { for (let s = reihe.shift(); s; s = reihe.shift()) { await holen(c, s, signal, lauf); fertig += s.bytes; melden(); } };
        if (!sanft) await Promise.all([eins(), eins()]);   // deux à la fois : les demandes de l'app gardent leur place
        else { let zweite = null; lauf.eilt.then(() => { zweite = eins(); zweite.catch(() => {}); }); await eins(); if (zweite) await zweite; }   // discret : une à la fois
      }
      const gut = new Set(stuecke.map((s) => adresse(s.datei))); for (const k of await c.keys()) if (!gut.has(k.url)) await c.delete(k);   // l'ancienne version
      try { if (!sanft || (await welt.navigator?.permissions?.query?.({ name: "persistent-storage" }))?.state === "granted") await welt.navigator?.storage?.persist?.(); } catch { /* le navigateur décide */ }
      return true;
    })();
    ladend = { p, hoert, lauf }; const ende = () => { ladend = null; }; p.then(ende, ende); return p;
  }

  /** La réponse gardée d'un morceau ; pas encore chargé : « fehlt ». */
  async function lies(s) { const r = await (await lager()).match(adresse(s.datei)); if (!r) throw fehler("fehlt", worte.fehlt); return r; }
  const leeren = () => (welt.caches ? welt.caches.delete(name) : false);

  return { stand, laden, lies, leeren };
}
