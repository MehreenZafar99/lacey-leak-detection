export const SITE = {
  name: "Lacey Leak Detection",
  phone: "(360) 803-6538",        // display format
  phoneHref: "+13608036538",      // tel: format
  city: "Lacey",
  state: "WA",
  domain: "https://waterleakdetectionlaceywa.com",
  address: "Martin Way E, Lacey, WA 98516", // shown in the footer only
  /** Google Analytics 4 Measurement ID. Loaded only on non-localhost. */
  gaId: "G-YYWH93SGJE",
};

export const PHONE_TOKEN = "{{PHONE}}";
export const TEL_HREF = `tel:${SITE.phoneHref}`;
export const CALL_LABEL = `Call ${SITE.name} at ${SITE.phone}`;

export function absoluteUrl(path: string): string {
  return `${SITE.domain.replace(/\/$/, "")}${path}`;
}

export function withPhone(text: string): string {
  return text.split(PHONE_TOKEN).join(SITE.phone);
}
