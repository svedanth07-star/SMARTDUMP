import { AUTHORITY_VERIFICATION_RECORDS } from "../data/authorityVerificationData";

let records = AUTHORITY_VERIFICATION_RECORDS.map((record) => ({
  ...record,
  auditLog: [...record.auditLog],
}));

const pause = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export async function listAuthorityRecords() {
  await pause(180);
  return records.map((record) => ({ ...record, auditLog: [...record.auditLog] }));
}

export async function updateAuthorityRecord(recordId, changes, auditDetail) {
  await pause(180);
  records = records.map((record) => {
    if (record.id !== recordId) return record;
    const nextRecord = { ...record, ...changes };
    return {
      ...nextRecord,
      auditLog: [
        {
          action: auditDetail.action,
          actor: auditDetail.actor ?? "Authorised administrator",
          date: auditDetail.date ?? new Date().toISOString().slice(0, 10),
          detail: auditDetail.detail ?? "Record updated.",
        },
        ...record.auditLog,
      ],
    };
  });
  return records.find((record) => record.id === recordId);
}

export function canUseForAutomaticAssignment(record) {
  return record?.verificationStatus === "Verified" && Boolean(record.wardJurisdiction && record.wardJurisdiction !== "Not yet matched to approved ward boundary");
}

export function canApproveAuthorityRecord(record) {
  if (!record) return false;
  const hasApprovedJurisdiction = Boolean(record.wardJurisdiction && record.wardJurisdiction !== "Not yet matched to approved ward boundary");
  const hasTraceableContact = Boolean(record.officialEmail || record.officeContact);
  return Boolean(record.sourceUrl && record.departmentName && hasApprovedJurisdiction && hasTraceableContact);
}
