// ============================================================
//  SIM5-2026-10-21 · LOT 0 (prépa train 3, 23.10 ~02h25 UTC réel, SANS
//  CONNEXION — écrit avant la pose, sur demande du coordinateur) · aides
//  PARTAGÉES entre les deux scripts de preuve « notify » et A19 (émulation
//  mobile), pour ne pas écrire deux fois la même mécanique Web Push.
//
//  Ce que la maison fait déjà (lu au code avant d'écrire une ligne ici,
//  jamais deviné) :
//    - src/legacy/App.jsx l.21917-21919 : la carte "BENACHRICHTIGUNGEN" vit
//      dans le Profil Mitarbeiter, ancre de section `ma-profil.benachrichtigungen`,
//      <PushOptIn/> dedans — toujours rendue (pas un accordéon à ouvrir),
//      seulement si `!viewAs`.
//    - src/modules/notifications/components/PushOptIn.jsx : bouton
//      `[data-anker="push.aktivieren"]` (état inactif) → `subscribeToPush()`
//      (push.js) → `Notification.requestPermission()` PUIS écriture serveur
//      (push_subscriptions, porte `push_geraet_eintragen`/`pushGeraetAbgleichen`
//      selon le chemin) ; état actif → chip `[data-anker="push.aktiv"]` +
//      bouton texte « Testbenachrichtigung senden » (pas d'ancre dédiée,
//      seul bouton `.linkbtn` de cette section) → `pushProbeSenden()` →
//      RPC `push_probe_anfordern` (PAS l'Edge Function `notify` : un test
//      vise l'ABONNEMENT, pas la table `notifications`/la cloche).
//    - public/sw.js l.161-191 : le Service Worker affiche la notification
//      reçue via `self.registration.showNotification(titel, {body: d.text, …})`
//      — donc `reg.getNotifications()`, côté page, rend les notifications
//      RÉELLEMENT affichées par le navigateur (titre + corps), sans dépendre
//      d'un rendu DOM dans l'app : c'est la preuve la plus directe qu'un
//      push est VRAIMENT arrivé (pas seulement « demandé »).
//
//  RÈGLE DE LA MAISON — « accepter l'invite » en automatisation HEADLESS :
//  aucune vraie boîte de dialogue native n'existe en headless Chromium ; la
//  question de permission est TOUJOURS synthétique. `context.grantPermissions`
//  est déjà le geste établi de cette campagne pour une permission navigateur
//  (caméra, scripts/v10/lauf4/ecran/spielen.mjs:637) — donc ici pour
//  "notifications", PAS une invention : même mécanisme, même doctrine
//  (ce n'est PAS la porte de connexion de la maison, visée par l'interdit de
//  contournement — une permission navigateur n'authentifie personne).
//
//  Aucune de ces fonctions n'ouvre de compte ni ne ferme de navigateur :
//  elles opèrent sur un `page`/`context` déjà ouvert par comptes.mjs#ouvrirCompte.
// ============================================================

/** « Accepter l'invite » — geste HEADLESS équivalent (voir doctrine ci-dessus).
 *  À appeler APRÈS ouvrirCompte, avant de cliquer sur « aktivieren ». */
export async function accorderNotifPermission(context, origin) {
  await context.grantPermissions(["notifications"], { origin });
}

/** Lit l'état actuel de la carte Push, SANS rien cliquer. Scope strict à la
 *  section `ma-profil.benachrichtigungen` (jamais toute la page : d'autres
 *  boutons `.linkbtn`/`.btn-ghost` existent ailleurs dans Profil, ex.
 *  « Passwort anzeigen »). */
export async function lireEtatPush(page, { timeoutMs = 8000 } = {}) {
  const section = page.locator('[data-anker="ma-profil.benachrichtigungen"]').first();
  await section.waitFor({ state: "visible", timeout: timeoutMs }).catch(() => {});
  const aktif = await section.locator('[data-anker="push.aktiv"]').count().then((n) => n > 0).catch(() => false);
  const aActiver = await section.locator('[data-anker="push.aktivieren"]').count().then((n) => n > 0).catch(() => false);
  const texteHint = aktif || aActiver ? null : await section.locator(".hint").first().innerText().catch(() => null);
  return {
    etat: aktif ? "aktiv" : aActiver ? "inaktiv" : "autre",
    texteHint, // « verweigert », « unsupported », « nicht_bereit », etc. — la cause exacte, jamais devinée.
  };
}

/** Clique « aktivieren » si l'état est inactif, attend le chip actif.
 *  Idempotent : si déjà actif (essai précédent sur ce compte), ne clique rien. */
export async function activerPushSiBesoin(page, { timeoutMs = 20000, taktMs = 500 } = {}) {
  const avant = await lireEtatPush(page);
  if (avant.etat === "aktiv") return { ok: true, deja_actif: true, etat_avant: avant.etat };
  if (avant.etat !== "inaktiv") {
    return { ok: false, etat_avant: avant.etat, grund: `carte dans l'état « ${avant.etat} » (${avant.texteHint || "sans texte lisible"}) — geste « aktivieren » non offert, pas joué` };
  }
  const section = page.locator('[data-anker="ma-profil.benachrichtigungen"]').first();
  await section.locator('[data-anker="push.aktivieren"]').first().click();
  const debut = Date.now();
  let etat = avant.etat;
  while (Date.now() - debut < timeoutMs) {
    await page.waitForTimeout(taktMs);
    etat = (await lireEtatPush(page)).etat;
    if (etat === "aktiv") break;
  }
  const toast = await page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
  return { ok: etat === "aktiv", etat_avant: avant.etat, etat_apres: etat, toast, attente_ms: Date.now() - debut };
}

/** Clique « Testbenachrichtigung senden » (actif requis — appelant le garantit
 *  via activerPushSiBesoin), lit le toast, PUIS attend la notification
 *  RÉELLEMENT affichée par le navigateur (`reg.getNotifications()`), jusqu'à
 *  `timeoutAttenteMs` (l'app promet « spätestens einer Minute » — on laisse
 *  une marge). Ne boucle pas à l'aveugle au-delà : un seul essai de clic, un
 *  seul polling de lecture.
 *  Rend { ok, toast, trouvee, titre, corps_jusqu_a_160, tag, attente_ms }. */
export async function envoyerTestEtLireRecu(page, { timeoutAttenteMs = 75000, taktMs = 3000 } = {}) {
  const section = page.locator('[data-anker="ma-profil.benachrichtigungen"]').first();
  const boutonTest = section.locator('button', { hasText: "Testbenachrichtigung senden" }).first();
  const presentAvantClic = await boutonTest.count().then((n) => n > 0).catch(() => false);
  if (!presentAvantClic) return { ok: false, grund: "bouton « Testbenachrichtigung senden » absent — la carte n'est peut-être pas (encore) « aktiv »" };

  // Horodatage juste avant le clic : sert à ignorer une notification RÉSIDUELLE
  // d'un essai antérieur sur ce même appareil/état (storageState réutilisé).
  const avant = await page.evaluate(async () => {
    try {
      const reg = await navigator.serviceWorker.ready;
      const liste = await reg.getNotifications();
      return liste.map((n) => n.tag || null);
    } catch { return []; }
  }).catch(() => []);

  await boutonTest.click();
  const toast = await page.locator('[data-testid="toast"]').first().innerText().catch(() => null);

  const debut = Date.now();
  let trouve = null;
  while (Date.now() - debut < timeoutAttenteMs) {
    await page.waitForTimeout(taktMs);
    const liste = await page.evaluate(async () => {
      try {
        const reg = await navigator.serviceWorker.ready;
        const ns = await reg.getNotifications();
        return ns.map((n) => ({ titre: n.title, corps: n.body, tag: n.tag || null }));
      } catch (e) { return { erreur: String((e && e.message) || e) }; }
    }).catch((e) => ({ erreur: e.message }));
    if (Array.isArray(liste)) {
      // La première qui n'était PAS déjà là avant le clic (tag nouveau, ou
      // sans tag du tout — showNotification sans `tag` explicite empile).
      trouve = liste.find((n) => !avant.includes(n.tag)) || null;
      if (trouve) break;
    }
  }
  const attente_ms = Date.now() - debut;
  if (!trouve) return { ok: false, toast, trouvee: false, attente_ms, grund: `aucune notification nouvelle lue par reg.getNotifications() sous ${timeoutAttenteMs} ms` };

  // Fermeture de la notification lue : un appareil de mesure ne doit pas
  // laisser traîner une notification « morte » qui fausserait le prochain
  // essai (un `avant` qui la verrait déjà et manquerait la suivante).
  await page.evaluate(async (tag) => {
    try {
      const reg = await navigator.serviceWorker.ready;
      const ns = await reg.getNotifications();
      for (const n of ns) if ((n.tag || null) === tag) n.close();
    } catch { /* fermeture best-effort */ }
  }, trouve.tag).catch(() => {});

  return {
    ok: true, toast, trouvee: true, attente_ms,
    titre: trouve.titre || null,
    corps_jusqu_a_160: String(trouve.corps || "").slice(0, 160),
    corps_longueur_reelle: String(trouve.corps || "").length,
    tag: trouve.tag || null,
  };
}
