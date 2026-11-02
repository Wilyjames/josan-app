# Réponse mesurée aux sept paquets de la fenêtre « Ancres d'app »

CET, 14.10.2026. Branche `lauf4-cet-reprise`. Les paquets ont été lus par fetch sur
`lauf4-ancres-app` (`e8034985d`), les ancres rouvertes une par une dans la source de CETTE branche,
et chaque porte re-mesurée. Rien ici n'est lu, tout est exécuté.

## LE FAIT PRINCIPAL : UNE ANCRE POSÉE NE SUFFIT PAS SI LE GESTE NE SAIT PAS LA VISER

Les paquets posent le bon idiome — `data-id` à côté de l'ancre existante, pris sur la clef React de
la rangée — et c'est exactement ce que le DSL sait lire. Mais un `data-id={e.sid}` ne se vise que si
le geste PORTE le vrai `sid`. Or la moitié des portes servies portent, à la place, une valeur de
remplacement en prose. **L'ancre leur était nécessaire, elle ne leur est pas suffisante**, et leur
cause reste (ii) : elles attendent K4, pas l'app.

| Porte | L'ancre posée | Ce que le geste porte | Verdict |
|---|---|---|---|
| `rueckRepository.validieren` | `bestaetigung.rueck-validieren` + `data-id={r.id}` | `id` = « wr-vt2609-k4-erfassen-1 » — **RÉEL** | **ÉCRIVABLE le jour J** |
| `rueckRepository.verwerfen` | `bestaetigung.rueck-verwerfen` + `data-id` | id réel | **ÉCRIVABLE le jour J** |
| `rueckRepository.zuruecknehmen` | `bestaetigung.rueck-zuruecknehmen` + `data-id` | id réel | **ÉCRIVABLE le jour J** |
| `rueckRepository.fallErledigt` | `bestaetigung.fall-erledigt` + `data-id` | `id` = « pf-vt2609-k4-01 » — **RÉEL** | **ÉCRIVABLE le jour J** |
| `chatRepository.archivieren` | `postfach.fil-archivieren.<konvId>` | `konvId` = « a_lohn_jonas-weber » — **RÉEL** | écrivable le jour J |
| `lnPostfachRepository.ausnahmeSetzen` | `data-id={e.sid}` sur `ln-postfach.ausnahme-setzen` | `sid` = « {sid de la Schicht du 26.11. à VT2609-B01 Frankfurt} » — **REMPLACEMENT** | **PAS ENCORE** — il faut K4 |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | `data-id={e.sid}` | même remplacement | **PAS ENCORE** — il faut K4 |
| `lnPostfachRepository.prioritaetSetzen` | `data-id={a.id}` sur `ln-postfach.prio` | `aufgabeId` = « {id de la tâche de la file, forme <règle>:<clé>} » — **REMPLACEMENT** | **PAS ENCORE** — il faut K4 |
| `dateienRepository.statusSetzen` | `datencenter.stand.<dateiId>` | `dateiId` = « foto:{fileId de la photo du 29.11} » — **REMPLACEMENT** | **PAS ENCORE** — il faut K4 |
| `dateienRepository.fotoLoeschen` | `bau-postfach.foto-entfernen.<fotoId>` | `fotoId` = « foto-{fileId du fichier téléversé} » — **REMPLACEMENT** | **PAS ENCORE** — il faut K4 |

## ET LA DEMANDE EXACTE À K4 POUR LES TROIS D'`ln-postfach` EST DÉJÀ PROUVÉE PAR PRÉCÉDENT

Ce n'est pas une demande en l'air : **K4 l'a déjà faite pour la porte voisine.** Au train 62 il a
posé `datum` et `baustelleKey` sur les six gestes de `lnPostfachRepository.erwartungZuruecknehmen`,
et cette porte a été écrite le jour même (+6 gestes jouables, 0 devenu fautif) — parce que le gabarit
n'a alors plus besoin du `sid` du tout : il trouve la rangée par le filtre de date et par le nom de
chantier RENDU, et le `sid` vient de la rangée cliquée. `ausnahmeSetzen` et `ausnahmeZuruecknehmen`
vivent dans **la même rangée `.lnp-erwartung`** que `erwartungZuruecknehmen` (LnPostfach.jsx:1012,
boutons :1041 et :1046). **Les mêmes deux clefs sur ces deux portes, et leurs gabarits s'écrivent
sans rien inventer** — ils seront la variante à un bouton près de celui qui est déjà au catalogue.

## TROIS RECETTES DU PAQUET « bestaetigung » SONT INCOMPLÈTES, ET LE JUGE NE PEUT PAS LE VOIR

Dit sans reproche : c'est le défaut le plus coûteux de la campagne, parce qu'il produit un vert.
Les recettes s'arrêtent au clic, or trois des quatre boutons n'écrivent rien au clic — ils ouvrent
une question, et la porte n'est appelée qu'après :

- `validieren` → `validiere(r)` ouvre une `frage()` sans champ (UnbestaetigtBoard.jsx:332-340) : il
  manque `{"bestaetige": true}`.
- `zuruecknehmen` → `nimmZurueck(r)` (l.393-401) : même forme, même manque.
- `verwerfen` → la boîte exige un motif (`pflicht: true, mehrzeilig: true`, l.374) : son OK reste
  ÉTEINT tant que `textarea.frage-voll` est vide. `{"bestaetige":true}` seul ne passe pas ; il faut
  d'abord remplir avec `$eingabe.grund`.
- `fallErledigt` → la seule juste : l'écriture part au clic (l.717-719).

Les quatre gabarits CORRIGÉS sont écrits et mesurés, dans
`GABARITS-EN-REVUE/PRETS-ANCRES/` : **jouables 3 843 → 3 864, +21, 0 devenu fautif**, mesuré sur la
branche d'ancres elle-même. Ils entrent au catalogue le jour où les ancres sont au socle, et pas
avant — le juge ne vérifie pas qu'une ancre existe, donc les poser maintenant fabriquerait un faux
vert de 21 gestes.

## CE QUE J'AI TENTÉ CONTRE L'AVERTISSEMENT DE K7, ET QUI N'A PAS MARCHÉ

K7 a nommé trois angles morts qui font déclarer « sans ancre » un écran qui en porte une : un baril
de ré-exports, les onglets `ma/…` rabattus sur les vues de la Disposition, et `faul(() => import(…))`
qui rend aveugle à tout écran chargé en paresseux. J'ai essayé d'en faire une mesure sur mes 146
portes de groupe IV. **Deux instruments, deux échecs, et je les dis plutôt que de publier du bruit :**

1. *Chercher une ancre à portée de l'appel de la porte.* Rendait « 37 portes ont une prise ». Les
   deux arms étaient faux : `distanzRepository.setzen` rendait 26 prises qui étaient les ancres de
   sections VOISINES de `App.jsx` (fenêtre de ±25 lignes dans un fichier de 22 000) ; et
   `chatRepository.nachrichtZuruecknehmen` rendait « aucun appelant », alors qu'elle est appelée par
   `src/modules/chat/hooks.js:62` — un HOOK, que mon filtre écartait, c'est-à-dire l'angle mort (a)
   de K7 reproduit par l'outil censé le mesurer. **Publié, ce tableau aurait fait SAUTER des trous
   réels à la fenêtre d'ancres : pire que le doublon qu'il devait éviter.** Jeté.
2. *Chercher, dans le fichier que ma note cite, les écritures que le relevé ne voit pas.* Plus
   étroit, donc gardé (`_outils/ancre-existe.mjs`), mais il rend 10 portes et **les deux que j'ai
   vérifiées sont des faux positifs** : pour `fahrgemeinschaftenRepository.statusSetzen`, ma note
   CITE déjà les `data-geste` qu'il signale ; pour `unterkunftRepository.zahlungLoeschen`, les
   `data-testid={…}` du fichier sont sur les rangées de lits, pas sur la puce de paiement dont la
   porte a besoin. L'outil dit « ce fichier contient une écriture aveugle », il ne sait pas dire
   « l'ancre de CETTE porte existe ».

**Conclusion que je tire, et que je ne cache pas :** l'avertissement de K7 est juste, et la fenêtre
d'ancres l'a prouvé cinq fois avec SA méthode — qui résout le composant réellement rendu. La mienne
ne le résout pas. Je ne peux donc pas certifier mes 146 (iv) une par une, et je ne le prétends pas :
le brief `ANCRES-APP-IV.md` porte cette réserve en tête, et toute porte (iv) doit être redatée sur le
composant RÉEL avant qu'on y pose quoi que ce soit.
