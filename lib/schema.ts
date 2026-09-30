import { SITE, absoluteUrl } from "./site";
import {
  getBreadcrumbs,
  getFaqs,
  getServices,
  shortName,
  type ContentPage,
} from "./content";

type Json = Record<string, unknown>;

const BUSINESS_ID = absoluteUrl("/#business");
const WEBSITE_ID = absoluteUrl("/#website");
const CITY = { "@type": "City", name: `${SITE.city}, ${SITE.state}` };

function providerRef(): Json {
  return {
    "@type": "HomeAndConstructionBusiness",
    "@id": BUSINESS_ID,
    name: SITE.name,
    telephone: SITE.phoneHref,
    url: absoluteUrl("/"),
  };
}

function website(): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE.name,
    inLanguage: "en-US",
    publisher: { "@id": BUSINESS_ID },
  };
}

function business(description: string): Json {
  const services = getServices();
  return {
    ...providerRef(),
    description,
    areaServed: CITY,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Water leak detection services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: s.name,
          serviceType: s.name,
          url: absoluteUrl(s.url),
        },
      })),
    },
  };
}

function service(page: ContentPage, areaServed: Json): Json {
  return {
    "@type": "Service",
    "@id": absoluteUrl(`${page.url}#service`),
    name: page.h1,
    serviceType: page.kind === "service" ? shortName(page) : "Water leak detection",
    description: page.description,
    url: absoluteUrl(page.url),
    provider: providerRef(),
    areaServed,
  };
}

function breadcrumbs(page: ContentPage): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: getBreadcrumbs(page).map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.url),
    })),
  };
}

function faqPage(page: ContentPage): Json | null {
  const faqs = getFaqs(page);
  if (!faqs.length) return null;
  return {
    "@type": "FAQPage",
    "@id": absoluteUrl(`${page.url}#faq`),
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function buildSchema(page: ContentPage): Json {
  const graph: Json[] = [];
  if (page.kind === "home") {
    graph.push(website(), business(page.description));
  } else {
    graph.push(breadcrumbs(page));
  }
  if (page.kind === "service") graph.push(service(page, CITY));
  if (page.kind === "area") {
    graph.push(
      service(page, { "@type": "Place", name: shortName(page), containedInPlace: CITY }),
    );
  }
  const faq = faqPage(page);
  if (faq) graph.push(faq);
  return { "@context": "https://schema.org", "@graph": graph };
}
