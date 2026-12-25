# josan:antwort_ruhig_1225 — l'endroit où Wily répond, refait (compte 4, MAQUETTE, 25.12.2026)

**Clé** : `read_from["josan:antwort_ruhig_1225"] = "an"` — **AUS par défaut**. Lue par `src/modules/assistent/antwortRuhig/schalter.js`.
**Profils** : ceux du bureau, sur la page de Wily (avec ou sans `josan:wily_plattform_1224`), dans sa fenêtre sur les autres écrans et dans « Frage an Wily » de la Disposition. L'app du Mitarbeiter (« Frag Wily » dans Team) ne change pas.
**Retour / Rückweg** : clé absente ou ≠ "an" → la réponse d'hier. SQL : `update public.app_config set value = value - 'josan:antwort_ruhig_1225' where key = 'read_from';`

## L'ordre du Chef
- 25.12.2026 : « c'est une catastrophe l'endroit où Wily donne ses réponses, une véritable catastrophe ».

## AN
1. Une colonne de 720 px au plus, au milieu. La question à droite, la réponse à gauche 12 px dessous, 28 px entre deux échanges.
2. Une réponse est un bloc : le « W », la phrase, puis une ligne par chose (nom, puis ses informations en colonnes), puis UNE rangée : ce qu'on peut faire, et de petites icônes (vorlesen, kopieren, Quelle, hilfreich, nicht hilfreich) avec leur nom au survol.
3. « Verstanden · Gemeint … », la source, « Warum? » et « Zur Quelle » sont derrière l'icône « Quelle ». Si Wily a supposé quelque chose, une phrase le dit : « Ich habe „…“ verstanden. Ändern » ; « Ändern » remet la phrase dans le champ.
4. L'heure : très petite, au bout de la rangée.
5. Trois exemples au plus, juste au-dessus du champ ; ils partent dès la première question.
6. Le champ reste au pied de l'écran, à la largeur de la colonne.

Tant que la clé est allumée, `josan:antwort_premium_1213` et `josan:antwort_breit_1213` ne s'appliquent pas à ces réponses (plus de grands chiffres, plus de deux colonnes).
Mêmes données, mêmes gestes, mêmes droits : rien n'est écrit de plus. « Kopieren » met le texte de la réponse dans le presse-papiers de l'appareil.

**Empfehlung: an** (ordre du Chef, 25.12.2026).

Banc : `src/modules/assistent/__tests__/antwort-ruhig-1225.test.jsx`.
