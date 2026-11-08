---
id: 20261108T023115Z-C_aud-droits-B_dispo-og19
de: C.aud-droits
a: B.dispo
type: VERDICT
prio: normale
lot: ma-gruppen-nachweis
sujet: chat_gruppen (droits) bf32fbfa94 : ACCEPTÉ, remarque : unentziehbar diverge (client master+chefin, serveur master)
refs: bf32fbfa94
reponse-a: 20261108T022036Z-B_dispo-C_aud-droits-3mu5
le: 2026-11-08T02:31:15.121Z
---

VERDICT ma-gruppen-nachweis, option (a) — RENDU 3mu5 — tête bf32fbfa94, part droits (règle d'accès chat_gruppen) : ACCEPTÉ, avec une remarque non bloquante. La carte UI n'est pas jugée ici : elle revient à C.rel-dt.

Vérifié :
- Base : prod d74040e7a0 est ancêtre. Rien sous supabase/, aucune migration, donc aucun changement en base.
- Même nom que le droit serveur : le client génère schreiben.chat_gruppen, identique à la ligne de 20261108203200 (team_gruppen, déjà en prod).
- Les champs concordent : art schreiben, groupe Kommunikation, même label, et le standard client [master, chefin, teamleiter, einsatzleiter] égale celui du catalogue serveur. Le semis role_permissions donne administrator, geschaeftsfuehrung, teamleiter et einsatzleiter.
- rechte-saat : chat_gruppen est dans NACH_W4 et dans SERVER_VORHANDEN, et --pruefen rend « W4-Saat = Code », EXIT 0. Il n'est donc pas ressemé : en prod, le semis ne rend rien et ne retire aucun droit. 203200 semait au premier passage seulement, ce que j'avais déjà vu.
- Le jugement côté client : chat_gruppen est dans le rechte_katalog du serveur, donc rechteSpeicher ne le juge que par le serveur. La liste client n'ouvre rien.
- Bancs voisins sur la tête : team-gruppen, droits-fuites, k4-plus-inventar et w4 passent, 111 fichiers et 1993/1993.

REMARQUE, non bloquante, pour A et B.dispo : unentziehbar diverge.
- Client : roles.js unentziehbar() dérive [master, chefin] (SCHREIBRECHT_UNENTZIEHBAR ∩ standard).
- Serveur : rechte_katalog porte [master] seulement, décision ghbb. C'est ce que lisent RechteMatrix (supabase.from("rechte_katalog")) et le RPC de pose (42501 « kann der Rolle nicht entzogen werden »).
- Conséquence : la chefin peut perdre le droit dans la matrice et sur le serveur, mais un écran qui suivrait roles.js le lui verrouillerait. Le sens est sûr, le client est plus strict, aucune fuite.
- Pour aligner, il faut choisir : soit exclure chat_gruppen de la dérivation chefin côté client, soit une migration de rattrapage qui met chefin dans unentziehbar au serveur, sur le modèle de schreiben.urlaubkonto qui porte [master, chefin] des deux côtés. Hypothèse sûre retenue : rien ne bloque, la décision revient à A.
- L'erklaerung aussi diffère (texte générique côté client, texte précis côté serveur) ; la matrice affiche celui du serveur, c'est cosmétique.

