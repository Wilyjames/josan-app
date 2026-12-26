# ln:sakra_schreibt_1226 — ein Sakra schreibt in seinem Kanal, aus der App (ZWILLING-SMART-4, 26.12.2026)

**Clé** : `read_from["ln:sakra_schreibt_1226"] = "an"` — **livrée AUS** (absente).
**Migration** : `20261226010100_sakra_schreibt_im_kanal_1226.sql` (deux fonctions pour la personne, deux internes ; aucune donnée touchée, rejouable). Inverse : `supabase/rollback/20261226010100_sakra_schreibt_im_kanal_1226_inverse.sql`. La poser d'abord, la clé ensuite ; dans l'autre ordre l'écran tient (voir plus bas).
Modules : `src/modules/ln/sakraTuer1226.js` (neuf), `src/modules/ln/hooks.js` (useSakraKanal), `src/modules/maTeamB2/MaTeamUnterSchirm.jsx`, `src/modules/maTeamB2/TeamSakra.jsx`.

**Retour / Rückweg** : « aus » ou absente → l'écran d'hier.

## Le défaut

Dans l'app, un Sakra voit le Sakra-Kanal avec un champ de saisie. Tout envoi échouait (« Senden fehlgeschlagen »), et le canal restait « ungelesen » pour toujours : le serveur ferme `state:sakrakanal` à l'écriture pour tout compte Mitarbeiter. Le cahier (§14) dit un groupe où l'on se parle.

## Ce qui change, clé allumée

- Envoyer : `sakra_kanal_schreiben` ajoute UN message à la fin. Nom, rôle et heure viennent du serveur. Rejoué après une panne, le même envoi ne s'écrit pas deux fois.
- Ouvrir : `sakra_kanal_gelesen` marque lu pour cette personne seulement ; la pastille disparaît.
- Si la migration manque, ou si le compte n'est pas celui d'un Sakra pour le serveur : à la place du champ, « Nur lesen · Schreiben ist hier für dieses Konto noch nicht möglich ». Une panne de réseau n'enlève pas le champ, et le texte reste.

## Qui

Un compte Mitarbeiter actif dont la fiche porte au moins une Schicht 150, 175, 325 ou 350 au plan : la règle de l'écran (`istSakra`). Un simple Mitarbeiter, un compte fermé, un Testkonto, anon : refus du serveur. Le bureau garde son chemin.

## Ce qui ne change pas

Personne ne récrit ni n'efface la parole d'un autre ; épingler reste au bureau ; `state:sakrakanal` reste fermé à l'écriture directe ; qui lit quoi (`sakra:empfaenger_nur`) reste tel quel.

## Essais

`src/__tests__/sakra-schreibt-1226/` (droits par rôle, écran avec et sans porte) ; `scripts/sakra-schreibt-1226/gleichzeitig.sh` (Postgres 16, deux personnes en même temps, aucune perte) ; `scripts/wily-chat-1225/sakra.mjs` (écran).
