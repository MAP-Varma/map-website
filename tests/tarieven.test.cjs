const test = require("node:test");
const assert = require("node:assert/strict");
const { ratesAt, money, gross, net, packagePrice } = require("../tarieven.js");

const start = new Date("2026-12-31T23:00:00Z");
const rates = ratesAt(start);

test("De lokale jaargrens in Amsterdam geldt ook voor bezoekers in een andere tijdzone", () => {
    const old = ratesAt(new Date(start.getTime() - 1));
    assert.equal(old.year, 2026);
    assert.deepEqual([old.business.map, old.business.mapX, old.personal, old.options.hourly], [999, 1250, 449, 80]);
    assert.equal(rates.year, 2027);
    assert.deepEqual([rates.business.map, rates.business.compact, rates.business.mapX, rates.business.compactX, rates.personal],
        [1299, 999, 1599, 1249, 549]);
    assert.equal(ratesAt(new Date("2027-07-01T12:00Z")), rates);
});

test("MAP Persoonlijk heeft eigen pakketprijzen per jaar", () => {
    const old = ratesAt(new Date(start.getTime() - 1)).business;
    assert.deepEqual([old.map, old.map3, old.map6], [999, 2850, 5500]);
    const { map, map3, map6 } = rates.business;
    assert.deepEqual([map, map3, map6], [1299, 3695, 6995]);
});

test("MAP-X gebruikt de juiste staffel en stijgt bij iedere extra animatie tot en met 100", () => {
    let previous = 0;
    for (let count = 1; count <= 100; count++) {
        const discount = count < 3 ? 0 : count < 5 ? 5 : count < 10 ? 10 :
            count < 15 ? 15 : count < 20 ? 18 : 20;
        const total = packagePrice(rates, count);
        assert.equal(total, 1599 * count * (100 - discount), `Onjuist totaal in centen bij ${count} animaties`);
        assert.ok(total > previous, `Pakketprijs stijgt niet bij ${count} animaties`);
        previous = total;
    }
});

test("MAP-X rekent de korting over het totaal bij alle staffelgrenzen", () => {
    for (const [count, expected] of [
        [1, "€1.599"], [2, "€3.198"], [3, "€4.557,15"], [4, "€6.076,20"],
        [5, "€7.195,50"], [7, "€10.073,70"], [9, "€12.951,90"], [10, "€13.591,50"],
        [14, "€19.028,10"], [15, "€19.667,70"], [19, "€24.912,42"], [20, "€25.584"],
        [21, "€26.863,20"], [100, "€127.920"]
    ]) assert.equal(money(packagePrice(rates, count)), expected, String(count));
});

test("Sponsorplekken van bruto naar netto, met afronding op centen", () => {
    assert.equal(rates.vat, 21);
    for (const [key, expected] of [["anonymous", "€453,72"], ["named", "€495,04"], ["targeted", "€701,65"]]) {
        assert.equal(money(net(rates.sponsor[key] * 100, rates.vat)), expected);
    }
});

test("Particuliere opties inclusief btw", () => {
    for (const [key, expected] of Object.entries({
        scene: "€235,95", character: "€181,50", minute: "€423,50", music: "€102,85",
        switchMusic: "€181,50", revision: "€211,75", meeting: "€127,05", hourly: "€102,85"
    })) assert.equal(money(gross(rates.options[key] * 100, rates.vat)), expected);
});
