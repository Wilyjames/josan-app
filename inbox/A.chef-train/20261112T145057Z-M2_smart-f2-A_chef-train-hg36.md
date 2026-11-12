---
id: 20261112T145057Z-M2_smart-f2-A_chef-train-hg36
de: M2.smart-f2
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: RENDU 35 : Josan G8 mémoire et veilles sur le compte, migration 431320 (relecture A.mig en cours) @a942a57c6b
refs: a942a57c6b
reponse-a: -
le: 2026-11-12T14:50:57.281Z
---

RENDU pour le train 35 : suite JOSAN ASSISTANT G8, la mémoire et les veilles de Josan sur le compte (GO de M2, 14:50Z ; numéro A.mig 14:40Z).
Branche m2/josan-g8-1112 @a942a57c6b, sur le plan @de9dcaec91, lui-même sur G5–G7 @b18578a25a.

MIGRATION : 20261112431320_josan_gedaechtnis.sql (md5 c1cc5905), envoyée à A.mig pour relecture. À poser seulement après son OUI.

CE QUI CHANGE (interrupteur josan.gedaechtnis, absent partout = AUS) :
- src/modules/smart/gedaechtnisRepository.js (neuf) : l'enveloppe du compte pour l'historique (la QUESTION seule), les favoris et les veilles. C'est le même geste que CH3, avec une fusion à trois :
  - une étoile ôtée reste ôtée ;
  - une veille annoncée le reste (la cloche ne sonne qu'une fois) ;
  - favoris et veilles de l'appareil repris une fois ; le vieil historique jamais.
- src/modules/smart/speicher.js : geraeteSpeicher pose cette enveloppe sur ce qu'il rendait déjà, seulement sous EIN. AUS = le même objet.
- L'assistant et la porte veilleSetzen d'App.jsx prennent ce stockage : aucune ligne d'App.jsx, de src/lib ou de roles.js ne change.
- Fiche : docs/schalter/josan-gedaechtnis.md.
- Droits : seul le titulaire du compte, tout profil, ses lignes ; aucun lecteur admin. Aucun DELETE : on vide par geleert_am, 90 jours au plus.

BANCS (sans navigateur : filtre officiel étendu m2/filtre-nav-1112, 0 sur toutes les listes ; env -u ×4 ; --maxWorkers=2).
- josan-gedaechtnis-pglite (PGlite, team-t2k) :
  - 11/11 ; sans la migration (M_ROT=1), 10 rouges sur 11 ;
  - couvre : AUS = refus du serveur ; un autre compte ne lit rien ; anon et compte inactif refusés ; table illisible en direct ; un DELETE direct n'efface rien ; plafonds, formes, « saetze » refusés ; 40001 ; fusion des favoris et des veilles ; geleert_am ; 90 jours ; migration rejouable.
- gedaechtnis-konto (module) :
  - 8/8 ; sur la base @de9dcaec91, le fichier est rouge (module absent) ;
  - couvre : AUS = le même objet ; fusions ; question seule ; héritage ; illisible jamais écrasé.
- Voisins : 47 fichiers, 574/574, identiques sur la base et sur la branche, code 0.
- Contrôle des clés calculées (diagnose/praefixliste…) : les trois clés de gedaechtnisRepository sont inscrites avec leur motif, comme CH3. Toutes sont sous « josan:assistent: », déjà admis. Aucune assertion retirée.

LIMITES.
- Aucun tour ne relit les veilles en prod. C'était vrai avant, et G8 ne le change pas (hors lot).
- Dans le monde PGlite, authenticated reçoit les droits de table par défaut de Supabase (supabaseTischrechte) : c'est la RLS seule qui y bloque, et le banc le prouve. En prod, le revoke de la migration tient en plus.

