# Recette des écrans MA et KOMM (l'APRÈS du déploiement)

Kit : `scripts/recette/ecrans-ma-komm.mjs`. Il ne fait que mesurer : il ne corrige rien et n'écrit rien dans le dépôt.

## Ce que le kit garantit

- **Uniquement en dev local.** Le kit lance son propre `vite` sur `127.0.0.1`, en vidant toutes les variables `VITE_SUPABASE_*`. Avec `--base`, il n'accepte que `127.0.0.1` ou `localhost`, et s'arrête (exit 2) pour tout autre hôte.
- **Un pare-feu dans le navigateur.** Toute requête ou websocket vers un autre hôte que 127.0.0.1 / localhost est **bloquée avant de partir**, et la case passe au ROUGE (raison « RÉSEAU hors 127.0.0.1 »).
- **Le build servi ne marche pas avec le kit.** Le harnais `?dev=` n'existe qu'en développement (`src/lib/dev-harnisch.js` : `harnischKonto` rend `null` hors `import.meta.env.DEV`). Un `vite preview` montrerait donc l'écran de connexion à tous les profils. Le kit sert avec `npm run dev`, ou avec le vite qu'il lance lui-même.
- **Aucun serveur étranger.** Si le port du kit répond déjà (un vite orphelin servirait un autre arbre), le kit refuse de mesurer (exit 2). Le vite qu'il lance est arrêté avec tout son groupe de processus.
- **Les captures vont hors du dépôt.** Le kit refuse (exit 2) un dossier de sortie qui se trouve dans le dépôt.

## Lancer

```bash
git fetch origin coord/train-ecrans-1 && git checkout --detach origin/coord/train-ecrans-1   # ou la tête à recetter
node scripts/recette/ecrans-ma-komm.mjs > /tmp/recette.log 2>&1; echo EXIT=$?
# sortie par défaut : /tmp/recette-ecrans-ma-komm/<horodatage>/{tableau.md,resultats.json,png/}
```

Options :
- `--sortie <dossier hors dépôt>` ;
- `--profils ma,master,qm` : un sous-ensemble ;
- `--tailles 390x844` : les tailles, par défaut `390x844,1440x900` ;
- `--port 5233` : le port du vite lancé par le kit ;
- `--base http://127.0.0.1:5173` : un `npm run dev` déjà lancé.
- `--ma-welt palette|reel|vide` : le monde du Mitarbeiter. `palette` (défaut) = `welt=palette&mid=ma-13` ; `reel` = monde démo de `enno-sandmark` (9 Einsätze) ; `vide` = monde démo de `sverre-morgental` (aucun Einsatz). Valeurs fermées, aucune chaîne libre dans l'URL ;
- `--dispo-welt komm|demo` : le monde Dispo. `komm` (défaut) = `welt=komm` ; `demo` = le monde démo sans `welt`. Il n'existe pas de monde Dispo vide.

Durée : environ 2 à 3 minutes par profil et par taille, soit à peu près 80 minutes pour 16 profils × 2 tailles.

Codes de sortie :

| Code | Sens |
|---|---|
| 0 | tout est vert (les refus vérifiés comptent comme verts) |
| 1 | au moins une case rouge |
| 2 | erreur d'usage, ou une garde a arrêté le kit |

## Recette finale (09.11, préparée pour A)

MA (6 écrans + Profil) et Team Dispo, mondes réel et vide, 412 et 1440, clair et sombre, puis le circuit Antrag par le code :

```bash
T=412x915,1440x900; R=/tmp/recette-finale/$(git rev-parse --short HEAD)
for th in hell dunkel; do
  for w in reel vide; do node scripts/recette/ecrans-ma-komm.mjs --profils ma --ma-welt $w --theme $th --tailles $T --sortie $R/ma-$w-$th; done
  node scripts/recette/ecrans-ma-komm.mjs --profils master,chefin,verwaltung,material,kraftstoff,lnb --dispo-welt komm --theme $th --tailles $T --sortie $R/dispo-komm-$th
  node scripts/recette/ecrans-ma-komm.mjs --profils master,verwaltung --dispo-welt demo --theme $th --tailles $T --sortie $R/dispo-demo-$th
done
npx vitest run src/__tests__/recette/circuit-antrag-ma-dispo.test.jsx   # MA dépose → Dispo voit (bon service) → décide → MA voit (Gesendet)
```

- `--theme hell|dunkel` : le thème de l'appareil (`josan:anzeige`), reposé avant chaque chargement.
- Le monde Dispo « vide » n'existe pas : `demo` est le second monde.
- Le circuit par le code joue les vraies portes (`abwesenheitTor.erfassen` / `entscheiden`, `AntraegePanel`, `gesendetGruppen`) sur un seul magasin, car MA et Dispo, deux pages, ne partagent rien en local. Ses `it.fails` nomment les défauts connus ; un défaut corrigé fait passer son `it.fails` au rouge, et on le retire alors.

## Ce qui est joué

**Les 16 profils** :
- les 15 profils Dispo de « Profil wählen » (`HARNISCH_PROFILE` = master + `DROLE_ORDER`, `src/lib/roles.js`), ouverts par `?dev=dispo&welt=komm` ;
- le Mitarbeiter, ouvert par `?dev=ma&welt=palette&mid=ma-13`.

| Profil | Écrans | Gestes |
|---|---|---|
| Mitarbeiter | MA Heute, Plan, Stunden, Team, Tank, Material, Profil | Abweichung melden, saisie dans « Frag Josan » ; semaine ± ; Tag/Woche/Monat, Urlaub beantragen ; rubriques Für dich / Mitteilungen / Chats, puis le fil BS-014 où l'on **envoie** ; Neue Anfrage ; Nur teilweise ; Profil par le menu |
| Mitarbeiter | KOMM | **Refus vérifié** : ni `#komm-maquette` ni la vue Kommunikation |
| chacun des 15 profils Dispo | MA (7 écrans) | **Refus vérifié** : `/ma/heute` demandé, aucune barre MA |
| chacun des 15 profils Dispo | KOMM Team et ses 8 rubriques (Chats, Mitteilungen, Postfach, Aufgaben, Anträge, Anforderungen, Einstellungen, Profil) | ouvrir chaque rubrique |
| chacun des 15 profils Dispo | KOMM : trois fils (Ganzes Team, Alle Mitarbeiter, Gruppe Disposition) | **envoyer** si l'écran offre la saisie, sinon vérifier le refus |
| chacun des 15 profils Dispo | KOMM → Schwarzes Brett | la ligne doit mener hors de Team (vers Mitteilungen, `FIX.brett`) |

**Les envois.** Quand l'écran offre la saisie, le texte envoyé doit apparaître dans le fil. Quand il dit « nur lesen » ou ne montre aucune saisie, le bouton ➤ doit être absent ou désactivé (REFUS✓). Deux cas sont ROUGES :
- une saisie offerte dont l'envoi ne donne rien ;
- un refus affiché alors que ➤ reste actif.

**Les contrôles, à chaque case :**

| Contrôle | Règle |
|---|---|
| console | aucune erreur console, aucune exception de page, aucune réponse HTTP ≥ 400 |
| débordement | ni le document ni aucun élément visible ne dépasse la fenêtre, sauf dans un conteneur qui défile en x |
| cibles | au téléphone (largeur < 600), chaque bouton, lien, champ ou onglet visible offre une zone de toucher **≥ 44 px dans les deux sens**. Les boîtes candidates sont l'élément et ses `::before` / `::after` en position absolue (`transform` compris). Une boîte passe si elle mesure ≥ 44 × 44 et si ses quatre sondes à ±21 px de son centre (`elementFromPoint`) touchent l'élément. Dans MA, cette mesure se fait sur l'écran tel qu'il s'ouvre, avant les gestes |
| natif | aucun `<select>` ni `<input type=date/time/datetime-local/month/week>` visible (sauf l'input couvert des champs maison DatumFeld `.datum-feld` et ZeitFeld `.zeit-feld`), aucune boîte confirm / alert / prompt |
| réseau | rien vers un autre hôte que 127.0.0.1 |

Les contrôles d'écran (débordement, cibles, natif) portent sur `#komm-maquette` dans KOMM et sur la page entière dans MA. Sur une case de refus, seuls le réseau, la console et les boîtes natives comptent, puisque l'écran affiché n'est alors pas celui que l'on recette.

## Ce que A doit regarder, dans l'ordre

1. **`RÉSEAU hors 127.0.0.1`.** Ce rouge passe avant tous les autres. Il veut dire qu'un écran, en dev local et sans variable Supabase, tente quand même de joindre un serveur. La seule adresse codée en dur dans `src/supabase.js` est celle de la **production** (repli de `WELTEN.produktion`). Le kit bloque l'appel, mais en production cet écran ferait un vrai appel dans un monde où il ne devrait pas en faire.
2. **`envoi sans effet`, et un refus qui laisse ➤ actif** (section « Envois » du tableau). Une saisie offerte qui n'aboutit pas est un refus silencieux.
3. **console / exception.** Une erreur sur un écran neuf, c'est ce qu'on verra en premier dans M1 de la surveillance (`client_fehler`).
4. **natif, débordement.** Défauts d'écran nets, souvent faciles à corriger.
5. **`cibles <44`.** La raison dit ce qui manque : « <44 en hauteur / en largeur » (aucune boîte assez grande), ou « zone couverte : une sonde ±21 touche « X » » (la boîte est assez grande, mais X la recouvre en partie : la saisie, un voisin trop proche…). Au téléphone (plus petit côté < 600, portraits et paysages), le contexte est tactile (hasTouch + isMobile).

Pour chaque rouge, la raison complète est dans `tableau.md`, section « Rouges », et la capture dans `png/<profil>__<écran>__<taille>.png`.

## La sonde et son banc

La sonde d'écran vit dans `scripts/recette/sonde.mjs`. Son banc, `node scripts/recette/sonde-banc.mjs` (pages d'essai locales, contexte tactile, aucun réseau), doit sortir à 0 avant toute recette.

Règle des ancêtres qui défilent (KOMM-11) : une cible dont le centre, ou la zone de toucher ±22, sort d'un ancêtre qui défile ou rogne (`overflow` auto, scroll, hidden ou clip) est d'abord ramenée dedans, puis jugée. Si son centre ne peut pas y entrer, elle est **ignorée avec son motif** : section « Cibles ignorées » du tableau, ni verte ni rouge.

Le banc contient deux mutants qui retirent cette règle. Le faux rouge doit alors revenir, sinon le banc est rouge.

Règle des barres fixes (09.11) : quand une sonde ±21 tombe sur un élément fixe ou collant (barre d'onglets, en-tête) qui ne contient pas la cible, la cible ne passe sous la barre qu'à cette position de défilement. Elle est ramenée au centre et rejugée une fois. Si la page ne défile pas, ou si la barre la couvre encore, elle reste rouge. Banc : T5 (verte), T5b (rouge), mutant M2 (la règle retirée, le faux rouge revient).

## Limites connues (dites, pas cachées)

- Les mondes DEV (`palette`, `komm`) sont des données de démonstration. Un écran vert ici ne prouve rien sur les données réelles ni sur les droits du serveur (RLS). Le kit vérifie ce que l'**écran** offre et refuse.
- Le Profil MA est ouvert par le menu (`ma-kopf-menu` → Profil). C'est la seule entrée qui existe.
- Le kit ne compare rien aux maquettes : ce travail revient aux portes pixels de `scripts/maquette/` et `scripts/ma-nav/`.
