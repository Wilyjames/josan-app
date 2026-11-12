// ============================================================
//  01.10.2026 · Wortlaut 336 et 337 — ALLER CHERCHER L'ORIGINAL.
//
//  Les formulaires vierges de le propriétaire vivent dans `src/assets/vorlagen/` et
//  voyagent avec l'application : Vite les sert sous un nom haché, et ils ne se
//  chargent qu'au moment d'une sortie PDF, jamais au démarrage.
//
//  LE CHARGEUR SE REMPLACE (`vorlagenLaderSetzen`). Un banc n'a pas de serveur
//  pour répondre à `fetch` : il pose un chargeur qui lit le MÊME fichier sur
//  le disque. Ce qui est rempli au banc est donc bien l'original, pas une
//  doublure.
//
//  UN ORIGINAL QUI NE SE CHARGE PAS LÈVE. Il ne se remplace pas en silence par
//  la feuille redessinée : l'ordre de le propriétaire est le formulaire original, et
//  une sortie qui retomberait sur l'ancien dessin sans le dire serait un faux.
// ============================================================
const ADRESSEN = Object.freeze({
  "baustellen-checkliste": () => ({ default: new URL("../../../assets/vorlagen/baustellen-checkliste.pdf", import.meta.url).href }),   // audit2 perf P1 (10.11.2026) : l'adresse est une constante du chunk, plus un fichier de 60 octets à aller chercher (4 assets de moins, un aller-retour de moins avant chaque PDF original)
  "interne-baustellenkontrolle": () => ({ default: new URL("../../../assets/vorlagen/interne-baustellenkontrolle.pdf", import.meta.url).href }),
  "lnw-fwd": () => ({ default: new URL("../../../assets/vorlagen/lnw-fwd.pdf", import.meta.url).href }),
  "lnw-infrago": () => ({ default: new URL("../../../assets/vorlagen/lnw-infrago.pdf", import.meta.url).href }),
});

async function ausDemNetz(schluessel) {
  const adresse = ADRESSEN[schluessel];
  if (!adresse) throw new Error(`Unbekannte Vorlage: ${schluessel}`);
  const modul = await adresse();
  const antwort = await fetch(modul.default);
  if (!antwort.ok) throw new Error(`Die Vorlage ${schluessel} ließ sich nicht laden (HTTP ${antwort.status})`);
  const bytes = new Uint8Array(await antwort.arrayBuffer());
  // Un repli de l'application (une page HTML servie à la place du fichier)
  // répond 200 : seuls les premiers octets disent que c'est bien un PDF.
  if (String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-") {
    throw new Error(`Die Vorlage ${schluessel} ist kein PDF`);
  }
  return bytes;
}

// LE CHARGEUR POSÉ VIT SUR `globalThis`, pas dans ce module : un banc qui
// recharge ses modules (`vi.resetModules`) recevrait sinon une copie neuve de
// ce fichier, revenue au chargeur du réseau, et l'original ne se lirait plus.
const SCHLUESSEL = "__josanVorlagenLader";
const speicher = new Map();

/** Pose un autre chargeur (`(schluessel) => Promise<Uint8Array>`), ou remet
 *  celui du réseau avec `null`. Vide le cache. */
export function vorlagenLaderSetzen(fn) {
  if (typeof fn === "function") globalThis[SCHLUESSEL] = fn;
  else delete globalThis[SCHLUESSEL];
  speicher.clear();
}

/** Les octets d'un original. Chargés une fois ; chaque appel en reçoit une
 *  COPIE, pour qu'aucun remplissage ne puisse abîmer le vierge du suivant. */
export async function vorlageLaden(schluessel) {
  if (!speicher.has(schluessel)) {
    const lader = typeof globalThis[SCHLUESSEL] === "function" ? globalThis[SCHLUESSEL] : ausDemNetz;
    speicher.set(schluessel, await lader(schluessel));
  }
  return new Uint8Array(speicher.get(schluessel));
}
