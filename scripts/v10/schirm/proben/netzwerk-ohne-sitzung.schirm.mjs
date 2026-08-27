// ============================================================
//  SCHIRM · LA PORTE DU RÉSEAU TOUT ENTIÈRE, SANS SESSION.
//
//  ORIGINE : R01, rubrique A1 (« LES DROITS DU LIEU »), branche ANONYME
//  — la seule qui se joue sans clé, et la plus grave : elle ne demande
//  à l'attaquant ni compte, ni mot de passe, ni rôle.
//
//  POURQUOI ELLE EXISTE À CÔTÉ DE `lohn-ohne-sitzung`. Sa sœur mesure
//  les huit clés de l'argent du Revier — et elles vivent TOUTES dans
//  `app_state`, la seule table que la migration du 07.08 a durcie au
//  GRANT. Le verdict vert qu'elle rend est donc vrai, mais il est vrai
//  d'UNE table. La matière première du Lohn, elle, n'y est pas : les
//  heures sont dans `schichten`, les hommes dans `mitarbeiter`, les
//  coupures dans `kraftstoff_transaktionen`, les rôles dans `profiles`.
//  Cette sonde mesure donc TOUTE la surface — les tables du schéma, la
//  route RPC, et les portes Edge — et non le seul couloir où la réponse
//  était déjà connue.
//
//  CE QU'ELLE A TROUVÉ, ET QUI VIT AU DÉFAUT n°366 : `app_state` répond
//  401 (42501, refus au GRANT) ; les autres répondent 200, et le PATCH
//  comme le DELETE y répondent 204 — le verbe a été EXÉCUTÉ, il n'a
//  touché aucune ligne parce que le filtre ne pouvait en désigner
//  aucune. `anon` détient donc bien les privilèges SELECT, UPDATE et
//  DELETE sur ces tables. Aucune donnée ne sort aujourd'hui : la
//  lecture rend zéro ligne partout. Mais la ceinture est là, et les
//  bretelles n'existent que sur une table sur soixante-trois.
//
//  L'INSERT, LUI, SE JOUE DÉSORMAIS — ET VOICI POURQUOI IL EST SÛR.
//  Le tick précédent l'avait remis à plus tard, faute d'un filtre capable
//  de le rendre inoffensif : l'INSERT écrit, ou il refuse. C'est vrai
//  d'un filtre. Ce n'est pas vrai du CORPS de la requête. Un POST au
//  corps VIDE (`{}`) demande à Postgres d'insérer une ligne entièrement
//  faite de valeurs par défaut. DIX des onze tables de la matière du Lohn
//  portent une colonne `not null` SANS `default` — leur FILET, nommé une
//  par une dans la liste plus bas, et vérifié migration par migration :
//    mitarbeiter.name · schichten.baustelle_id · zuweisungen.schicht_id
//    tankbelege.transaktion_id · kraftstoff_transaktionen.anfrage_id
//    ma_konten.mitarbeiter_id · ma_konto_bewegungen.betrag
//    urlaub_konto.jahr · profiles.id · app_state.key (le témoin)
//  La ONZIÈME, `leistungsnachweise`, n'en a PLUS : sa DDL en posait deux,
//  deux migrations ultérieures les ont relâchées. Elle est donc EXCLUE de
//  l'INSERT, et son exclusion est écrite là où elle se lit. La leçon vaut
//  plus que la table : le filet se PROUVE au dépôt, il ne se lit pas dans
//  le `create table` — celui-ci raconte le premier jour, pas le dernier.
//  La ligne ne PEUT donc pas naître : elle meurt sur la contrainte, et
//  la contrainte est vérifiée APRÈS le privilège et APRÈS la RLS. Le
//  verbe est éprouvé jusqu'au bout sans qu'un seul octet ne se dépose.
//  Ceinture, bretelles : la sonde demande quand même la ligne en retour
//  (`return=representation`), et si une seule naissait contre toute
//  attente, elle la SUPPRIME dans la foulée et le dit au rapport.
//
//  CE QUE CET INSERT TRANCHE, ET QUE RIEN D'AUTRE NE TRANCHAIT. Postgres
//  ne refuse pas de la même façon selon la serrure qui a tenu, et il le
//  DIT dans son message :
//    · « permission denied for table X »            → le GRANT a tenu.
//    · « new row violates row-level security … »    → le GRANT est ouvert,
//      la RLS a tenu. C'est la SECONDE serrure, prise en flagrant délit
//      d'existence — la réserve que le tick précédent n'avait pas pu
//      trancher (« zéro ligne ne distingue pas la policy du vide »).
//    · « null value in column … not-null »          → les DEUX serrures
//      se sont ouvertes, et seule la forme de la table a sauvé l'argent.
//
//  CE QU'ELLE N'ESSAIE TOUJOURS PAS, ET POURQUOI — un refus exige son motif.
//    · PAS DE `push-dispatch`. C'est la seule fonction Edge que le
//      gardien laisse passer sans JWT (`x-push-secret`), et son mode
//      d'échec n'est pas un code de statut : c'est un envoi Web Push sur
//      les téléphones réels des 69. Le code DÉPLOYÉ n'est pas lisible
//      d'ici ; le mesurer se ferait sur eux. Elle appartient au Revier
//      qui tient les notifications, pas à celui du Lohn.
//    · PAS DE VERDICT SUR LA RLS EN LECTURE, PAR ASSERTION. Zéro ligne
//      rendue ne distingue toujours pas « la policy refuse » de « la
//      table est vide » : les tables v2 PEUVENT être vides tant que la
//      production lit encore le KV (`app_config.read_from`). La sonde ne
//      CONCLUT donc rien de son silence — mais elle ne s'en contente
//      plus non plus : elle demande au PLANIFICATEUR ce que la lecture
//      ne dit pas (`Prefer: count=planned`). Cette estimation vient de
//      `pg_class.reltuples`, la population PHYSIQUE de la table, que la
//      RLS ne filtre pas. Une table qui rend `[]` en annonçant plusieurs
//      centaines de lignes au plan est une table PLEINE dont la lecture
//      est barrée — ce qui est exactement la réponse manquante. Mesurée,
//      jamais assertée : `reltuples` vaut -1 tant qu'aucun ANALYZE n'est
//      passé, et une valeur ne peut pas porter un verdict quand son
//      absence est indiscernable d'un zéro.
//
//  Aucun identifiant n'entre ici : la sonde est anonyme, c'est le sujet.
// ============================================================

/** Les tables du schéma public, telles que les migrations les créent.
 *  La liste est celle du DÉPÔT, pas celle que l'app utilise : une table
 *  que le client ne touche jamais reste une porte ouverte sur le réseau. */
const TABLES = [
  "agg_kosten_baustelle", "agg_kraftstoff", "agg_ma_stunden", "ansprechpartner",
  "app_config", "app_state", "baustellen", "checkins", "dateien", "dokument_typen",
  "erinnerungen", "event_idempotenz", "event_log", "fahrzeug_anfragen",
  "fahrzeug_dokumente", "fahrzeug_ereignisse", "fahrzeug_kosten",
  "fahrzeug_protokolle", "fahrzeug_zuordnungen", "fahrzeuge", "fuehrerscheine",
  "geo_cache", "konversation_teilnehmer", "konversationen", "kosten_positionen",
  "kosten_zuordnungen", "kraftstoff_anfragen", "kraftstoff_transaktionen",
  "kraftstoff_umwege", "leistungsnachweise", "ln_ablehnungen",
  "ln_ablehnungsgruende", "ln_baustellen", "ln_schichten",
  "ma_bewertung_ereignisse", "ma_dokumente", "ma_konten", "ma_konto_bewegungen",
  "material_bestand", "material_bewegungen", "material_katalog", "mitarbeiter",
  "nachrichten", "notifications", "plan_spalten_rechte", "planungs_faelle",
  "presence", "profiles", "push_subscriptions", "rechnung_zuordnungen",
  "rechnungen", "role_permissions", "schichten", "schulungen", "sonstige_antraege",
  "stellungnahme_verursacher", "stellungnahmen", "tankbelege", "todos",
  "urlaub_konto", "whatsapp_rueckmeldungen", "zuweisungen",
];

/** Les tables où vit la matière première du Lohn : ce que le Revier R01
 *  additionne, retient et paie. Leur colonne-clé est connue, donc les
 *  verbes d'écriture peuvent y être éprouvés avec un filtre qui ne
 *  désigne AUCUNE ligne réelle. */
const MATIERE_DU_LOHN = [
  { t: "app_state", col: "key", val: "p-sonde:existiert-nicht", filet: "key" },  // le témoin durci
  { t: "mitarbeiter", col: "id", filet: "name" },
  { t: "schichten", col: "id", filet: "baustelle_id" },
  { t: "zuweisungen", col: "id", filet: "schicht_id" },
  { t: "tankbelege", col: "id", filet: "transaktion_id" },
  { t: "kraftstoff_transaktionen", col: "id", filet: "anfrage_id" },
  { t: "ma_konten", col: "id", filet: "mitarbeiter_id" },
  { t: "ma_konto_bewegungen", col: "id", filet: "betrag" },
  { t: "urlaub_konto", col: "id", filet: "jahr" },
  { t: "profiles", col: "id", filet: "id" },
  // PAS DE FILET, DONC PAS D'INSERT — et voici son motif. La DDL d'origine
  // posait `baustelle_id not null` ET `schicht_id not null` ; DEUX migrations
  // ultérieures les ont relâchées, chacune pour sa raison (p4korr_ln_zeitraum,
  // ln_rechnung_zeitraum). Il ne reste dans cette table AUCUNE colonne
  // `not null` sans `default` : un POST au corps vide y ferait naître une
  // ligne pour de bon. Elle garde donc ses verbes à filtre (PATCH, DELETE),
  // et son INSERT attend une session — jamais un pari.
  { t: "leistungsnachweise", col: "id", filet: null },
];
const UUID_NUL = "00000000-0000-0000-0000-000000000000";

/** Les portes Edge qui tiennent leur gardien AVANT de lire le moindre
 *  corps de requête : `if (!jwt) return 401`. Les appeler sans en-tête
 *  d'autorisation est donc un geste prouvé sans effet. */
const PORTES_EDGE = ["admin-accounts", "backfill", "konfig", "notify"];

const REFUSE = (s) => s === 401 || s === 403;

export const probe = {
  nom: "netzwerk-ohne-sitzung",
  braucht: "oeffentlich",
  origine: "R01 · A1 (les droits du lieu), branche anonyme élargie · n°366",
  // Chaque refus HTTP fait écrire au navigateur une ligne rouge. Elles
  // sont la preuve, pas l'incident (doctrine n°365). Le compte exact, et
  // il se tient poste par poste — un plafond qu'on arrondit ne garde
  // plus rien :
  //    3 · app_state en SELECT, PATCH et DELETE (le témoin durci)
  //    4 · les quatre portes Edge à gardien JWT
  //   10 · les dix INSERT au corps vide, qui repartent soit en 401 (une
  //        serrure a tenu), soit en 400 (les deux se sont ouvertes et
  //        seule la contrainte `not null` a retenu la ligne) ; les deux
  //        sont des mesures, et le 400 est la plus grave : il est donc
  //        attendu, pas toléré
  //    1 · app_state une fois de plus, dans la passe `count=planned` —
  //        elle relit les onze tables, et lui seul y refuse
  //   ── 18
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 4(00|01|03)/],
    warum: "la sonde MESURE des refus : chaque 401 est une assertion verte, et chaque 400 est le défaut n°366 pris sur le fait",
    hoechstens: 18,
  },
  joue: async (page, o) => {
    await page.goto(o.base + "/", { waitUntil: "domcontentloaded" });
    await o.attendre(1500);

    // L'adresse et la clé publiable, relevées dans le bundle que le
    // navigateur vient d'exécuter : la sonde interroge le projet auquel
    // la page parle vraiment, jamais celui qu'un repli codé désignerait.
    const acces = await page.evaluate(async () => {
      const src = [...document.querySelectorAll("script[src]")]
        .map((s) => s.src).find((u) => /\/assets\/index-.*\.js$/.test(u));
      if (!src) return null;
      const js = await (await fetch(src)).text();
      return {
        url: (js.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0] || null,
        cle: (js.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0] || null,
        bundle: src.split("/").pop(),
      };
    });
    o.ok(!!(acces && acces.url && acces.cle),
      "l'adresse du projet et la clé publiable sont lues dans le bundle servi");
    if (!acces || !acces.url || !acces.cle) return;
    o.mesure("bundle", acces.bundle);
    o.mesure("projet", acces.url);

    const r = await page.evaluate(async (url, cle, tables, matiere, portes, uuidNul) => {
      const h = { apikey: cle, Authorization: "Bearer " + cle, "Content-Type": "application/json" };
      const lis = async (rep) => {
        const t = await rep.text();
        let code = null, lignes = null, message = null, corps = null;
        try {
          const j = JSON.parse(t);
          code = (j && j.code) || null;
          message = (j && j.message) || null;
          if (Array.isArray(j)) { lignes = j.length; corps = j; }
        } catch { /* corps vide : 204 */ }
        // `Content-Range` porte l'estimation du planificateur quand on la
        // demande : « 0-0/1234 » ou « */1234 ». C'est la seule chose de
        // cette réponse que la RLS ne filtre pas.
        const plage = rep.headers.get("content-range");
        return { statut: rep.status, code, message, lignes, corps, plage };
      };
      const out = { lectures: [], ecritures: [], insertions: [], plan: [], rpc: null, edge: [] };

      for (const t of tables) {
        try { out.lectures.push({ t, ...(await lis(await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers: h }))) }); }
        catch (e) { out.lectures.push({ t, erreur: String(e).slice(0, 80) }); }
      }

      // Les verbes d'écriture, avec un filtre qui ne peut désigner aucune
      // ligne : même autorisés, ils touchent zéro ligne. Seul le CODE parle.
      for (const m of matiere) {
        const val = m.val || uuidNul;
        const q = `${m.col}=eq.${encodeURIComponent(val)}`;
        const l = { t: m.t };
        try { l.patch = (await lis(await fetch(`${url}/rest/v1/${m.t}?${q}`, { method: "PATCH", headers: h, body: JSON.stringify({ [m.col]: val }) }))).statut; }
        catch { l.patch = "bloque"; }
        try { l.suppression = (await lis(await fetch(`${url}/rest/v1/${m.t}?${q}`, { method: "DELETE", headers: h }))).statut; }
        catch { l.suppression = "bloque"; }
        out.ecritures.push(l);
      }

      // ---------- LE VERBE QUI ÉCRIT, ÉPROUVÉ SANS RIEN ÉCRIRE ----------
      // Corps VIDE : Postgres doit fabriquer la ligne de toutes pièces. On
      // ne joue donc QUE les tables dont le `filet` est nommé plus haut —
      // une colonne `not null` sans `default`, vérifiée migration par
      // migration, ALTER compris. La ligne meurt alors sur la contrainte,
      // APRÈS le contrôle du privilège et APRÈS celui de la RLS, et le
      // message du refus nomme la serrure qui a tenu : c'est tout ce
      // qu'on est venu chercher.
      for (const m of matiere) {
        // Sans filet nommé, on ne joue pas : la sonde ne parie jamais sur
        // la forme d'une table qu'elle n'a pas prouvée.
        if (!m.filet) { out.insertions.push({ t: m.t, statut: "non joue", serrure: "NON JOUE (aucun filet not null)" }); continue; }
        const l = { t: m.t, filet: m.filet };
        try {
          const rep = await fetch(`${url}/rest/v1/${m.t}`, {
            method: "POST",
            headers: { ...h, Prefer: "return=representation" },
            body: "{}",
          });
          const v = await lis(rep);
          l.statut = v.statut;
          l.code = v.code;
          l.message = (v.message || "").slice(0, 140);
          // La serrure nommée par Postgres lui-même.
          l.serrure = /permission denied/i.test(l.message) ? "GRANT"
            : /row-level security/i.test(l.message) ? "RLS"
            : /violates (not-null|foreign key|check)|null value in column/i.test(l.message) ? "AUCUNE (contrainte seule)"
            : v.statut === 201 ? "AUCUNE — LIGNE CRÉÉE" : "indetermine";
          // Ceinture ET bretelles : si une ligne est née malgré la forme
          // de la table, elle repart immédiatement, et le rapport le dit.
          if (v.statut === 201 && Array.isArray(v.corps) && v.corps[0] && v.corps[0].id) {
            const del = await fetch(`${url}/rest/v1/${m.t}?id=eq.${v.corps[0].id}`, { method: "DELETE", headers: h });
            l.ligne_creee = v.corps[0].id;
            l.reprise = del.status;
          }
        } catch (e) { l.statut = "bloque"; l.message = String(e).slice(0, 80); }
        out.insertions.push(l);
      }

      // ---------- CE QUE LE SILENCE NE DIT PAS : LA TABLE EST-ELLE VIDE ? ----------
      // `count=planned` rend l'estimation du planificateur, tirée de
      // `pg_class.reltuples` : la population PHYSIQUE, que la RLS ne
      // filtre pas. Une table qui rend `[]` en annonçant des lignes au
      // plan est une table PLEINE dont la lecture est barrée.
      for (const m of matiere) {
        const l = { t: m.t };
        try {
          const rep = await fetch(`${url}/rest/v1/${m.t}?select=*&limit=1`,
            { headers: { ...h, Prefer: "count=planned" } });
          const v = await lis(rep);
          l.statut = v.statut;
          l.rendues = v.lignes;
          l.plan = v.plage ? (v.plage.split("/")[1] || null) : null;
        } catch (e) { l.statut = "bloque"; l.detail = String(e).slice(0, 60); }
        out.plan.push(l);
      }

      // La route RPC : une fonction SANS argument et en LECTURE seule.
      // Elle dit si `anon` peut exécuter quoi que ce soit dans le schéma.
      try {
        const rep = await fetch(`${url}/rest/v1/rpc/eigene_mitarbeiter_id`, { method: "POST", headers: h, body: "{}" });
        out.rpc = { statut: rep.status, corps: (await rep.text()).slice(0, 40) };
      } catch (e) { out.rpc = { statut: "bloque", corps: String(e).slice(0, 60) }; }

      // Les portes Edge, SANS en-tête d'autorisation : leur gardien
      // répond avant toute lecture de corps.
      for (const f of portes) {
        try {
          const rep = await fetch(`${url}/functions/v1/${f}`,
            { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
          out.edge.push({ f, statut: rep.status });
        } catch (e) { out.edge.push({ f, statut: "bloque", detail: String(e).slice(0, 60) }); }
      }
      return out;
    }, acces.url, acces.cle, TABLES, MATIERE_DU_LOHN, PORTES_EDGE, UUID_NUL);

    // ---------- CE QUI PROTÈGE L'ARGENT AUJOURD'HUI ----------
    // La seule chose qui compte pour les 69 : aucune LIGNE ne sort.
    const avecLignes = r.lectures.filter((l) => l.lignes > 0);
    o.mesure("tables_interrogees", r.lectures.length);
    o.mesure("tables_qui_rendent_des_lignes", avecLignes.map((l) => l.t).join(",") || "aucune");
    o.ok(avecLignes.length === 0,
      `aucune table du schéma ne rend une seule ligne à un anonyme (lu: ${avecLignes.length} table(s) bavarde(s))`);

    // Le témoin durci : app_state doit refuser au GRANT, ses trois verbes.
    const etat = r.lectures.find((l) => l.t === "app_state");
    const etatEcr = r.ecritures.find((e) => e.t === "app_state");
    o.mesure("app_state_lecture", etat ? `${etat.statut}/${etat.code}` : null);
    o.mesure("app_state_patch", etatEcr ? etatEcr.patch : null);
    o.mesure("app_state_suppression", etatEcr ? etatEcr.suppression : null);
    o.ok(!!etat && REFUSE(etat.statut) && etat.code === "42501",
      `app_state refuse la lecture anonyme au GRANT (lu: HTTP ${etat && etat.statut}, code ${etat && etat.code})`);
    o.ok(!!etatEcr && REFUSE(etatEcr.patch) && REFUSE(etatEcr.suppression),
      `app_state refuse aussi la modification et la suppression anonymes (lu: ${etatEcr && etatEcr.patch}, ${etatEcr && etatEcr.suppression})`);

    // La route RPC ne doit livrer aucune identité.
    o.mesure("rpc_eigene_mitarbeiter_id", r.rpc ? `${r.rpc.statut} ${r.rpc.corps}` : null);
    o.ok(!!r.rpc && (REFUSE(r.rpc.statut) || r.rpc.corps === "null"),
      `la route RPC ne rend aucune identité à un anonyme (lu: ${r.rpc && r.rpc.statut} ${r.rpc && r.rpc.corps})`);

    // Les portes Edge, sans jeton, doivent toutes se fermer.
    for (const e of r.edge) {
      o.mesure("edge_" + e.f.replace(/-/g, "_"), e.statut);
      o.ok(REFUSE(e.statut) || e.statut === "bloque",
        `la porte Edge ${e.f} se ferme sans jeton (lu: ${e.statut})`);
    }

    // ---------- L'INSERT : LA SEULE ASSERTION QUI COMPTE ICI ----------
    // Elle ne porte pas sur la serrure, elle porte sur le FAIT : aucune
    // ligne ne doit être née de cette sonde. Si une seule l'était, la
    // sonde a beau l'avoir reprise, elle a semé — et elle rougit.
    const nees = r.insertions.filter((i) => i.ligne_creee);
    o.mesure("insert_lignes_creees", nees.map((i) => `${i.t}:${i.ligne_creee}(reprise ${i.reprise})`).join(",") || "aucune");
    o.ok(nees.length === 0,
      `l'INSERT anonyme n'a fait naître AUCUNE ligne (né: ${nees.length})`);

    // Le témoin durci doit refuser l'INSERT au GRANT, comme ses trois
    // autres verbes : c'est lui qui prouve que la mesure discrimine.
    const insEtat = r.insertions.find((i) => i.t === "app_state");
    o.mesure("app_state_insert", insEtat ? `${insEtat.statut}/${insEtat.code}/${insEtat.serrure}` : null);
    o.ok(!!insEtat && insEtat.serrure === "GRANT",
      `app_state refuse aussi l'INSERT anonyme au GRANT (lu: ${insEtat && insEtat.serrure})`);

    // Ce que Postgres a nommé, table par table. Aucune assertion : c'est
    // la photographie du défaut, et il est ouvert.
    const parSerrure = {};
    for (const i of r.insertions) (parSerrure[i.serrure] = parSerrure[i.serrure] || []).push(i.t);
    for (const [serrure, tables] of Object.entries(parSerrure)) {
      o.mesure("n366_insert_arrete_par_" + serrure.replace(/[^a-z]+/gi, "_").toLowerCase(), tables.join(","));
    }

    // ---------- LA RÉSERVE, ENFIN INSTRUITE ----------
    // Une table qui rend zéro ligne EN ANNONÇANT des lignes au plan est
    // pleine : son silence est une policy, pas un vide. Mesuré, jamais
    // asserté (`reltuples` vaut -1 sans ANALYZE).
    const pleines = r.plan.filter((p) => Number(p.plan) > 0 && !p.rendues);
    o.mesure("reserve_plan_par_table", r.plan.map((p) => `${p.t}:${p.plan}`).join(" ") || "aucune");
    o.mesure("reserve_tables_pleines_mais_muettes", pleines.map((p) => `${p.t}(~${p.plan})`).join(",") || "aucune");
    o.mesure("reserve_verdict", pleines.length > 0
      ? `LA RLS TIENT EN LECTURE sur ${pleines.length} table(s) : elles portent des lignes au plan et n'en rendent aucune`
      : "INDECIDABLE — aucune table n'annonce de lignes au plan (tables vides, ou reltuples jamais calcule)");

    // ---------- LA DETTE MESURÉE, NOMMÉE, JAMAIS TUE (n°366) ----------
    // Ces trois mesures ne portent pas d'assertion, et c'est délibéré :
    // elles SONT le défaut, et il est ouvert. Les taire derrière un vert
    // serait le garde-fou qui cache le manque ; les asserter fermerait la
    // porte du moteur sur une correction qui ne s'applique pas depuis ce
    // dépôt (elle demande la migration 20260827120000_anon_grants_
    // widerrufen.sql, posée au tableau de bord par Wilfrid). On les
    // MESURE donc, en clair, à chaque ronde — et `n366_etat` dira de
    // lui-même le jour où la dette est éteinte.
    const ouvertes = r.lectures.filter((l) => l.statut === 200).map((l) => l.t);
    const verbesOuverts = r.ecritures.filter((e) => e.patch === 204 || e.suppression === 204).map((e) => e.t);
    const insertsPasses = r.insertions
      .filter((i) => i.statut !== "non joue" && i.serrure !== "GRANT").map((i) => i.t);
    o.mesure("n366_tables_lisibles_au_GRANT", ouvertes.length);
    o.mesure("n366_ecriture_executee_au_GRANT", verbesOuverts.join(",") || "aucune");
    o.mesure("n366_insert_passe_le_GRANT", insertsPasses.join(",") || "aucune");
    o.mesure("n366_etat", ouvertes.length === 0 && verbesOuverts.length === 0 && insertsPasses.length === 0
      ? "CLOS — anon n'a plus aucun privilege de table"
      : `OUVERT — anon garde SELECT sur ${ouvertes.length} tables, UPDATE/DELETE s execute sur ${verbesOuverts.length}, et INSERT franchit le GRANT sur ${insertsPasses.length}`);
  },
};
