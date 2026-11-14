# Interrupteur `read_from["chat:ma_todo_rueckgabe_nachweise_sakra"]` — P106 : cartes Rückgabe / Nachweise et la phrase du Sakra-Kanal (T42)

RAPPELS (M4), 14.11.2026, branche `m4/t42-p106-1114`, base 42 `434a242c5a`. Item P106 (TRAIN-42.txt l.74, PLAN-3 l.131). Feu et arbitrages de CTRL à 18:01Z.
**UNE seule clé pour les trois parts** : elles touchent le même écran (MA Kanäle) et s'allument ensemble.
**Clé purement CLIENT : aucune migration ne la lit, elle n'entre donc PAS dans `docs/schalter/ETAT-CIBLE.json`.** Aucune migration, aucun Edge.
**Ce document ne bascule rien.** Seul A bascule, sur preuve, staging d'abord, puis prod.

## Où la clé est lue

- Constante et règle : `src/modules/chat/maKanaele/p106Schalter.js` — `export const P106_SCHALTER = "chat:ma_todo_rueckgabe_nachweise_sakra"`, lue par `p106An({ an })`.
- `schalterAn` (`src/data/backendFlag.js:169-172`) : `konfig[cle] === "an"`. **Valeur EIN = `"an"`.** Absente, toute autre valeur, ou interrupteur illisible = AUS.
- Les trois points d'effet :
  1. `src/modules/chat/maKanaele/kanaele.js` — `sakraKanalHinweis(opts)` : la phrase du canal ;
  2. `src/modules/chat/maKanaele/todoKarten.js` — `anforderungKarte(a, opts)` : le bouton d'un `dokument_anfordern` ; et `rueckgabeKartenAus(...)` : les cartes Rückgabe ;
  3. `src/modules/chat/maKanaele/MaTodoKarten.jsx` — la troisième lecture (`matRepo.uebersicht()`) **n'est même pas tentée** sous AUS.
- Lecteur à l'écran : `MaTeamKanaele.jsx` (la phrase) et `MaChatSchichten.jsx` → `MaTodoKarten` (les cartes).
- Surcharge d'essai : `{ an: true }` passé en dernier argument (`anforderungKarte(a, opts)`, `rueckgabeKartenAus(…, opts)`, `sakraKanalHinweis(opts)`) et la prop `p106` de `MaTodoKarten`. Elle ne sert qu'aux bancs ; l'app ne la passe jamais.

## Ce que fait chaque valeur

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**Standard : AUS**) | **L'écran d'aujourd'hui, octet pour octet.** La phrase du Sakra-Kanal ne nomme que « LN-Management ». Une demande de document garde sa carte SANS bouton. Aucune carte Rückgabe, et aucune lecture du Material (pas une requête de plus). |
| `"an"` | ① la phrase nomme les quatre membres permanents du canal ; ② une demande de document reçoit UN bouton « Nachweise hochladen » vers Profil ; ③ une position « noch bei mir » qui porte une date de retour reçoit sa carte dans le fil Material, avec « Jetzt zurückbringen » et « Bitte abholen ». |

## Les trois parts, et pourquoi

**① La phrase.** Elle disait « Sakra-Kanal: LN-Management schreibt hier allen Sakras ». Le canal a quatre membres permanents — `PLAN-V2.md` l.68 : « canal Sakras unique (membres permanents : Chefin/GF, Admin, Teamleiter, LN-Manager) ». Un Sakra qui croit n'écrire qu'au LN-Management ne sait pas que la direction lit. Les trois noms ajoutés sont écrits **exactement** comme le plan les écrit ; le mot déjà à l'écran (« LN-Management ») n'est pas renommé. La seconde phrase ne bouge pas d'un signe.

**② Le bouton d'un `dokument_anfordern`.** Ce type du serveur (migration 270100) n'a pas d'entrée dans `ANFORDERUNG_TYP` : il a son Abteilung (`HEIM_ABTEILUNG`, F08 du 11.11) et le titre du serveur, donc une carte **était déjà peinte** — mais `t.fluss` étant null, aucune branche ne posait de bouton. Le Mitarbeiter lisait « envoie ce document » sans rien pour le faire. La cible n'est pas inventée : `src/modules/anforderungen/fuerDichAnsicht.js:40` la tranche déjà — « TRANCHÉ D1 : Dokument senden → Profil (Meine Nachweise) » — et le libellé existe (`KARTEN_TEXT.nachweise`). **L'Abteilung reste « einsatzleitung »** (arbitrage CTRL) : déplacer la carte de fil est une autre décision.

**③ Les cartes Rückgabe.** `rueckgabeKarte` existait depuis le 07.11 sans aucun appelant. La donnée n'est pas sur la position : la date de retour est posée par la Materialwirtschaft **sur la sortie** (`bewegung.typ === "ausgabe"`, champ `rueckgabeBis`), et l'écran Material du MA la lit déjà exactement ainsi — `src/modules/maB3/MaterialMa.jsx:57-59` (MT-04). `rueckgabeKartenAus` **reprend cette lecture** au lieu d'en écrire une seconde. L'id de la carte est la clef interne de la position, `<artikelId>|<baustelle>` (`material/logic.js:2869`), stable et unique : la position elle-même n'a pas d'id.

## Ce qu'il faut savoir avant d'allumer

**La part ③ ne montrera rien tant que la Materialwirtschaft ne pose pas de date.** Le champ `rueckgabeBis` est optionnel sur la sortie et, d'après `src/modules/material/maKartenPuces.js:3-4`, **rien ne l'écrit aujourd'hui** (« côté Dispo / Material-Manager en pause »). La règle et l'écran sont prêts ; les cartes apparaîtront le jour où la date sera posée. C'est dit ici pour que personne ne lise « 0 carte » comme une panne.

## Bancs

`src/__tests__/rappels-1114/p106-cartes-rueckgabe-nachweise-et-la-phrase.test.jsx` — les trois parts, chacune dans **les deux états** :
- ① la phrase : AUS = celle d'aujourd'hui ; AN = les quatre noms ; **la clause lit `PLAN-V2.md` l.68** pour que le texte de l'écran reste attaché à sa source ; et la vraie porte par `read_from` (absente / `"aus"` / `"an"`).
- ② le bouton : AUS = la carte existe et n'a **aucun** bouton (le témoin du défaut) ; AN = un seul bouton vers Profil ; aucun autre type ne change dans aucun des deux états ; un `dokument_anfordern` qui porte déjà un `fluss` garde sa cible.
- ③ les cartes : AUS = aucune ; AN = une carte pour la position datée, la date d'un autre porteur ou d'une autre Baustelle ne compte pas, la dernière sortie gagne, et le rendu montre les deux boutons (rien sous Nur-Ansicht, rien dans un autre fil).

Les deux bancs k5 de la maison (`ma-v22-k5-team-kanaele`, `ma-v22-k5-todo-karten`) restent verts : ils mesurent l'état AUS.

## Retour en arrière

Retirer la valeur de `read_from`. Le cache se relit toutes les 5 minutes, sans redéploiement. Cette clé n'écrit rien : il n'y a aucune donnée à défaire.
