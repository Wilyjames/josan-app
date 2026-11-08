// Une saisie React peut produire une nouvelle valeur à chaque caractère. Une
// requête réseau, elle, peut encore être en vol quand le caractère suivant
// arrive. Cette file garde une seule écriture active et remplace tout ce qui
// attend par la valeur la plus récente : aucune collision avec soi-même, et
// aucune réécriture inutile d'états intermédiaires.
//
// Une vraie collision externe reste un refus. Dans ce cas, la file abandonne
// les instantanés locaux encore en attente ; l'appelant peut relire le serveur
// via `aufAbbruch` au lieu d'écraser la modification de l'autre appareil.
export function letzteSchreibfolge({ schreiben, aufFehler = null, aufAbbruch = null } = {}) {
  if (typeof schreiben !== "function") throw new TypeError("schreiben muss eine Funktion sein");

  const LEER = Symbol("leer");
  let wartend = LEER;
  let lauf = null;

  const melden = async (fn, ...args) => {
    if (typeof fn !== "function") return;
    try { await fn(...args); } catch { /* la voix ou la relecture ne casse pas la file */ }
  };

  const abarbeiten = async () => { let gut = true;   // W1-f (30.10.2026) : la promesse dit le verdict — false = refus ou erreur
    while (wartend !== LEER) {
      const wert = wartend;
      wartend = LEER;
      try {
        const ok = await schreiben(wert);
        if (ok === false) {
          // Tout ce qui suit a été calculé depuis la même vue périmée.
          wartend = LEER; gut = false;
          await melden(aufAbbruch, null, wert);
          break;
        }
      } catch (e) {
        wartend = LEER; gut = false;
        await melden(aufFehler, e, wert);
        await melden(aufAbbruch, e, wert);
        break;
      }
    } return gut;
  };

  const starten = () => {
    if (lauf) return lauf;
    lauf = abarbeiten().finally(() => {
      lauf = null;
      // Une nouvelle saisie peut arriver pendant la relecture d'un refus.
      // Elle obtient alors son propre tour au lieu de rester dans la file.
      if (wartend !== LEER) starten();
    });
    return lauf;
  };

  return {
    plane(wert) {
      wartend = wert;
      return starten();
    },
    hatOffene() { return wartend !== LEER || lauf !== null; },
    offenerWert() { return wartend === LEER ? undefined : wartend; },
  };
}
