// rateLimit (api/_auth.js) — fereastra fixa de 60 s: EXPIRE doar la prima cerere (NX), AU-9-3
import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockPipeline, mockFromEnv } = vi.hoisted(() => {
  const mockPipeline = { incr: vi.fn(), expire: vi.fn(), exec: vi.fn() };
  return { mockPipeline, mockFromEnv: vi.fn(() => ({ pipeline: () => mockPipeline })) };
});
vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: mockFromEnv } }));

import { rateLimit } from "../api/_auth.js";

const req = (path = "/api/ask", ip = "1.2.3.4") =>
  new Request("https://livada-mea-psi.vercel.app" + path, {
    headers: { "x-real-ip": ip, origin: "https://livada-mea-psi.vercel.app" },
  });

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFromEnv.mockImplementation(() => ({ pipeline: () => mockPipeline }));
  });

  it("EXPIRE cu NX: TTL-ul nu se prelungeste la fiecare cerere (altfel blocaj permanent)", async () => {
    mockPipeline.exec.mockResolvedValue([1, 1]);
    expect(await rateLimit(req(), 10)).toBeNull();
    expect(mockPipeline.incr).toHaveBeenCalledWith("livada:rl:apiask:1.2.3.4");
    expect(mockPipeline.expire).toHaveBeenCalledWith("livada:rl:apiask:1.2.3.4", 60, "NX");
  });

  it("peste prag → 429; la prag → trece", async () => {
    mockPipeline.exec.mockResolvedValue([10, 0]);
    expect(await rateLimit(req(), 10)).toBeNull();
    mockPipeline.exec.mockResolvedValue([11, 0]);
    const res = await rateLimit(req(), 10);
    expect(res.status).toBe(429);
  });

  it("Redis cazut → limita in memorie (fail-closed), nu trece nelimitat", async () => {
    mockFromEnv.mockImplementation(() => {
      throw new Error("down");
    });
    const ip = "9.9.9.9";
    for (let i = 0; i < 3; i++) expect(await rateLimit(req("/api/x", ip), 3)).toBeNull();
    expect((await rateLimit(req("/api/x", ip), 3)).status).toBe(429);
  });
});
