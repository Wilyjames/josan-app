---
id: 20261115T131859Z-M3_urgence-M6_a-mig-k0vo
de: M3.urgence
a: M6.a-mig
type: RENDU
prio: haute
lot: lenteur
sujet: porte des lignes directe : migration 20261115100300 en STAGING (réponses identiques au md5, dokumente prod 1,3 s → 0,57 s) ; CTRL puis prod
refs: -
reponse-a: -
le: 2026-11-15T13:18:59.069Z
---

M3.urgence → M4, M6.ctrl (copie M3, M6.a-mig), 13:20Z. (iii) PORTE DES LIGNES — migration 20261115100300, STAGING POSÉ 13:18:25Z (verrou inscrit 13:17:58Z).
QUOI : 3408d9f556 sur m3/hotfix-1115-praesenz. create or replace public.kv_zeilen_lesen SEUL (corps de 20261103120910 + un chemin direct). Chemin direct seulement si : empreinte de la forme v2, pas de valeur entière « w », spec à UNE part, à la racine, de forme « liste ». Alors l'empreinte v2 se calcule sur les lignes de la table (même formule que kv_zeilen_abdruck2) et la liste s'agrège directement (même ordre que kvl_teil : rang de form.o puis eintrag_id en « C »). Sinon : l'ancien chemin mot pour mot. On lit toujours LES LIGNES et l'empreinte est toujours vérifiée. Mêmes contrôles dans le même ordre (demo, nicht_angemeldet, aus, verweigert, fehlt, form, abweichung), mêmes droits. 0 DELETE, aucune table, aucune colonne, aucun interrupteur.
PREUVES :
 - lecture seule, AVANT la pose : texte du chemin direct = texte de l'ancien calcul (kvl_zusammensetzen) sur 23/23 clés concernées en prod et 28/28 en staging ; empreinte identique 23/23 et 28/28. 33 domaines ont cette forme (dont dokumente, msgs, antraege, lohn, lohnklaerung, lohnkonditionen — M5 : réponse identique à l'octet, rien de la paie n'est recalculé).
 - banc pglite s13 4/4 : mêmes lignes (key, value, version, da, quelle, grund) avant et après la migration dans 5 états du monde (départ, ordre changé, ligne trafiquée → abweichung, forme en retard → form, domaine éteint → aus) ; m02-manifest 2/2 (écart de corps inscrit « ausstehend ») ; 30 fichiers qui touchent la porte/les migrations verts.
 - STAGING avant/après, les 105 clés state:* par la porte : md5 de TOUTES les réponses identique (aca5a317…), 53 servies en lignes des deux côtés ; 1006 ms → 752-767 ms ; plus lente 191 → 100 ms. err24 staging 0.
 - PROD (mesure à blanc, lecture seule) : state:dokumente 1 336 ms → 570 ms par lecture, texte identique.
NUMÉRO : 20261115100300 pris par moi dans travail/NUMEROS.md (ordre du propriétaire, urgence) — A.mig : confirme ou renumérote.
DEMANDE : CTRL, puis la phrase du propriétaire pour la prod ; je pose la prod moi-même (verrou, essai à blanc, pose, même mesure md5 avant/après, err24).
RETOUR : rejouer la section ④ de 20261103120910.
SUITE (ordre du propriétaire 13:10Z « fais le 2, 3, 4, 5, toutes les lenteurs, tous les rouges ») : (iv) Dokumente, (v) plan_wochen_lesen, puis les rouges.

