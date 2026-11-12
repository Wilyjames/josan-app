-- ============================================================================
--  LOT G 3, suite (11.11.2026) — DEUX DOMAINES DE PLUS POUR nummer_ziehen :
--  les dossiers AKTE (« AKTE-2026-0007 », lib/akte.js) et les pièces de la
--  Dokumentation (« DOK-2026-EL-0007 », modules/dokumentation/archiv.js).
--
--  Les deux tiraient « compteur du carnet + 1 » dans le navigateur. La
--  mécanique est celle de 20261111107000 (compteur verrouillé, plancher = le
--  plus haut numéro existant vu par le client, idempotent par demande), derrière
--  le MÊME interrupteur app_config.read_from["nummern_server"], AUS par défaut.
--  Le compteur du carnet (state:dokumentationen.zaehler) reste écrit comme
--  aujourd'hui : il suit le numéro donné, rien n'est renuméroté.
--
--  Droit exigé pour tirer = droit d'ÉCRIRE la clé que le geste écrit déjà
--  (state:akten pour un dossier, state:dokumentationen pour une pièce) : aucun
--  droit neuf. Deux lignes d'inscription, rien d'autre : ni table, ni fonction,
--  ni policy. Idempotente (on conflict do nothing). Dépend de 20261111107000.
--  Banc : src/__tests__/lot-g-1111/nummer-ziehen-pglite.test.js
-- ============================================================================
insert into public.nummern_domaenen (domaene, schluessel, bereich_form) values
  ('akte',          'state:akten',          '^[0-9]{4}$'),                 -- zone = l'année
  ('dokumentation', 'state:dokumentationen', '^[0-9]{4}-[A-Z0-9]{2,6}$')   -- zone = année-Abteilung (2026-EL)
on conflict (domaene) do nothing;
