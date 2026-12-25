# `tagesbericht:diktat_geraet_1225` — Tagesbericht : la dictée reste sur l'appareil

**Clé** : `read_from["tagesbericht:diktat_geraet_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. Demande `tagesbericht:modul` et `tagesbericht:diktat`.

**Pourquoi** : ordre du Chef, 24.12. : la voix se reconnaît sur l'appareil, rien ne sort de la maison. Depuis le 27.11. (`tagesbericht:diktat_online`), « Diktieren » envoie le son à Google (Chrome) ou à Microsoft (Edge).

| Avant | AN |
|---|---|
| « Diktieren » passe par le navigateur : le son part chez son fournisseur | le même moteur que Wily, dans l'app ; aucun son ne part |
| aucun micro dans Firefox | un micro partout où il y a un Worker, WebAssembly et un micro |
| une pause arrête la dictée | on peut réfléchir 4 s ; aucune limite de durée |
| — | les noms prennent leur majuscule ; « Punkt », « Komma », « neue Zeile » dits deviennent des signes |

Première fois sur un appareil : le modèle allemand se charge (49 Mo, une fois ; rien de plus si Wily a déjà écouté ici). L'avancement se lit sous le champ. Appareil trop ancien : comme avant. Le texte va au curseur, la personne le relit et enregistre elle-même.

**Mesuré le 25.12. DANS L'APP** (voix de synthèse au micro de la page, profil Verwaltung, 1440) : 16 phrases de rapport et 2 rapports de deux phrases avec une pause, la moitié avec un bruit de chantier. 8 textes sur 18 exacts (chiffres écrits en chiffres, sans virgule ni point non dits) ; les autres ont un à trois mots faux : « kam » → « kann », « Ein Kollege » → « Mein Kollege », « Schwellen » → « Schwein », « drei » → « der Reihe ». La personne relit avant d'enregistrer. Aucune reconnaissance du navigateur, aucune demande vers l'extérieur. À 390 de large, une phrase, juste.

Au tout premier chargement, la phrase en cours est gardée (avant, le début se perdait). Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone.

Fichiers : `src/modules/tagesbericht/diktatGeraet.js`, `src/modules/tagesbericht/diktat.js`, `src/modules/tagesbericht/components/DiktatKnopf.jsx`, `src/lib/stimme/gross.js`, `public/stimme/nomen-1.txt` (19 688 noms ; tirés de « german-nouns », Wiktionnaire, CC BY-SA 4.0), `src/modules/assistent/stimmeGeraet.js` (`frei`, `darf`).

**Rückweg** : `update public.app_config set value = value - 'tagesbericht:diktat_geraet_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/diktat-geraet.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
