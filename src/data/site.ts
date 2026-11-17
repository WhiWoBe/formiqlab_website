export const site = {
  url: "https://formiqlab.com",
  name: "FormiqLab",
  email: "info@formiqlab.com",
  /**
   * Public telephone. Leave empty until a real number is supplied.
   * The imprint and privacy pages omit the telephone line while this is blank.
   */
  phone: "" as string,
  owner: "Thomas Michaelsen",
  street: "Bühlwiesenweg 28",
  postalCode: "72221",
  city: "Haiterbach",
  countryDe: "Deutschland",
  countryEn: "Germany",
} as const;

export type Locale = "en" | "de";

export type PageId =
  | "home"
  | "capabilities"
  | "process"
  | "contact"
  | "imprint"
  | "privacy"
  | "missing";

export const routes = {
  home: { en: "/", de: "/de/" },
  capabilities: { en: "/capabilities/", de: "/de/leistungen/" },
  process: { en: "/process/", de: "/de/ablauf/" },
  contact: { en: "/contact/", de: "/de/kontakt/" },
  imprint: { en: "/imprint/", de: "/de/impressum/" },
  privacy: { en: "/privacy/", de: "/de/datenschutz/" },
} as const;

export function pathFor(locale: Locale, id: PageId): string {
  if (id === "missing") return routes.home[locale];
  return routes[id][locale];
}

export function absolute(pathname: string): string {
  return new URL(pathname, site.url).href;
}
