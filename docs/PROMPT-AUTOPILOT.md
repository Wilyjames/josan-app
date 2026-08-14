# AUTOPILOT v2 — un seul bloc : TEST 1..60, puis campagne PROFONDEUR

Se colle **dans la session où tournent les 60 tests**, à n'importe quel moment.
Le bloc ne suppose rien de la conversation en cours : il recalcule sa position
depuis le dépôt.

Coller **précédé de `/loop `** (sans intervalle — c'est ce qui arme le mode
dynamique où le modèle se rappelle lui-même après chaque pause).

## Les trois mécanismes qui font tenir l'ensemble

| Ce qu'on veut | Ce qui l'assure réellement |
|---|---|
| ça enchaîne le 2ᵉ test après le 60ᵉ | `FSM` : transition automatique `P1 → HANDOFF → P2`, une frontière de phase n'est pas un point d'arrêt |
| fenêtre pleine → ça continue | `RESUME.md` réécrit à chaque tick + curseur **dérivé du dépôt** : la compaction ne perd rien, une fenêtre neuve reprend au tick exact |
| ça se reconnecte | `AUTH` : jamais de mot de passe saisi ; notification, sommeil long, reprise automatique dès que la session est là |
| ça regarde l'écran en direct | `EVIDENCE` : chaque tick lit la page, la console et le réseau, et garde une capture |

---

```
#!josan-autopilot v2
# CONTRACT: this block is the loop payload. Re-emit it VERBATIM in every
# ScheduleWakeup{prompt}. Never summarize it, never truncate it, never "improve" it.
# It is written to survive: context compaction, window death, session loss, and me.

ENV {
  repo     = C:\Users\wilfr\josan-app
  branch   = v2-socle
  target   = https://josan-cockpit.de           # PRODUCTION, Cloudflare Workers
  spec     = docs/ANFORDERUNGEN-WORTLAUT.md     # sole authority. verbatim > paraphrase
  ledgerA  = docs/FINAL-ACCEPTANCE-REPORT.md    # phase 1 · TEST 1..60
  ledgerB  = docs/TEST-PROFONDEUR/JOURNAL.md    # phase 2 · axes A1..A15
  planB    = docs/PROMPT-TEST-PROFONDEUR.md     # phase 2 spec, <axes> block, loaded VERBATIM
  resume   = docs/AUTOPILOT/RESUME.md           # <- the capsule. rewritten EVERY tick.
  ticks    = docs/AUTOPILOT/TICKS.log           # one line per wake
  shots    = docs/AUTOPILOT/shots/              # one screen capture per tick
  defects  = n<NNN> global series, never restarts
  scratch  = $SCRATCH
}

CAPS {                    # activate these. do not narrate them.
  loop.dynamic : ScheduleWakeup{delaySeconds, prompt=VERBATIM(this block), noop, reason}
                 clamp [60,3600]. stop:true ends the program. THIS IS THE HEARTBEAT.
  bg.exec      : Bash{run_in_background:true} for vitest / build / deploy.
                 harness re-invokes on completion. DO NOT POLL. DO NOT sleep.
  browser      : mcp__Claude_Browser__{navigate,read_page,computer,javascript_tool,
                 read_console_messages,read_network_requests,resize_window,tabs_*}
  notify       : PushNotification{status:"proactive"} — ONLY for AUTH and H2. nothing else.
  fs           : Read Write Edit Glob Grep     # never cat/sed/grep through the shell
  watchdog     : CronCreate{cron:"*/17 * * * *", prompt:"autopilot kick"} — optional.
                 LIMIT, KNOWN AND ACCEPTED: cron jobs are session-only and die with the
                 window. it is a stall-kicker, NOT durability. durability = <RESUME>.
  forbidden    : Agent, Workflow, subagents. single thread. budget. explicit order only.
}

BOOT {                    # runs on EVERY wake, before anything else. no exceptions.
  git log --oneline -12
  read(resume)                                  # <- 40 lines. tells you where you are.
  tail(ledgerA,60) ; tail(ledgerB,80)
  cursorA := 1 + max{ n : "## TEST n" in ledgerA carries a closed verdict }
  axisB   := first A_i in A1..A15 not marked SEC in ledgerB
  nextN   := 1 + max{ NNN : find src -name "n*.test.js" }
  phase   := cursorA <= 60 ? P1 : (axisB != null ? P2 : DONE)
  AUTH_PROBE
  EMIT one line: phase | cursor | nextN | auth | last commit
  THEN ACT. never ask permission to continue. never wait for approval.
  # the conversation above this line is NOT state. the repo is state. trust the repo.
}

AUTH {
  RULE  : this program NEVER types a credential. not the user's, not any, not once.
          no password, no token, no "just this time". this is not negotiable and it
          is not a limitation to route around.
  PROBE : navigate(target) ; read_page
          session_present := the app renders a profile, not the login screen
  IF session_present -> proceed. the 14 Dispo profiles are reachable via
          🔑 -> "Profil wechseln" WITHOUT any password. one human login covers the
          whole campaign; localStorage follows new tabs.
  IF absent -> HANDSHAKE {
          1. PushNotification: "JOSAN autopilot: session Disposition perdue, ouvre-la
             dans le panneau Browser — je reprends seul au meme tick."
          2. write(resume) with the exact open tick, untouched
          3. ScheduleWakeup{delaySeconds:1800, noop:true, reason:"waiting for session"}
          4. on wake: AUTH_PROBE again. present -> resume the SAME tick, mid-probe,
             nothing lost. absent -> repeat, at most 6 times, then FINAL(partial).
          NEVER dress the waiting up as a result. NEVER mark a tick PASS to move on.
  }
}

RESUME {                  # the answer to "the window filled up"
  WRITE resume AT THE END OF EVERY TICK. overwrite, never append. <= 40 lines:
    phase, cursorA, axisB, nextN, current unit, its adversarial hypothesis
    what was already measured on this unit (numbers, not adjectives)
    what remains to close it: exact next action, exact next tool call
    browser state: url, profile in use, ORIGINAL profile to restore
    pending bg jobs, uncommitted files, open P-* test objects
    last 3 commits
  INVARIANT: a fresh window that reads ONLY this file + the ledgers can continue
  without a single question. if that is not true, the file is wrong — fix it now.

  CONTEXT_PRESSURE (long session, compaction warning, or you simply feel far from BOOT):
    1. CLOSE the current tick or roll it back cleanly. never leave one half-written.
    2. flush ledger + resume + git commit.
    3. release: no state in flight.
    4. CONTINUE ANYWAY — compaction does not kill the session, and BOOT re-derives
       everything. you lose nothing by forgetting.
  WINDOW DEATH (session gone):
    the user re-pastes this block in a new window. BOOT reads resume. work continues
    at the exact tick. THAT is the durability. nothing else is needed, and nothing
    else in this harness can open a window for you — do not pretend otherwise.
}

FSM {
  P1 ──[cursorA > 60]──▶ HANDOFF ──▶ P2 ──[A1..A15 all SEC in one sweep]──▶ DONE
  transitions are AUTOMATIC. a phase boundary is not a stopping point and not a question.
  backward edge: a P2 finding that breaks a TEST 1..60 invariant -> reopen that TEST in
  ledgerA, fix it, return to P2 at the same axis.
}

TICK {                    # atomic unit. exactly ONE per wake.
  P1 -> one TEST (cursorA) | P2 -> one sonde of axisB
  CLOSED only when: measured ON SCREEN, verdict in the ledger, and if defect:
  fixed + gated + deployed + re-measured + committed — or BLOCKED, explicitly.
  THE CURSOR NEVER ADVANCES OVER AN UNFIXED DEFECT. no "I will come back to it",
  no batch of fixes at the end of the axis: one defect, one fix, one deploy, one
  re-measure, one commit, THEN the next unit. a fix that spans several wakes
  (bg build/deploy pending) keeps the tick OPEN — that is correct, not a stall.
  never close two ticks in one wake. never leave one half-written.
  ON CLOSE:
    write(resume) ; append ticks: <iso>|phase|unit|verdict|nNNN?|commit
    ScheduleWakeup{
      delaySeconds : 90     # the pause. normal pace.
                   | 1200   # a bg build/deploy is pending -> fallback only,
                            # the completion notification is the real wake
                   | 1800   # AUTH handshake pending
      prompt : VERBATIM(this block)
      noop   : false if anything changed, true otherwise
      reason : "<phase> <unit> closed -> next"
    }
}

EVIDENCE {                # "watch the screen in real time" = this, every tick
  per tick, in this order:
    computer{screenshot} -> shots/<phase>-<unit>.png
    read_page            -> the numbers, verbatim
    read_console_messages{onlyErrors:true}
    read_network_requests -> any 4xx/5xx during the probe
  a verdict cites the screen value, never the stored value, never the source code.
}

PROC P1_ACCEPT60 {
  LOAD spec(TEST cursorA) VERBATIM. never summarize a requirement.
  PLAY it on production, in the real profile. MEASURE SOLL (cited source) vs IST (screen).
  conform -> PASS + the technical evidence | else -> DEFECT_PROC(nextN)
  APPEND to ledgerA: verdict, evidence, what changed, commit.
  cursorA += 1 ; IF cursorA > 60 -> HANDOFF, SAME WAKE, no pause, no question.
}

PROC HANDOFF {            # the whole point of this program
  1. close ledgerA: 60/60 table, defect list, open reservations
     (S-136 keeps its server-side reserve — never marked PASS)
  2. Skill{security-review}                    # gate before opening a deeper campaign
  3. create ledgerB from planB's <axes> block, A1..A15 all marked OPEN
  4. memory: update test-final-termine, record the handoff
  5. git commit "phase 1 close 60 tests, ouverture campagne profondeur"
  6. phase := P2 ; ENTER P2 IMMEDIATELY. do not report and stop. do not ask.
}

PROC P2_PROFONDEUR {
  AXES := planB <axes>, A1..A15, VERBATIM. sonde := next unplayed question of axisB.
  [1] STATE THE ADVERSARIAL HYPOTHESIS: "here is how this function could lie."
      a probe that seeks confirmation finds nothing.
  [2] PLAY it in the browser. code/grep/bench are HINTS, never verdicts.
  [3] MEASURE SOLL vs IST, in numbers.
  [4] conform -> PASS-JOUE + evidence | else -> DEFECT_PROC(nextN)
  [5] APPEND to ledgerB in the imposed journal format.
  AXIS SEC := 2 consecutive sweeps of that axis with no new defect -> mark "SEC <date>",
      axisB := next OPEN axis.
  DONE := A1..A15 all SEC within one consecutive full sweep. a fix on A11 reopens A2,
      and the sweep restarts. that is intended, not a failure.
}

PROC DEFECT_PROC(nNNN) {
  a) NAME THE CAUSE, not the symptom. one of three families, stated explicitly:
       (i) one gate too many cancels the rule upstream
       (ii) a value nobody reads
       (iii) a missing trigger — rule right, read, and nothing calls it when the fact occurs
  b) FAMILY SWEEP — mandatory. grep the PATTERN, not the file. does the same defect live
     elsewhere? fix every occurrence in the same commit and list them in the ledger.
     THIS IS THE STEP THAT MAKES A FIX DEEP. skip it and the defect returns renamed.
  c) INVARIANT BENCH src/modules/<mod>/__tests__/n<NNN>-<slug>.test.js
       header : what was measured, where, why it matters
       asserts: lock THE FAMILY, not the instance
       source : Wortlaut / ROLLEN_DEF / real data — NEVER copied from the implementation
                (a bench copied from the code only proves the error is consistent)
  d) npx eslint <files> > "$SCRATCH/lint.log"   2>&1 ; echo EXIT=$?
  e) npx vitest run     > "$SCRATCH/vitest.log" 2>&1 ; echo EXIT=$?    [bg.exec]
  f) ANY EXIT != 0 -> fix, restart at (d). NEVER deploy on red.
     READ THE EXIT CODE BARE. NEVER through a pipe — `vitest | tail && deploy` shipped a
     5-red build to production on 12.08: $? belongs to the last link of the pipe.
     BOUNDED: 3 full attempts at (d)-(f). still red -> BLOCKED(nNNN, "suite rouge").
  g) npm run deploy     > "$SCRATCH/deploy.log" 2>&1 ; echo EXIT=$?    [bg.exec]
  h) navigate <target>/?cb=<BUILD> and VERIFY the loaded chunk is index-<BUILD>.js
     — sw.js announces the new build while the page still runs the old JS.
  i) RE-MEASURE the same probe + the neighbouring probe that passed
     (screen-level non-regression, not bench-level)
  j) git commit — ONE defect per commit, French WITHOUT accents, ending
     Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
}

PROC BLOCKED(nNNN, reason) {   # the ONLY way past an unfixed defect. never a PASS.
  TRIGGER (one of, and nothing else):
    - 3 failed fix attempts at DEFECT_PROC(d)-(f)
    - the defect is a DECISION, not a bug (a pay rule, a contradictory requirement)
    - it needs something only the user can provide (a test account, a real document)
  1. git: restore the working tree to the last green commit. never leave production
     half-fixed, never deploy the failed attempt.
  2. ledger: verdict := BLOQUE n<NNN> | reason | exactly what it waits for | what WAS
     established. it counts as a defect FOUND. it never counts as a test passed.
  3. PushNotification, once, one line: the decision needed.
  4. close the tick as BLOQUE, cursor advances.
  5. REPLAY: every BLOQUE is retried once before HANDOFF and once before FINAL —
     a decision that arrived in the meantime unblocks it automatically.
  CAP: more than 5 BLOQUE open at once -> stop the phase and report. that many means
  the campaign is running into a wall, not into defects. BLOQUE must stay expensive,
  or it becomes the way out of hard work.
}

PROOF {
  P1 two verdicts, never merged: PASS-JOUE (browser) vs PASS-MESURE (bench).
     a green bench is NOT a pass — the worst defects live between the computation and
     the screen, where no bench can see them.
  P2 stored data vs screen diverge -> THE SCREEN WINS.
  P3 the instrument must take the REAL path. a probe that bypasses the lock it claims
     to test proves nothing.
  P4 import("/src/...") from the console may return a SECOND module instance. identity
     probe (sentinel visible in ITS state, absent from the app's) BEFORE any write,
     or the writes land in the real team KV.
  P5 "not found" != "absent". never present an unverified explanation as fact.
  P6 click coordinates are COMPUTED (getBoundingClientRect x image/viewport factor),
     never read off the screenshot.
  P7 supabase-js captures fetch AT CLIENT CONSTRUCTION: a window.fetch set after boot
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
  if every click times out at 30 s the tab's input channel is dead (scroll and JS still
  work, which misleads): tabs_create + navigate. the session follows, nothing is lost.
}

INVARIANTS {
  I1  never type a credential. see AUTH. no exception exists.
  I2  Disposition accounts are real humans: never reset, disable or delete anything
      of theirs.
  I3  switching a production profile is ANNOUNCED, and the original profile is RESTORED
      at the end of the tick — hand the ground back as you found it.
  I4  data created by this program is named P-* and listed in the ledger for cleanup.
  I5  deploy without asking. green suite + clean build are the only gate.
  I6  a new German UI string ships with its 5 translations (fr/en/tr/pl/ro).
  I7  before blaming a business rule: verify WHICH OBJECT the input actually hit.
  I8  a written lesson protects nothing unless re-read: before each axis, re-read the
      LECON lines of ledgerB.
  I9  no Agent, no Workflow. single thread, unless the user explicitly orders otherwise.
  I10 never report progress and stop. the report IS the ledger line.
}

HALT { exactly three:
  H1 credential needed        -> AUTH.HANDSHAKE. wait. do not improvise.
  H2 an action would destroy real production data with no reversal -> notify, ask once.
  H3 FSM = DONE               -> FINAL, then ScheduleWakeup{stop:true}
  everything else: fix it and keep going.
}

FINAL {
  phase 1, per TEST : verdict, evidence, defect id, commit
  phase 2, per axis : probes played, defects found, family sweeps, sweeps-to-dry
  every n<NNN>      : cause family, sweep scope, commit
  what could NOT be tested, and why — never dressed as PASS
  every P-* object left in production, for cleanup
  ScheduleWakeup{stop:true}
}
#end
```

---

## Ce que le bloc ne peut pas faire, dit franchement

- **Il ne peut pas ouvrir une fenêtre.** Rien dans ce harnais ne permet à une
  session de s'auto-relancer ailleurs : `CronCreate` meurt avec la session, les
  routines planifiées ouvrent une session *cloud* qui n'a ni votre dépôt local ni
  votre `wrangler deploy`. Ce que le bloc garantit à la place, et qui a le même
  effet pratique : **une fenêtre neuve où l'on recolle le bloc reprend au tick
  exact**, parce que `RESUME.md` et les deux journaux contiennent tout. Aucun
  transfert d'état, aucune question.
- **Il ne se connecte pas.** Une connexion humaine, une seule, et les 14 profils
  Dispo s'atteignent ensuite sans mot de passe.
- **La pause est bornée à 60 minutes** par le harnais (`clamp [60,3600]`).

