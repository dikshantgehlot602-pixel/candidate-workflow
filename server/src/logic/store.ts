// In-memory synthetic store for create/list/status operations
import initialData from "../data/practiceData.json";
import type { ApplicationRecord } from "./schema";

let records: ApplicationRecord[] = [...(initialData as ApplicationRecord[])];
let nextId = 25; // next synthetic id after APPLICATION-0024

export function listApplications(): ApplicationRecord[] {
  return records;
}

export function getApplicationById(id: string): ApplicationRecord | undefined {
  return records.find((r) => r.application_id === id);
}

export function createApplication(
  input: Omit<ApplicationRecord, "application_id">
): ApplicationRecord {
  const id = `APPLICATION-${String(nextId).padStart(4, "0")}`;
  nextId += 1;
  const record: ApplicationRecord = { application_id: id, ...input };
  records = [...records, record];
  return record;
}

export function updateStatus(
  id: string,
  status: ApplicationRecord["status"]
): ApplicationRecord | undefined {
  const idx = records.findIndex((r) => r.application_id === id);
  if (idx === -1) return undefined;
  const updated = { ...records[idx], status };
  records = [...records.slice(0, idx), updated, ...records.slice(idx + 1)];
  return updated;
}

export function resetStore(): void {
  records = [...(initialData as ApplicationRecord[])];
  nextId = 25;
}