import { describe, it, expect, beforeEach } from "vitest";
import { resetStore } from "../src/logic/store";

describe("application API logic", () => {
  beforeEach(() => resetStore());

  it("lists 24 synthetic records", async () => {
    const { listApplications } = await import("../src/logic/store");
    expect(listApplications()).toHaveLength(24);
  });

  it("creates a new synthetic record", async () => {
    const { createApplication, listApplications } = await import("../src/logic/store");
    const before = listApplications().length;
    const created = createApplication({
      role: "owner",
      status: "pending",
      submitted_date: "Submitted Date 1",
      reviewer_role: "recruiter",
    });
    expect(created.application_id).toMatch(/^APPLICATION-\d{4}$/);
    expect(listApplications().length).toBe(before + 1);
  });

  it("updates status of an existing record", async () => {
    const { updateStatus, getApplicationById } = await import("../src/logic/store");
    const updated = updateStatus("APPLICATION-0001", "open");
    expect(updated?.status).toBe("open");
    expect(getApplicationById("APPLICATION-0001")?.status).toBe("open");
  });

  it("returns undefined when updating nonexistent record", async () => {
    const { updateStatus } = await import("../src/logic/store");
    expect(updateStatus("APPLICATION-9999", "open")).toBeUndefined();
  });
});