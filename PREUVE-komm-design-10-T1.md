# VERDICT C.rel-cets2 — KOMM-10 claude/komm-design @ dccd293274 : REJETÉ
Delta jugé : 88b7690e47..dccd (5ae5, 696d, a0f0, 38f6, 5e18, dccd). Base des rouges : 98f6e38b86. Arbre : coord/train-ecrans-1 b407e4ae23, qui a KOMM-10 a0f0.

## Ce qui TIENT ✓
- ⑨ union adossée : mutant `return null` ROUGE pour chaque entrée.
  - P1 FuerDichPlatz, P2 HeuteHeld, P3 SchichtFahrgemeinschaft, P4 MaFuerDich, P5 MeinStatus, P6 MaGesendet ;
  - SANS_DEFAUT : ChatTermin (TerminKarte, TerminErstellen), MaTeamHeld, TabBadges/Pastille. 10/10 ROUGES.
- MJ1 ⑨ ✓.
- MJ2 / D7 : TeamAppRoh absent de src/ ; un roh/TeamAppRoh.jsx remis rend komm-rubriken ROUGE ✓.
- MJ3 : team-gruppen vert ✓.
- MJ4 : `MarkiertListe({ nurLesen = true })`. Mutants ROUGES : prop ôtée, défaut false, `nurLesen={false}` (2 rouges chacun) ✓.
- Diff des tests : aucun retrait. Changements nommés : « Gesendet » (Wilfrid, B1 1274) ; break-word (v10, A) ; k4-plus-inventar « Option hinzufügen » = placeholder ; komm-postfach-aktionen plus strict (POSTFACH_MA, p_ma).
- Invariants ✓.

## Chiffres (sélection : dispoteam, anforderungen, design.*, gate-sweep*, k4, team-*, audits et 19 bancs routés ; modern-browser à part)
| état | rouges / tests | fichiers rouges |
|---|---|---|
| tête dccd | 16 / 1773 | 14 |
| arbre b407 ⊕ dccd (merge-tree propre) | 11 / 1807 | 10 |
| arbre ⊕ dccd ⊕ KOMM-9 ef0dfec714 (en cours ; docs LIENS en -X ours, local) | 7 / 190 | 7 |
| base 98f6 | 13 / 1631 | 10 |

## REJET
### R1 · Charte : px bruts dans du code NEUF
kommRahmen.css (5e18a96e60, « charte premium ») ajoute 35 px bruts. Exemples :
- `min-height:46px`, `border-radius:12px`, `width:20px;height:20px`, `border-radius:4px` ;
- `.btn>svg{18px}`, `max-height:min(320px,calc(100dvh - 160px))` ;
- `.qr button{min-height:42px}` : sous 44, cible tactile trop petite ;
- `outline:2px`, `border:1px`.
→ jetons --sp-* / --r-* / --tap / --mx-ziel.

### R2 · Rouges KOMM qui restent même avec KOMM-9 en cours (arbre ⊕ dccd ⊕ K9)
- audit-knopf-ohne-grund : KommMenue.jsx:55 `disabled={busy || !gueltig}`, KommTeam.jsx:266 (poll), KommTeam.jsx:269 (event) → sans motif.
- design.kein-backtick-in-styles B-04 v3 : src/styles/team-sombre.js l.11 et l.33 (komm-design-4 daaab39c47).
- v10.ein-wort-bricht-nicht-in-der-mitte : `.ter-titel` et `.ter-text small` en overflow-wrap:anywhere (baustellenChat.js:202-203, ChatTermin) → 19 contre 17.
- praefixliste-faellt-nicht-hinter-dem-code-zurueck : `komm.team.wand`, `komm.team.ungelesen-markiert` (KommTeam.jsx) absentes d'ERLAUBTE_PREFIXE.
- rollen-inventar-wache : todo/teamAufgabenAnsicht.js:31 et :43 `TEAM_ABTEILUNGEN.includes(besitzerRolle)` (komm-2 92e8c5ebd5).

Corrigés par KOMM-9 en cours (à confirmer à son RENDU) :
- wortlaut-459 (select de PostfachAktionen) ;
- w4-rechte-listen ×2 (chat_anheften, liste 24.5) ;
- flex-zeilen (ter-form-zeit) ;
- datumfeld PostfachAktionen:81 ;
- audit-knopf ChatTermin ×2 et KommRubriken ×4.

## ROUGES DE LA TÊTE (arbre ⊕ dccd ⊕ K9, avec propriétaire)
| fichier › cas | base 98f6 | propriétaire | cause | correction |
|---|---|---|---|---|
| audit-knopf (KommMenue:55, KommTeam:266/269) | rouge | KOMM | disabled sans motif | non vue |
| audit-knopf (le reste) | rouge | 1b MaHeute ×4 / HeuteHeld ×2 · 2b Plan / Stunden · B3 MaterialMa / TankMa · B1 TeamFuerDich / TeamChats / AntraegeKnopf · c2 0 | disabled sans motif | c2 fait (3cfd) ; autres : routés |
| kein-backtick team-sombre.js | — | KOMM | backtick en commentaire | non vue |
| v10.ein-wort .ter-* | rouge | KOMM | anywhere | non vue |
| praefixliste komm.team.* | — | KOMM | clés hors liste | non vue |
| praefixliste ma.team (maTeamB1/teamSchalter.js) | — | B1 | clé hors liste | à router |
| rollen-inventar teamAufgabenAnsicht ×2 | — | KOMM | rôle en dur | non vue |
| rollen-inventar maTeamB2/maBrettAnsicht.js:20 | — | B1 | rôle en dur | à router |
| agenten-datumfeld Plan.jsx:752, :754 | rouge | 2b | input date nu | à router |
| wortlaut-532-k14 : 20261108250800_waechter_uk_bedarf.sql | rouge | B (serveur, ma-heute-srv d229a3acbd) | instant sans fuseau | à router |

Non mesuré ici : le banc de temps modern-browser ① (règle C) appartient à KOMM-9 ; je le juge à son RENDU.
