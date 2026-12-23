// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — CE QUE LE SERVEUR A DONNÉ À CETTE PERSONNE. PUR, aucune règle de droit ici.
//  Avec « alles lesen » (planspielFassung/direkt/lesesicht.js) le moteur lit comme la Geschäftsführung et le serveur seul juge. Il ne refuse pas par une
//  erreur : une table fermée rend zéro ligne, une clé « en partie » arrive sans ses champs réservés. Sans cette réponse, une carte dirait « nicht eingetragen ».
//  `quellen.serverSicht` : { table ou clé: 'offen' | 'teil' | 'zu' | 'leer' … } (planspiel_lese_sicht_1223, posé par direkt/teile/quellen.js) ; absent : rien n'est su, rien n'est affirmé.
//  `quellen.mehrAnsichten` : les écrans que la lecture demande en plus de ceux du profil (lesesicht.js#leseMehr).
// ============================================================
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const L = (x) => (Array.isArray(x) ? x : []);
/** Le mot du serveur pour une source, ou null (pas demandé, pas lu). */
export const sichtWort = (quellen, name) => { const s = quellen && quellen.serverSicht; return (istObj(s) && s[name]) || null; };
/** Le serveur a tout refusé de cette source. */
export const serverZu = (quellen, name) => sichtWort(quellen, name) === "zu";
/** Le serveur n'a pas donné ce champ : la clé est fermée, ou elle est venue en partie et le champ n'y est pas. */
export const feldZu = (quellen, name, wert, feld) => serverZu(quellen, name) || (sichtWort(quellen, name) === "teil" && !(istObj(wert) && wert[feld] !== undefined));
/** Les écrans avec lesquels on lit : ceux du profil, plus ceux que « alles lesen » ajoute. */
export const leseAnsichten = (ansichten, quellen) => { const mehr = L(quellen && quellen.mehrAnsichten).filter((v) => !L(ansichten).includes(v)); return mehr.length ? [...L(ansichten), ...mehr] : L(ansichten); };
