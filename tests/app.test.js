// App principale : élèves et genres, synchro limitée aux données EPS, onglets intégrés.
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { demarrer, ANNEE } from "./outils.js";

let env, APP;
before(async () => { env = await demarrer(); APP = await env.sauvegardeApp(); });
after(async () => { await env.arreter(); });

describe("Données synchronisées", () => {
  it("seules les clés EPS partent dans le cloud (jamais celles d'ASMB / General Manager)", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    const r = await p.evaluate((a) => ["eps-v2", "notes-" + a, "eleves-" + a, "genres-" + a, "seances-motif-" + a, "cycle-clos-" + a, "asmb_licences", "gm-club", "eps_api_key", "eps_v3", "apprcl-" + a].map((k) => k + ":" + isEpsKey(k)), ANNEE);
    assert.deepEqual(r.filter((x) => x.endsWith("true")).map((x) => x.split(":")[0]),
      ["eps-v2", "notes-" + ANNEE, "eleves-" + ANNEE, "genres-" + ANNEE, "seances-motif-" + ANNEE, "cycle-clos-" + ANNEE, "eps_v3", "apprcl-" + ANNEE]);
  });
});

describe("Élèves", () => {
  it("« Prénom, F » / « Prénom, G » : la liste reste propre et le genre est mémorisé", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.evaluate(() => { openElevesModal(); document.getElementById("el_4e").value = "Mina, F\nAdel, G\nSans Genre"; saveElevesModal(); });
    const [el, gen] = await p.evaluate((a) => [JSON.parse(localStorage.getItem("eleves-" + a)), JSON.parse(localStorage.getItem("genres-" + a))], ANNEE);
    assert.deepEqual(el["4e"], ["Mina", "Adel", "Sans Genre"]);
    assert.deepEqual(gen["4e"], { Mina: "F", Adel: "M" });
  });
  it("à la réouverture, le genre est réaffiché après le prénom", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: { "3e": ["Younes"] }, ["genres-" + ANNEE]: { "3e": { Younes: "M" } } } });
    await p.evaluate(() => openElevesModal());
    assert.equal(await p.inputValue("#el_3e"), "Younes, M");
  });
  it("pré-remplissage des genres : ne remplace jamais un genre déjà mis", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: { "6e": ["Shain", "Lina"] }, ["genres-" + ANNEE]: { "6e": { Lina: "M" } } } });
    const g = await p.evaluate((a) => JSON.parse(localStorage.getItem("genres-" + a))["6e"], ANNEE);
    assert.equal(g.Lina, "M");
    assert.equal(g.Shain, "M");
  });
  it("modifier la liste met à jour l'onglet Appréciations déjà ouvert", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: { "5e": ["Amina"] } } });
    await p.click(".nav-tab[onclick*=\"'appreciations'\"]");
    await p.waitForTimeout(800);
    const fr = p.frames().find((x) => /appreciations(-ia)?\.html/.test(x.url()));
    await fr.selectOption("#classe", "5e");
    await p.click(".nav-tab[onclick*=\"'aujourdhui'\"]");
    await p.evaluate(() => { openElevesModal(); document.getElementById("el_5e").value = "Amina, F\nNouvelle, F"; saveElevesModal(); });
    await p.click(".nav-tab[onclick*=\"'appreciations'\"]");
    await p.waitForTimeout(200);
    assert.deepEqual(await fr.$$eval("#prenom-select option", (o) => o.map((x) => x.value)), ["", "Amina", "Nouvelle", "__autre__"]);
  });
});

describe("Onglets intégrés", () => {
  it("Barèmes et Appréciations se chargent dans l'app sans erreur", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.click(".nav-tab[onclick*=\"'baremes'\"]");
    await p.click(".nav-tab[onclick*=\"'appreciations'\"]");
    await p.waitForTimeout(1000);
    const urls = p.frames().map((f) => f.url()).join(" ");
    assert.match(urls, /baremes\.html/);
    assert.match(urls, /appreciations\.html/);
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Participation de la séance (3e)", () => {
  it("saisie 0–4 / NN en fin de séance, enregistrée et effaçable", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: JSON.stringify({ "3e": ["Adam", "Lina"] }) } });
    const k = ANNEE + "_P2_3e_0_relais";
    await p.evaluate((k) => { openParticip(k, 2, "Relais"); }, k);
    assert.equal(await p.isVisible("#modalParticip"), true);
    await p.evaluate(() => { noterPart("Adam", 3); noterPart("Lina", "NN"); });
    let d = await p.evaluate((a) => PART.lire(a), ANNEE);
    assert.deepEqual(d[k][2], { Adam: 3, Lina: "NN" });
    await p.evaluate(() => noterPart("Adam", 3)); // second clic = effacé
    d = await p.evaluate((a) => PART.lire(a), ANNEE);
    assert.deepEqual(d[k][2], { Lina: "NN" });
    assert.match(await p.textContent("#ptCompte"), /1 \/ 2 notés/);
  });
  it("les notes de participation partent dans le cloud", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    assert.equal(await p.evaluate((a) => isEpsKey("particip-" + a), ANNEE), true);
  });
});

describe("Tableau VMA : reprise de la VMA saisie dans le barème", () => {
  it("test 1 vide : la VMA des notes s'affiche et alimente les colonnes", async () => {
    const notes = { "demi-fond": { "5e": [{ prenom: "Neyla", scores: {}, total: 0, max: 20, mesures: { vma: "9.5" } }] } };
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: JSON.stringify({ "5e": ["Neyla", "Yasmine"] }), ["notes-" + ANNEE]: JSON.stringify(notes) } });
    await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<div id="vmaTest"></div>'); document.getElementById("vmaTest").innerHTML = vmaHtml(); document.getElementById("vmaCl").value = "5e"; vmaRendre(); });
    assert.equal(await p.getAttribute("#vmaD0", "data-pre"), "950");
    assert.match(await p.textContent("#vmaV0"), /9\.5/);
    assert.equal(await p.textContent("#vmaV1"), "");
    assert.equal(await p.inputValue("#vmaD0"), ""); // rien d'écrit dans le tableau lui-même
  });
});

describe("Tableau VMA : réglages mémorisés", () => {
  it("durée, % de VMA et affichage restent sur la dernière valeur", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<div id="vmaTest"></div>'); document.getElementById("vmaTest").innerHTML = vmaHtml(); vmaRendre(); });
    await p.fill("#vmaDur", "15"); await p.dispatchEvent("#vmaDur", "change");
    await p.fill("#vmaPct", "80,100"); await p.dispatchEvent("#vmaPct", "change");
    const r = await p.evaluate(() => [localStorage.getItem("vma-duree"), localStorage.getItem("vma-pct")]);
    assert.deepEqual(r, ["15", "80,100"]);
    await p.evaluate(() => { document.getElementById("vmaTest").innerHTML = vmaHtml(); });
    assert.equal(await p.inputValue("#vmaDur"), "15");
    assert.equal(await p.inputValue("#vmaPct"), "80,100");
  });
});

describe("Participation depuis l'onglet Séances (3e)", () => {
  it("chaque séance de 3e a un bouton ✍️ qui ouvre la saisie, les autres classes n'en ont pas", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: JSON.stringify({ "3e": ["Adam"] }) } });
    const cnt = (cl) => p.evaluate((cl) => { const s = document.getElementById("seancesClasse"); s.value = cl; document.getElementById("seancesCycle").value = "all"; renderSeances(); return document.querySelectorAll('#seancesContent button[title^="Note de participation"]').length; }, cl);
    assert.ok(await cnt("3e") > 0);
    assert.equal(await cnt("6e"), 0);
    await cnt("3e");
    await p.evaluate(() => document.querySelector('#seancesContent button[title^="Note de participation"]').click());
    assert.equal(await p.isVisible("#modalParticip"), true);
  });
});

describe("Séance de repli pluie", () => {
  it("le bouton ouvre les 3 séances de 1h30", async () => {
    const p = await env.page("index.html", { stockage: {} });
    await p.evaluate(() => openRepli());
    assert.equal(await p.locator("#rpListe .section-card").count(), 3);
    await p.evaluate(() => voirRepli(0));
    assert.match(await p.locator("#rpDetail").innerText(), /Jeux d'opposition/);
    const min = await p.evaluate(() => REPLIS.map(r => r.ph.reduce((a, x) => a + parseInt(x[0]), 0)));
    assert.deepEqual(min, [90, 90, 90]);
  });
});

describe("Menu Plus", () => {
  it("la page derrière ne bouge pas quand le menu est ouvert, et reprend sa place à la fermeture", async () => {
    const p = await env.page("index.html", { stockage: {}, largeur: 390, hauteur: 700, mobile: true });
    await p.evaluate(() => { document.body.style.minHeight = "3000px"; window.scrollTo(0, 400); });
    await p.evaluate(() => ouvrirPlus());
    assert.equal(await p.evaluate(() => getComputedStyle(document.body).position), "fixed");
    assert.equal(await p.evaluate(() => document.body.getBoundingClientRect().top), -400);
    await p.evaluate(() => fermerPlus());
    assert.equal(await p.evaluate(() => Math.round(window.scrollY)), 400);
  });
});

describe("Ordre des cours du jour", () => {
  it("8h50 passe avant 10h55 (tri par heure, pas par texte)", async () => {
    const p = await env.page("index.html", { stockage: {} });
    const t = await p.evaluate(() => ["10h55", "8h50", "14h00", "9h05"].sort((a, b) => heureEnMin(a) - heureEnMin(b)));
    assert.deepEqual(t, ["8h50", "9h05", "10h55", "14h00"]);
  });
});
