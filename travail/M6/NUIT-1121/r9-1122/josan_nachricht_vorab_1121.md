# R9 · josan:nachricht_vorab_1121 — « le destinataire est montré avant le oui » — staging seul, 22.11.2026

**Verdict : OUI**

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (`josan.handeln` = `"ein"`).
- Build servi : bc4cd2320d (staging). Compte : r9-el-1122 (Einsatzleitung), 1280 px, écran « Josan-Assistent ».
- Garde réseau : une cloche ne part que si son contenu vise une fiche R9 et aucune autre personne ; sinon elle est coupée. Toute autre écriture qui parle de notif/nachricht est coupée.

## Ce qui a été joué
| Ordre | Destinataire |
|---|---|
| « Schick eine Nachricht » | aucun |
| « Schick Niemand Hier eine Nachricht » (AN seulement) | nom inconnu |
| « Schick <fiche R9> eine Nachricht: R9 Test 1122 » | fiche R9 connue |

## AUS vs AN
| | AUS | AN |
|---|---|---|
| Sans destinataire | Pas de brouillon, aucun destinataire montré, bouton **Ja** présent. Après le Ja : « Nicht vollständig ausgeführt … Ohne Personalkennung lässt sich niemand benachrichtigen. » 0 cloche. | « **Entwurf — so nicht möglich** », ligne « Betreff », contrôle « **Empfänger unbekannt: niemand bekäme die Nachricht.** » (`empfaenger: verweigert`), **pas de Ja**. 0 cloche. |
| Nom inconnu | (non joué en AUS : même chemin que sans destinataire) | Même chose : « Empfänger unbekannt … », pas de Ja, 0 cloche. |
| Fiche R9 connue | Pas de brouillon, destinataire **non montré**, Ja présent. Après le Ja : « Ausgeführt », 1 cloche vers la fiche R9. | « Entwurf — wartet auf dein Ja », ligne « **An <fiche R9>** », « Betreff », contrôle « **Empfänger gefunden.** » (`empfaenger: ok`), Ja présent. Après le Ja : « Ausgeführt », 1 cloche vers la fiche R9. Aucune étape « Danach » ajoutée. |

## Écritures relues en base
- Messages vers la fiche R9 (`public.notifications`, `an = ma:<fiche R9>`) : 10 avant → 11 après le Ja AUS (15:46:30Z, typ `mitteilung`) → 12 après le Ja AN (15:48:20Z, typ `mitteilung`). Les deux visent la seule fiche R9.
- Garde : 2 cloches au total, toutes deux vers la fiche R9, 0 vers une autre personne, 0 coupée faute de cible R9. Sans destinataire / nom inconnu : 0 cloche dans les deux modes.
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 exception.

## Limites
- Ma garde large a aussi coupé des requêtes sans danger dont le texte contenait « Nachricht » (`smart_konto_schreiben`, le journal de l'assistant du compte de test, et deux lectures `kv_*_lesen`). Cela n'a pas changé le brouillon ni l'envoi, mais le journal de l'assistant de ce compte n'a pas tout reçu.
- Les deux messages de test (« R9 Test 1122 ») restent sur la fiche R9 ; je n'ai pas cliqué « Rückgängig » (cela propose un 2e message).
- Fichiers : `vorab/assi.cjs`, `vorab/out-n-*.json`, captures `vorab/shots/n-*.png` (dans ce dossier).
