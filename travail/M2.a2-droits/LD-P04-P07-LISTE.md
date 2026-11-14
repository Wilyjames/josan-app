# LD P04–P07 : fichiers et lignes sur le candidat e0744362ca (essai à sec, rien d'écrit)

Méthode : fusion à trois voies, fichier par fichier (base = merge-base(candidat, source), nous = candidat, eux = source).
Hors de mes branches : migrations, supabase/baseline et w4-reihenfolge (A.mig).
Aucun fichier à jeton. KS-05 a touché src/lib/rechteKatalog.js (l.281 schalterKarte, fzteam, josan_ki, e18_01) ; LD n'y touche pas.

## P04 · m4/t40-ld-P04-1114 (source 11e86fb780) : 0 conflit
- src/lib/kvEigen.js:26 REMPLACÉE (1 ligne) : + "state:lohnfreigabe" dans la liste des clés projetées.
- src/__tests__/droits-fuites/_basis.js:51 REMPLACÉE (insert role_permissions).
- src/__tests__/lot-c/_lotc-welt.js : 1 ligne AJOUTÉE après l.216 (W["state:lohnfreigabe"]).
- src/lib/__tests__/w4-kv-eigen-adapter.test.js:227 et :229 REMPLACÉES (+ 20261113433000 dans la liste des migrations semeuses).
- src/__tests__/w4/rollen-16-pglite.test.js:321-322 REMPLACÉES : RETIRE "qm:lohn state:lohnfreigabe" et "qm:lohnmonat state:lohnfreigabe" de A12_KV, parce que la clé devient projetée (433000).
  ⚠ C'est une attente retirée d'un banc existant : j'ai besoin d'un OUI écrit du coordinateur avant de l'écrire. Le nouveau comportement est tenu par le banc ld7v2.
- NEUF : src/modules/lohn/__tests__/mineurs/ld7v2-lohnfreigabe-brutto-recht-pglite.test.js (102 l.).

## P05 · m4/t40-ld-P05-1114 (source 7c8cb15515) : 0 conflit
- NEUF : src/__tests__/m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js (164 l.).
- La fiche docs/schalter/verlauf-austritt-satz-maske.md et ETAT-CIBLE.json sont dans la source : à confirmer s'ils viennent chez moi ou chez A.mig.

## P06 · m4/t40-ld-P06-1114 (source 2f371a28de)
- NEUF : src/__tests__/m2-zero-lohn-srv/b3-abschluss-journal-ein-pglite.test.js (177 l.).
- _lohn-srv-basis.js et les bancs b, c, e sont déjà au candidat, identiques à la source : rien à écrire.
- a-abzuege-und-rejeu-mois-clos-pglite.test.js : la version du candidat est PLUS RÉCENTE que la source (b082516fac et b7966a8081, interrupteurs 429940/429941). Je garde le candidat et n'écris rien (la fusion à trois voies donnait 2 conflits, réglés en gardant le candidat).
- Fiche docs/schalter/lohn-abschluss-journal-nur-anfuegen.md : même question que P05.

## P07 · m4/t40-ld-P07-1114 (source a000822ffa) : 0 conflit
- NEUF : src/__tests__/zero-preuve-ein-1111/dispo-welt-keine-stundenfeder.test.js (162 l.), ma-welt-dispo-konto-pglite.test.js (321 l.), stunden-rollen-matrix-pglite.test.js (291 l.).
- Ces bancs citent 433300 (renuméroté) : j'aligne les numéros sur le commit de A.mig.

## Besoins
1. gel 39 = <commit>.
2. Les commits de A.mig pour 433000, 432360, 429943 et 433300 : les bancs en dépendent.
3. OUI écrit pour l'attente retirée de rollen-16:321-322 (P04).
4. Les fiches docs/schalter de P05 et P06 : chez moi ou chez A.mig ?
