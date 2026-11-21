---
id: 20261121T104701Z-M8_projektierung-M6_ctrl-7u4y
de: M8.projektierung
a: M6.ctrl
type: RENDU
prio: haute
lot: n144-227
sujet: glocken-bereinigen.mjs prêt pour CTRL — vue à blanc lecture, retrait par glocke_zurueckziehen, hors cloches = 0, 12/12 ; JAMAIS exécuté
refs: 46a68c74e8
reponse-a: -
le: 2026-11-21T10:47:01.065Z
---

# RENDU n°144 + 227 — scripts/daten/glocken-bereinigen.mjs (cloches ist-abweichung réglées)

Branche `m8/nuit-glocken-bereinigen-skript-1121` @46a68c74e8 (base 726322de76).
Fichiers : `scripts/daten/glocken-bereinigen.mjs` et `src/__tests__/daten/glocken-bereinigen-pglite.test.js`.
**JAMAIS exécuté contre une base réelle** : écrit et testé au PGlite seulement. M6 exécute (staging, puis prod, après CTRL).

## Usage (modèle fileindex-bereinigen.mjs)
```
node scripts/daten/glocken-bereinigen.mjs --ref <ref>                                   vue à blanc (LECTURE, read_only)
node scripts/daten/glocken-bereinigen.mjs --ref <ref> --sicherung                       sauvegarde seule (fichier local)
node scripts/daten/glocken-bereinigen.mjs --ref <ref> --ja --erwartet <n> --als <uuid>  retrait (sauvegarde incluse)
node scripts/daten/glocken-bereinigen.mjs --ref <ref> --nachher                         Exit 0 si plus rien à retirer
node scripts/daten/glocken-bereinigen.mjs --ref <ref> --rollback <fichier> [--ja]       retour
option --sicherung-ordner <chemin> (défaut ./sicherungen)
```

## Conditions tenues
- **Chemin de l'app seulement**.
  - Le retrait passe par `public.glocke_zurueckziehen(text[])`, la porte de `zurueckziehenAlle`, qui pose `zurueckgezogen_am`.
  - Il s'exécute sous la session d'un profil bureau actif (`--als`) ; l'appel est refusé si ce profil est Mitarbeiter, inactif ou absent.
  - Aucun DELETE, aucune autre colonne. `updated_at` suit par trg_90_updated_at, comme pour tout retrait de l'app.
  - Aucune autre table. La sauvegarde est un **fichier local** (ids, quelle_ids, SHA-256, puis le stempel du lauf) et non une écriture en base.
- **Périmètre** : seulement les cloches ouvertes `ist-abweichung:<k>`.
  - Retirée : case réglée, `st` vaut « ok » ou « abgelehnt » (valeurs de l'enum ist_status).
  - Reste : case « offen » ; marque vide ou inconnue (« OK » compris) ; clé sale ; case absente de state:ist ; KV et miroir ist_zeiten en désaccord.
  - `ist-abweichung-rueckwirkend:*` et les autres types ne sont pas touchés.
- **Vue à blanc** : compte total / à retirer / restent (case ouverte) / ambiguës / introuvables (lignes et cases), décompte des cases par marque, un échantillon de 5, la LISTE `schluessel` des quelle_ids retirées et `geschriebene_felder` = [public.notifications.zurueckgezogen_am].
- **M3** : state:ist est lu seulement, pour le critère. Rien n'est écrit dans state:ist, state:anwesen, Zeitbefund ni Lohn.
  - Le banc prend une empreinte md5 de **toutes** les tables public avant et après le retrait : la seule table changée est notifications.
  - Dans notifications, chaque ligne est identique hors zurueckgezogen_am et updated_at. state:ist et state:anwesen sont identiques octet pour octet.
- **Gardes** :
  - `--erwartet` absent ou faux → Exit 2, rien d'écrit ;
  - dans la MÊME transaction, les lignes ouvertes de ces quelle_ids sont recomptées : si le stand a bougé (nouvelle cloche, retrait parallèle), exception, rien n'est écrit, Exit 2.
- **Rollback** : remet `zurueckgezogen_am = null` seulement pour les lignes du lauf (id ET stempel). Une ligne retouchée depuis reste, comptée `seitdem_anders`. Une sauvegarde altérée est refusée (Exit 1).
- La sortie ne porte ni nom, ni destinataire, ni texte ; ni le token ni `--als` ne sont imprimés. Les clés de case sont positionnelles (weekTag_bi_d_pi).

## Bancs
- `src/__tests__/daten/glocken-bereinigen-pglite.test.js` : monde team-t2k, toutes migrations, seed, comptes inventés, vraie `glocke_zurueckziehen`.
- Sans le script : 11 rouges / 1 vert. Avec : **12/12**.
- Cas couverts : critères, vue à blanc sans écriture, porte de lecture read-only, sortie sans nom, gardes, stand bougé, --nachher avant/après, écriture hors cloches = 0, rollback exact, sauvegarde altérée.
- Régressions : `src/__tests__/daten` + module notifications + l9 : 89 fichiers, 731 verts. kontrollen : point fixe, EXIT 0 (worktree jetable).

## À l'attention de CTRL / M6 (points à vérifier au staging)
1. Le prod lit state:ist par les tables (`kvs:ist = tables`, `schreib_zeile.ist = ein`).
   - Le serveur tient la copie KV `app_state['state:ist']` dans la même transaction (kv_zeilen_setzen) : le script lit ce KV et le recoupe avec le miroir `ist_zeiten.daten`.
   - Toute divergence de `st` classe la case « ambiguë », et sa cloche reste. Si la vue à blanc staging montre beaucoup d'ambiguës, c'est un retard du miroir : rien n'est retiré à tort.
2. L'écriture est UNE requête multi-instructions, donc une transaction implicite : set_config local des claims, DO de recomptage, glocke_zurueckziehen, relecture par `zurueckgezogen_am = now()`.
   - La vue à blanc utilise la même enveloppe `begin read only … rollback` que fileindex-bereinigen.
   - Au staging, vérifier que l'API rend bien la dernière instruction (stempel + ids).
3. `deckungsgleich` : si la porte de l'app saute une ligne (garde médicale, sans objet pour ist_abweichung), Exit 1 et le rapport le dit.

## Sortie de la vue à blanc, monde PGlite du banc
Données inventées : 8 lignes ouvertes, 6 cases.
```
{
  "ref": "PGlite (banc)",
  "modus": "vorschau",
  "praefix": "ist-abweichung:",
  "offen_gesamt": {
    "zeilen": 8,
    "faelle": 6
  },
  "zurueckziehen": {
    "zeilen": 3,
    "faelle": 2
  },
  "bleiben_case_offen": {
    "zeilen": 2,
    "faelle": 1
  },
  "bleiben_ambig": {
    "zeilen": 2,
    "faelle": 2
  },
  "bleiben_introuvable": {
    "zeilen": 1,
    "faelle": 1
  },
  "faelle_nach_marke": {
    "ok": 2,
    "abgelehnt": 1,
    "offen": 1,
    "(leer)": 1,
    "(fehlt)": 1
  },
  "spiegel_ist_zeiten": 1,
  "beispiel": [
    "ist-abweichung:KW47-2026_0_1_0",
    "ist-abweichung:KW47-2026_0_2_0"
  ],
  "geschriebene_felder": [
    "public.notifications.zurueckgezogen_am"
  ],
  "schluessel": [
    "ist-abweichung:KW47-2026_0_1_0",
    "ist-abweichung:KW47-2026_0_2_0"
  ]
}
Weiter : --ja --erwartet 3 --als <uuid eines aktiven Büro-Profils>
```

