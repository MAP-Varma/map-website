const mapPricing = (() => {
    const versions = typeof module === "undefined" ? pricingVersions : require("./tarieven-config.js");
    const yearInAmsterdam = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", year: "numeric" });

    function ratesAt(date) {
        const year = Number(yearInAmsterdam.format(date));
        return versions.findLast(version => version.year <= year) ?? versions[0];
    }

    // Reken in centen en rond pas het eindbedrag af.
    const cents = euros => Math.round(euros * 100);
    const gross = (net, vat) => Math.round(net * (100 + vat) / 100);
    const net = (grossAmount, vat) => Math.round(grossAmount * 100 / (100 + vat));

    function money(amount) {
        const digits = amount % 100 ? 2 : 0;
        return "€" + (amount / 100).toLocaleString("nl-NL", {
            minimumFractionDigits: digits, maximumFractionDigits: digits
        });
    }

    function packagePrice(rates, count) {
        const { discount } = rates.tiers.findLast(tier => count >= tier.min);
        return Math.round(cents(rates.business.mapX) * count * (100 - discount) / 100);
    }

    function renderPackages(rates) {
        const examples = document.querySelector("[data-examples]");
        if (!examples || !rates.tiers) return;

        const ranges = document.querySelector("[data-ranges]");
        const discounts = document.querySelector("[data-series-discounts]");
        examples.replaceChildren();
        ranges.replaceChildren();
        discounts.replaceChildren();
        rates.tiers.forEach(({ min, discount }, index) => {
            const next = rates.tiers[index + 1];
            const range = next ? `${min}–${next.min - 1}` : `Vanaf ${min}`;
            const item = document.createElement("li");
            item.textContent = `${range} animaties · ${discount}% voordeel`;
            ranges.append(item);

            if (!discount) return;
            const price = money(packagePrice(rates, min));
            const summary = document.createElement("li");
            summary.append(`${min} animaties · ${discount}% korting`, document.createElement("br"), `Vanaf ${price}`);
            discounts.append(summary);
            const card = document.querySelector("#package-example").content.cloneNode(true);
            card.querySelector("strong").textContent = min + " animaties";
            card.querySelector(".package-badge").textContent = discount + "% voordeel";
            card.querySelector("b").textContent = price;
            examples.append(card);
        });
    }

    let current;
    function selectRoute(route) {
        if (route === "sponsor") return;
        const personal = route === "personal";
        const legacy = !current.tiers;
        document.querySelectorAll("[data-option]").forEach(row => {
            const key = row.dataset.option;
            const price = (personal ? current.personalOverrides?.[key] : undefined) ?? current.options[key];
            row.hidden = price === undefined || (legacy && (key === "hourly" || (personal && key === "branding")));
            if (row.hidden) return;
            const cell = row.querySelector('[data-label="Prijs"]');
            if (price === null) {
                cell.textContent = legacy ? "meerprijs in overleg" : "Op aanvraag";
                return;
            }
            const from = !personal && current.startingPrices?.includes(key);
            const hourly = key === "hourly" ? " per uur" : "";
            const amount = cents(price);
            cell.textContent = personal && !legacy
                ? money(gross(amount, current.vat)) + hourly + " incl. btw"
                : (legacy ? (from ? "vanaf + " : "+ ") : "") + money(amount) + hourly + " excl. btw";
        });
    }

    function refresh() {
        const rates = ratesAt(new Date());
        if (rates === current) return;
        current = rates;
        document.querySelectorAll("[data-legacy]").forEach(element => element.hidden = !!rates.tiers);
        document.querySelectorAll("[data-standard]").forEach(element => element.hidden = !rates.tiers);
        document.querySelectorAll("[data-business]").forEach(element => {
            const price = rates.business[element.dataset.business];
            const suffix = element.hasAttribute("data-amount-only") ? "" : " excl. btw";
            element.textContent = price === undefined ? "" : money(cents(price)) + suffix;
        });
        document.querySelectorAll("[data-private]").forEach(element => {
            element.textContent = money(cents(rates.personal)) + " incl. btw";
        });
        document.querySelectorAll("[data-sponsor]").forEach(element => {
            const key = element.dataset.sponsor;
            const amount = cents(rates.sponsor[key]);
            const excluding = rates.publishedNet ? cents(rates.publishedNet[key]) : net(amount, rates.vat);
            element.querySelector("[data-net]").textContent = money(excluding) + " excl. btw";
            element.querySelector("[data-gross]").textContent = money(amount) + " incl. btw";
        });
        renderPackages(rates);
        selectRoute(document.querySelector('[data-route-option][aria-pressed="true"]')?.dataset.routeOption);
        document.querySelectorAll("[data-pricing-fallback]").forEach(element => element.hidden = true);
    }

    if (typeof document !== "undefined") {
        // Controleer op elk heel uur, ook op het exacte Nederlandse nieuwjaarsmoment.
        // Bij herstel vanuit de paginacache of slaapstand direct opnieuw controleren.
        function tick() {
            refresh();
            const hour = 3600000;
            setTimeout(tick, hour - Date.now() % hour);
        }
        tick();
        window.addEventListener("pageshow", refresh);
        window.addEventListener("focus", refresh);
        document.addEventListener("visibilitychange", refresh);
    }

    return { ratesAt, money, gross, net, packagePrice, selectRoute };
})();

if (typeof module !== "undefined") module.exports = mapPricing;
