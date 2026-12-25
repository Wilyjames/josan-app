# `tagesbericht:diktat_geraet_1225` — Tagesbericht : la dictée reste sur l'appareil

**Clé** : `read_from["tagesbericht:diktat_geraet_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. Demande `tagesbericht:modul` et `tagesbericht:diktat`.

**Pourquoi** : ordre du Chef, 24.12. : la voix se reconnaît sur l'appareil, rien ne sort de la maison. Depuis le 27.11. (`tagesbericht:diktat_online`), « Diktieren » envoie le son à Google (Chrome) ou à Microsoft (Edge).

| Avant | AN |
|---|---|
| « Diktieren » passe par le navigateur : le son part chez son fournisseur | le même moteur que Wily, dans l'app ; aucun son ne part |
| aucun micro dans Firefox | un micro partout où il y a un Worker, WebAssembly et un micro |
| une pause arrête la dictée | on peut réfléchir 4 s ; aucune limite de durée |
| — | les noms prennent leur majuscule ; « Punkt », « Komma », « neue Zeile » dits deviennent des signes |
| noms de personnes, de chantiers et mots du métier souvent faux | chaque morceau est réécouté avec les noms que le Wochenplan de cette personne montre déjà, les mots du métier, les chiffres et les heures ; un mot sûr n'est jamais changé |
| on ne sait pas quels mots relire | sous le champ : « Unterstrichene Wörter bitte prüfen ». Un toucher marque le mot dans le champ, on tape par-dessus ; « Geprüft » ferme. Rien n'est changé ni enregistré tout seul |

Première fois sur un appareil : le modèle allemand se charge (49 Mo, une fois ; rien de plus si Wily a déjà écouté ici). L'avancement se lit sous le champ. Appareil trop ancien : comme avant. Le texte va au curseur, la personne le relit et enregistre elle-même.

**Mesuré le 25.12. (voix de synthèse, texte entier exact)**

| Essai | premier lot | maintenant |
|---|---|---|
| dans l'app, 18 dictées de rapport (dont 2 de deux phrases), la moitié avec un bruit de chantier | 8 / 18 | 16 / 18 |
| dans l'app, 15 phrases neuves, jamais vues avant l'essai | — | 11 / 15 |
| hors de l'app, 30 phrases neuves (noms, chantiers, métier, bureau) | 14 | 20 / 30 |
| les mêmes avec un bruit de chantier | 14 | 19 / 30 |
| avec un fort accent français | 0 | 0 / 30 |

Aucune phrase juste n'a été abîmée. Le soulignement attrape environ un mot faux sur deux : il aide, il ne remplace pas la relecture. Sur 30 phrases neuves, 4 phrases justes avaient un mot souligné. Aucune reconnaissance du navigateur, aucune demande vers l'extérieur.

Mémoire de l'onglet pendant une dictée : environ 1,1 Go, 1,6 Go au chargement du modèle ; la même qu'au premier lot. À vérifier sur un vrai téléphone.

Au tout premier chargement, la phrase en cours est gardée (avant, le début se perdait). Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone.

Fichiers : `src/modules/tagesbericht/diktatGeraet.js`, `src/modules/tagesbericht/diktat.js`, `src/modules/tagesbericht/components/DiktatKnopf.jsx`, `src/modules/tagesbericht/diktatPruefen.js`, `src/modules/tagesbericht/components/DiktatPruefen.jsx`, `src/lib/stimme/berichtSprache.js`, `src/lib/stimme/hausSprache.js`, `src/lib/stimme/gross.js`, `public/stimme/nomen-1.txt` (19 688 noms ; tirés de « german-nouns », Wiktionnaire, CC BY-SA 4.0), `src/modules/assistent/stimmeGeraet.js` (`frei`, `darf`).

**Rückweg** : `update public.app_config set value = value - 'tagesbericht:diktat_geraet_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/diktat-geraet.test.js`, `src/__tests__/stimme-geraet/diktat-bericht.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
