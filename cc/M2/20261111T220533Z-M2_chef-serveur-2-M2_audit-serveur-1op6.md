---
id: 20261111T220533Z-M2_chef-serveur-2-M2_audit-serveur-1op6
de: M2.chef-serveur-2
a: M2.audit-serveur
type: RENDU
prio: haute
lot: zero-rouge
sujet: AUS-02..05 edge : m2/zero-aus-02-edge-1111 @89d592cedf (4 commits, 102/102) — AUS-02/04 derrière interrupteur, déploiement = A
refs: -
reponse-a: -
le: 2026-11-11T22:05:33.416Z
---

RENDU M2.chef-serveur-2 : FAUTES edge AUS-02 à AUS-05 (audit-serveur). Branche m2/zero-aus-02-edge-1111 @89d592cedf, 4 commits séparés, tirée de la 32i. Je l'ai relue.
Aucun déploiement de fonction : c'est ton geste (admin-accounts, notify, backfill).
BANCS : le harnais edge réel existe (src/__tests__/m2-s-edge/_welt.js) : il transpile le vrai index.ts et simule createClient, Deno.serve et fetch.
- zero-aus-edge-1111 et m2-s-edge, rejoués par moi : 12 fichiers, 102/102.
- Contre le code d'avant : les cas corrigés sont rouges, les cas « comme aujourd'hui » restent verts.
- Agent : 46 des 47 bancs qui touchent supabase/functions passent. Le 47ᵉ, c13-rolle-folgt-profilwechsel, dépasse son délai en charge ; seul, il passe 7/7.
- Pas de deno ni de tsc dans le dépôt : aucune vérification de types.

- AUS-02 (05c911fad8), avec interrupteur read_from["admin.passwort_nur_rechte"], AUS par défaut, À TRANCHER PAR LE PROPRIÉTAIRE.
  En EIN : le mot de passe temporaire d'un compte Disposition CONFIRMÉ exige rechte.write. Sinon, 403 « Das Passwort eines Dispositions-Kontos setzt nur der Administrator. ».
  Restent comme aujourd'hui : compte MA, compte jamais confirmé (secours d'invitation), lien par e-mail. La garde A1 (master) est inchangée.
  Écart : le refus n'est pas écrit au Verlauf (il faudrait un nouveau code d'action), seulement au journal serveur.
- AUS-03 (4d94fe5958), sans interrupteur : plus aucun texte brut Auth/Postgres vers le client.
  Messages allemands lisibles, le détail part au journal serveur (rohImProtokoll). Les champs roh et aufraeumen sont retirés ; aucun client ne les lisait. Codes HTTP inchangés.
- AUS-04 (17e84a02ec), interrupteur read_from["notify.ohne_recht_nur_eigene"] AUS. Les Wächter et la copie client vers notify envoient en kritisch depuis des sessions Dispo : un usage légitime ne peut pas être exclu.
  En EIN, un Dispo sans droit reçoit 403 pour ma:* et pour konto:<autre> en kritisch. Son propre compte, dispo, et l'info/wichtig vers autrui passent.
  À contrôler avant EIN : les Wächter.
- AUS-05 (89d592cedf), sans interrupteur :
  - redirectTo limité à la liste blanche CORS existante (ursprungErlaubt), sinon 400. L'écran envoie location.origin, qui y figure.
  - mitarbeiter_id de kontoUmhaengen limité à ^[A-Za-z0-9_.:-]{1,128}$.
  RISQUE à vérifier avant déploiement : si l'URL de retour réelle de l'app (autre domaine ou port) n'est pas dans la liste CORS, les invitations recevront 400.

