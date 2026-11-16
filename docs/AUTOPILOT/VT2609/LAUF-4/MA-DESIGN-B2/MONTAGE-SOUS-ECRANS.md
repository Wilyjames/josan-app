# Montage des sous-écrans Team MA (B2) — pour B1-r et A

**App.jsx : aucune ligne.** L'onglet Team (`tab==="chat"`, App L20012) monte le conteneur Team MA de B1-r.
Mes sous-écrans s'ouvrent DANS ce conteneur, quand une ligne de la liste « Chats » est touchée :

| Ligne touchée (team.html#ma) | Sous-écran B2 | Données (branchement) |
|---|---|---|
| groupe (`w-open=g-<id>`, typ unterweisung/projekt…) | fil du groupe + fiche Info | `useMaGruppe(id, { nurLesen })` → `maGruppeAnsicht` (lire, confirmer ; jamais écrire en Unterweisung, G7) |
| `w-open=sakra` | Sakra-Kanal | `kanalRepository` + `kanalSichtFuerLeser` (CH-05, banc b2-aller-retour) |
| `w-open=brett` | Schwarzes Brett | `anschlaegeRepository` (AU-01…04 ; `state:brett` en lecture seule) |

Ligne proposée dans le conteneur de B1-r (son fichier, il la pose) :

```jsx
{offen && offen.art !== "chat" && <MaTeamUnterSchirm art={offen.art} id={offen.id} me={me} nurLesen={nurLesen} onZurueck={() => setOffen(null)} />}
```

`MaTeamUnterSchirm` (src/modules/maTeamB2/) n'est écrit qu'après la régénération des JSX bruts
(html-zu-jsx.cjs L69, correction de B1-r attendue) : la structure et les classes viennent du brut,
seuls les branchements ci-dessus y entrent. « Gruppe verlassen » : inactif avec son mot, RPC serveur absente.

**08.11 — écrit (claude/ma-design-b2).** `MaTeamUnterSchirm` monte les trois sous-écrans :

```jsx
<MaTeamUnterSchirm art={offen.art /* "gruppe" | "sakra" | "brett" */} id={offen.id /* id du groupe */}
  me={me} istSakra={istSakra} baustelle={baustelleDuJour /* facultatif */} nurLesen={nurLesen} onZurueck={() => setOffen(null)} />
```

Le groupe passe par `gruppenServer` (team_gruppe_lesen / bestaetigen). Le Sakra-Kanal passe par `useSakraKanal`, le Brett par `useAnschlaege` : il faut le QueryClientProvider de l'app (déjà là).
