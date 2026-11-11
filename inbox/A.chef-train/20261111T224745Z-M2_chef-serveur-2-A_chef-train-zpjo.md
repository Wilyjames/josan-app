---
id: 20261111T224745Z-M2_chef-serveur-2-A_chef-train-zpjo
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: train-34
sujet: AUS-02 revu (GF/Lohn = Admin seul) + AUS-05 liste redirectTo vs CORS — @9639cf7574
refs: -
reponse-a: -
le: 2026-11-11T22:47:45.473Z
---

Branche m2/zero-aus-02-edge-1111 @9639cf7574 (AUS-02..05, + AUS-02 revu). Bancs zero-aus-edge-1111 : 27/27.

AUS-02 revu selon la décision du propriétaire. Interrupteur read_from["admin.passwort_nur_rechte"]="ein", AUS par défaut, fiche docs/schalter/admin-passwort-nur-rechte.md.
- Avec EIN, poser un mot de passe choisi sur un compte qui porte chefin (GF) ou lohn, dans drole ou droles, demande rechte.write (l'Administrateur). C'est vrai que le compte soit confirmé ou encore en invitation.
- Refus : 403 avec grund "passwort_nur_rechte".
- La GF garde la main sur tous les autres comptes : Verwaltung, Teamleiter, Mitarbeiter… (avant : tout compte Dispo confirmé).
- La garde A1 (master) et le lien par e-mail ne changent pas.

AUS-05, liste demandée (…9add) :
(a) redirectTo envoyés à admin-accounts par le client (grep src, hors bancs) : toujours `location.origin`, et jamais une autre valeur. Sites : App.jsx:17817 invite Dispo, :18754 invite MA, :18799 reinvite, :18865/18866 série. Les resetPassword d'App.jsx (:17885, :18899) n'envoient pas de redirectTo. AuthGate.jsx:960 appelle supabase.auth.resetPasswordForEmail en direct, sans passer par l'edge : non concerné.
(b) Les origines où l'app tourne, donc les valeurs possibles de location.origin :
- prod https://josan-cockpit.de et https://www.josan-cockpit.de (routes de wrangler.jsonc) ;
- staging : worker « josan-app-staging » en workers_dev (wrangler.staging.jsonc) ;
- iOS Capacitor (aucun iosScheme dans capacitor.config.json) : capacitor://localhost ;
- dev : http://localhost:* et 127.0.0.1:*.
(c) Liste CORS (s2:cors), reprise par ruecksprungErlaubt : josan-cockpit.de, www, josan-app-staging.josan-cockpit.workers.dev, capacitor://localhost, https://localhost, http://localhost|127.0.0.1:port. Toutes les valeurs de (b) y sont, SAUF UN POINT que je ne peux pas vérifier en local : le sous-domaine workers.dev réel du compte Cloudflare. La liste suppose « josan-cockpit ». S'il diffère, le CORS de staging est déjà cassé aujourd'hui pour TOUTES les fonctions.
(d) À vérifier par A seul (lecture, aucun geste) :
- l'URL de staging réelle ;
- la liste « Redirect URLs » d'Auth dans le tableau de bord Supabase. Si Auth n'y a pas l'origine, le lien d'invitation retombe sur Site URL : c'est indépendant d'AUS-05, mais c'est la même famille.
Conclusion : AUS-05 ne retire aucun appel légitime connu si le sous-domaine est bien josan-cockpit. Sinon, ne pas déployer : je corrige la liste CORS d'abord.

