const names = new Intl.DisplayNames(["en"], { type: "region" });

// Retired, reserved or non-country codes that Intl still names (e.g. DY = old Benin).
const SKIP = new Set("AC AN BU CP CS DD DG DY EA EU EZ FX HV IC NT QO SU TA TP UK UN YD YU ZR ZZ".split(" "));

/** All ISO country codes the browser knows a name for, sorted by name. */
export const COUNTRIES: { code: string; name: string }[] = (() => {
  const out: { code: string; name: string }[] = [];
  const seen = new Set<string>();
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      try {
        const name = names.of(code);
        if (SKIP.has(code) || !name || name === code || /unknown/i.test(name) || seen.has(name)) continue;
        seen.add(name);
        out.push({ code, name });
      } catch {}
    }
  return out.sort((x, y) => x.name.localeCompare(y.name));
})();

export function countryName(code: string) {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}
