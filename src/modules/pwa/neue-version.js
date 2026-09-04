// ============================================================
//  S88 — LE SERVICE WORKER NE CHANGE PLUS LE SOL SOUS LA MAIN.
//
//  MESURÉ (scénario S88, 04.09.2026) : `public/sw.js` appelait
//  `self.skipWaiting()` DANS `install`, puis `clients.claim()` dans
//  `activate`. Autrement dit : au moment même où un déploiement passe,
//  le nouveau Service Worker prend la main sur tous les onglets ouverts,
//  sans un mot et sans demander. Le premier chunk demandé ensuite par le
//  shell de l'ANCIEN build n'existe plus ; le serveur SPA répond
//  `index.html` (`text/html`), le navigateur refuse le module — c'est la
//  ligne « Failed to load module script: … MIME type text/html » relevée
//  à l'écran pendant la traversée du 04.09 — et `lib/neuladung.js`
//  recharge la page. Andrei, qui a tapé 3 champs sur 5 de son
//  Leistungsnachweis, les perd : c'est mot pour mot la signature d'échec
//  que S88 nomme (« la saisie d'Andrei effacée par le rechargement »).
//
//  CE QUI MANQUAIT — un écran et un bouton, pas un calcul :
//   ① le bandeau « Neue Version verfügbar » ; il n'existait NULLE PART
//     (`lib/neuladung.js` l.16 le disait déjà : « aucune bannière
//     "nouvelle version" ; aucun repli écrit »). Le seul endroit qui
//     portait ces mots était `FaulerBildschirm`, c'est-à-dire APRÈS que
//     l'écran soit tombé — trop tard, la saisie était déjà perdue ;
//   ② le bouton « Jetzt aktualisieren » : la bascule était un événement
//     subi, elle devient un ACTE de la personne ;
//   ③ la garde : tant qu'une saisie est en cours, la bascule attend.
//     Acceptée pendant une saisie, elle est ARMÉE et part toute seule
//     dès que la saisie se termine (S88, 16:05 : « il termine, envoie le
//     LN, PUIS accepte la mise à jour »).
//
//  Ce fichier ne contient AUCUN JSX : la décision est pure et testable,
//  le bandeau (`components/NeueVersionBanner.jsx`) ne fait que la rendre.
// ============================================================

// ------------------------------------------------------------------
//  ① LE REGISTRE DES SAISIES EN COURS
//
//  Deux sources, et il en faut deux : une saisie déclarée (un écran qui
//  sait qu'il tient quelque chose de non enregistré — `useEingabeWache`)
//  et une saisie SIMPLEMENT VUE dans le DOM (un champ au focus qui porte
//  du texte). La seconde existe parce qu'on ne réécrira pas les
//  cinquante formulaires de la maison pour que S88 tienne : les
//  « 3 champs sur 5 » d'Andrei doivent être protégés même dans un écran
//  qui n'a jamais entendu parler du Service Worker.
// ------------------------------------------------------------------
const laufende = new Set();
const hoerer = new Set();

function melde() {
  const laeuft = laufende.size > 0;
  for (const h of Array.from(hoerer)) {
    try { h(laeuft); } catch { /* un abonné qui tombe n'entraîne pas les autres */ }
  }
}

/** Un écran déclare qu'il tient une saisie. Rend la fonction qui la relâche. */
export function eingabeBeginnt(id) {
  if (!id) return () => {};
  const vorher = laufende.size;
  laufende.add(id);
  if (laufende.size !== vorher) melde();
  return () => eingabeEndet(id);
}

/** La saisie est terminée (envoyée, annulée, ou l'écran est démonté). */
export function eingabeEndet(id) {
  if (laufende.delete(id)) melde();
}

/** Y a-t-il une saisie DÉCLARÉE en cours ? */
export function eingabeLaeuft() {
  return laufende.size > 0;
}

/** S'abonner aux changements. Rend la fonction de désabonnement. */
export function beobachteEingaben(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Remise à zéro — les bancs, et eux seuls, en ont besoin. */
export function eingabenVergessen() {
  const hatte = laufende.size > 0;
  laufende.clear();
  if (hatte) melde();
}

/** Un champ au focus qui porte déjà du texte EST une saisie en cours,
 *  même si personne ne l'a déclarée. `document` est passé pour le banc. */
export function eingabeImDom(dokument) {
  const d = dokument || (typeof document === "undefined" ? null : document);
  const el = d && d.activeElement;
  if (!el) return false;
  const tag = String(el.tagName || "").toUpperCase();
  if (el.isContentEditable) return String(el.textContent || "").trim() !== "";
  if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return false;
  // Un bouton-radio, une case, un fichier : rien à perdre au rechargement.
  const typ = String(el.type || "").toLowerCase();
  if (typ === "checkbox" || typ === "radio" || typ === "file" || typ === "submit" || typ === "button") return false;
  return String(el.value || "").trim() !== "";
}

/** LA question que tout le monde pose : « puis-je changer le sol ? » */
export function saisieLaeuftIrgendwo(dokument) {
  return eingabeLaeuft() || eingabeImDom(dokument);
}

// ------------------------------------------------------------------
//  ② LA DÉCISION, PURE
// ------------------------------------------------------------------

/** La bascule peut-elle partir MAINTENANT ?
 *  `wartend`   — un nouveau Service Worker attend en coulisse ;
 *  `angenommen`— la personne a touché « Jetzt aktualisieren » ;
 *  `eingabe`   — une saisie est en cours.
 *  La règle de S88 tient en une ligne : jamais sans `wartend`, jamais
 *  sans `angenommen`, JAMAIS pendant une saisie. */
export function darfUebernehmen({ wartend = false, angenommen = false, eingabe = false } = {}) {
  return !!wartend && !!angenommen && !eingabe;
}

/** Ce que le bandeau montre. Trois états, et pas un de plus :
 *  "" (rien), "angeboten" (le bouton), "vorgemerkt" (accepté, il attend
 *  la fin de la saisie — et il le DIT, sinon la personne croit que son
 *  clic s'est perdu). */
export function bannerZustand({ wartend = false, angenommen = false, eingabe = false, verworfen = false } = {}) {
  if (!wartend || verworfen) return "";
  if (!angenommen) return "angeboten";
  return eingabe ? "vorgemerkt" : "uebernimmt";
}

// ------------------------------------------------------------------
//  ③ LA PLOMBERIE — le Service Worker, isolé pour que le banc l'observe
// ------------------------------------------------------------------

/** Le mot que `public/sw.js` écoute pour lâcher son `skipWaiting()`.
 *  Les deux fichiers doivent rester alignés : il n'y en a qu'un. */
export const UEBERNAHME_WORT = "uebernehmen";

/** Un enregistrement porte-t-il une version qui attend ?
 *  `installing` compte AUSSI : sur un onglet ouvert au moment du deploy,
 *  la version arrive d'abord en `installing` — annoncer seulement à
 *  `waiting` laisserait le bandeau muet pendant tout le téléchargement. */
export function versionWartet(registrierung) {
  if (!registrierung) return null;
  return registrierung.waiting || null;
}

/** Surveille l'enregistrement et prévient dès qu'une version attend.
 *  Rend la fonction d'arrêt. Aucun DOM ici : `nav` est injectable. */
export function beobachteNeueVersion({ nav = null, aufWartend = null } = {}) {
  const n = nav || (typeof navigator === "undefined" ? null : navigator);
  if (!n || !n.serviceWorker || typeof aufWartend !== "function") return () => {};
  let tot = false;
  let reg = null;

  const sagen = () => {
    if (tot) return;
    const w = versionWartet(reg);
    if (w) aufWartend(reg);
  };

  const anKlemmen = (r) => {
    if (!r || tot) return;
    reg = r;
    sagen();                                   // déjà en attente au démarrage
    try {
      r.addEventListener("updatefound", () => {
        const neu = r.installing;
        if (!neu) return;
        try {
          neu.addEventListener("statechange", () => {
            // « installed » avec un contrôleur déjà en place = ELLE ATTEND.
            if (neu.state === "installed" && n.serviceWorker.controller) sagen();
          });
        } catch { /* moteur sans addEventListener sur le worker */ }
      });
    } catch { /* rien à surveiller : on garde ce qu'on a lu au départ */ }
  };

  try {
    const p = n.serviceWorker.getRegistration ? n.serviceWorker.getRegistration() : null;
    if (p && typeof p.then === "function") p.then(anKlemmen).catch(() => {});
    else if (n.serviceWorker.ready && typeof n.serviceWorker.ready.then === "function") {
      n.serviceWorker.ready.then(anKlemmen).catch(() => {});
    }
  } catch { /* pas de Service Worker : le bandeau n'apparaîtra jamais, c'est juste */ }

  return () => { tot = true; };
}

/** L'ACTE : on demande au worker en attente de prendre la main, puis on
 *  recharge UNE fois — quand il l'a prise (`controllerchange`), pas avant.
 *  Recharger avant, ce serait redemander les chunks du build mort. */
export function uebernahmeAusloesen({ registrierung = null, nav = null, fenster = null } = {}) {
  const n = nav || (typeof navigator === "undefined" ? null : navigator);
  const f = fenster || (typeof window === "undefined" ? null : window);
  const w = versionWartet(registrierung);
  if (!w) return false;
  let geladen = false;
  const neuLaden = () => {
    if (geladen) return;                       // `controllerchange` peut tirer deux fois
    geladen = true;
    try { f && f.location && f.location.reload(); } catch { /* fenêtre partie */ }
  };
  try {
    if (n && n.serviceWorker && n.serviceWorker.addEventListener) {
      n.serviceWorker.addEventListener("controllerchange", neuLaden, { once: true });
    }
  } catch { /* pas d'écoute possible : le repli ci-dessous tient */ }
  try { w.postMessage(UEBERNAHME_WORT); } catch { return false; }
  return true;
}
