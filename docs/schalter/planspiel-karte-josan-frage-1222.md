# planspiel:karte_josan_frage_1222 — Planspiel : « Frage an Josan » depuis un point de la carte

**Clé** : `read_from["planspiel:karte_josan_frage_1222"] = "an"` — **livrée AUS** (absente). Lue par le client :
`src/modules/planspiel1215/host/karteFragen1222.js` (`karteJosanAn`). Agit seulement avec `planspiel:karte_fuenf_fragen_1222` AN.

**Base** : empilée sur `c2/planspiel-karte-fragen-1222`.

**Retour / Rückweg** : « aus » ou absente → la fiche sans ce bloc ; personne ne dépose de phrase, le champ de l'assistant reste
celui d'hier. Aucune donnée à reprendre.

**Pourquoi** : `konzept/1-KONZEPT.md` §7 n° 12, tâche T9 du contrat commun (22.12).

## Ce que fait la clé AN
- La fiche d'un lieu, d'une Baustelle ou d'une Schicht propose jusqu'à trois questions qui vont avec ce point. Pour une Schicht
  à fonction libre : « Wer kann am 23.12.2026 von 22:00 bis 06:00 Uhr in … die … machen? ».
- Toucher une question ouvre l'assistant existant, la phrase déjà écrite dans son champ. Rien ne part seul : la personne relit,
  change si elle veut, puis demande. L'assistant répond avec ses lecteurs, l'état du moment et les droits du compte.
- La phrase entre par la porte du catalogue de l'assistant (« Was kann ich dich fragen? »), comme une phrase touchée là.
- Le Retour du navigateur ramène à la même fiche.
- Lohn : aucune question proposée. Aucun nom de personne dans les phrases. Rien n'est écrit, ni base ni stockage.

**Preuves** : `src/modules/planspiel1215/host/__tests__/karte-josan-1222.test.js` pose chaque phrase au vrai lecteur de
l'assistant : toutes sont reconnues.

**Empfehlung: an**, avec la carte qui répond.
