import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { overview } from "../src/overview.js";
import { toMarkdown, toSummary } from "../src/format.js";
import { detect } from "../src/detect.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const NOW = "2026-05-27T20:00:00Z";

function loadFleet(): Array<{ path: string; doc: unknown }> {
  const dir = `${here}/../fixtures/mixed`;
  return readdirSync(dir)
    .filter((e) => e.endsWith(".json"))
    .map((e) => ({ path: `fixtures/mixed/${e}`, doc: JSON.parse(readFileSync(`${dir}/${e}`, "utf8")) }));
}

describe("overview", () => {
  it("groups documents by protocol", () => {
    const r = overview(loadFleet(), { now: NOW });
    expect(r.files).toBe(9);
    const protocols = r.buckets.map((b) => b.protocol);
    expect(protocols).toContain("agent-cards-spec");
    expect(protocols).toContain("mcp-tool-card-spec");
    expect(protocols).toContain("prompt-provenance-spec");
    expect(protocols).toContain("evidence-bundle-spec");
  });

  it("captures version diversity per protocol bucket", () => {
    const r = overview(loadFleet(), { now: NOW });
    const ac = r.buckets.find((b) => b.protocol === "agent-cards-spec")!;
    expect(ac.versionsObserved).toContain("0.1");
    expect(ac.versionsObserved).toContain("0.2");
  });

  it("identifies missing core protocols", () => {
    const r = overview(
      [{ path: "x.json", doc: { agent_card_version: "0.1", agent: {}, capabilities: {} } }],
      { now: NOW }
    );
    expect(r.missingProtocols).toContain("mcp-tool-card-spec");
    expect(r.missingProtocols).toContain("prompt-provenance-spec");
    expect(r.missingProtocols).toContain("evidence-bundle-spec");
  });

  it("returns no missing protocols when all 4 cores present", () => {
    const r = overview(loadFleet(), { now: NOW });
    expect(r.missingProtocols).toEqual([]);
  });

  it("collects unrouted documents", () => {
    const r = overview(loadFleet(), { now: NOW });
    expect(r.unrouted.length).toBe(1);
    expect(r.unrouted[0].file).toContain("unknown-blob");
  });

  it("collects low-confidence routings", () => {
    const r = overview(
      [{ path: "shape.json", doc: { agent: { id: "x" }, capabilities: {}, refusal_taxonomy: [] } }],
      { now: NOW }
    );
    expect(r.lowConfidence.length).toBe(1);
  });

  it("extracts an AgentCard id@version", () => {
    const r = overview(loadFleet(), { now: NOW });
    const ac = r.buckets.find((b) => b.protocol === "agent-cards-spec")!;
    expect(ac.docs.some((d) => d.id?.includes("@"))).toBe(true);
  });

  it("extracts an MCP Tool Card server:name@version composite id", () => {
    const r = overview(
      [
        {
          path: "tc.json",
          doc: {
            tool_card_version: "0.1",
            tool: { server_id: "kg-x", name: "ping", version: "1.0.0", mcp_server_uri: "https://x", description: "ping" },
            schema: { input_schema_inline: {} },
            safety: { side_effect_class: "read" }
          }
        }
      ],
      { now: NOW }
    );
    const tc = r.buckets.find((b) => b.protocol === "mcp-tool-card-spec")!;
    expect(tc.docs[0].id).toBe("kg-x:ping@1.0.0");
  });

  it("extracts a prompt-provenance id@version", () => {
    const r = overview(
      [
        {
          path: "p.json",
          doc: {
            provenance_version: "0.1",
            prompt: { id: "incident-summary", version: "1.0.0", hash: "sha256:abc" },
            lineage: {},
            authorship: { created_by: "x", created_at: "2026-01-01T00:00:00Z" },
            approval: { state: "approved" }
          }
        }
      ],
      { now: NOW }
    );
    const pp = r.buckets.find((b) => b.protocol === "prompt-provenance-spec")!;
    expect(pp.docs[0].id).toBe("incident-summary@1.0.0");
  });

  it("extracts an evidence-bundle id and subject name", () => {
    const r = overview(
      [
        {
          path: "b.json",
          doc: {
            evidence_bundle_version: "0.1",
            bundle: { id: "audit-pack", subject: "Q2 Audit Evidence", creator: "x" },
            items: []
          }
        }
      ],
      { now: NOW }
    );
    const eb = r.buckets.find((b) => b.protocol === "evidence-bundle-spec")!;
    expect(eb.docs[0].id).toBe("audit-pack");
    expect(eb.docs[0].name).toBe("Q2 Audit Evidence");
  });

  it("handles an empty fleet", () => {
    const r = overview([], { now: NOW });
    expect(r.files).toBe(0);
    expect(r.buckets).toHaveLength(0);
    expect(r.missingProtocols.length).toBe(4);
  });

  it("uses provided 'now' over Date.now()", () => {
    const r = overview([], { now: "2030-01-01T00:00:00Z" });
    expect(r.generatedAt).toBe("2030-01-01T00:00:00Z");
  });

  it("detect() exported helper works", () => {
    expect(detect({ agent_card_version: "0.1" }).protocol).toBe("agent-cards-spec");
    expect(detect(null).protocol).toBe("unknown");
  });
});

describe("format", () => {
  it("toMarkdown renders the full one-page overview", () => {
    const md = toMarkdown(overview(loadFleet(), { now: NOW }));
    expect(md).toContain("# Kinetic Gain Suite — fleet overview");
    expect(md).toContain("## Composition by protocol");
    expect(md).toContain("🤖 A2A AgentCards");
    expect(md).toContain("🛠️ MCP Tool Cards");
    expect(md).toContain("Unrouted documents");
  });

  it("toMarkdown surfaces missing protocols when not all 4 cores present", () => {
    const md = toMarkdown(
      overview(
        [{ path: "x.json", doc: { agent_card_version: "0.1", agent: {}, capabilities: {} } }],
        { now: NOW }
      )
    );
    expect(md).toContain("Missing from this fleet");
    expect(md).toContain("mcp-tool-card-spec");
  });

  it("toMarkdown renders 'No Suite-recognized documents' on empty", () => {
    const md = toMarkdown(overview([], { now: NOW }));
    expect(md).toContain("No Suite-recognized documents found");
  });

  it("toSummary line-formats counts", () => {
    const s = toSummary(overview(loadFleet(), { now: NOW }));
    expect(s).toContain("9 files");
    expect(s).toContain("protocol");
    expect(s).toContain("unrouted");
  });

  it("toSummary handles singular", () => {
    const r = overview([{ path: "x.json", doc: { agent_card_version: "0.1" } }], { now: NOW });
    expect(toSummary(r)).toContain("1 file");
    expect(toSummary(r)).toContain("1 protocol");
  });

  it("renders low-confidence section when present", () => {
    const md = toMarkdown(
      overview(
        [{ path: "shape.json", doc: { agent: { id: "x" }, capabilities: {}, refusal_taxonomy: [] } }],
        { now: NOW }
      )
    );
    expect(md).toContain("Low-confidence routings");
  });
});
