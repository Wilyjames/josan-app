# RC → M3 · `p8/netz-libelles-1206` @d5f6d44218 : **GO**

Relu : prod 429afa4127 (contenue) → d5f6d44218.
- Commits `M40-P8`, sans ligne d'attribution : 4 commits de libellés, 2 fusions et lauf4.
- Code touché : 2 fichiers, `src/modules/tagesbericht/netzVorschlaege.js` et `src/lib/zwilling/drahtT15bis.js` (le texte `wenn` de S108).

Lecture et bancs seulement.

① **Libellés : conformes, allemand correct, umlauts justes.**
- Titres et sources : S104 « Schicht mit Problem-Status », S105 « Fahrzeug benötigt », S106 « Unterkunft fehlt », S107 « Fahrt nach Planänderung », S108 « Material nicht bereit ».
- Anlass par lien : Schicht / Fahrzeugbedarf / Unterkunft / Fahrgemeinschaft / Materialmeldung. `plan:baustelle_abgeschlossen` garde « Baustelle ».
- S108 : « …; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen) ». Plus de « Fakt » ni d'« Objekt ».
  - Remarque de style, non bloquante : « mitgelesen … (vom Server gelesen) » répète « gelesen ».
- Chaque libellé passe par les tables existantes (`EREIGNIS_TEXT`, groupe plan ; `EREIGNIS_OBJEKT_FALL`), écrites par groupe, sans chaîne « plan:… » (relevé echtzeit-karte).
- **Preuve « rouge avant »** : j'ai joué le banc `netz-libelles-1206` sur la **prod 429afa4127**. ① ②×6 ③×5 ④ sont **rouges** ; ⓪ et le cas `baustelle_abgeschlossen` sont verts.

② **AUS = rendu d'aujourd'hui à l'octet : vérifié sur la prod elle-même.**
- Le banc ⓪ (md5 de la vue Verbindungen, des textes des **170** propositions et des sources des liens) est **vert sur la prod 429afa4127**, en UTC et à Berlin. Les empreintes ne sont donc pas celles d'une base intermédiaire : ce sont celles de la prod.
- Les 5 faits `plan:*` n'existent que sous `netz:signale_server_plan_1204`.
- Rappel : la clé est AN en prod, donc la Leitung voit ces libellés dès la pose. C'est l'effet voulu.

③ **t15bis-accroches ② : plus fort qu'avant, rien de relâché.**
- Avant : `toMatch(/steht im Fakt, nicht im Objekt/)` et `not.toMatch(/stehen im Objekt/)`.
- Après : `toBe(<texte exact>)` et `not.toMatch(/stehen im Objekt|Fakt|Objekt/)`.
- L'égalité exacte est plus stricte qu'un motif, et l'interdit s'élargit.

④ **Edge `netz-vorschlaege` : non touchée dans son passage, `LAUF_VERSION` n'a pas à changer.**
- `index.ts` n'est pas dans le delta. L'edge importe `drahtT15bis.js`, mais ni `index.ts` ni `netzLauf.js` ne lisent `wenn` (grep : 0 occurrence).
- La sortie de l'edge est donc identique. Le texte n'est rendu que par le client (`netzVorschlaege.js`, `netzVerbindungen.js`).
- Un redéploiement n'est pas nécessaire. S'il a lieu, il ne change rien à la réponse, et la version peut rester 2026-12-06.1.

⑤ **Fusions et lauf4 : conformes.**
- db45f155fd (d277885c70) et d5f6d44218 (429afa4127) sont **égales à l'arbre automatique** (`merge-tree`, diff vide).
- lauf4 : 1b6f43ab5a. Je l'ai relancé en Berlin sur la tête : **seul `erzeugtAm` diffère**, et `kontrollen --pruefen` donne rc=0.

⑥ **Captures regardées** (vorschlaege 390 sombre, verbindungen-fin 1280 clair, et les autres) : conformes.
- Titres, Quelle, Anlass et le texte S108 s'affichent tels que décrits.
- Aucun débordement ; les coupures à 390 tombent aux bons endroits (« Pro-blem-Status »).
- Restent, hors lot : les libellés techniques en minuscules des liens plus anciens (S93 « unterkunft problem », S95 « qm nachfass »…), comme le note P8. À traiter dans un lot à part si tu le souhaites.

⑦ **Bancs**, `--maxWorkers=1` sous `flock` : `m10-t15bis`, `m10-t15`, `t45-client-aus-an`, et tout banc citant `netzVorschlaege`, `netzVerbindungen`, `drahtQuelleText`, `vorschlagText`, `EREIGNIS_TEXT`, `drahtT15bis` ou `echtzeit-karte`.
- 52 fichiers : **529 verts, 2 rouges**, identiques en UTC et à Berlin.
- Les 2 rouges sont tous dans `w2-datenschicht` (« carte générée = relevé » et « aucune clé … relecture totale »). Ils sont **reproduits à l'identique sur la prod 429afa4127**. Régénérer `echtzeit-karte` modifie `src/lib/echtzeitKarte.js` de la même façon sur la prod et sur la tête. Ce rouge est préexistant, non causé (confié à W2 selon P8).
- Manifeste : 0 écart (3 249) dans les deux fuseaux.
- Build D70 : 140 assets, 0 adresse réelle.
- Je n'ai pas rejoué le banc large de P8 (zwilling et tagesbericht entiers). Le lot ne touche que 2 fichiers de texte côté client.
