// QCM flash test à imprimer : données, mélange des réponses, fiches par classe, corrigé.
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { demarrer, ANNEE } from "./outils.js";

let env;
before(async () => { env = await demarrer(); });
after(async () => { await env.arreter(); });

const STOCK = { "eps-v2": { currentYear: ANNEE, plannings: {}, periodesData: {} }, ["eleves-" + ANNEE]: { "5e": ["Aya", "Bilal", "Chems"] } };

describe("QCM flash test", () => {
  it("chaque sport a 5 questions à 3 choix et une bonne réponse valide", async () => {
    const p = await env.page("qcm.html", { stockage: STOCK });
    const r = await p.evaluate(() => Object.keys(QCM).map((k) => QCM[k].q.length === 5 && QCM[k].q.every((q) => q.r.length === 3 && q.ok >= 0 && q.ok < 3)));
    assert.ok(r.length >= 15 && r.every(Boolean));
  });
  it("les réponses sont mélangées mais la bonne reste la bonne", async () => {
    const p = await env.page("qcm.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      const pos = new Set(); let juste = true;
      Object.keys(QCM).forEach((k) => qcmQuestions(k).forEach((q, i) => { pos.add(q.ok); if (q.r[q.ok] !== QCM[k].q[i].r[QCM[k].q[i].ok]) juste = false; }));
      return [juste, pos.size];
    });
    assert.deepEqual(r, [true, 3]);
  });
  it("une fiche par élève de la classe, plus le corrigé", async () => {
    const p = await env.page("qcm.html?sport=badminton&classe=5e", { stockage: STOCK });
    assert.equal(await p.locator(".fiche").count(), 4);
    assert.equal(await p.locator(".fiche.cor").count(), 1);
    assert.match(await p.locator(".fiche").first().innerText(), /Flash test · Badminton[\s\S]*Aya[\s\S]*5e/);
    assert.equal(await p.locator(".fiche.cor .ok").count(), 5);
  });
  it("sans classe : le nombre de copies choisi, 4 par page", async () => {
    const p = await env.page("qcm.html?sport=rugby", { stockage: STOCK });
    await p.selectOption("#classe", "");
    await p.fill("#nb", "7");
    await p.selectOption("#par", "4");
    assert.equal(await p.locator(".fiche:not(.cor)").count(), 7);
    assert.equal(await p.locator(".page").count(), 2);
  });
});
