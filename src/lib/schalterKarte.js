// ============================================================
//  T40 voie (B) · étape 4 (PROPOSITION M2.t-serveur, 12.11.2026, v2 après le verdict chef-lib-a 0wqo)
//  — LE LECTEUR PUR DE LA CARTE DES INTERRUPTEURS (app_config.read_from).
//  La règle (verbrauchSchaetzung.js et son graphe) lit des interrupteurs PENDANT le calcul : schalterAn (« an » :
//  vertrag, einsatzsteuerung/logic, lohn/nachweis, lnOptimierung, minijobMindest) et readFromKarte()[clé]
//  (« ein » : geldSicht, verwaltung/plansperreFunktion, verwaltung/sipo425). Elle les lisait dans backendFlag.js,
//  qui tire le magasin, le client Supabase et react-query. Ici, AUCUN import : celui qui détient la carte pose
//  son lecteur, qui rend la carte ENTIÈRE.
//   · dans l'app : backendFlag.js pose SON readFromKarte (sa carte, chargée et rafraîchie comme avant) — mêmes
//     valeurs que backendFlag.schalterAn / backendFlag.readFromKarte, qui restent exportés pour leurs appelants ;
//   · dans l'edge ks-schaetz-waechter : la carte lue en base AU MOMENT de l'exécution.
//  Sans lecteur posé, ou si le lecteur échoue : carte vide → tout AUS (le défaut de toute la carte).
// ============================================================
let leser = null;

/** Pose le lecteur : `() => carte` (objet clé → valeur). `null` le retire. */
export function schalterLeserSetzen(fn) { leser = typeof fn === "function" ? fn : null; }

/** Même contrat que backendFlag.readFromKarte : une carte (objet), {} si rien n'est lisible. */
export function readFromKarte() {
  if (!leser) return {};
  try { const k = leser(); return k && typeof k === "object" ? k : {}; } catch { return {}; }
}

/** Même contrat que backendFlag.schalterAn : vrai seulement si la carte dit « an ». */
export function schalterAn(domain) { return readFromKarte()[domain] === "an"; }

// MA-1 24.12.2026 — app rouverte SANS réseau : la carte n'est pas lue, toute clé y vaut AUS. Tank disait alors « eingereicht, wird geprüft »
// pour une demande encore sur le téléphone. La dernière valeur lue au serveur (backendFlag.js, GEMERKTE_SCHALTER) répond, seulement sans carte.
let gemerkt = null;
export function gemerktLeserSetzen(fn) { gemerkt = typeof fn === "function" ? fn : null; }
/** La valeur de la carte ; sans carte lue, celle que l'appareil a retenue ; sinon undefined. */
export function schalterWertGemerkt(domain) {
  const wert = readFromKarte()[domain]; if (wert !== undefined || !gemerkt) return wert;
  try { return gemerkt(domain); } catch { return undefined; }
}
