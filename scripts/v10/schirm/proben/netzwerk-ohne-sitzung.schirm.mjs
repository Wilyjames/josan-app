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
//  CE QU'ELLE N'ESSAIE PAS, ET POURQUOI — un refus exige son motif.
//    · PAS D'INSERT. Le cadre interdit à une sonde de SEMER, et l'INSERT
//      est le seul verbe dont l'échec ne peut pas être rendu inoffensif
//      par un filtre : il écrit, ou il refuse. Le mesurer sur les tables
//      vivantes des 69 reviendrait à déposer soi-même la ligne qu'on
//      dénonce. Il attend la clé, et se jouera sur un semis P-*.
//    · PAS DE `push-dispatch`. C'est la seule fonction Edge que le
//      gardien laisse passer sans JWT (`x-push-secret`), et son mode
//      d'échec n'est pas un code de statut : c'est un envoi Web Push sur
//      les téléphones réels des 69. Le code DÉPLOYÉ n'est pas lisible
//      d'ici ; le mesurer se ferait sur eux. Elle appartient au Revier
//      qui tient les notifications, pas à celui du Lohn.
//    · PAS DE VERDICT SUR LA RLS. Zéro ligne rendue ne distingue pas
//      « la policy refuse » de « la table est vide » — et les tables v2
//      PEUVENT être vides tant que la production lit encore le KV
//      (`app_config.read_from`). La distinction exige une session ; elle
//      est nommée ici pour ne pas être conclue à faux.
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
  { t: "app_state", col: "key", val: "p-sonde:existiert-nicht" },   // le témoin durci
  { t: "mitarbeiter", col: "id" }, { t: "schichten", col: "id" },
  { t: "zuweisungen", col: "id" }, { t: "leistungsnachweise", col: "id" },
  { t: "tankbelege", col: "id" }, { t: "kraftstoff_transaktionen", col: "id" },
  { t: "ma_konten", col: "id" }, { t: "ma_konto_bewegungen", col: "id" },
  { t: "urlaub_konto", col: "id" }, { t: "profiles", col: "id" },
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
  // sont la preuve, pas l'incident (doctrine n°365). Le compte exact :
  // app_state en SELECT, PATCH et DELETE (3) + les quatre portes Edge (4).
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 40[13]/],
    warum: "la sonde MESURE des refus : chaque 401 est une assertion verte, pas un incident",
    hoechstens: 7,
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
        let code = null, lignes = null;
        try {
          const j = JSON.parse(t);
          code = (j && j.code) || null;
          if (Array.isArray(j)) lignes = j.length;
        } catch { /* corps vide : 204 */ }
        return { statut: rep.status, code, lignes };
      };
      const out = { lectures: [], ecritures: [], rpc: null, edge: [] };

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
    o.mesure("n366_tables_lisibles_au_GRANT", ouvertes.length);
    o.mesure("n366_ecriture_executee_au_GRANT", verbesOuverts.join(",") || "aucune");
    o.mesure("n366_etat", ouvertes.length === 0 && verbesOuverts.length === 0
      ? "CLOS — anon n'a plus aucun privilege de table"
      : `OUVERT — anon garde SELECT sur ${ouvertes.length} tables, et UPDATE/DELETE s execute sur ${verbesOuverts.length}`);
  },
};
