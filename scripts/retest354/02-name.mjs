// RETEST 3.5.4 · Punkt « Name » (EXT-23, 885299e6c) — der Name einer Büro-Fiche ist korrigierbar,
// auch bei Dispo-Profilen mit Konto ; leer bleibt abgewiesen.
// Schreibt NUR an der Test-Fiche ; an einer Profil-Zeile wird nur geschaut (Abbrechen, nichts gespeichert).
import { sitzung, ende, punkt, pruefe, melde, toasts, meldungen, meldungText, beleg, knopf, istHaupt, TEST_FICHE, TEST_FICHE_NEU } from "./tuer.mjs";
import { bueroOeffnen, testFicheSicherstellen, testZeile, zeilen, zeileKnopf, fuellen, wert, FORM } from "./buero.mjs";

const P = "Name (EXT-23)";

export async function lauf(rolle = "chefin") {
  const s = await sitzung(rolle);
  const { page, netz } = s;
  try {
    await punkt(P, async () => {
      await bueroOeffnen(page);
      let m = netz.marke();
      const { zeile, neu, meldung } = await testFicheSicherstellen(page);
      pruefe(!!zeile, P, neu ? "Test-Fiche angelegt (mit Stundenlohn 20 €/h, Soll 8 h/Tag)" : "Test-Fiche vorhanden", rolle, zeile ? zeile.text.slice(0, 160) : "nicht in der Liste · " + netz.text(m));
      if (neu) {
        // R3.5.5 : « kein Fehler » nur, wenn weder Fehler-Toast noch [role=alert] im Formular ; dazu muss der Stundenlohn in der Zeile stehen
        const leer = !meldung.alarm.length && !meldung.toastFehler.length;
        pruefe(leer && !!zeile && /Stundenlohn\s*20,00/.test(zeile.text), P, "Anlegen: keine Formularmeldung, kein Fehler-Toast, Stundenlohn 20 €/h übernommen", rolle,
          `${meldungText(meldung)} · ${zeile ? zeile.text.slice(0, 120) : "—"} · ${netz.text(m) || "HTTP ok"}`, meldung);
      }
      if (!zeile) return;

      // ① Umbenennen
      m = netz.marke();
      if (!(await zeileKnopf(page, zeile.key, "Bearbeiten"))) throw new Error("« Bearbeiten » an der Test-Fiche fehlt");
      await page.waitForSelector(FORM, { timeout: 10000 });
      const gesperrt = await page.locator(`${FORM} label`, { hasText: /^Name/ }).locator("input").first().isDisabled();
      pruefe(!gesperrt, P, "Namensfeld der Test-Fiche bearbeitbar", rolle);
      const ziel = zeile.name === TEST_FICHE_NEU ? TEST_FICHE : TEST_FICHE_NEU;   // Wiederholung : hin und her
      await fuellen(page, /^Name/, ziel);
      await knopf(page, "Speichern", FORM);
      const mS = await meldungen(page, FORM, 3000);   // R3.5.5 : Formularmeldung [role=alert] und Fehler-Toasts, nicht nur der Erfolgs-Toast
      const t = mS.toasts.length ? mS.toasts : await toasts(page, 3000);
      await page.waitForTimeout(1500);
      if (await page.$(FORM)) await knopf(page, "Abbrechen", FORM).catch(() => {});
      await page.waitForTimeout(500);
      const nachher = await testZeile(page);
      pruefe(!mS.alarm.length && !mS.toastFehler.length, P, "Speichern: keine Formularmeldung, kein Fehler-Toast", rolle, meldungText(mS), mS);
      pruefe(nachher && nachher.name === ziel, P, "Name gespeichert und in der Liste", rolle,
        `${nachher ? nachher.name : "—"} · Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`, mS);
      if (nachher) { await page.evaluate((k) => { const tr = document.querySelector(`tr[data-buero-key="${CSS.escape(k)}"]`); if (tr) tr.setAttribute("data-retest354", "nm"); }, nachher.key); await beleg(page, "02-name-testzeile", "tr[data-retest354=nm]"); }   // nur die Test-Zeile

      // ② Leerer Name wird abgewiesen
      m = netz.marke();
      await zeileKnopf(page, nachher.key, "Bearbeiten");
      await page.waitForSelector(FORM, { timeout: 10000 });
      await fuellen(page, /^Name/, "");
      await knopf(page, "Speichern", FORM);
      await page.waitForTimeout(1500);
      const alarm = await page.evaluate((f) => [...document.querySelectorAll(`${f} [role=alert]`)].map((e) => e.innerText.trim()).join(" / "), FORM);
      const offen = !!(await page.$(FORM));
      await knopf(page, "Abbrechen", FORM).catch(() => {});
      await page.waitForTimeout(800);
      const blieb = await testZeile(page);
      pruefe(!!alarm && blieb && blieb.name === ziel, P, "leerer Name abgewiesen, Name unverändert", rolle,
        `Meldung: ${alarm || "—"} · Formular offen: ${offen} · ${netz.text(m) || "HTTP ok"}`);

      // ③ Profil-Zeile (Konto) : Namensfeld offen, Hinweis « Name im Profil » — nur schauen, Abbrechen
      const profil = (await zeilen(page)).find((z) => / · Konto/.test(z.text) && !z.geloescht);
      if (!profil) { melde("NICHT GEPRÜFT", P, "Profil-Zeile: Name korrigierbar", rolle, "keine Zeile mit Konto in der Liste"); return; }
      await zeileKnopf(page, profil.key, "Bearbeiten");
      await page.waitForSelector(FORM, { timeout: 10000 });
      const pGesperrt = await page.locator(`${FORM} label`, { hasText: /^Name/ }).locator("input").first().isDisabled();
      const hinweis = await page.evaluate((f) => /Name im Profil:|der Name ist korrigierbar/.test(document.querySelector(f).innerText), FORM);
      const vorher = await wert(page, /^Name/);
      const mailGesperrt = await page.locator(`${FORM} label`, { hasText: /^E-Mail/i }).locator("input").first().isDisabled().catch(() => null);
      await knopf(page, "Abbrechen", FORM);   // NICHTS speichern : die Profil-Zeile gehört einer echten Person
      pruefe(!pGesperrt && hinweis && !!vorher, P, "Profil-Zeile (Konto): Namensfeld offen, Hinweis sichtbar (nicht gespeichert)", rolle,
        `gesperrt=${pGesperrt} · Hinweis=${hinweis}`);
      pruefe(mailGesperrt === true, P, "Profil-Zeile (Konto): E-Mail gesperrt", rolle, `disabled=${mailGesperrt}`);
    });
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) { await lauf(process.argv[2] || "chefin"); await ende(); }
