import { AGENT_KEY_HEADER, GLM_KEY_HEADER } from "../../lib/agent";

export const runtime = "edge";

export function GET(request: Request) {
  const configured = Boolean(request.headers.get(AGENT_KEY_HEADER) && request.headers.get(GLM_KEY_HEADER));
  return Response.json(
    { status: configured ? "ok" : "configuration_required", model: "qingxin-companion" },
    { status: configured ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
