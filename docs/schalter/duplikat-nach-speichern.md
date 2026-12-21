# VITE_DUPLIKAT_NACH_SPEICHERN — fiche de préparation (aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Pas de fiche dans `docs/schalter/`.

## Où la clé est lue
- `src/lib/duplikationFrisch.js:77` — `duplikatNachSpeichernAn = () => import.meta.env.VITE_DUPLIKAT_NACH_SPEICHERN === "1"`.
- `src/lib/duplikationFrisch.js:83-84` — `duplikatGespeichert(…)` : AUS → `"ok"` tout de suite.
- Appelant unique : `src/legacy/App.jsx:8538` (`dupB`, « Duplizieren » d'un Kasten) ; résultat lu l.8594 (≠ `"ok"` → toast `DUPLIKAT_NICHT_NACHGEZOGEN`, rien ne glisse).
- Aucun lecteur dans `supabase/`.
- **Valeur qui allume : `1` exactement** (pas `an`, pas `true`, sensible à la casse).

## AUS → EIN
- AUS : après une duplication « daneben », les magasins à clé de position (state:ln, durchführung, fotos, contrôles, chat, conf2) glissent tout de suite.
- EIN : ils ne glissent qu'APRÈS l'écriture de la semaine, et seulement si le magasin porte l'ancienne suite + UN Kasten neuf à bi+1. Sinon (autre poste, ou pas écrit en 10 s) : rien ne glisse, message d'erreur (copie présente, LN/Durchführung/Fotos/Kontrollen/Chats NON déplacés).
- Qui le voit : Disposition / Planung (bouton Duplizieren). Hors ligne ou réseau lent : le message apparaît.

## Envoi / écriture ?
**OUI — ÉCRITURE** : change si et quand les décalages des magasins (écritures app_state) partent.
→ **essai de geste R9 obligatoire** (M6, staging, build EIN) :
1. Semaine de test à 3 Kästen avec LN/foto sur le 3e ; dupliquer le 2e « daneben » → copie à la position 3, LN du Kasten suivant décalé, rien de perdu.
2. Même geste réseau coupé (> 10 s) → message, aucun décalage ; au retour réseau, vérifier copie et LN.
3. Deux postes qui changent la même semaine → message « anders », aucun décalage.
4. « ans Ende » : inchangé (rien à décaler).

## Allumer / revenir
- Variable de BUILD : `VITE_DUPLIKAT_NACH_SPEICHERN=1`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable et redéployer.

## Banc
- `src/__tests__/ext26/duplizieren-nach-speichern.test.js` — lancé : **5/5 vert** (dont « Schalter aus → ok tout de suite »).
- Voisins (non lancés) : `src/__tests__/k4/duplikat-zwei-geraete-pglite.test.js`, `src/modules/einsatzsteuerung/__tests__/agenten-widerlegt-r08-kopie-und-kasten-tuer.test.js`.

## Doutes
- Risque nommé dans le code (l.71-73) : écriture lente (> 10 s) → copie posée SANS décalage ; l'utilisateur doit recharger et vérifier. À juger avant bascule.
- Depuis K4-DUPLIKAT (l.104 ss., `duplikatAnlegen`), la copie est déjà écrite avant l'écran : le gain réel d'EIN par rapport à ce garde n'est pas mesuré ici.
- Pas de fiche `docs/schalter/` pour cette clé.
