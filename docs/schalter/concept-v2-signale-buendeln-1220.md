# concept:v2_signale_buendeln_1220 — „Meine Signale“: informative Hinweise gebündelt (Konzept §12.3, Regel 2, l. 915)

**Clé** : `read_from["concept:v2_signale_buendeln_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/anschluss/signale.js` `meineV2Signale`, option `buendeln`, posée par `signaleTor.js` ; clé lue dans `schalter.js`).
Il faut AUSSI les clés d'hier de « Meine Signale » (`concept:signale_v2_1216`, `concept:v2_signale_1218`, état réel déposé
`concept:v2_echte_daten_1217`) : sans elles, la liste est vide, comme avant.

**Profil** : die Profile, die V2-Signale in „Meine Signale“ sehen (Geschäftsführung, Einsatzleitung — wie `concept:v2_signale_1218`).
Un Mitarbeiter : rien (Mein Zwilling est un écran de bureau).

**Rückweg** : clé ≠ "an" → `v2MeineSignale` appelle `meineV2Signale` sans l'option : les lignes sont celles d'hier, à l'octet (banc :
sérialisation identique avec et sans l'option, pour les profils testés). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.3 règle 2 : « Plusieurs mises à jour informatives peuvent être regroupées. Un changement important de consigne, de date
ou de destinataire demande une notification explicite. » Le moteur avait `buendeln` (`propagation/benachrichtigung.js`) sans appelant V2 :
chaque Schicht sans occupation faisait sa propre ligne.

## Ce que fait la clé AN
- Les lignes **informatives** d'un même profil — ni changement important (consigne, date, destinataire), ni voie prioritaire (`vorrang`),
  ni escalade, la même règle que `buendeln` — deviennent **une** ligne : « n Hinweise gebündelt », avec « n× <titre> » par titre et
  « frühestens bis <heure> Uhr » (ou « ohne Frist »). Une seule ligne informative : rien à regrouper.
- Les lignes importantes, prioritaires et les escalades restent **chacune à part**, inchangées.
- Rien de neuf n'est lu ni écrit : le nombre, les titres et l'échéance viennent des signaux déjà calculés. Pas de lieu, pas de nom, pas de motif dans
  la ligne groupée ; le lien vers le dossier (droit « plan ») reste, avec les Schichten regroupées.
- Canal « still » (aucun son, aucun envoi), comme les lignes d'hier. Ni paie, ni Projekte.

## À allumer avec
`concept:signale_v2_1216` + `concept:v2_echte_daten_1217` + `concept:v2_signale_1218` (déjà AN en prod).

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/anschluss/signale.js` (lignes complétées seulement), `signaleZusatz1220.js` (`zeilenBuendeln`, déplacé hors de signale.js le 20.12 : banc audit-1219 ⑤), `signaleTor.js`, `schalter.js` ; ligne dans `src/modules/v2/pilot/plan.js`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/signale-buendeln-1220.test.js` : AUS = octet ; AN = une ligne groupée, importantes et escalades
à part, aucune donnée non lue inventée, aucune écriture appelée.

## Standardwerte
Aucune valeur à régler. Pas de seuil : toutes les lignes informatives d'un profil sont regroupées (deux au moins).
