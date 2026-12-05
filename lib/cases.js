// Case studies are published only with the client's permission. A case (an insight of type "case") must carry a
// permission record: granted, the date, the scope (named, or anonymised so the client cannot be identified), the role
// of the person who gave it, and where the signed evidence is kept. The repository is public, so the record holds no
// personal names; the evidence itself stays in the engagement folder.
export function casePermissionErrors(item) {
  if (item.type !== "case") return [];
  const p = item.permission || {}, f = item._file || item.key, out = [];
  if (p.granted !== true) out.push(`${f}: a case needs the client's permission (permission.granted: true)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || "")) out.push(`${f}: permission.date must be the date permission was given (YYYY-MM-DD)`);
  if (!["named", "anonymised"].includes(p.scope)) out.push(`${f}: permission.scope must be "named" or "anonymised"`);
  if (!String(p.grantedByRole || "").trim()) out.push(`${f}: permission.grantedByRole: the role of the person who gave permission (for example "CFO"), not their name`);
  if (!String(p.evidence || "").trim()) out.push(`${f}: permission.evidence: where the signed permission is kept (for example "signed letter, engagement folder")`);
  return out;
}
