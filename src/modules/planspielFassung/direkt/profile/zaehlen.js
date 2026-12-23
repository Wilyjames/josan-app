// PLANSPIEL-FASSUNG, DIRECT — ce qui compte comme « offen » dans la liste d'un profil. PUR. UNE règle : teile/profil.js (le Planspiel) et
// zwillingNeu/kern/liste.js (Mein Zwilling, Lage, bande de Josan) la lisent ici, donc le même mot vaut le même nombre.
export const istLohn = (regel) => /^lohn_/.test(regel)
/** Un pas d'Ablauf porte le nombre de pas de son Ablauf (« Schritt 2 von 4 »), pas un nombre de cas : il compte pour un. */
export const wieViel = (f) => (f.regel !== 'kette_schritt_wartet' && f.anzahl > 0 ? f.anzahl : 1)
/** La liste sans la paie (comptée à part) et sans les règles que personne n'a mesurées. */
export const offeneVon = (alle) => alle.filter((f) => !istLohn(f.regel) && !f.nichtGemessen)
export const lohnVon = (alle) => alle.filter((f) => istLohn(f.regel))
