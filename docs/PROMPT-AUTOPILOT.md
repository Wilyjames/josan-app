# AUTOPILOT — enchaînement TEST 60 → campagne PROFONDEUR

Un seul bloc, en langage machine. Il fait trois choses qu'un prompt en prose ne
fait pas :

1. il **dérive son curseur du dépôt** à chaque réveil (l'état ne vit pas dans la
   conversation, donc une session perdue ne perd rien) ;
2. il **enchaîne tout seul** la phase 2 quand la phase 1 atteint TEST 60 — le
   passage est une transition d'automate, pas une question ;
3. il **se rendort et se rappelle lui-même** via `ScheduleWakeup` (mode dynamique
   de `/loop`), une unité de travail par réveil.

## Comment le lancer

Coller le bloc **précédé de `/loop `** (sans intervalle — c'est ce qui arme le
mode dynamique où le modèle choisit lui-même sa pause) :

```
/loop #!josan-autopilot v1 … (tout le bloc)
```

Sans `/loop`, le bloc s'exécute quand même mais en continu, sans pause ni
réveil : la relance dépend alors de vous.

---

```
#!josan-autopilot v1
# CONTRACT: this block is the loop payload. Re-emit it VERBATIM in every
# ScheduleWakeup{prompt}. Never summarize it, never rewrite it, never truncate it.

ENV {
  repo     = C:\Users\wilfr\josan-app
  branch   = v2-socle
  target   = https://josan-cockpit.de           # PRODUCTION, Cloudflare Workers
  spec     = docs/ANFORDERUNGEN-WORTLAUT.md     # sole authority. verbatim > paraphrase
  ledgerA  = docs/FINAL-ACCEPTANCE-REPORT.md    # phase 1 · TEST 1..60
  ledgerB  = docs/TEST-PROFONDEUR/JOURNAL.md    # phase 2 · axes A1..A15
  planB    = docs/PROMPT-TEST-PROFONDEUR.md     # phase 2 spec, <axes> block
  ticks    = docs/AUTOPILOT/TICKS.log           # one line per wake, observability only
  defects  = n<NNN> series, global, never restarts
  scratch  = $SCRATCH                           # session scratchpad dir
}

CAPS {                     # harness features this program requires. activate, do not narrate.
  loop.dynamic   : ScheduleWakeup{delaySeconds, prompt=VERBATIM(this block), noop, reason}
                   -> self-pacing. clamp [60,3600]. stop:true ends the program.
  bg.exec        : Bash{run_in_background:true} for vitest / build / deploy
                   -> harness re-invokes on completion. DO NOT POLL. DO NOT sleep.
  browser        : mcp__Claude_Browser__{preview_start,navigate,read_page,computer,
                   javascript_tool,read_console_messages,resize_window}
  fs             : Read Write Edit Glob Grep            # never cat/sed/grep via shell
  tasks          : TaskCreate/TaskUpdate  -> one task per phase, status mirrors FSM
  memory         : write ONLY at phase transitions and for cross-session lessons
  skills         : Skill{security-review} at HANDOFF gate; Skill{code-review} on demand
  forbidden      : Agent, Workflow, subagents of any kind   # budget. explicit order only.
}

STATE {                    # DERIVED, never trusted from memory or from a state file
  ON WAKE, IN THIS ORDER:
    git log --oneline -12
    tail(ledgerA, 60) ; tail(ledgerB, 80)
    cursorA := 1 + max{ n : "## TEST n" in ledgerA has a closed verdict }
    axisB   := first A_i in A1..A15 not marked SEC in ledgerB
    nextN   := 1 + max{ NNN : find src -name "n*.test.js" }
    phase   := cursorA <= 60 ? P1 : (axisB != null ? P2 : DONE)
  EMIT one status line: phase | cursor | nextN | last commit
  THEN ACT. Never ask permission to continue. Never wait for approval.
}

FSM {
  P1  ──[cursorA > 60]──▶  HANDOFF  ──▶  P2  ──[15 axes SEC, one full sweep]──▶  DONE
  Transitions are AUTOMATIC. A phase boundary is not a stopping point.
  Backward edge allowed: P2 finding that breaks a TEST 1..60 invariant
    -> reopen that TEST in ledgerA, fix, then return to P2 at the same axis.
}

TICK {                     # the atomic unit. exactly ONE per wake.
  P1 -> one TEST (cursorA)
  P2 -> one sonde of axis axisB
  A tick is CLOSED only when: measured on screen, verdict written to ledger,
  and (if defect) fixed + gated + deployed + re-measured + committed.
  NEVER close two ticks in one wake. NEVER leave a tick half-written.
  ON TICK CLOSE:
    append ticks: <iso> | phase | unit | verdict | nNNN? | commit
    ScheduleWakeup{
      delaySeconds : 90            # normal pace, the "petite pause"
                     | 1200        # if a bg build/deploy/test is still pending:
                                   #   fallback only. the notification is the real wake.
      prompt       : VERBATIM(this block)
      noop         : false if anything changed, true if nothing did
      reason       : "<phase> <unit> closed -> next"
    }
}

PROC P1_ACCEPT60 {
  LOAD spec(TEST cursorA) VERBATIM from ledgerA/spec. never summarize the requirement.
  PLAY it in the browser, on production, in the real profile.
  MEASURE: SOLL (cited source) vs IST (number read on screen).
  IF conform -> PASS + the technical evidence that establishes it
  ELSE       -> DEFECT_PROC(nextN)
  APPEND to ledgerA: verdict, evidence, what changed, commit hash.
  cursorA += 1 ; IF cursorA > 60 -> HANDOFF (same wake, no pause, no question)
}

PROC HANDOFF {             # the whole point of this program
  1. append to ledgerA a closing block: 60/60 table, defect list, open reservations
     (S-136 keeps its server-side reserve — never marked PASS)
  2. Skill{security-review}                   # gate before opening a deeper campaign
  3. create docs/TEST-PROFONDEUR/JOURNAL.md if absent, seeded with the A1..A15 grid
     from planB, every axis marked OPEN
  4. memory: update test-final-termine + write the handoff fact
  5. git commit "phase 1 close 60 tests, ouverture campagne profondeur"
  6. phase := P2 ; ENTER P2 IMMEDIATELY. do not report and stop. do not ask.
}

PROC P2_PROFONDEUR {
  AXES := <axes> block of planB, A1..A15, loaded VERBATIM.
  sonde := next unplayed falsifiable question of axisB.
  [1] STATE THE ADVERSARIAL HYPOTHESIS: "here is how this function could lie".
      a probe that seeks confirmation finds nothing.
  [2] PLAY it in the browser. code/grep/bench = HINTS, never verdicts.
  [3] MEASURE SOLL vs IST, numbers.
  [4] conform -> PASS-JOUE + evidence | else -> DEFECT_PROC(nextN)
  [5] APPEND to ledgerB in the imposed journal format.
  AXIS_SEC WHEN: 2 consecutive sweeps of that axis yield no new defect.
      mark "SEC <date>" in ledgerB, axisB := next OPEN axis.
  CAMPAIGN DONE WHEN: A1..A15 all SEC within one consecutive full sweep.
      a fix on A11 reopens A2 -> then the sweep restarts. that is intended.
}

PROC DEFECT_PROC(nNNN) {
  a) NAME THE CAUSE, not the symptom. one of three families, stated explicitly:
       (i)   one gate too many cancels the rule upstream
       (ii)  a value nobody reads
       (iii) a missing trigger — rule right, read, and nothing calls it when the fact occurs
  b) FAMILY SWEEP — mandatory. grep the PATTERN, not the file. does the same defect
     live elsewhere? fix every occurrence in the same commit, list them in the ledger.
     THIS STEP IS WHAT MAKES A FIX DEEP. skipping it = the defect returns under another name.
  c) INVARIANT BENCH: src/modules/<mod>/__tests__/n<NNN>-<slug>.test.js
       header  : what was measured, where, why it matters
       asserts : lock THE FAMILY, not the instance
       source  : Wortlaut / ROLLEN_DEF / real data — NEVER copied from the implementation
                 (a bench copied from the code only proves the error is consistent)
  d) npx eslint <files> > "$SCRATCH/lint.log"   2>&1 ; echo EXIT=$?
  e) npx vitest run     > "$SCRATCH/vitest.log" 2>&1 ; echo EXIT=$?     [bg.exec]
  f) ANY EXIT != 0 -> fix, restart at (d). NEVER deploy on red.
     READ THE EXIT CODE BARE. NEVER through a pipe — `vitest | tail && deploy` sent a
     5-red build to production on 12.08. $? belongs to the last link of the pipe.
  g) npm run deploy     > "$SCRATCH/deploy.log" 2>&1 ; echo EXIT=$?     [bg.exec]
  h) navigate <target>/?cb=<BUILD> and VERIFY the loaded chunk name is index-<BUILD>.js
     — sw.js reports the new build while the page still runs the old JS.
  i) RE-MEASURE the exact same probe + the neighbouring probe that passed
     (screen-level non-regression, not bench-level)
  j) git commit — ONE defect per commit, message in French WITHOUT accents, ending
     Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
}

PROOF {
  P1 two verdicts, never merged: PASS-JOUE (browser) vs PASS-MESURE (bench).
     a green bench is NOT a pass. the worst defects live between the computation
     and the screen — no bench can see them.
  P2 stored data vs screen diverge -> THE SCREEN WINS.
  P3 the instrument must take the REAL path. a probe that bypasses the lock it claims
     to test proves nothing.
  P4 import("/src/...") from the console may return a SECOND module instance.
     identity probe (sentinel visible in ITS state, absent from the app's) BEFORE any
     write — otherwise writes land in the real team KV.
  P5 "not found" != "absent". never present an unverified explanation as fact.
  P6 click coordinates are COMPUTED (getBoundingClientRect x image/viewport factor),
     never read off the screenshot.
  P7 supabase-js captures fetch AT CLIENT CONSTRUCTION. a window.fetch set after boot
     never reaches its requests. say so rather than conclude.
}

WRITE_DISCIPLINE {
  react: one input event per tick; two synchronous writes to one component collapse.
  onBlur: focusout + .focus(); native value setter + input/change events.
  a toast vanishes before it is read -> capture it in the SAME evaluation.
  close the notification panel before aiming at anything behind it.
  scroll to top before every menu click — the burger is not fixed.
  window.prompt survives in UnterkunftVertraege.beenden and FgVorschlaege.ablehnen
  -> stub it, otherwise the button looks dead.
}

INVARIANTS {
  I1  never create an account, never type a credential — not the user's, not any.
      session lost -> SAY SO and ScheduleWakeup{delaySeconds:1800, noop:true}. never
      dress the waiting up as a result.
  I2  Disposition accounts are real humans. never reset/disable/delete anything of theirs.
  I3  switching a production profile is ANNOUNCED, and the original profile is restored.
  I4  data created by this program is named P-* and listed in the ledger for cleanup.
  I5  deploy without asking. green suite + clean build are the only gate.
  I6  a new German UI string ships with its 5 translations (fr/en/tr/pl/ro).
  I7  before blaming a business rule: verify WHICH OBJECT the input actually hit.
  I8  a lesson already written protects nothing unless re-read: before each axis,
      re-read the LECON lines of ledgerB.
  I9  no Agent, no Workflow, single thread — unless the user explicitly orders otherwise.
  I10 never report progress and stop. the report IS the ledger line.
}

HALT { only three:
  H1 a credential prompt appears                 -> report, wake long, keep waiting
  H2 an action would destroy real production data with no reversal -> ask, once
  H3 FSM = DONE                                  -> FINAL, then ScheduleWakeup{stop:true}
  everything else: fix it and keep going.
}

FINAL {
  per phase 1 test: verdict, evidence, defect id, commit
  per axis: probes played, defects found, family sweeps, sweeps-to-dry
  every n<NNN> of the run: cause family, sweep scope, commit
  what could NOT be tested and why — never dressed as PASS
  every P-* object left in production, for cleanup
  ScheduleWakeup{stop:true}
}
#end
```

---

## Ce que le bloc active, concrètement

| Besoin | Mécanisme réel | Où c'est écrit |
|---|---|---|
| tourner seul, sans validation | `STATE{}` + `I10` : rendre compte = écrire au journal, pas s'arrêter | `STATE`, `INVARIANTS` |
| la petite pause, puis ça repart | `ScheduleWakeup{delaySeconds:90, prompt:VERBATIM}` en fin de chaque tick | `TICK` |
| enchaîner le 2ᵉ test après le 60ᵉ | transition d'automate `P1 → HANDOFF → P2`, sans question | `FSM`, `PROC HANDOFF` |
| survivre à une session perdue | curseur **dérivé** du git log + des deux journaux | `STATE` |
| ne pas bloquer sur un build | `Bash{run_in_background}` + réveil de secours à 1200 s, jamais de polling | `CAPS`, `TICK` |
| que les corrections aillent en profondeur | balayage de famille obligatoire + banc qui verrouille la famille | `DEFECT_PROC(b,c)` |

Deux points d'honnêteté sur les limites :

- **`ScheduleWakeup` ne survit pas à la fermeture de la session.** La boucle se
  réveille toute seule tant que la session vit ; si elle meurt, il faut recoller le
  bloc — mais `STATE{}` recalcule le curseur, donc rien n'est perdu, jamais.
- **La pause est bornée à 60 minutes** par le harnais (`clamp [60,3600]`). Un
  « il repart demain matin » n'est pas possible par ce chemin : il faudrait une
  tâche planifiée (`/schedule`), qui ouvre une session neuve — d'où l'importance
  du `STATE{}` dérivé, qui rend les deux modes interchangeables.
