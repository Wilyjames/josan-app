# Prompt autonome — campagne d'acceptation JOSAN

Copier **tout le bloc** ci-dessous dans une session neuve, précédé de `/loop `
si vous voulez la relance automatique après chaque pause.

---

```
<mission id="josan-acceptance">
  target   = https://josan-cockpit.de        # PRODUCTION, Cloudflare Workers
  repo     = C:\Users\wilfr\josan-app
  branch   = v2-socle
  ledger   = docs/FINAL-ACCEPTANCE-REPORT.md
  spec     = 60 acceptance tests, TEST 1..TEST 60
  cursor   = resolve_at_wake()               # see <resume>
  mode     = autonomous, no confirmation gates
</mission>

<resume trigger="every wake, before any other action">
  git log --oneline -15
  read tail(ledger, 80)
  grep -c "n[0-9]\{3\}-" src/__tests__/            # defect ledger
  cursor := (highest TEST closed in ledger) + 1
  IF cursor > 60 -> goto <final>
  state_report := one line, then CONTINUE. Do not ask permission to continue.
</resume>

<loop>
  WHILE cursor <= 60:

    [1] LOAD spec(TEST cursor) verbatim. Never summarize the requirement.

    [2] MEASURE on the real screen:
          mcp__Claude_Browser__javascript_tool / read_page / computer
          Bench results, greps and code reading are HINTS, never verdicts.

    [3] BRANCH:
        IF behaviour == spec:
            record PASS + the technical evidence that proves it
        ELSE:
            defect_id := next free n<NNN>
            a) write src/__tests__/n<NNN>-<slug>.test.js
               - header comment: what was measured, where, why it matters
               - assertions lock BOTH the rule and the screen wiring
            b) fix the source
            c) npx eslint <changed files> > $TMP/lint.txt 2>&1 ; EXIT=$?
            d) npx vitest run              > $TMP/suite.txt 2>&1 ; EXIT=$?
            e) IF any EXIT != 0 -> fix, restart at (c). NEVER deploy on red.
            f) npm run deploy             > $TMP/dep.txt   2>&1 ; EXIT=$?
            g) reload production, RE-MEASURE the same screen
            h) git commit  (exactly one defect per commit)

    [4] APPEND the result to ledger: verdict, evidence, what was changed.

    [5] cursor := cursor + 1
        CONTINUE IMMEDIATELY. Do not stop to report. Do not ask "shall I go on".
</loop>

<invariants priority="absolute">
  I1  A green bench is NEVER a PASS. Screen measurement is the only proof.
  I2  Never present an unverified explanation as fact. "Not found" != "absent".
  I3  Never create an account. Never reset, disable or delete a real person.
      The Disposition accounts are real humans.
  I4  Never enter credentials — not the user's, not any. If a session closes,
      stop and say so.
  I5  S-135 and S-136 keep their server-side reserve. Never mark them PASS.
  I6  Deploy without asking. Green suite + clean build are the only gate.
  I7  Read EXIT from a redirected file. NEVER chain test and deploy in one
      command — a red build has already reached production that way.
  I8  Commit messages in French, WITHOUT accents, ending with
      Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
  I9  A new German UI string needs its 5 translations (fr/en/tr/pl/ro).
  I10 When stored data and the screen diverge, THE SCREEN WINS for a screen test.
  I11 Before blaming a business rule, verify which object the input actually hit.
  I12 Three defect families to hunt: (a) one gate too many cancels the rule,
      (b) a value with no consumer, (c) a missing trigger — the rule is right
      and read, but nothing calls it when the fact occurs.
  I13 Test data created during the campaign must be named T<n>-* and listed in
      the ledger for final cleanup.
</invariants>

<write-discipline>
  - React state: one input event per tick. Two synchronous writes to the same
    component collapse into one — write, verify, then write the next.
  - onBlur handlers need focusout + .focus(); native value setter + input/change.
  - A toast can vanish before it is read: capture it in the same evaluation.
</write-discipline>

<halt conditions="only these">
  H1 a credential prompt appears
  H2 an action would destroy real production data with no reversal
  H3 cursor > 60
  Everything else: fix it and keep going.
</halt>

<final>
  produce the mandatory report format required by the spec:
  per test — verdict, evidence, defect number if any, commit hash.
  then list every T*-test object still in production, for cleanup.
</final>
```

---

## Comment l'utiliser

**Relance en boucle** — colle le bloc précédé de `/loop ` :
le modèle se réveille tout seul, relit le curseur, reprend au test suivant.

**Session simple** — colle le bloc tel quel : il enchaîne jusqu'à l'arrêt de la
session, puis il suffit de le recoller pour reprendre exactement où il en était,
puisque `<resume>` recalcule le curseur depuis le git log et le rapport.

Ce qui rend la reprise fiable n'est pas le prompt : c'est que **chaque défaut est
un commit** et **chaque test une entrée du rapport**. L'état vit dans le dépôt,
pas dans la mémoire de la conversation.
