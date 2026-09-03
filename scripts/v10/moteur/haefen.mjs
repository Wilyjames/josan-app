// ============================================================
//  V10 · LES PORTS QU'UN LANCEUR PEUT PRENDRE — 03.09.2026 (soir)
//
//  K-1789. La regle de ronde de 19 h assignait au couloir A le port
//  FIXE 4190. 4190 est un port INTERDIT : il figure dans la liste
//  « bad ports » de la specification Fetch (managesieve). `vite preview`
//  ecoute dessus sans broncher — il imprime meme « Local:
//  http://localhost:4190/ » — mais le `fetch` de Node (undici) REFUSE
//  l'adresse avant d'ouvrir la moindre socket. Resultat mesure : le
//  couloir A meurt a 0/35 sonde avec « le serveur local n'a pas repondu »
//  pendant que le serveur repond parfaitement. Un diagnostic qui accuse
//  le serveur d'un refus qui vient du client.
//
//  Ce module ne lance rien et n'ouvre rien : il dit seulement, AVANT
//  qu'un couloir ne parte, si le port qu'on lui a donne peut etre
//  atteint par le fetch qui va le mesurer — et propose le premier
//  voisin qui le peut. Fonctions PURES.
// ============================================================

// La liste de la specification Fetch (« bad ports »), a l'identique.
// On n'en invente aucun et on n'en retire aucun : ce sont les ports
// que le client refusera, quoi qu'il y ait en face.
export const VERBOTENE_HAEFEN = Object.freeze([
  1, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 25, 37, 42, 43, 53, 69, 77, 79,
  87, 95, 101, 102, 103, 104, 109, 110, 111, 113, 115, 117, 119, 123, 135, 137,
  139, 143, 161, 179, 389, 427, 465, 512, 513, 514, 515, 526, 530, 531, 532,
  540, 548, 554, 556, 563, 587, 601, 636, 989, 990, 993, 995, 1719, 1720, 1723,
  2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669,
  6679, 6697, 10080,
]);

/** Le port peut-il etre ATTEINT par le fetch qui va mesurer ? Rend
 *  { ok, grund } — jamais un simple booleen nu : un refus doit se
 *  nommer, c'est toute la lecon de K-1789. */
export function hafenErlaubt(port) {
  const n = Number(port);
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    return { ok: false, grund: `${port} n'est pas un numero de port (1..65535)` };
  }
  if (VERBOTENE_HAEFEN.includes(n)) {
    return {
      ok: false,
      grund: `le port ${n} est un port INTERDIT de la specification Fetch :`
        + " le serveur pourra ecouter dessus, mais le fetch de Node (undici) refusera"
        + " l'adresse sans ouvrir de socket — « fetch failed », jamais « le serveur ne repond pas »",
    };
  }
  return { ok: true, grund: `le port ${n} est atteignable par fetch` };
}

/** Le premier port de la liste qui soit atteignable. Rend
 *  { port, grund, verworfen[] } — ce qui a ete ecarte est NOMME : un
 *  couloir doit pouvoir dire pourquoi il n'a pas pris le port qu'on lui
 *  avait assigne. Rend port=null si aucun candidat ne tient. */
export function waehleHafen(kandidaten) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [kandidaten];
  const verworfen = [];
  for (const k of liste) {
    const urteil = hafenErlaubt(k);
    if (urteil.ok) return { port: Number(k), grund: urteil.grund, verworfen };
    verworfen.push({ port: k, grund: urteil.grund });
  }
  return {
    port: null, verworfen,
    grund: `aucun des ports proposes n'est atteignable : ${verworfen.map((v) => v.port).join(", ")}`,
  };
}
