# CAPSULE — reprise immediate

phase  : P1 (TESTS 1..100)
cursor : **TEST 34 — CONTROLE, REFUS ET ESCALADE** (jouable)
note   : TEST 35 a ete entame par un tick parallele — l ordre est STRICT,
         on revient au 34 puis on reprend le 35 (2 clauses sur 4 jouees)
nextN  : **n211**
profil de travail : **Administrator** (rendu comme trouve, I3)

> La capsule dit OU REPRENDRE, pas ce qui s est passe.
> L histoire est dans `docs/TEST-ULTIME/SZENARIEN.md` (ledger A), et lui seul.
> Plafond 40 lignes.

## ETAT — TEST 34 en cours, 3 clauses sur 5

ACCEPTE : PASS-JOUE (Zeitraum accepte, `ln_zeitraum_akzeptiert` au journal).
REFUSE AVEC MOTIF : PASS-JOUE — motif obligatoire, champ vide au depart, et
la notification part DANS LA LANGUE du destinataire (turc mesure) avec le
motif libre garde mot pour mot.
n209 (verrou muet) et n210-journal : corriges, deployes/a deployer.

## ▶ REPRENDRE ICI

1. **Deployer + re-mesurer n210** : le helper `lnLog` journalise les QUATRE
   chemins de la table hebdo (`setStatus`, `pruefen`, `ablehnen`,
   `waErhalten`). Verifier une ligne `ln_abgelehnt` dans `state:eventlog`
   apres un refus joue a l ecran.
2. **n210 RESTE OUVERT sur son autre moitie** : `anzahlAblehnungen` n est
   toujours pas ecrit par la vue v1 -> l ESCALADE (seuil
   `LN_ESKALATION_SCHWELLE`) est inatteignable depuis cet ecran. Le journal
   est repare, le seuil non.
3. **Clauses restantes du TEST 34** : `corrige` · `re-soumis` (re-deposer via
   File+DataTransfer, le LN de KW 53 est `abgelehnt`), puis `escalade` —
   bloquee par le point 2.
4. **n208 toujours non converti** : la table `Klassisch` reclame un Nachweis
   pour le mercredi STORNIERT et pour le vendredi couvert par le n207.
   Meme racine que n210 : la vue v1 est un chemin parallele.

## ⚠ MA FAUTE DU TICK, a ne pas refaire

`git add -A` a emporte le travail a mi-course d un tick concurrent + un banc
ROUGE dans un commit cense ne porter que le ledger. Depot rouge sous mon nom.
**Stager des chemins EXPLICITES**, apres `git status --short`.

## P-* a nettoyer en fin de campagne (I4)

**LN deposes au TEST 33** : `P-TEST33-LN.png` (sur `P-TEST17-STORNO`, KW 34)
et `P-TEST33-LN-B.png` (sur `P-TEST22-JAHRESWECHSEL`, KW 53, couvre 2 jours).
`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53` · Fuehrerschein `P-TEST17-FS-0001` · `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 · marque « nicht
durchgefuehrt » 16.08 sur `T10-BAU-CONFIRM` · **Stellungnahmen
`P-TEST31-NOMMER` et `P-TEST31-BAUSTELLE`** (+ leurs cloches).
