// ============================================================
//  DIAGNOSTIC LAUF 3 (09.10.2026) · d'où viennent les 401 de rz-ma-schicht.
//
//  Le jour 1 du LAUF 3 a perdu trois sessions Mitarbeiter sur trois (m01,
//  m02, m03) au milieu de rz-ma-schicht : cascade de 401 sur app_state, puis
//  l'écran de connexion. Cette sonde rejoue la MÊME suite d'actes (écran
//  Mitarbeiter, onglet Plan, Bestätigung, horloge posée à `von`, Check-in,
//  horloge posée à `bis`, Feierabend) et consigne, pour chaque acte :
//    . l'heure de la page et l'heure réelle ;
//    . le jeton du magasin (expires_at, et les DOUZE DERNIERS caractères du
//      refresh_token seulement : jamais le jeton entier dans un rapport) ;
//    . chaque réponse 401 (URL, méthode, www-authenticate, CORPS) ;
//    . chaque appel à /auth/v1/token et /auth/v1/logout, avec son statut ;
//    . l'écran (maapp ou formulaire de connexion).
//  Elle ne juge pas l'app : elle dit QUAND la session meurt et PAR QUOI.
//
//  Essai :
//    JOSAN_V10_KAMPAGNE=1 JOSAN_V10_UHR=2026-11-26T06:00:00+01:00 \
//    JOSAN_V10_GESTEN='[{"id":"diag|mitarbeiter|0","tag":"2026-11-26","profil":"mitarbeiter","text":"diag","params":{"maId":"m01","baustelle":"B05","von":"13:00","bis":"19:00"}}]' \
//    JOSAN_V10_SCHIRM_RAPPORT=VT2609-DIAG-l3-sitzung-401.json \
//    node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:/Users/wilfr/JosanV10/profil-vt2609-m01 --filtre diag-l3-sitzung-401
// ============================================================
import { gestenLesen, uhrSetzen, berlin, warten } from "./_vt2609-kampagne.mjs";

const JETON = "sb-sbiwnyrmfroabvnbjslj-auth-token";

async function jetonLesen(page, cle) {
  try {
    return await page.evaluate((k) => {
      let brut = null;
      try { brut = localStorage.getItem(k); } catch (e) { return { lesbar: false }; }
      const ecran = document.querySelector(".maapp") ? "maapp"
        : document.querySelector("input[type=password]") ? "connexion" : "autre";
      const uhr = { page: new Date().toISOString(), echt: window.__josanUhr ? new Date(window.__josanUhr.echt()).toISOString() : null };
      if (!brut) return { present: false, ecran, uhr };
      let j = null; try { j = JSON.parse(brut); } catch (e) { return { present: true, lisible: false, ecran, uhr }; }
      const rt = String((j && j.refresh_token) || "");
      return {
        present: true, ecran, uhr,
        expires_at: j && j.expires_at, expires_at_iso: j && j.expires_at ? new Date(j.expires_at * 1000).toISOString() : null,
        refresh_fin: rt ? rt.slice(-12) : null,
      };
    }, cle);
  } catch (e) { return { erreur: String((e && e.message) || e).slice(0, 120) }; }
}

async function surOngletPlan(page) {
  return page.evaluate(() => {
    const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-plan"]');
    if (!b) return "onglet Plan introuvable";
    if (!b.classList.contains("on")) b.click();
    return "ok";
  });
}

async function cliquer(page, baustelle, von, zone, picto, tag) {
  return page.evaluate(({ baustelle, von, zone, picto, tag }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const q = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jour = [...document.querySelectorAll(".mday")].find((j) => {
      const b = j.querySelector(".mday-date b"); return b && n(b.textContent).replace(/^0/, "") === q;
    });
    if (!jour) return { ok: false, grund: "colonne du jour absente" };
    const carte = [...jour.querySelectorAll(".mcard")].find((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && n(b.textContent).includes(baustelle) && n(t.textContent).includes(von);
    });
    if (!carte) return { ok: false, grund: "carte absente" };
    const z = carte.querySelector(zone === "bst" ? ".bst-row" : ".anw-btns");
    const b = z && [...z.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(picto));
    if (!b) return { ok: false, grund: `bouton ${picto} absent` };
    if (b.disabled) return { ok: false, grund: `bouton ${picto} désactivé` };
    b.click();
    return { ok: true, texte: n(b.innerText) };
  }, { baustelle, von, zone, picto, tag });
}

async function ecranAttendu(page, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const e = await page.evaluate(() => ({ maapp: !!document.querySelector(".maapp"), form: !!document.querySelector("input[type=password]") }));
    if (e.maapp || e.form || Date.now() > fin) return e;
    await warten(500);
  }
}

export const probe = {
  nom: "diag-l3-sitzung-401",
  braucht: "sitzung",
  origine: "diagnostic LAUF 3, 09.10.2026 : cascade de 401 sous rz-ma-schicht (m01, m02, m03)",
  joue: async (page, o) => {
    const t0 = Date.now();
    const ms = () => Date.now() - t0;
    const reponses401 = [];
    const auth = [];
    const chronologie = [];
    let acteCourant = "chargement";

    page.on("response", async (r) => {
      const url = r.url();
      const st = r.status();
      const req = r.request();
      if (/\/auth\/v1\/(token|logout)/.test(url)) {
        auth.push({ t_ms: ms(), acte: acteCourant, methode: req.method(), url: url.replace(/^https:\/\/[^/]+/, ""), statut: st });
      }
      if (st === 401) {
        let corps = null;
        try { corps = (await r.text()).slice(0, 400); } catch (e) { corps = `(corps illisible : ${String((e && e.message) || e).slice(0, 80)})`; }
        const h = r.headers();
        const authz = (req.headers() || {}).authorization || "";
        reponses401.push({
          t_ms: ms(), acte: acteCourant, methode: req.method(), url: url.replace(/^https:\/\/[^/]+/, "").slice(0, 200),
          www_authenticate: h["www-authenticate"] || null, corps,
          // la forme de l'en-tête, jamais sa valeur : « Bearer <clef publiable> » ou « Bearer <JWT> »
          authorization_forme: authz ? (authz.split(".").length === 3 ? "Bearer JWT (3 parties)" : `Bearer non-JWT (${authz.length} car.)`) : "absent",
        });
      }
    });
    page.on("console", (m) => {
      const t = m.text();
      if (/auth|Sitzung|abgemeldet|signOut|SIGNED_OUT/i.test(t)) chronologie.push({ t_ms: ms(), acte: acteCourant, console: t.slice(0, 200) });
    });

    const releve = async (acte) => {
      acteCourant = acte;
      const j = await jetonLesen(page, JETON);
      chronologie.push({ t_ms: ms(), acte, jeton: j });
      console.log(`  diag ${String(ms()).padStart(6)} ms  ${acte.padEnd(28)} ecran=${j.ecran} page=${j.uhr && j.uhr.page} jeton=${j.present ? `exp ${j.expires_at_iso} rt …${j.refresh_fin}` : "ABSENT"}`);
      return j;
    };

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const g = gestenLesen()[0];
    if (!g || !g.params) { o.ok(false, "aucun geste dans JOSAN_V10_GESTEN"); return; }
    const { baustelle, von, bis } = g.params;
    const e0 = await ecranAttendu(page, 30);
    await releve("0 ouverture");
    o.ok(e0.maapp, `écran Mitarbeiter au départ (${e0.maapp ? "maapp" : e0.form ? "connexion" : "rien"})`);
    if (!e0.maapp) { o.mesure("chronologie", chronologie); return; }
    await surOngletPlan(page);
    await warten(1500);
    await releve("1 onglet plan");

    acteCourant = "2 bestaetigung";
    const bst = await cliquer(page, baustelle, von, "bst", "✓", g.tag);
    chronologie.push({ t_ms: ms(), acte: "2 bestaetigung", clic: bst });
    await warten(8000);
    await releve("2 apres bestaetigung");

    acteCourant = "3 uhr von";
    const offVon = await uhrSetzen(page, berlin(g.tag, von));
    chronologie.push({ t_ms: ms(), acte: "3 uhr von", offset_ms: offVon, cible: berlin(g.tag, von) });
    await releve("3 uhr posee von");
    // le garde de session bat toutes les 5 s : on laisse passer DEUX battements
    // avant de cliquer, pour voir s'il réagit au saut d'heure seul.
    await warten(12000);
    await releve("3b 12 s apres uhr von");

    acteCourant = "4 checkin";
    const unt = await cliquer(page, baustelle, von, "anw", "🚗", g.tag);
    await warten(1500);
    const vor = await cliquer(page, baustelle, von, "anw", "🟢", g.tag);
    chronologie.push({ t_ms: ms(), acte: "4 checkin", unterwegs: unt, vor_ort: vor });
    await warten(3000);
    await releve("4 apres checkin");

    acteCourant = "5 uhr bis";
    const offBis = await uhrSetzen(page, berlin(g.tag, bis));
    chronologie.push({ t_ms: ms(), acte: "5 uhr bis", offset_ms: offBis, cible: berlin(g.tag, bis) });
    await warten(12000);
    await releve("5b 12 s apres uhr bis");

    acteCourant = "6 feierabend";
    const fa = await cliquer(page, baustelle, von, "anw", "🏁", g.tag);
    chronologie.push({ t_ms: ms(), acte: "6 feierabend", clic: fa });
    await warten(8000);
    const fin = await releve("6 apres feierabend");

    o.mesure("chronologie", chronologie);
    o.mesure("auth_v1", auth);
    o.mesure("reponses_401", reponses401);
    o.ok(reponses401.length === 0, `aucune réponse 401 sur tout le parcours (${reponses401.length} relevée(s)${reponses401[0] ? `, la première à l'acte « ${reponses401[0].acte} » : ${reponses401[0].corps}` : ""})`);
    o.ok(fin.ecran === "maapp" && fin.present, `la session vit encore après le Feierabend (écran ${fin.ecran}, jeton ${fin.present ? "présent" : "ABSENT"})`);
    o.ok(unt.ok || vor.ok, `Check-in joué (unterwegs ${unt.ok ? "oui" : unt.grund}, vor Ort ${vor.ok ? "oui" : vor.grund})`);
    o.ok(fa.ok, `Feierabend cliqué (${fa.ok ? fa.texte : fa.grund})`);
  },
};
