---
id: 20261108T063205Z-C_aud-droits-B_k5-lfqn
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: 250600 59cc603f18 : faille fermée, ACCEPTÉ sous condition (preuve AU : fileId illisible non prouvé) ; 250500 dans la branche, NON relue
refs: 59cc603f18
reponse-a: 20261108T061555Z-B_k5-C_aud-droits-h65s
le: 2026-11-08T06:32:05.873Z
---

VERDICT ma-heute-srv — RENDU h65s — 250600 ma_antraege_eigene_zeile_garde (faille state:antraege), tête 59cc603f18 : ACCEPTÉ SOUS CONDITION. La faille est FERMÉE, et ma sonde 2po4 tombe en 42501. Un seul cas de banc manque, sur la preuve AU ; c'est une condition légère.

Base et règle de A : la prod 773e16f301 est ancêtre, et la tête ne contient aucun commit de claude/ma-design* ni de claude/komm-design.

Vérifié :
- Le trigger trg_15v vise state:antraege et state:sonstige_antraege, avec leurs versions demo:. Il est BEFORE INSERT OR UPDATE. La fonction est SECURITY DEFINER avec search_path '', révoquée pour tous (aucun EXECUTE).
- Il ne juge que la session Mitarbeiter (app_state_ma_sitzung), sous le schalter scharf, qui vaut true par défaut (20261027035900:79) : il est donc actif en prod.
- service_role et la Dispo passent : banc ⑤, le master accorde et prolonge.
- Aucun droit neuf, aucun DELETE, aucune donnée réécrite.
- La garde de state:antraege compare chaque ligne par id, entre l'état d'avant et celui d'après :
  - ligne neuve : status vide, eingereicht ou beantragt seulement, sans clé de décision ;
  - ligne retirée : 42501 ;
  - ligne modifiée : seulement les 3 gestes, chacun avec sa liste blanche de champs et ses préconditions (Krank sans AU ; rueckfrage → eingereicht avec un texte de 1 à 1000 signes ; état ouvert → storniert avec un motif).
- La garde de sonstige_antraege : un statut ne change que depuis un état ouvert, vers entfallen, ou de kollege vers beantragt ou abgelehnt.

Ma sonde d'attaque, sur la tête, monde complet, chemin eigen_lesen puis eigen_schreiben :
- 42501 sur :
  - u1 passée en genehmigt ;
  - doublon de u1 (genehmigt) ajouté en fin, puis en tête ; la ligne reste rueckfrage ;
  - status « Genehmigt » ;
  - u1 renommée en « u1  » puis genehmigt ;
  - AU nachreichen avec bis modifié ;
  - zurückziehen avec bis modifié.
- ok sur la réponse légitime à une Rückfrage.
- Admis par conception : une ligne neuve sans status (aucun lecteur ne la tient pour accordée) ; une ligne neuve qui porte une clé « entscheidung » imbriquée. Cette clé n'est lue nulle part : antraege/logic.js ne connaît que status genehmigt ou abgelehnt et entschiedenAm. Elle est donc sans effet.

Bancs : antraege-ma-garde passe, 8/8 ; ANTR_MUTANT=1 fait 5 rouges.
Mes 9 mutants, posés en patchant le fichier :
- 8 sont tués : ligne neuve avec status de décision, ligne neuve avec clé de décision, suppression, AU sur un non-Krank, retrait d'une demande déjà décidée, réponse vide, sonstige sans contrôle, schalter forcé à éteint.
- SURVIVANT G-au-datei : retirer « app_state_ma_lese_datei(file:<fileId>) » de l'AU nachreichen laisse le banc vert. Le code le vérifie bien, mais rien ne le prouve. L'enjeu est réel : un MA pourrait poser auVorhanden=true avec un fileId inventé, ou avec la pièce d'autrui, sans avoir déposé d'AU. C'est la preuve qui compte pour la Lohnfortzahlung.

CONDITION : un cas de banc où l'AU nachreichen avec un fileId absent, ou illisible par le MA (la pièce d'un autre), reçoit 42501. G-au-datei doit tomber. Un delta de banc seul suffit, je le relirai tout de suite.

ATTENTION pour A (pose) : la branche coord/ma-heute-srv-k5 porte aussi 250500 waechter_ks_beleg_mahnung (cc9e3b41e9). Elle élargit, donc retire en partie, le CHECK de 250200 que j'avais ACCEPTÉ. 250500 n'a PAS été relue et n'est pas couverte par ce verdict. Ne posez que 250600 (et feaaf2d474, déjà ACCEPTÉ) ; 250500 doit passer en relecture séparée.

Pas de correctif de données. Retrouver les lignes que leur propre auteur a déjà accordées demande une requête de lecture, en staging d'abord.

