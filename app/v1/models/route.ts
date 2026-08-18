import { AGENT_KEY_HEADER, MODEL_ALIAS, openAIError } from "../../../lib/agent";

export const runtime = "edge";

export function GET(request: Request) {
  const expected = request.headers.get(AGENT_KEY_HEADER);
  const auth = request.headers.get("authorization") ?? "";
  if (!expected || auth !== `Bearer ${expected}`) return openAIError("invalid API key", 401, "invalid_api_key");
  return Response.json({
    object: "list",
    data: [{ id: MODEL_ALIAS, object: "model", created: 1786204800, owned_by: "qingxin-companion" }],
  }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
}
