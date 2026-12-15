// Bedragen in euro's. Zakelijk en opties zijn netto, privé en sponsorplekken bruto.
// Voeg voor een nieuw jaar een versie toe in oplopende volgorde. null = op aanvraag.
const mapPackages = { map3: 2850, map6: 5500 };
const pricingVersions = [
    {
        year: 2026,
        vat: 21,
        business: { map: 999, compact: 799, mapX: 1250, compactX: 999, ...mapPackages, mapX3: 3500, mapX6: 6750 },
        personal: 449,
        sponsor: { anonymous: 449, named: 499, targeted: 725 },
        // De oude site publiceerde afgeronde nettobedragen.
        publishedNet: { anonymous: 371, named: 412, targeted: 599 },
        options: {
            scene: 150, character: 125, minute: 250, music: 75, switchMusic: 125,
            voice: null, revision: 150, meeting: 150, branding: 250, hourly: 80
        },
        personalOverrides: { revision: 125, meeting: 95 },
        startingPrices: ["scene", "character", "minute", "branding"]
    },
    {
        year: 2027,
        vat: 21,
        business: { map: 1299, compact: 999, mapX: 1599, compactX: 1249, ...mapPackages },
        personal: 549,
        sponsor: { anonymous: 549, named: 599, targeted: 849 },
        options: {
            scene: 195, character: 150, minute: 350, music: 85, switchMusic: 150,
            revision: 175, meeting: 105, hourly: 85, voice: null, rush: null,
            language: null, format: null, storyboard: null, rights: null, visual: null
        },
        // Minimale afname en kortingspercentage, uitsluitend voor standaard MAP-X.
        tiers: [
            { min: 1, discount: 0 },
            { min: 3, discount: 5 },
            { min: 5, discount: 10 },
            { min: 10, discount: 15 },
            { min: 15, discount: 20 },
            { min: 20, discount: 25 }
        ]
    }
];

if (typeof module !== "undefined") module.exports = pricingVersions;
