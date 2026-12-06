export type OfficialLink = { label: string; url: string };

const SCHENGEN = new Set("AT BE BG CH CZ DE DK EE ES FI FR GR HR HU IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK".split(" "));

/** Official government immigration / visa pages, by destination country. */
const DESTINATION: Record<string, OfficialLink> = {
  US: { label: "U.S. Department of State: Visas", url: "https://travel.state.gov/content/travel/en/us-visas.html" },
  GB: { label: "GOV.UK: Check if you need a UK visa", url: "https://www.gov.uk/check-uk-visa" },
  IE: { label: "Irish Immigration Service: Visit Ireland", url: "https://www.irishimmigration.ie/coming-to-visit-ireland/" },
  CA: { label: "Government of Canada: Visit Canada", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html" },
  AU: { label: "Australian Home Affairs: Visa finder", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder" },
  NZ: { label: "Immigration New Zealand: Visas", url: "https://www.immigration.govt.nz/new-zealand-visas" },
  JP: { label: "Ministry of Foreign Affairs of Japan: Visa", url: "https://www.mofa.go.jp/j_info/visit/visa/index.html" },
  KR: { label: "Korea Visa Portal", url: "https://www.visa.go.kr" },
  TH: { label: "Thailand official e-Visa", url: "https://www.thaievisa.go.th" },
  VN: { label: "Vietnam Immigration: e-Visa", url: "https://evisa.gov.vn" },
  ID: { label: "Indonesia Immigration: e-Visa", url: "https://evisa.imigrasi.go.id" },
  IN: { label: "Government of India: e-Visa", url: "https://indianvisaonline.gov.in/evisa/" },
  LK: { label: "Sri Lanka Department of Immigration: ETA", url: "https://www.eta.gov.lk" },
  TR: { label: "Republic of Türkiye: e-Visa", url: "https://www.evisa.gov.tr" },
  AE: { label: "UAE Government: Visas", url: "https://u.ae/en/information-and-services/visa-and-emirates-id" },
  SG: { label: "Singapore ICA: Visitors", url: "https://www.ica.gov.sg" },
  EG: { label: "Egypt e-Visa portal", url: "https://www.visa2egypt.gov.eg" },
  TZ: { label: "Tanzania Immigration: e-Visa", url: "https://visa.immigration.go.tz" },
  ZA: { label: "South Africa Department of Home Affairs", url: "https://www.dha.gov.za" },
  BR: { label: "Brazil Ministry of Foreign Affairs", url: "https://www.gov.br/mre/en" },
  MX: { label: "Mexico Ministry of Foreign Affairs (SRE)", url: "https://www.gob.mx/sre" },
};

/** Your own government's travel advice (covers entry rules for each destination). */
const PASSPORT_ADVICE: Record<string, OfficialLink> = {
  US: { label: "U.S. State Dept: country information", url: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages.html" },
  GB: { label: "GOV.UK: Foreign travel advice", url: "https://www.gov.uk/foreign-travel-advice" },
  CA: { label: "Government of Canada: Travel advice", url: "https://travel.gc.ca/travelling/advisories" },
  AU: { label: "Smartraveller (Australia)", url: "https://www.smartraveller.gov.au/destinations" },
  NZ: { label: "SafeTravel (New Zealand)", url: "https://www.safetravel.govt.nz/destinations" },
  IE: { label: "Ireland DFA: Travel advice", url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/" },
};

export function officialVisaLinks(destination: string, destinationName: string, passport: string): OfficialLink[] {
  const links: OfficialLink[] = [];
  const d = DESTINATION[destination];
  if (d) links.push(d);
  if (SCHENGEN.has(destination))
    links.push({ label: "European Commission: Applying for a Schengen visa", url: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy/applying-schengen-visa_en" });
  const advice = PASSPORT_ADVICE[passport];
  if (advice && passport !== destination) links.push(advice);
  if (!d && !SCHENGEN.has(destination)) {
    // No verified official page on file: be honest and help them find the embassy instead of guessing a URL.
    links.push({
      label: `Find the official ${destinationName} embassy / immigration site`,
      url: `https://www.google.com/search?q=${encodeURIComponent(`${destinationName} embassy official visa requirements`)}`,
    });
  }
  return links;
}
