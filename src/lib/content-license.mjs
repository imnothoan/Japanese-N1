/**
 * Recognize explicit, supported license labels. A recognized label is only a
 * preflight gate; it does not establish provenance, attribution or permission
 * for any particular asset. Ambiguous/conditional labels require review.
 * @param {string | undefined} license
 */
export function isOpenLicenseApproved(license) {
  if (typeof license !== "string") return false;
  const label = license.trim().toUpperCase().replace(/\s+/g, " ");
  return /^(?:MIT(?: LICENSE)?|CC0(?:[ -]1\.0)?|EDRDG LICEN[CS]E)$/.test(label) ||
    /^CC[ -]BY(?:[ -]SA)?[ -](?:1\.0|2\.0|2\.5|3\.0|4\.0)(?: FR)?$/.test(label);
}
