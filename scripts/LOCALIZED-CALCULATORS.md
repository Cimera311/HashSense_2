# Localized HashFarm calculators

Edit docs/hashsense3.html, docs/scripts/hashfarm-i18n.js and
scripts/localized-calculators.json. Run:

    node scripts/generate-localized-pages.mjs

The generator creates localized index.html files under docs/<locale>/<slug>/.
Do not edit generated pages directly. Additional calculators can register their
own template, slug and descriptions. Templates use the LOCALIZED_SEO and
LOCALIZED_CONTENT markers and the shared language UI.

Both calculators load public USD quotes and a Bitcoin network estimate from /scripts/hashfarm-prices.js. Run node scripts/test-hashfarm-prices.mjs for offline feed tests. To make its generated
pages indexable when ready, set indexable to true in localized-calculators.json.
The generator changes their robots tags and adds them to the existing sitemap.
The template remains noindex so the public localized URLs are the search targets.

The workflow commits generated pages to main and requests a GitHub Pages build
using the repository token, because its commit alone does not trigger a Pages
build. The existing main/docs publishing configuration is preserved. If the
Pages endpoint rejects the token, check the Actions run; a repository maintainer
can request a Pages rebuild. Do not ignore a failed deployment.

The current calculator uses the same calculation code in each generated page.
Its shared translation script is loaded from /scripts/hashfarm-i18n.js.
