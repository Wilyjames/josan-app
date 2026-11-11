# RAPPORT — a/rev-chat-1111 (poste M1.t-chat, module `src/modules/chat`)

Reprise de la branche de l'autre compte (Revue 08 — chat) au point d'arrêt @61524bbb84.
`a/mod-chat-1111` @3369674d20 y est déjà contenue (merge 0c630f6d5).

## 1. Fait avant la reprise (poussé, non refait)

| Commit | Sujet | Banc |
|---|---|---|
| mod-chat 1–6 | second « ok » visible ; coupe sans demi-emoji ; relecture ratée ne vide pas ; échecs dits à l'écran ; date allemande + minuit ; 2 erreurs eslint | `src/__tests__/mod-chat-1111/k1…k6` |
| rev-chat 1 (50fba4fc6) | F08 : carte Erinnerung / dokument_anfordern dans le chat MA | `f08-erinnerung-dokument-karte` |
| rev-chat 2–3 (898b2c4d2, b451a4334) | P005-01, P005-04 : Gesendet montre la question, jours ouvrés sans fériés | `p005-*` |
| rev-chat 4–6 | F20-H1/H2/H3 : « Alle » sur panne, garde audio, Dringend de groupe | `f20-h1…h3` |
| rev-chat 7 (889ab4e02) | D1 : équipe de nuit écrit après minuit | `d1-nachtschicht-bleibt-offen` |
| rev-chat 8 (4f8fd1cd5) | D2 : long fil sans perte au-delà de 300 messages | `d2-kein-verlust-ueber-300` |
| rev-chat 9 (2c3dedf4b) | D3 : Nebendaten suivent leur fil après duplication d'un Kasten (migration, interrupteur AUS) | `d3-*` |
| rev-chat 10 (bbbd8c088) | D4 : bande Gruppen, null = réponse du serveur | `d4-gruppen-null-ist-antwort` |
| rev-chat 11–14 | R1 Sprachnachricht quittée ; R2 retrait « Alle » dit son échec ; R3 groupe envoyé puis hors ligne ; R4 saisie Dispo non écrasée pendant l'envoi | `r1…r4` |
| rev-chat 15 (49c8580e5) | fautes hors module décrites : `src/__tests__/rev-chat-1111/HORS-PERIMETRE.md` | — |
| rev-chat 16 (80350c8c1) | P087-F3 : « Nachricht zu lang (höchstens 2000 Zeichen) » | `p087-alle-zu-lang` |
| rev-chat 17 (61524bbb8) | la migration D3 prend le numéro réservé 20261111208000 | — |

## 2. Fait à la reprise (11.11)

- Merge du train 29 `origin/coord/train-ecrans-5` @ac82d59cc → 7223d26d2. Un conflit, hors module mais dans le
  merge : `supabase/baseline/manifest-abweichungen.json`. Résolu = version du train (112000, 120000, 121000
  retirées de l'attente, car posées) + la seule entrée `20261111208000` du chat. Aucune autre ligne changée.
- Bancs rejoués après merge : verts (codes ci-dessous).

## 3. Migrations

- `supabase/migrations/20261111208000_chat_faeden_nebendaten_verschieben.sql` — NEUVE, NON posée. Numéro réservé
  (décision n° 17). Fonctions `chat_faeden_nebendaten_verschieben(p_paare jsonb)` et `chat_nebendaten_an()`.
  Interrupteur `chat_nebendaten` livré AUS : `docs/schalter/chat-nebendaten.md`. Le client tolère l'absence de la
  fonction (PGRST202/42883). C'est A qui pose.
- Plage du poste pour la suite : 20261111417800 à 20261111418199 (aucun numéro pris à ce jour).

## 4. Bancs (codes nus, après merge du train 29)

| Banc | Résultat | Code |
|---|---|---|
| `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 --maxWorkers=4` | 77 fichiers, 526 tests | 0 |
| `npx vitest run src/__tests__/mod-chat-1111 --maxWorkers=4` | 5 fichiers, 21 tests | 0 |
| `npx vitest run src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` | 1 fichier, 2 tests | 0 |
| `npx eslint src/modules/chat src/__tests__/rev-chat-1111` | — | 0 |

## 5. Fautes hors périmètre (pour leurs propriétaires)

Décrites dans `src/__tests__/rev-chat-1111/HORS-PERIMETRE.md` : H4 (`src/lib/komm12-ma-premium.css:196`, compte A),
F20-H1/H3 suite (`dispoteam/komm/KommTeam.jsx:577, :1184`), F20-H2 suite (`dispoteam/audio/aufnahme.js`),
P005-01 part antraege (`antraege/logic.js:957`, `App.jsx:22023, :22033`).

## 6. Revue en profondeur — lot 1 « collisions » (rev-chat 19–20)

Banc : `src/modules/chat/__tests__/rev2-k1-alle-und-gruppe-kollisionen.test.js` — rouge avant (8 sur 12 en échec,
commit WIP fcb662eb80), vert après (12/12).

| Faute | Où | Avant | Après |
|---|---|---|---|
| K1 | `components/AlleMitarbeiterKanal.jsx` (senden), `components/TeamGruppen.jsx` (GruppeFenster.senden) | ce que l'on tape pendant qu'un message part est effacé à son arrivée (`setTxt("")`) | `brouillonNachSenden` : on ne vide que ce qui est parti (déjà la règle du fil Schicht et du fil Dispo) |
| K2 | mêmes fichiers | un texte corrigé après un échec dont seule la réponse s'est perdue repart sous l'ancien id ; le serveur (`on conflict (id) do nothing`) garde l'ancien texte, l'écran vide la saisie : la correction disparaît sans un mot | l'id appartient à une rédaction (texte + citation / Bestätigung) : le même texte rejoue le même id (pas de doublon), un texte changé a un nouvel id |
| K3 | mêmes fichiers, aide `wiederLesen.js` | le fil ouvert n'est lu qu'à l'ouverture et après MON envoi : le message d'un collègue, ou le mien envoyé d'un deuxième appareil, n'arrive jamais | relecture toutes les 30 s (comme les réactions, Umfragen et Termine du module) et au retour sur l'onglet, jamais dans un onglet caché ; seule la dernière lecture lancée s'applique ; une panne garde le fil |

Lenteur (K3, Alle) : le tic de 30 s appelle `team_alle_lesen(p_seit = dernier ts lu)` et fusionne (`alleDeltaMischen`).
Quand rien n'est nouveau, il transmet 0 message au lieu du fil entier. Le retour sur l'onglet relit tout, pour les
retraits et les lus. Le fil de groupe se relit en entier : `team_gruppe_lesen` n'a pas de paramètre `seit`. Ça
demanderait une migration (M1.t-serveur), et ce n'est pas demandé tant que les fils restent courts.

Fichiers lus, sans faute trouvée ici : `hooks.js` (le fil Schicht a son canal `chat:<id>` et un repli 3 s),
`eigeneVorab.js`, `repository.js` (rejeu par `sende_schluessel` UNIQUE, Q31).
Le banc `maTeamB1/__tests__/team-gruppe-schreiben.test.jsx` fige la ligne
`await server.senden(id, entwurf.current, t, mitBest && darfBestaetigungVerlangen(g));`. Elle est gardée telle quelle.
CSS : aucune règle touchée dans ce lot, donc pas de nouvel écran 390/820/1440.

Bancs du lot (codes nus) :
- `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/mod-chat-1111 src/modules/maTeamB1 src/modules/maTeamB2 src/modules/dispoteam --maxWorkers=4` → 0 (217 fichiers, 1387 tests, 1 sauté)
- `npx eslint src/modules/chat src/__tests__/rev-chat-1111` → 0

Signalé (règle §7) : les commits 7223d26d2 et 164fb234c portent une ligne « Co-Authored-By » avec un nom de modèle.
Ils sont poussés, donc laissés tels quels (aucun force-push). Les commits suivants ne la portent plus.

## 7. Reste à faire

Lenteur des longs fils Schicht (pagination, mesure avant/après) ; file hors ligne rejouée deux fois et ordre des
messages côté `repository.js` (fil Schicht) ; points faibles Team 2, 8, 10 pour ce qui vit dans chat (1, 3 et 4
demandent une migration : M1.t-serveur) ; CSS 390/820/1440.

## 8. Merge du train 30 (11.11)

`origin/coord/train-ecrans-5` @7e8b6d789f fusionné (37fa7b71f9). Même conflit que la fois précédente, dans
`supabase/baseline/manifest-abweichungen.json` : résolu avec la version du train, plus l'entrée `20261111208000`
ajoutée à la fin de `ausstehend`. Aucune autre ligne changée.
Bancs après merge : `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/mod-chat-1111 src/modules/maTeamB1 src/modules/maTeamB2 src/modules/dispoteam src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js --maxWorkers=4` → 0 (221 fichiers, 1407 tests, 1 sauté) ; `npx eslint src/modules/chat src/__tests__/rev-chat-1111` → 0.

## 9. VERDICT de A (train 31) et merge de l'assemblage

A a exclu @164fb234c4 du train 31 : un bloc d'`AlleMitarbeiterKanal.jsx` entrait en conflit avec LOT M 5, déjà fondu.
J'ai fusionné `origin/a/train-31-assemblage-1111` @8f3aed2243 et résolu le bloc par l'union écrite au VERDICT :
`setGelesen` (LOT M) et `stehen` (F20-H1) sont gardés tous les deux. Pour le manifeste, j'ai pris le côté train et
rajouté les 4 lignes de 20261111208000 (rev-chat 22). Sans elles, M02 est rouge sur ces 4 lignes et sur elles seules.
Bancs : la même liste qu'au §8 → 0 (226 fichiers, 1425 tests, 1 sauté), y compris `lot-m-alle-frappe` et
`lot-m-alle-nie-leer` ; eslint → 0.

## 10. Fautes reçues sur le bus et traitées (11.11, rev-chat 24 à 28)

| Faute | De | Résultat | Banc |
|---|---|---|---|
| S-KOMM-20 (tables : les 300 plus anciens) | M2.s-komm | déjà corrigée par rev-chat 8 (D2) | `rev-chat-1111/d2-kein-verlust-ueber-300` |
| S-KOMM-22 (un message sans auteur jamais non lu) | M2.s-komm | corrigée rev-chat 24 : `.or(autor_id.is.null,autor_id.neq.<uid>)` | `chat/__tests__/rev2-k4-ungelesen-ohne-autor` (rouge 1≠2 avant) ; faux RPC et décor de `ext38-p11-tables-badge` alignés sur la migration serveur 20261111423210 de M2 |
| F22b eslint | A.q-f22b | `komm-12/chat-archiv-pglite.test.js:13` (`code` retiré) ; `bilderSchlank.js:127` et `team-confort-1:140` déjà à 0 ici | eslint --quiet → 0 |
| V-01 « Alle Funktionen » planté | M1.r17b | déjà corrigée par LOT M (`MaChatSchichten.jsx:663`) | LOT M |
| V-02 Alle Mitarbeiter vide | M1.r17b | déjà corrigée par LOT M (l.156-163) | `lot-m-alle-nie-leer` |
| V-09 « Erledigt » trop tôt | M1.r17b | rev-chat 25 : la 3e étape dit « Ergebnis » sans résultat (tranché par analogie avec la tête de `gesendetAnsicht.js`) | `chat/__tests__/rev2-v09-gesendet-ohne-ergebnis` |
| V-04 en-tête à 390 px | M1.r17b | part chat rev-chat 26 (sous-titre en 2 lignes, mot Zurück masquable) ; part CSS envoyée à A (bus 20261111T094421Z-M1_t-chat-A-jc1x, `styles.js:1052`) | `chat/__tests__/rev2-v04-fil-kopf-390` ; captures 390/1440 faites au Playwright local |
| V-03 palette : fils vides | M1.t-mateam | rev-chat 27 : `kv.nachrichten` sert `SEED_MA_TEAM_B1.faeden[konvId]` en monde palette (import dynamique, build vérifié sans le seed) ; visible quand a/rev-mateam-1111 sera fondue | `chat/__tests__/rev2-v03-palette-faeden` |
| ancre komm-12-team-zitate:43 | M1.t-dispoteam | rev-chat 28 : accepte les deux formes de KommTeam | vert ici et sur a/rev-dispoteam-1111 |

Prévisualisation DEV ajoutée : `src/modules/chat/__vorschau__/VAbteilungFilKopf.jsx` (harnais `maTeamB1/werkzeug/fil-premium.cjs`).

## 11. Merge de l'assemblage 31 @32ea67301a (d1be423bdc) et état des bancs

Conflit unique : le manifeste, résolu avec le côté train + les 4 lignes de 208000. Le merge de `coord/train-ecrans-5` @fddbebab1e
(express 30b) a été ANNULÉ : 14 conflits, tous dans des artefacts de chaîne `docs/AUTOPILOT/**`, dont JOUBAR-TABELLE.json
(interdit). Ils opposent le train 30 express à l'assemblage 31 : c'est à A de les refabriquer.

Bancs sur d1be423bdc : `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/mod-chat-1111 src/__tests__/komm-12 src/modules/maTeamB1 src/modules/maTeamB2 src/modules/dispoteam src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js --maxWorkers=4` → 1 :
237 fichiers verts, 2 rouges, et les mêmes 2 rouges sur la tête NUE de l'assemblage 31 (rejoués dans un worktree séparé) :
`komm-12/zitat-alle-gruppen-pglite` (« rejeu de la même id », 'ok' au lieu de '22023') et M02 (63 écarts, aucun du chat).
Aucun des deux ne vient de cette branche. `npx eslint src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/komm-12/chat-archiv-pglite.test.js --quiet` → 0.

## 12. Reprise après « Contimu » (11.11) et seconde passation

- RENDU n°3 envoyé à A (bus 20261111T095648Z-M1_t-chat-A-gv6m), tête 0d9b037753 : propre sur `coord/train-ecrans-5`
  @fddbebab1e (derrière 0) et sur l'assemblage 31 @32ea67301a (derrière 0) ; merge-tree → 0 sur les deux.
- Lot « lenteur » L1 COMMENCÉ, NON COMMITÉ, car rouge. Patch et banc collés ci-dessous.
  - Défaut : dans `ChatFil` (MaChatSchichten.jsx), la saisie vit dans le composant du fil, donc chaque lettre refait les
    300 bulles.
  - Mesure, au banc ci-dessous, hors DOM, 50 frappes sur un fil de 300 : **avant 24,76 ms par frappe, après 0,39 ms**.
  - Avec le patch, le banc L1 est vert, mais 6 autres sont rouges :
    - `chat/__tests__/ma-chat-termin-ui` ⑤, `ma-chat-umfragen-ui` ⑤ et `team-reaktionen-ui` ⑥ sont des ancres de SOURCE
      (`<TerminKarte termin={ter.von(m.termin…`, `<UmfrageKarte um={um.von(m.umfrageId)}`, `{...rk.gesten(m.id, nurLesen || archi…`).
      Deux voies : garder ces textes (ne pas renommer ter.von / um.von / rk.gesten dans le bloc), ou mettre à jour les ancres.
    - `mod-chat-1111/k4-echec-qui-se-dit` (3 tests) : ✎/🗑/Speichern passent par `griffe.current`, que seul un effet remplit.
      Le banc k4 ne joue pas les effets, donc le geste ne fait rien. Correction probable : appeler `zieheZurueck` /
      `speichereKorrektur` directement et les mettre dans les deps du memo, après les avoir stabilisées par `useCallback`
      sur (entwurf, konv, nurLesen…). Ou bien remplir `griffe.current` dans le corps du rendu, mais la règle eslint
      react-hooks/refs le refuse.
  - Aucun eslint-disable (consigne F22b) : le patch déstructure um/ter pour satisfaire exhaustive-deps.

### Patch L1 en attente (git apply depuis la racine, sur 0d9b037753)

```diff
diff --git a/src/modules/chat/components/MaChatSchichten.jsx b/src/modules/chat/components/MaChatSchichten.jsx
index 555932731f..f519b431d1 100644
--- a/src/modules/chat/components/MaChatSchichten.jsx
+++ b/src/modules/chat/components/MaChatSchichten.jsx
@@ -620,6 +620,97 @@ export function ChatFil({ aktiv, data, name, michId, tt, onZurueck, onDirekt, on
       ? tt("Privatnachricht") + (schicht ? " · " + schicht.baustelle : "")
       : `${schicht.zeitraumLabel || ""}${schicht.anzahlTage > 1 ? " · " + schicht.anzahlTage + " " + tt("Tage") : ""}${schicht.uhrzeit ? " · " + schicht.uhrzeit : ""}`;
 
+  // rev-chat L1 (11.11, lenteur) : la saisie vit dans ce composant ; chaque lettre refaisait les 300 bulles (≈ 25 ms par
+  // frappe hors DOM, banc rev2-l1). La liste est gardée tant que rien de ce qu'une bulle lit n'a changé ; les gestes ✎/🗑/Speichern
+  // passent par `griffe`, relu au clic, donc toujours avec l'état du moment.
+  const rkFest = useMemo(() => ({ von: rk.von, offen: rk.offen, setOffen: rk.setOffen, waehlen: rk.waehlen, gesten: rk.gesten, aus: rk.aus }),
+    [rk.von, rk.offen, rk.setOffen, rk.waehlen, rk.gesten, rk.aus]);
+  const griffe = useRef({ zieheZurueck: () => {}, speichereKorrektur: () => {} });
+  useEffect(() => { griffe.current = { zieheZurueck, speichereKorrektur }; });
+  const { von: umVon, waehlen: umWaehlen, schliessen: umSchliessen } = um; const { von: terVon, zusagen: terZusagen, absagen: terAbsagen } = ter;
+  const blasen = useMemo(() => (
+        konv.list.length ? konv.list.map((m) => {
+          // A13 (02.09.2026, agents) : `m.vonName === name` rendait TOUS les
+          // messages « miens » quand les deux côtés étaient nuls/vides — le
+          // repli par le nom n'a de sens que si le nom du lecteur existe.
+          // BUGS-947 S099-4 — ET LE NOM N'EST UN REPLI QUE QUAND L'IDENTITE
+          // MANQUE. Le `||` faisait des deux lectures des EGALES : un message
+          // portant un `vonId` d'une AUTRE personne mais le meme nom (deux
+          // homonymes, ce que la maison a deja paye au n°175 et au n°189)
+          // etait dessine comme la bulle du lecteur. Quand le message NOMME
+          // son auteur par son id, cet id tranche seul ; le nom ne sert que
+          // s'il n'y a pas d'id a lire.
+          const mine = m.vonId ? m.vonId === michId : (!!name && m.vonName === name);
+          // 04.09.2026 — R6 : la promesse « 30 Minuten bearbeiten oder
+          // löschen » (App.jsx l.11220) était FAUSSE ici — la bulle n'avait
+          // ni ✎ ni 🗑, et le repository aucune porte. La règle pure décide,
+          // pour que l'écran et le réseau refusent la même chose (Q30/A1).
+          const korrigierbar = darfBearbeiten(m,
+            { michId, archiviert, nurLesen }).ok && !m.umfrageId && !m.sprache && !m.terminId;   // B.ma2 t-2 : une Umfrage ne se réécrit pas
+          return (
+            <div key={m.id} data-anker={"ma-chat.nachricht." + m.id} className={"bub" + (mine ? " me" : "")} {...rkFest.gesten(m.id, nurLesen || archiviert || !!m.zurueckgezogen)}>
+              {!mine && <div className="bub-n"><MitgliedPastille name={m.vonName} size={20} />{m.vonName}<StatusPuce status={statusVon(m.vonId)} tt={tt} /></div>}
+              <div className="bub-t">
+                {m.dateiId
+                  ? <ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={setVorschau} />
+                  : (m.dateiName && <span className="chat-datei">📎 {m.dateiName} </span>)}
+                {/* Une bulle retirée ne DISPARAÎT pas : elle le dit. Sinon un
+                    homme se souviendrait d'une consigne que plus personne ne
+                    retrouve, et le doute retomberait sur lui. */}
+                {m.zurueckgezogen ? <em className="chat-geloescht">{tt("Gelöscht")}</em>
+                  : m.sprache && m.sprache.id
+                    ? <SpracheBlase sprache={m.sprache} tt={tt} abgelaufen={spracheAbgelaufen(m.ts)} />
+                  : m.terminId && terVon(m.terminId)
+                    ? <TerminKarte termin={terVon(m.terminId)} tt={tt} gesperrt={nurLesen || archiviert}
+                        onZusagen={terZusagen} onAbsagen={terAbsagen} />
+                  : m.umfrageId && umVon(m.umfrageId)
+                    ? <UmfrageKarte um={umVon(m.umfrageId)} tt={tt} gesperrt={nurLesen || archiviert}
+                        onWaehlen={umWaehlen} onSchliessen={umSchliessen} />
+                    : m.text}
+              </div>
+              <div className="bub-m">
+                {fmtZeit(m.ts)}
+                {m.bearbeitetAm && <span className="bub-korr"> · {tt("bearbeitet")}</span>}
+                {korrigierbar && bearbeite !== m.id && (
+                  <span className="bub-akt no-print">
+                    <button className="linkbtn" data-anker={"ma-chat.nachricht-bearbeiten." + m.id} title={tt("Bearbeiten")}
+                      onClick={() => { setBearbeite(m.id); setEntwurf(m.text || ""); }}>✎</button>
+                    <button className="linkbtn" data-anker={"ma-chat.nachricht-zurueckziehen." + m.id} title={tt("Löschen")}
+                      onClick={() => griffe.current.zieheZurueck(m)}>🗑</button>
+                  </span>
+                )}
+              </div>
+              {korrigierbar && bearbeite === m.id && (
+                <div className="bub-edit no-print">
+                  {/* 04.09.2026 — AUDIT DES CHAMPS, faute (d). Le message
+                      d'origine s'écrit sur trois lignes (`chat-ta`, rows=3) et
+                      accepte les retours à la ligne ; sa CORRECTION tenait sur
+                      une ligne d'`input`, où un message de trois lignes se lit
+                      par la fenêtre. `.chat-ta-ed` (styles.js:1479) existe déjà
+                      pour ce cas exact. Shift+Entrée garde le retour à la
+                      ligne, comme dans le compose. */}
+                  <textarea className="inp cell chat-ta-ed" rows={2} data-anker={"ma-chat.nachricht-text." + m.id} value={entwurf} autoFocus
+                    aria-label={tt("Nachricht bearbeiten")}
+                    onChange={(e) => setEntwurf(e.target.value)}
+                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); griffe.current.speichereKorrektur(m.id); } }} />
+                  <button className="btn-ghost sm" data-anker={"ma-chat.nachricht-speichern." + m.id} onClick={() => griffe.current.speichereKorrektur(m.id)}>{tt("Speichern")}</button>
+                  <button className="linkbtn" onClick={() => setBearbeite(null)}>{tt("Abbrechen")}</button>
+                </div>
+              )}
+              <ReaktionenUnter rk={rkFest} id={m.id} tt={tt} gesperrt={nurLesen || archiviert || !!m.zurueckgezogen} />
+            </div>
+          );
+        }) : (
+          <div className="hint" style={{ marginTop: 12 }}>
+            {art === "direkt"
+              ? tt("Noch keine Privatnachrichten — schreib die erste! 👋")
+              : art === "abteilung"
+                ? tt("Noch keine Nachricht")
+                : tt("Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋")}
+          </div>
+        )),
+  [konv.list, michId, name, art, archiviert, nurLesen, rkFest, statusVon, umVon, umWaehlen, umSchliessen, terVon, terZusagen, terAbsagen, bearbeite, entwurf, tt]);
+
   return (
     /* 14.10.2026, ANC3 — LE FIL PORTE LE NOM QUE LE LECTEUR LIT. Les bulles
        portaient déjà `ma-chat.nachricht.<id>` : une ancre CUITE, que rien ne
@@ -691,86 +782,7 @@ export function ChatFil({ aktiv, data, name, michId, tt, onZurueck, onDirekt, on
       {blatt && <EinreichenBlatt tt={tt} hierAbteilung={abteilung && abteilung.id}
         onWahl={(e) => { setBlatt(false); onEinreichen && onEinreichen(e); }} />}
       <div className="bubbles"><MaTodoKarten konvId={aktiv.konvId} abteilung={abteilung && abteilung.id} name={name} onZiel={(t) => onEinreichen && onEinreichen({ formular: { tab: t } })} onVorlage={nurLesen || archiviert ? null : (v) => setTxt(v)} nurLesen={nurLesen} />
-        {konv.list.length ? konv.list.map((m) => {
-          // A13 (02.09.2026, agents) : `m.vonName === name` rendait TOUS les
-          // messages « miens » quand les deux côtés étaient nuls/vides — le
-          // repli par le nom n'a de sens que si le nom du lecteur existe.
-          // BUGS-947 S099-4 — ET LE NOM N'EST UN REPLI QUE QUAND L'IDENTITE
-          // MANQUE. Le `||` faisait des deux lectures des EGALES : un message
-          // portant un `vonId` d'une AUTRE personne mais le meme nom (deux
-          // homonymes, ce que la maison a deja paye au n°175 et au n°189)
-          // etait dessine comme la bulle du lecteur. Quand le message NOMME
-          // son auteur par son id, cet id tranche seul ; le nom ne sert que
-          // s'il n'y a pas d'id a lire.
-          const mine = m.vonId ? m.vonId === michId : (!!name && m.vonName === name);
-          // 04.09.2026 — R6 : la promesse « 30 Minuten bearbeiten oder
-          // löschen » (App.jsx l.11220) était FAUSSE ici — la bulle n'avait
-          // ni ✎ ni 🗑, et le repository aucune porte. La règle pure décide,
-          // pour que l'écran et le réseau refusent la même chose (Q30/A1).
-          const korrigierbar = darfBearbeiten(m,
-            { michId, archiviert, nurLesen }).ok && !m.umfrageId && !m.sprache && !m.terminId;   // B.ma2 t-2 : une Umfrage ne se réécrit pas
-          return (
-            <div key={m.id} data-anker={"ma-chat.nachricht." + m.id} className={"bub" + (mine ? " me" : "")} {...rk.gesten(m.id, nurLesen || archiviert || !!m.zurueckgezogen)}>
-              {!mine && <div className="bub-n"><MitgliedPastille name={m.vonName} size={20} />{m.vonName}<StatusPuce status={statusVon(m.vonId)} tt={tt} /></div>}
-              <div className="bub-t">
-                {m.dateiId
-                  ? <ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={setVorschau} />
-                  : (m.dateiName && <span className="chat-datei">📎 {m.dateiName} </span>)}
-                {/* Une bulle retirée ne DISPARAÎT pas : elle le dit. Sinon un
-                    homme se souviendrait d'une consigne que plus personne ne
-                    retrouve, et le doute retomberait sur lui. */}
-                {m.zurueckgezogen ? <em className="chat-geloescht">{tt("Gelöscht")}</em>
-                  : m.sprache && m.sprache.id
-                    ? <SpracheBlase sprache={m.sprache} tt={tt} abgelaufen={spracheAbgelaufen(m.ts)} />
-                  : m.terminId && ter.von(m.terminId)
-                    ? <TerminKarte termin={ter.von(m.terminId)} tt={tt} gesperrt={nurLesen || archiviert}
-                        onZusagen={ter.zusagen} onAbsagen={ter.absagen} />
-                  : m.umfrageId && um.von(m.umfrageId)
-                    ? <UmfrageKarte um={um.von(m.umfrageId)} tt={tt} gesperrt={nurLesen || archiviert}
-                        onWaehlen={um.waehlen} onSchliessen={um.schliessen} />
-                    : m.text}
-              </div>
-              <div className="bub-m">
-                {fmtZeit(m.ts)}
-                {m.bearbeitetAm && <span className="bub-korr"> · {tt("bearbeitet")}</span>}
-                {korrigierbar && bearbeite !== m.id && (
-                  <span className="bub-akt no-print">
-                    <button className="linkbtn" data-anker={"ma-chat.nachricht-bearbeiten." + m.id} title={tt("Bearbeiten")}
-                      onClick={() => { setBearbeite(m.id); setEntwurf(m.text || ""); }}>✎</button>
-                    <button className="linkbtn" data-anker={"ma-chat.nachricht-zurueckziehen." + m.id} title={tt("Löschen")}
-                      onClick={() => zieheZurueck(m)}>🗑</button>
-                  </span>
-                )}
-              </div>
-              {korrigierbar && bearbeite === m.id && (
-                <div className="bub-edit no-print">
-                  {/* 04.09.2026 — AUDIT DES CHAMPS, faute (d). Le message
-                      d'origine s'écrit sur trois lignes (`chat-ta`, rows=3) et
-                      accepte les retours à la ligne ; sa CORRECTION tenait sur
-                      une ligne d'`input`, où un message de trois lignes se lit
-                      par la fenêtre. `.chat-ta-ed` (styles.js:1479) existe déjà
-                      pour ce cas exact. Shift+Entrée garde le retour à la
-                      ligne, comme dans le compose. */}
-                  <textarea className="inp cell chat-ta-ed" rows={2} data-anker={"ma-chat.nachricht-text." + m.id} value={entwurf} autoFocus
-                    aria-label={tt("Nachricht bearbeiten")}
-                    onChange={(e) => setEntwurf(e.target.value)}
-                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); speichereKorrektur(m.id); } }} />
-                  <button className="btn-ghost sm" data-anker={"ma-chat.nachricht-speichern." + m.id} onClick={() => speichereKorrektur(m.id)}>{tt("Speichern")}</button>
-                  <button className="linkbtn" onClick={() => setBearbeite(null)}>{tt("Abbrechen")}</button>
-                </div>
-              )}
-              <ReaktionenUnter rk={rk} id={m.id} tt={tt} gesperrt={nurLesen || archiviert || !!m.zurueckgezogen} />
-            </div>
-          );
-        }) : (
-          <div className="hint" style={{ marginTop: 12 }}>
-            {art === "direkt"
-              ? tt("Noch keine Privatnachrichten — schreib die erste! 👋")
-              : art === "abteilung"
-                ? tt("Noch keine Nachricht")
-                : tt("Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋")}
-          </div>
-        )}
+        {blasen}
         <div ref={endRef} />
       </div>
 
```

### Banc L1 en attente : `src/modules/chat/__tests__/rev2-l1-fil-frappe-300.test.jsx`

```jsx
// rev-chat-1111 · revue en profondeur, lot « lenteur » (11.11.2026) — fil Schicht / Abteilung du Mitarbeiter (ChatFil) :
// la saisie vit dans le composant du fil, donc CHAQUE lettre refaisait les 300 bulles (darfBearbeiten, pastille,
// réactions, Umfragen, Termine). Même défaut que LOT M a levé dans Alle Mitarbeiter et TeamFil.
//  ① une lettre : la liste des bulles est le MÊME objet (React ne la redessine pas) ;
//  ② un message de plus, une correction ouverte : la liste est refaite ;
//  ③ après une frappe, 🗑 et ✎ d'une bulle gardée agissent encore sur l'état du moment.
// Mesure (imprimée) : temps de 50 frappes, avant / après.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rt = vi.hoisted(() => ({ hooks: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((d, k) => Object.is(d, b[k]));
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = (fn) => { rt.i++; rt.effekte.push(fn); };
  const useMemo = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && gleich(deps, alt.deps)) return alt.v; const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  const useCallback = (fn, deps) => useMemo(() => fn, deps);
  return { ...R, default: R, useState, useRef, useEffect, useMemo, useCallback, useLayoutEffect: useEffect };
});

const KONV = vi.hoisted(() => ({ list: [], senden: async () => ({}), bearbeiten: vi.fn(async () => ({ ok: true })), zuruecknehmen: vi.fn(async () => ({ ok: true })), alsUngelesen: async () => ({}), refresh: () => {}, laedt: false, fehler: null }));
const STAB = vi.hoisted(() => ({}));
vi.mock("../hooks.js", async () => ({ useKonversation: () => KONV, useSchichtUnread: () => ({}), useMeineAbteilungsFaeden: () => [], useAbteilungPosteingang: () => [],
  useMaBaustellen: () => [], useMaSchichten: () => [], chatBilanz: () => ({ ungelesen: 0 }) }));
vi.mock("../useReaktionen.js", () => ({ useReaktionen: () => ({ von: STAB.von, offen: null, setOffen: STAB.f, waehlen: STAB.f, gesten: STAB.gesten, aus: false }) }));
vi.mock("../useFadenStatus.js", () => ({ useFadenStatus: () => STAB.status }));
vi.mock("../useUmfragen.js", () => ({ useUmfragen: () => ({ von: STAB.leer, waehlen: STAB.f, schliessen: STAB.f, anlegen: STAB.f, holen: STAB.f, aus: false }) }));
vi.mock("../useTermine.js", () => ({ useTermine: () => ({ von: STAB.leer, zusagen: STAB.f, absagen: STAB.f, anlegen: STAB.f, holen: STAB.f, aus: false }) }));
vi.mock("../repository.js", () => ({ chatRepository: { alsGelesen: async () => {} }, chatBackend: () => "kv" }));

const { ChatFil } = await import("../components/MaChatSchichten.jsx");

const tt = (s) => s;
const AKTIV = { art: "abteilung", konvId: "a_lohn_x", abteilung: { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" }, archiviert: false };
const jetzt = Date.now();
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  aus.push(k); elemente(k.props.children, aus); return aus;
}
const rendern = () => { rt.i = 0; rt.effekte = []; const b = ChatFil({ aktiv: AKTIV, data: { weeks: [] }, name: "MA-13", michId: "ma-13", tt, onZurueck: () => {}, onDirekt: () => {} }); for (const f of rt.effekte) { try { f(); } catch { /* effets d'écran (DOM absent) */ } } return elemente(b); };
const liste = (baum) => baum.find((e) => e.props.className === "bubbles").props.children[1];
const feld = (baum) => baum.find((e) => e.type === "textarea" && e.props.value !== undefined && /chat-ta(?!-ed)/.test(e.props.className || ""));

beforeEach(() => {
  rt.hooks = []; rt.i = 0;
  Object.assign(STAB, { f: () => {}, von: () => [], leer: () => null, status: () => null, gesten: () => ({}) });
  KONV.bearbeiten.mockClear(); KONV.zuruecknehmen.mockClear();
  KONV.list = Array.from({ length: 300 }, (_, i) => ({ id: "m" + i, text: "Nachricht " + i, vonName: i % 4 ? "Büro" : "MA-13", vonId: i % 4 ? "buero" : "ma-13",
    ts: new Date(jetzt - (300 - i) * 1000).toISOString() }));
});

describe("ChatFil · une frappe ne redessine pas les 300 bulles", () => {
  it("① une lettre : la même liste", () => {
    const a = rendern(); const vor = liste(a);
    expect(Array.isArray(vor) && vor.length).toBe(300);
    feld(a).props.onChange({ target: { value: "H" } });
    const b = rendern();
    expect(feld(b).props.value).toBe("H");
    expect(liste(b)).toBe(vor);
  });
  it("② un message de plus, ou une correction ouverte : la liste est refaite", () => {
    const vor = liste(rendern());
    KONV.list = [...KONV.list, { id: "neu", text: "neu", vonName: "Büro", vonId: "buero", ts: new Date().toISOString() }];
    const nach = liste(rendern()); expect(nach).not.toBe(vor); expect(nach.length).toBe(301);
    elemente(nach).find((e) => e.props["data-anker"] === "ma-chat.nachricht-bearbeiten.m296").props.onClick();
    expect(liste(rendern())).not.toBe(nach);
  });
  it("③ après une frappe, ✎ puis Speichern d'une bulle gardée envoie la correction tapée", async () => {
    const a = rendern();
    feld(a).props.onChange({ target: { value: "H" } });
    elemente(liste(rendern())).find((e) => e.props["data-anker"] === "ma-chat.nachricht-bearbeiten.m296").props.onClick();
    const b = rendern();
    b.find((e) => e.props["data-anker"] === "ma-chat.nachricht-text.m296").props.onChange({ target: { value: "korrigiert" } });
    const c = rendern();
    await c.find((e) => e.props["data-anker"] === "ma-chat.nachricht-speichern.m296").props.onClick();
    expect(KONV.bearbeiten).toHaveBeenCalledWith("m296", "korrigiert", { nurLesen: false });
  });
  it("mesure : 50 frappes", () => {
    let baum = rendern(); const t0 = performance.now();
    for (let i = 0; i < 50; i++) { feld(baum).props.onChange({ target: { value: "x".repeat(i + 1) } }); baum = rendern(); }
    const ms = performance.now() - t0;
    console.log(`[rev-chat L1] 50 frappes, fil de 300 : ${ms.toFixed(1)} ms (${(ms / 50).toFixed(2)} ms/frappe, hors DOM)`);
    expect(ms).toBeGreaterThan(0);
  });
});
```

## POINT D'ARRÊT (seconde passation, sur ordre de l'utilisateur de la session)

Tête poussée : celle du commit « rev-chat 30 » (ce RAPPORT seul ; le code est identique à 0d9b037753, déjà rendu à A).
Le seul travail en cours est le patch L1 ci-dessus (rouge, non commité).

À faire, dans l'ordre :
1. Attendre le VERDICT de A sur le wagon n°3.
2. Finir L1 : patch + banc ci-dessus, verdir k4 et les 3 ancres, rejouer les bancs, puis RENDU n°4 avec la mesure
   avant/après.
3. Côté chat du CONTRAT pièces jointes (M1.t-serveur, bus 20261111T035716Z, migration 20261111410000 non posée).
4. File hors ligne et ordre des messages du fil Schicht ; points faibles Team 2, 8, 10 côté chat.

Bancs de la tête (d1be423bdc, code identique) : voir le §11 ; eslint → 0.
Messages du bus non traités : 20261111T035716Z-M1_t-serveur-M1_t-chat-ze1m (contrat pièces jointes).

## 13. Reprise par M2 (11.11) — lot lenteur L1 FINI (rev-chat 31, 7c6718f175)

- Patch et banc du §12 posés tels quels (`git apply` propre), puis les 6 rouges verdis :
  - k4-echec-qui-se-dit (3) : `griffe` + effet RETIRÉS. `speichereKorrektur`, `zieheZurueck` et `sageRefus` sont des
    `useCallback` (deps : entwurf, konv, nurLesen, tt) ; la liste des bulles les appelle directement et les a dans ses deps.
    `konv` vient d'un useMemo de `useKonversation` (stable entre deux frappes) : la liste reste gardée pendant la saisie.
  - 3 ancres de SOURCE mises à jour (une ligne remplacée chacune) : `termin={terVon(m.terminId)}`,
    `um={umVon(m.umfrageId)}`, `{...rkFest.gesten(…)}` et `<ReaktionenUnter rk={rkFest} …>`.
  - Banc rev2-l1 : le faux React nomme ses mémos `merke`/`merkeFn` (eslint exhaustive-deps ne les prend plus pour des hooks).
- MESURE (banc rev2-l1, hors DOM, 50 frappes, fil de 300, 3 tirs chacun ; « avant » = MaChatSchichten.jsx de a2551064e2) :
  **avant 18,39 / 19,20 / 19,79 ms par frappe — après 0,30 / 0,32 / 0,39 ms.**
- MÊME RÉSULTAT PROUVÉ : ② (un message de plus, une correction ouverte → la liste est refaite), ③ (après une frappe,
  ✎ puis Speichern d'une bulle gardée envoie la correction tapée), k4 (échec dit, brouillon gardé ; retrait) verts.
- Bancs :
  - `TZ=Europe/Berlin npx vitest run src/modules/chat src/__tests__/mod-chat-1111` → 0 (73 fichiers, 530 tests).
  - §11 élargi (chat, rev-chat-1111, mod-chat-1111, komm-12, maTeamB1, maTeamB2, dispoteam, m02, --maxWorkers=4) → 1 :
    238 verts, 2 rouges = les MÊMES qu'au §11 (komm-12/zitat-alle-gruppen « rejeu de la même id », M02) — pas de ce lot.
  - 18 bancs hors module qui citent MaChatSchichten → 1 : 3 rouges dans `audit-schirm-rendu` (papierkorb, verwaltung,
    « sans les droits »), IDENTIQUES avec le MaChatSchichten d'avant : pas de ce lot.
  - `npx eslint src/modules/chat` → 0.
- Fusionnabilité de 7c6718f175 : `coord/train-ecrans-5` @fddbebab1e (pas encore en prod) derrière 0, merge-tree 0 ;
  assemblage 31 @d99c9d312f : derrière 22, merge-tree 1 — conflit UNIQUE dans `supabase/baseline/manifest-abweichungen.json`
  (fichier de A, les 4 lignes de 208000 du §11 contre les retraits de l'assemblage). Rien dans le chat.
- Bus : FAUTE S-KOMM-30 (M2.s-chantier, corps vide) : côté chat, `team_alle_lesen` est déjà lu par `p_seit` (incrémental) ;
  `team_gruppe_lesen` (via `team_gruppe_schlank_lesen`) relit tout le fil. Une borne serveur demandera « ältere laden » côté
  chat : à faire quand le contrat (signature, borne) sera donné. CONTRAT pièces jointes (M1.t-serveur) : la migration
  20261111410000 n'est pas encore en prod ; l'interrupteur `GRUPPE_ANHANG_SERVER` vit dans dispoteam/kommServer.js
  (pas mon module) ; côté chat (Alle Mitarbeiter, groupes) : reste à faire quand A l'aura posée.

## POINT D'ARRÊT (après rev-chat 31)

Tête poussée : le commit « rev-chat 32 » (ce RAPPORT) sur 7c6718f175 (code L1). Rien en cours, arbre propre.
À faire, dans l'ordre :
1. Quand `git ls-remote origin coord/train-ecrans-5` ≠ fddbebab1e : `git merge origin/coord/train-ecrans-5` (jamais
   rebase), bancs du §13, RENDU à A.
2. Côté chat du CONTRAT pièces jointes (quand 20261111410000 sera posée) ; « ältere laden » si S-KOMM-30 borne les lectures.
3. File hors ligne et ordre des messages du fil Schicht ; points faibles Team 2, 8, 10 côté chat.

## 14. Mission 32b (M2, 15:10Z) — tranche rev-dispoteam d57a246b18

- Branche NEUVE `m2/rev-dispoteam-tranche-1111` (worktree à part), posée à d57a246b18, puis merge de l'assemblage 32b
  @6b47eb3a1f et @63f281526e. Tête a1f60bfb9a. Contre l'assemblage @28b5ab611a, merge-tree → 0.
- AlleMitarbeiterKanal.jsx : les deux corrections gardées (LOT M 5 setGelesen + rev-chat F20-H1 stehen). Manifeste :
  côté train + l'entrée ausstehend de 208000. Migration 208000 non réécrite, pour A.mig.
- Ancres recalées : komm-12-team-zitate ④ (« dringend » après la citation), p085 (ligne pushStatus lue dans la source).
- Codes nus : ci 0, build 0, kontrollen 0/0 (point fixe), deux portes 0, vergleich 0 (0 écart), dispoteam 0 (697),
  chat 0 (555), P027-6 0 (4).
- RENDU à A.chef-train (bus 20261111T153556Z-M1_t-chat-A_chef-train-aa2w, en réponse à …7k3h), copie à M2 (…ohry).

## POINT D'ARRÊT (après la mission 32b)

Têtes poussées : a/rev-chat-1111 = ce RAPPORT (code L1 7c6718f175) ; m2/rev-dispoteam-tranche-1111 = a1f60bfb9a.
À faire : attendre le VERDICT de A sur la tranche (si le 32b part avant, train 33). Ensuite, le point d'arrêt du §13.
