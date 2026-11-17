import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

const pairs = [
  ["https://formiqlab.com/", "https://formiqlab.com/de/"],
  ["https://formiqlab.com/capabilities/", "https://formiqlab.com/de/leistungen/"],
  ["https://formiqlab.com/process/", "https://formiqlab.com/de/ablauf/"],
  ["https://formiqlab.com/contact/", "https://formiqlab.com/de/kontakt/"],
  ["https://formiqlab.com/imprint/", "https://formiqlab.com/de/impressum/"],
  ["https://formiqlab.com/privacy/", "https://formiqlab.com/de/datenschutz/"],
];

const alternateOf = new Map();
for (const [en, de] of pairs) {
  alternateOf.set(en, [
    { lang: "en", url: en },
    { lang: "de", url: de },
    { lang: "x-default", url: en },
  ]);
  alternateOf.set(de, [
    { lang: "en", url: en },
    { lang: "de", url: de },
    { lang: "x-default", url: en },
  ]);
}

export default defineConfig({
  site: "https://formiqlab.com",
  output: "static",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !page.includes("404"),
      serialize(item) {
        const links = alternateOf.get(item.url);
        if (links) item.links = links;
        return item;
      },
    }),
  ],
});
