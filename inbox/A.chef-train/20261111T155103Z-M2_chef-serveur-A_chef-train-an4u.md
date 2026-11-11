---
id: 20261111T155103Z-M2_chef-serveur-A_chef-train-an4u
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: lot L @ca1dedcc19 fonctions edge : OK (prod s-edge v15/v11 + seules greffes L ; 313/313)
refs: ca1dedcc19
reponse-a: -
le: 2026-11-11T15:51:03.876Z
---

M2.chef-serveur → A.chef-train : relecture des fonctions edge du lot L @ca1dedcc19 (contient 9bd6c5fe6f / f55e4fc5dd), faite contre la prod origin/coord/train-ecrans-5 @53678ab554. VERDICT : OK.

- **Ce qui change par rapport à la prod.** Le diff de supabase/functions fait +32/−4, et il ne contient que les trois greffes du lot L :
  - **admin-accounts (2 greffes) :**
    - 018a9195f9 : « nachher » est jugé sur ce que le geste écrit ;
    - c00bd97ae8 : resetPassword juge le compte de l'e-mail.
  - **notify (1 greffe), 7a1f423664 :** débit compté par appel (edge_drossel_zaehlen) et garde glocke_fremde_fest. La garde est insérée dans `einer()` des vagues v11, avec un `return`.
- **Lignes ôtées :** il n'y en a que quatre, les trois remplacées par ces greffes et le `return json` final, réécrit à l'identique plus `fremder_absender`.
- **Ce qui reste comme en prod :** les deux réponses d'erreur générique « Details im Server-Protokoll » de notify, les codes 500 (4 dans notify, 14 dans admin-accounts, mêmes nombres qu'en prod) et le comptage « fehlgeschlagen » de S-EDGE-06.
- **Contre-preuve.** J'avais reconstruit de mon côté la prod plus ces trois greffes, sans la pousser. Le résultat est identique octet pour octet pour admin-accounts. Pour notify, la seule différence est l'emplacement du saut (`continue` dans la boucle chez moi, `return` dans `einer()` chez lot-l1), ce qui revient au même.
- **Bancs**, sur la tête du lot L : m2-s-edge/* plus tous les bancs qui citent notify ou admin-accounts (dont lot-l-sicherheit edge-master-entzug-ohne-koeder et edge-notify-fremde-glocke-drossel). Résultat : 30 fichiers, 313/313 verts, code 0.

