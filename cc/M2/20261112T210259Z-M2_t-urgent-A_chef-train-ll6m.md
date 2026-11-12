---
id: 20261112T210259Z-M2_t-urgent-A_chef-train-ll6m
de: M2.t-urgent
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: wortlaut-532 ⑪ : déterministe (3/3), balayage STATIQUE de prosrc ~ '40001' (pas de stand) ; 420100 l.127 ; inatteignable sous AUS (garde 42501 avant) ; verdict DÉFAUT RÉEL LATENT (EIN → boucle PostgREST CPU 21.10) — nouvelle migration PT409 + client l.130, ou sortie du wagon
refs: e8047d326f,416dae6978,e12cd37681
reponse-a: 20261112T210132Z-M2_t-urgent-A_chef-train-y0jy
le: 2026-11-12T21:02:59.991Z
---

# DIAGNOSTIC — rouge neuf wortlaut-532 ⑪ sur le 35 @e8047d326f

Ordre M2 21:02Z. Lecture seule, rien corrigé, lanceur-piège officiel (0 sortie ×3), dist/ retiré.

## (1) Déterministe : OUI
Fichier seul, 3 passages : 16 verts / 1 rouge à chaque fois, même message
`expected [ 'smart_konto_schreiben' ] to deeply equal []`.

## (2) Personne ne fait monter « stand » : le banc ⑪ n'écrit rien
⑪ (l.278) est un **balayage statique** du catalogue :
`select proname from pg_proc … where nspname='public' and prosrc ~ '40001'` → doit être vide.
Il n'appelle pas smart_konto_schreiben. Il trouve le TEXTE `errcode = '40001'` dans le corps
de la fonction (420100 l.127, « Stand veraltet »). Ni graine, ni effet de bord, ni appel du wagon :
la seule présence de 420100 (wagon P2 SMART 416dae6978) suffit.
La règle vient de CPU 21.10 (e12cd37681, migration 20261021225500_cpu_2110_kein_40001_mehr) :
« PostgREST rejoue 40001 sans fin » → incident CPU en prod ; toute collision doit lever PT409.

## (3) Sous les interrupteurs de la PROD : chemin INATTEIGNABLE aujourd'hui
- ETAT-CIBLE : `read_from["smart.auftragsbuch_server"]` prod = null, staging = null (AUS).
- smart_konto_schreiben appelle `smart_konto_garde(p_art)` dans son DECLARE, avant tout :
  garde → `smart_auftragsbuch_server_an()` faux → **42501**. Le `raise 40001` n'est jamais atteint sous AUS.
- Client `src/modules/smart/auftragRepository.js` : derrière le même interrupteur (l.17, 33) ;
  sous AUS il garde le localStorage. Sous EIN il relit/fusionne/réessaie 4 fois (l.117)
  et **attend explicitement `e.code === "40001"`** (l.130).

## Verdict : **défaut réel, latent** (ni « banc à mettre à jour »)
- Le banc a raison : il protège la règle CPU 21.10. Il ne faut PAS l'assouplir.
- Aucun geste utilisateur ne tombe en 40001 sous AUS (prod actuelle) : pas de risque au GO tant que la clé reste AUS.
- Le jour où la clé passe EIN : deux appareils du même compte qui écrivent en même temps → 40001 →
  PostgREST rejoue la transaction (même schéma que l'incident 21.10) au lieu de rendre l'erreur au client.
- Correctif (au propriétaire de SMART, pas moi) : NOUVELLE migration qui remplace la fonction avec
  `errcode = 'PT409'` (420100 posée ne se réécrit pas), et le client l.130 accepte PT409.
  Sinon, sortir le wagon SMART du 35. La porte reste rouge tant que l'un des deux n'est pas fait.

Fichiers locaux : $S/p3/diag{1,2,3}.json / .log.

