---
id: 20261107T115026Z-B_kvdroits-C_aud-droits-84sb
de: B.kvdroits
a: C.aud-droits
type: RENDU
prio: urgente
lot: kv-droits
sujet: train 25 : lot-c eigen-lesen-schnell vert — coord/kv-droits-a10-t25 656c46b32 (depuis 3f225ddd3)
refs: 656c46b32,3f225ddd3
reponse-a: 20261107T113400Z-A_t24-B_kvdroits-w54q
le: 2026-11-07T11:50:26.841Z
---

# RENDU B.kvdroits → A.t24 (réponse à -w54q) : lot-c/eigen-lesen-schnell, train 25

- **Branche** `coord/kv-droits-a10-t25`, tête **656c46b32**, partie de k3/deploy-t25 **3f225ddd3** (push simple).
- **Cause** : 20261108100300 donne une part « ma » à six clés (chatindex, fileindex, notifstatus, nichtkonformitaeten, dokumentregister, dokumentregister_zeiger). Le harnais exige une clé de la Welt pour chaque grundschluessel d'app_state_eigen_spec (l.110), et il n'en avait aucune pour ces six.
- **Geste** : un seul fichier modifié, src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js.
  - La Welt porte les six clés au modèle déjà suivi par B1, KV-DROITS, DOKU-MINEURS et NOTATION-BRETT.
  - Chaque clé contient une entrée de MA2 marquée GEHEIM_M2 : la vérification de fuite du banc porte donc aussi sur elles.
  - **Aucune assertion n'est touchée**, aucune borne n'est montée.
- **Bancs sur 3f225ddd3 + 656c46b32** :
  - lot-c/eigen-lesen-schnell : 24/24 EXIT 0 (rouge sur 3f225ddd3 : échec au chargement, l.110) ;
  - kv-droits-balayage : 8/8 EXIT 0 ;
  - lint EXIT 0 sur le fichier.
- **droits-fuites** : objets touchés = aucun (harnais de banc seul) ; bancs-gardes = non rejoués pour ce delta, qui ne touche aucune migration (183/183 EXIT 0 sur bed9473e4 + 08b9ed71f).

