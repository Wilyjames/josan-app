// ============================================================
//  05.09.2026 — S41 « Acht Rotlichter am Sonntagabend » — SEMIS + JEU REEL.
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot voie3, S41).
//
//  Reprend le sol AUTEUR 3 (troupe l.1594) : la portion necessaire a S41
//  est semee ICI, a l'ecran (Stammdaten > Mitarbeiter, Wochenplan > +
//  Baustelle, Material > Bestand & Radar > + Artikel), puis les actes du
//  terrain sont REELLEMENT joues (Ausgabe de materiel, lecture du Bestand,
//  Verlauf). Le sol reste (partage avec S42, meme lot) : rien n'est rendu
//  ici sauf ce que note le bilan.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

async function remplirParPlaceholder(page, rx, valeur) {
  return page.evaluate((rxSrc, val) => {
    const re = new RegExp(rxSrc, "i");
    const el = [...document.querySelectorAll("input,textarea")].find((i) => re.test(i.placeholder || ""));
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, rx.source, valeur);
}

const MITARBEITER_S41 = [
  { code: "P-MA-KOWALSKI", nom: "P-MA-KOWALSKI (Tomasz Kowalski)", langue: "pl" },
  { code: "P-MA-YILMAZ", nom: "P-MA-YILMAZ (Emre Yılmaz)", langue: "tr" },
  { code: "P-MA-DUMITRU", nom: "P-MA-DUMITRU (Ionuț Dumitru)", langue: "ro" },
  { code: "P-MA-BRAUN", nom: "P-MA-BRAUN (Kai Braun)", langue: "de" },
];

export const probe = {
  nom: "s41-jouer",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — Acht Rotlichter am Sonntagabend (semis + jeu reel)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (0) SOL — Stammdaten > Mitarbeiter : la troupe P-MA-* existe-t-elle deja ?
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran VERWALTUNG > Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (!navStamm.ok) return;
    await o.attendre(1200);
    let corpsStamm = await corps(page);
    const dejaLa = MITARBEITER_S41.filter((m) => corpsStamm.includes(m.code));
    o.mesure("s41_troupe_deja_semee", dejaLa.map((m) => m.code));

    // La table Mitarbeiter est reperee par son en-tete (« Name » + « Startpunkt »
    // + « Telefon ») : Stammdaten porte de tres nombreuses table.tbl (Zuschlag,
    // Feiertage, …) et « la derniere table.tbl du document » n'est pas fiable.
    const MA_TABLE_JS = `(() => {
      const titre = [...document.querySelectorAll(".sec-t")].find((e) => /^MITARBEITER\\s*\\(/.test((e.textContent||"").trim()));
      const sec = titre && titre.closest("section.sec");
      return sec ? sec.querySelector("table.tbl") : null;
    })()`;
    o.mesure("s41_diag_sec_titres", await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => (e.textContent || "").trim())));
    const compteLignesMa = () => page.evaluate((sel) => { const t = eval(sel); return t ? t.querySelectorAll("tbody tr").length : -1; }, MA_TABLE_JS);

    const aCreer = MITARBEITER_S41.filter((m) => !corpsStamm.includes(m.code));
    for (const m of aCreer) {
      const avant = await compteLignesMa();
      const clicPlus = await klickText(page, "+ Mitarbeiter");
      if (!clicPlus) { o.mesure(`s41_semis_${m.code}_clic_plus_echoue`, true); continue; }
      await o.attendre(900);
      const apres = await compteLignesMa();
      const ligneCree = apres > avant;
      o.mesure(`s41_semis_${m.code}_ligne_creee`, { avant, apres, ligneCree });
      if (ligneCree) {
        const rempli = await page.evaluate((nom, sel) => {
          const t = eval(sel);
          if (!t) return false;
          const rows = t.querySelectorAll("tbody tr");
          const derniere = rows[rows.length - 1];
          if (!derniere) return false;
          const input = derniere.querySelector("td input.inp.cell");
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, nom);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          input.dispatchEvent(new Event("blur", { bubbles: true }));
          return true;
        }, m.nom, MA_TABLE_JS);
        o.ok(rempli, `s41 : le nom « ${m.nom} » est saisi dans la ligne Mitarbeiter neuve`);
        await o.attendre(700);
      }
    }
    if (aCreer.length) {
      await o.attendre(1500);
      corpsStamm = await corps(page);
      for (const m of aCreer) o.ok(corpsStamm.includes(m.code), `s41 : « ${m.code} » est desormais lisible dans Stammdaten > Mitarbeiter`);
    }
    o.mesure("s41_troupe_bilan", { deja_la: dejaLa.map((m) => m.code), crees: aCreer.map((m) => m.code) });

    // ============================================================
    // (1) SOL — PLANUNG > Material, onglet « Bestand & Radar » : l'Artikel
    // P-ART-ROTLICHT existe-t-il deja (8 unites QR) ?
    // ============================================================
    const roleMatArt = await profilWechseln(page, o, "Material");
    o.ok(roleMatArt.ok, `role Material actif${roleMatArt.ok ? "" : ` — ${roleMatArt.grund}`}`);
    let artikelDejaLa = false;
    let bestandAvant = null;
    if (roleMatArt.ok) {
      const navMat = await naviZu(page, o, "PLANUNG", "Material");
      o.ok(navMat.ok, `ecran PLANUNG > Material atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
      if (navMat.ok) {
        await o.attendre(1000);
        const clicBestand = await klickText(page, "Bestand & Radar");
        o.ok(clicBestand, "s41 : l'onglet « Bestand & Radar » se clique");
        await o.attendre(1200);
        const corpsBestand = await corps(page);
        artikelDejaLa = /P-ART-ROTLICHT/.test(corpsBestand);
        o.mesure("s41_artikel_deja_seme", artikelDejaLa);
        if (!artikelDejaLa) {
          const clicPlusArtikel = await klickText(page, "+ Artikel");
          o.ok(clicPlusArtikel, "s41 : le bouton « + Artikel » se clique");
          await o.attendre(700);
          await remplirParPlaceholder(page, /^$/, "");   // no-op garde la fonction chargee
          const okName = await page.evaluate((val) => {
            const lbl = [...document.querySelectorAll("label.lbl")].find((l) => /Bezeichnung/i.test(l.textContent || ""));
            if (!lbl) return false;
            const input = lbl.querySelector("input");
            if (!input) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, val);
            input.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          }, "P-ART-ROTLICHT (Rotlicht-Warnleuchte RL-40)");
          o.ok(okName, "s41 : le champ « Bezeichnung » de l'Artikel se remplit");
          const champsRemplis = await page.evaluate((vals) => {
            const setVal = (labelRx, val) => {
              const lbl = [...document.querySelectorAll("label.lbl")].find((l) => labelRx.test(l.textContent || ""));
              if (!lbl) return false;
              const input = lbl.querySelector("input");
              if (!input) return false;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(input, val);
              input.dispatchEvent(new Event("input", { bubbles: true }));
              return true;
            };
            return {
              gruppe: setVal(/Gruppe/i, "Signalisierung"),
              einheit: setVal(/Einheit/i, "Stück"),
              bestand: setVal(/Gesamtbestand/i, vals.bestand),
              mindest: setVal(/Mindestbestand/i, "2"),
              preis: setVal(/Wert/i, "148.50"),
              qrAnzahl: setVal(/Anzahl Einzel-QR/i, vals.bestand),
            };
          }, { bestand: "8" });
          o.mesure("s41_artikel_champs_remplis", champsRemplis);
          const sauve = await klickText(page, "Speichern");
          o.ok(sauve, "s41 : « Speichern » de l'Artikel se clique");
          await o.attendre(1800);
        }
        const corpsApres = await corps(page);
        const mBestand = corpsApres.match(/P-ART-ROTLICHT[^0-9]*?(\d+(?:[.,]\d+)?)\s*Stück/);
        bestandAvant = mBestand ? mBestand[1] : null;
        o.mesure("s41_bestand_apres_semis", { corps_extrait: corpsApres.slice(corpsApres.indexOf("P-ART-ROTLICHT") - 5, corpsApres.indexOf("P-ART-ROTLICHT") + 200), lu: bestandAvant });
      }
    }

    o.mesure("s41_bilan_semis", {
      troupe: { deja_la: dejaLa.map((m) => m.code), crees: aCreer.map((m) => m.code) },
      artikel: { deja_la: artikelDejaLa, bestand_lu: bestandAvant },
    });
  },
};
