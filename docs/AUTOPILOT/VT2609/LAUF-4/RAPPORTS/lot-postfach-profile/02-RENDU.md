# lot-postfach-profile — RENDU

Tête de départ : `fonte-train13` (9092c96f). Branche : `lot-postfach-profile`.
Ordre (le propriétaire, 24.10) : « le Postfach général doit devenir des sous-Postfächer
PAR PROFIL et PAR MITARBEITER ».

## ① Ce que l'état des lieux a trouvé (détail : `01-ETAT-DES-LIEUX.md`)

**L'axe PAR PROFIL était déjà posé, des deux côtés — je n'ai rien refait.**

- La cloche : `src/modules/notifications/postfach.js` + `PostfachWahl.jsx`,
  montés dans `NotificationBell.jsx` l.279. Nés au lot `t9-postfach-profile`
  (2a742d89) et greffés à la fonte T10 (4b4a092c). Boîte générale (l'union),
  une boîte par profil (toute la matrice `DISPO_ALLOW`), **une boîte par
  Mitarbeiter** (`ma:<id>`), une par compte nommé ; l'Administrator seul voit
  celles des autres, et sa consultation n'écrit rien. Banc `sim5-postfach-
  profile` vert sur la tête de départ.
- L'écran de réception de la Dispo : `DispoPosteingang.jsx` (train 13), borné
  au profil du lecteur (`chatAbteilungenFuer`) et filtrable par Abteilung.

**Le seul trou : le classement par MITARBEITER sur cet écran.** Un homme qui a
écrit à trois Abteilungen faisait trois lignes qu'aucune vue ne rassemblait.

## ② La question de la migration — tranchée : AUCUNE n'est nécessaire

Le schéma porte déjà le destinataire ET l'expéditeur :
- cloche : `an=` (`dispo`, `dispo:<drole>`, `ma:*`, `ma:<id>`, `konto:<id>`),
  carnet de lecture rangé par destinataire depuis le n°54 ;
- Dispo : chaque fil rendu par `abteilungPosteingang` porte `abteilungId` (le
  profil destinataire) et `wer` + `maId` (l'homme).

Le classement manquant est donc une **vue**, et c'est ce que j'ai construit.
Rien à décider avec d2 de ce côté.

## ③ Ce qui est livré — un seul axe neuf, deux fichiers de source

- `src/modules/chat/logic.js` : `posteingangNachMitarbeiter(faeden)`. Un homme
  = une entrée ; ses non-lus additionnés sur ses Abteilungen ; l'archive rangée
  sous son nom mais hors du compte de ce qui attend ; l'ordre du dernier mot
  reçu. Identité = `maId` si le fil le porte (deux ids ne se fondent pas sous un
  nom commun, S099-5), le nom sinon (l'homme parti garde son courrier, n°442).
  Fonction pure.
- `src/modules/chat/components/DispoPosteingang.jsx` : un `select` d'homme sous
  la rangée des Abteilungen, monté à partir de deux hommes seulement, options
  calculées APRÈS le filtre d'Abteilung, choix disparu → retour à « tous ».
- `src/i18n.auto.js` : **une** phrase neuve, les cinq langues
  (« Mitarbeiter » / « Alle Mitarbeiter » existaient déjà).
- `src/legacy/App.jsx` : **pas touché** (0 ligne au diff).
- Aucun artefact de la chaîne LAUF-4 touché.

### Les bancs — rouge d'abord, puis vert
| banc | avant | après |
|---|---|---|
| `chat/__tests__/sim5-posteingang-nach-mitarbeiter` (neuf, 7 cas) | **ROUGE 7/7** (`posteingangNachMitarbeiter is not a function`) | vert 7/7 |
| `src/modules/chat` (22 fichiers) | — | vert 266/266 |
| `sim5-postfach-profile` + `n442` + `d2-lange-listen-rollen` | — | vert 68/68 |
| `eslint` sur les trois fichiers | — | 0 |

**Un rouge HÉRITÉ, qui n'est pas de ce lot** : `i18n.coverage` échoue sur les
cinq langues pour la clé `Fakten und Entscheidung`
(`unterkunft/components/UnterkunftEntscheidung.jsx` — le fichier d'un autre
lot). Mesuré sur la tête de départ AVANT toute écriture de ma part : même
échec, même clé (13 395 clés là-bas, 13 396 ici — la mienne, ajoutée dans les
cinq langues). Je n'ai pas touché au fichier d'un autre lot.

## ④ L'écran joué — et pourquoi PAS au staging

**La mesure au staging est SANS MESURE, et voici son motif exact.** La porte de
campagne a été jouée deux fois depuis ce cloud, sur la **copie figée du paquet
en ligne** (`kopie.mjs herunterladen`, entrée `index-DN4XwdMs.js`, servie sur
`http://lauf4.staging.localhost:4609`), avec `p-rolle-master` puis
`p-rolle-lohn` :

> la connexion part, l'app DÉMARRE (elle lit `profiles`, `app_state`,
> `plan_wochen`, `rpc/plan_woche_lesen`), puis elle appelle elle-même
> `POST /auth/v1/logout` et l'écran de connexion revient — sans bandeau
> d'erreur. 63 s, deux comptes, même symptôme.

Ce que j'ai écarté : la garde réseau (vérifiée, elle laisse passer
`/auth/v1/…` et les lectures), l'horloge (le poste et le serveur de la base
s'accordent à la seconde), la sortie réseau (la base répond 401 en direct,
donc elle est joignable). **C'est du code d'AVANT ce lot** — la copie figée est
le paquet en ligne — donc ce n'est pas mon lot, et je ne l'ai pas maquillé en
vert. Il vaut d'être su de la coordination : aucun lot ne pourra jouer un
écran au staging depuis ce cloud tant qu'il tient.

**Ce que j'ai joué à la place**, avec l'instrument
`oeil-posteingang-par-mitarbeiter.mjs` (ici même, rejouable) : l'app réelle
servie par son serveur de développement, ouverte par le harnais de recette
(`?dev=dispo`, profil Administrator choisi à l'écran de la maison), le courrier
posé par la porte de l'app (`sSet` de `lib/storage.js`, le module que l'app
elle-même utilise, en mode démonstration : magasin `MEM`, aucun réseau, aucune
base touchée, rien ne survit à la page). Scène identique aux deux phases :
3 hommes, 5 fils, 4 Abteilungen, 1 affaire classée.

| capture | ce qu'elle montre |
|---|---|
| `posteingang-avant.png` | le code d'avant : le filtre par Abteilung seul, **aucun sélecteur d'homme**, Dorian deux fois dans la liste sans rien qui les rassemble |
| `posteingang-apres.png` | le même écran, la même scène : la ligne `MITARBEITER` est là, « Alle Mitarbeiter » |
| `posteingang-apres-un-mitarbeiter.png` | **sa boîte à lui** : « M01 Dorian Hellmann (2) » choisi par la porte de la maison (`waehlen`), 4 lignes → 2, ses deux Abteilungen, et le compte d'archive qui suit la vue |

Relevé des deux passes, à l'identique sauf l'axe neuf : 5 fils posés, 4 lignes
ouvertes à l'écran, filtre d'Abteilung visible, **0 erreur de page**.
