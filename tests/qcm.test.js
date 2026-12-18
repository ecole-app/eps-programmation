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

describe("QCM : correction dans l'appli", () => {
  it("5 cases remplies = note /5 enregistrée pour l'élève", async () => {
    const p = await env.page("qcm.html?sport=badminton&classe=5e&tr=T2&mode=c", { stockage: STOCK });
    const row = p.locator(".el").first();
    for (let q = 0; q < 4; q++) await row.locator(".cs button").nth(q).click();
    assert.equal((await p.locator(".el .sc").first().innerText()).trim(), "–");
    await p.locator(".el").first().locator(".cs button").nth(4).click();
    await p.locator(".el").first().locator(".cs button").nth(4).click(); // 2e appui : faux
    assert.equal((await p.locator(".el .sc").first().innerText()).trim(), "4/5");
    const X = await p.evaluate((y) => JSON.parse(localStorage.getItem("notes-extra-" + y)), ANNEE);
    assert.deepEqual(X["5e"].Aya.T2.qcm.badminton, [1, 1, 1, 1, 0]);
  });
  it("la note du QCM apparaît dans les flash tests de l'élève (Appréciations)", async () => {
    const st = { ...STOCK, ["notes-extra-" + ANNEE]: { "5e": { Aya: { T2: { att: 0, flash: [3], qcm: { badminton: [1, 1, 1, 1, 0], rugby: [1, null, null, null, null] } } } } } };
    const p = await env.page("appreciations.html", { stockage: st });
    const r = await p.evaluate(() => notesEleve("5e", "Aya", "T2").flash);
    assert.deepEqual(r, [3, 4]);
  });
  it("la page QCM est dans le menu +", async () => {
    const p = await env.page("index.html", { stockage: STOCK, mobile: true });
    assert.ok(await p.evaluate(() => !!document.querySelector(".plus-liste button[onclick*=\"navMobile('qcm')\"]")));
    assert.ok(await p.evaluate(() => !!document.getElementById("qcmFrame")));
  });
});

describe("QCM : niveaux 6e / 5e-4e / 3e", () => {
  const ST = { "eps-v2": { currentYear: ANNEE, plannings: {}, periodesData: {} }, ["eleves-" + ANNEE]: { "6eB": ["Lina"], "3eA": ["Yanis"], "4eA": ["Sami"] } };
  it("le niveau suit la classe", async () => {
    const p = await env.page("qcm.html?sport=badminton&classe=6eB", { stockage: ST });
    assert.match(await p.locator(".fiche").first().innerText(), /Badminton · 6e[\s\S]*Avec quoi frappe-t-on le volant/);
    await p.selectOption("#classe", "3eA");
    assert.match(await p.locator(".fiche").first().innerText(), /Badminton · 3e[\s\S]*amorti/);
    await p.selectOption("#classe", "4eA");
    assert.match(await p.locator(".fiche").first().innerText(), /Badminton · 5e-4e[\s\S]*Comment doit-on servir/);
  });
  it("chaque sport a 5 questions dans les 3 niveaux, bonne réponse répartie sur A, B, C", async () => {
    const p = await env.page("qcm.html", { stockage: ST });
    const r = await p.evaluate(() => Object.keys(QCM).every((k) => ["6", "45", "3"].every((n) => {
      const L = qcmQuestions(k, n); const c = [0, 0, 0]; L.forEach((q) => c[q.ok]++);
      return L.length === 5 && Math.max(...c) <= 2;
    })));
    assert.ok(r);
  });
  it("on peut forcer le niveau à la main", async () => {
    const p = await env.page("qcm.html?sport=rugby&classe=6eB", { stockage: ST });
    await p.selectOption("#niv", "3");
    assert.match(await p.locator(".fiche").first().innerText(), /Rugby · 3e/);
  });
});

describe("QCM : sports selon le niveau", () => {
  const ST = { "eps-v2": { currentYear: ANNEE, plannings: {}, periodesData: {} }, ["eleves-" + ANNEE]: { "6eB": ["Lina"], "3eA": ["Yanis"], "5eA": ["Sami"] } };
  it("renfo seulement en 3e, pas de volley en 6e", async () => {
    const p = await env.page("qcm.html?classe=6eB", { stockage: ST });
    const opts = () => p.evaluate(() => [...document.querySelectorAll("#sport option")].map((o) => o.value));
    let o = await opts(); assert.ok(!o.includes("renfo") && !o.includes("volley"));
    await p.selectOption("#classe", "5eA"); o = await opts(); assert.ok(!o.includes("renfo") && o.includes("volley"));
    await p.selectOption("#classe", "3eA"); o = await opts(); assert.ok(o.includes("renfo") && o.includes("volley"));
  });
});

describe("Page Exposés (sports par élève)", () => {
  it("tirage sans doublon, décochés exclus, choix libre, onglet présent", async () => {
    const p = await env.page("expose.html", { stockage: { ["eleves-" + ANNEE]: { "5e": ["A", "B", "C", "D"] } } });
    await p.evaluate(() => { localStorage.setItem("expose-exclus", JSON.stringify(ALL.slice(4))); tousTirer(); });
    const v = await p.evaluate(() => ctx().L.map((n) => spDe("5e", n, ctx().tr)));
    assert.equal(new Set(v).size, 4);
    assert.ok(await p.evaluate(() => ctx().L.every((n) => ALL.slice(0, 4).includes(spDe("5e", n, ctx().tr)))));
    await p.evaluate(() => { mode = "c"; choix(0, "Sport libre"); });
    assert.equal(await p.evaluate(() => spDe("5e", "A", ctx().tr)), "Sport libre");
    assert.deepEqual(p.erreurs, []);
    assert.match(await p.locator("#bilan").textContent(), /Sport libre/);
    const q = await env.page("index.html");
    assert.ok(await q.evaluate(() => !!document.querySelector("#plusSheet button[onclick*=\"ouvrirExposes()\"]")));
  });
});

describe("Exposés par groupes", () => {
  it("groupes de taille libre, un sport par groupe, repris par la grille", async () => {
    const stockage = { ["eleves-" + ANNEE]: { "5e": ["A", "B", "C", "D", "E"] } };
    const p = await env.page("expose.html", { stockage });
    await p.evaluate(() => { struct = "g"; draw(); document.getElementById("gt").value = 4; auHasard(); tousTirerG(); });
    const r = await p.evaluate(() => groupes(ctx()).map((g) => [g.L.length, !!sportGroupe(ctx(), g)]));
    assert.deepEqual(r, [[5, true]]);
    assert.deepEqual(p.erreurs, []);
  });
});
