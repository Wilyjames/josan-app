// ============================================================
//  LA SERRURE DU RESEAU — posee AVANT chaque fichier de banc.
//
//  POURQUOI (22.10.2026 · SIM5, lot A). R26 ⒣ etait rapporte « instable sous
//  charge » : 30 a 90 s par fichier, morts « a 20 s pile » sur une victime
//  tiree au sort. La cause n'etait pas une horloge : une passe de ce seul banc
//  emettait SEIZE requetes HTTP reelles vers l'hote que `src/supabase.js`
//  l.40 nomme PRODUKTION. Un banc qui bouchonne `window.storage` intercepte
//  le KV, mais pas l'etage des TABLES, que les repositories appellent par
//  `sb()` — un `import()` du client Supabase, puis un vrai socket.
//
//  DEUX MAUX D'UN SEUL COUP. Un banc qui sort est tributaire d'un reseau,
//  donc faussement vert ici et faussement rouge ailleurs — « la stabilite
//  venait du pare-feu, pas du banc ». Et il ENVOIE : des
//  `rpc/sicherung_ablegen`, des `rpc/divergenz_setzen`, a chaque passe.
//
//  CE QUE LA SERRURE REND, et pourquoi exactement cela : l'echec IMMEDIAT
//  d'un pare-feu, `TypeError: fetch failed`, mot pour mot ce que rendait la
//  machine ou ces bancs passaient pour sains. Aucune semantique ne change
//  donc pour les bancs : ils rencontrent l'echec qu'ils rencontraient deja —
//  mais sans attendre un reseau, donc sans pouvoir mourir a 20 s.
//
//  CE QU'ELLE NE TIENT PAS, A DESSEIN :
//   · `localhost`, `127.0.0.1`, `::1`, `0.0.0.0` et les sockets de fichier —
//     un banc qui parle a un serveur local garde sa route ;
//   · les bancs qui VEULENT simuler le reseau. La serrure est posee par le
//     setup, donc AVANT le fichier de banc ; un banc qui pose son propre
//     bouchon le pose APRES, et c'est le sien qui sert. Rien a declarer,
//     rien a desactiver.
//
//  DEUX CHEMINS SUFFISENT A TOUT TENIR, et c'est mesure :
//   · `fetch` — le chemin du client Supabase (undici) ;
//   · `net.Socket.prototype.connect` — LE RATTRAPE-TOUT, sous
//     `http.request`, `https.request`, `XMLHttpRequest`, `WebSocket` et
//     undici lui-meme. Une porte de sortie que la serrure ne regarderait pas
//     serait une serrure pour rien.
//
//  SA SENTINELLE : `src/__tests__/netzsperre.test.js`. Retirez ce fichier de
//  `vite.config.js` et ses cinq cas rougissent — une serrure dont personne ne
//  verifie qu'elle est fermee n'est pas une serrure.
// ============================================================
const LOKAL = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0", "::ffff:127.0.0.1"]);

/** Un hote est-il AILLEURS ? Sans hote (socket de fichier, chemin relatif),
 *  la reponse est non : on ne barre pas ce qui ne sort pas. */
function lointain(h) {
  if (h == null || h === "") return false;
  const n = String(h).trim().replace(/^\[/, "").replace(/\]$/, "").toLowerCase();
  if (!n) return false;
  return !LOKAL.has(n);
}

function hoteVonUrl(u) {
  try {
    const s = u && typeof u === "object" && u.url ? u.url : u;
    if (typeof s !== "string") return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return "";   // relatif : pas une sortie
    return new URL(s).hostname;
  } catch { return ""; }
}

/** Les trois formes de `Socket.prototype.connect` :
 *  (options[, cb]) · (cheminUnix[, cb]) · (port[, hote][, cb]). */
function hoteVonConnect(a) {
  const p = a[0];
  if (p && typeof p === "object") return p.host || p.hostname || "";
  if (typeof p === "string") return "";                   // socket de fichier
  return typeof a[1] === "string" ? a[1] : "";            // (port, hote)
}

const serrure = { installiert: false, chemine: [], versuche: [], lointain };
globalThis.__netzsperre = serrure;

const notieren = (art, cible) => {
  try { serrure.versuche.push({ art, cible: String(cible).slice(0, 200) }); } catch { /* serrure */ }
};

// --- chemin 1 : `fetch`
try {
  const vrai = globalThis.fetch;
  if (typeof vrai === "function") {
    globalThis.fetch = function (u, o) {
      if (lointain(hoteVonUrl(u))) {
        notieren("fetch", (u && u.url) || u);
        return Promise.reject(new TypeError("fetch failed"));
      }
      return vrai.call(this, u, o);
    };
    serrure.chemine.push("fetch");
  }
} catch { /* serrure */ }

// --- chemin 2 : le socket, sous tout le reste
try {
  const net = (await import("node:net")).default;
  const vrai = net.Socket.prototype.connect;
  net.Socket.prototype.connect = function (...a) {
    const h = hoteVonConnect(a);
    if (lointain(h)) {
      notieren("socket", h);
      // La forme exacte d'un refus de connexion, rendue par le chemin que
      // Node emprunte : l'erreur arrive sur le socket, pas en jetant ici.
      const e = new Error("connect ECONNREFUSED " + h);
      e.code = "ECONNREFUSED"; e.syscall = "connect"; e.address = h;
      process.nextTick(() => { try { this.destroy(e); } catch { /* deja mort */ } });
      return this;
    }
    return vrai.apply(this, a);
  };
  serrure.chemine.push("socket");
} catch { /* serrure */ }

serrure.installiert = serrure.chemine.length > 0;
