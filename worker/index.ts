/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

interface Env {
  ASSETS: Fetcher;
  AGENT_API_KEY?: string;
  GLM_API_KEY?: string;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env | undefined, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    // Runtime bindings are not exposed to App Router handlers by vinext.
    // Override untrusted inbound values and forward Secrets only inside this Worker request.
    const internalHeaders = new Headers(request.headers);
    internalHeaders.delete("x-qxb-agent-key-internal");
    internalHeaders.delete("x-qxb-glm-key-internal");
    // Hosted Workers receive Secrets through `env`. The local vinext production
    // server does not provide that object, so it falls back to Node's process
    // environment loaded by the cross-platform npm start/dev commands.
    const localEnv = typeof process !== "undefined" ? process.env : undefined;
    const agentApiKey = env?.AGENT_API_KEY ?? localEnv?.AGENT_API_KEY;
    const glmApiKey = env?.GLM_API_KEY ?? localEnv?.GLM_API_KEY;
    if (agentApiKey) internalHeaders.set("x-qxb-agent-key-internal", agentApiKey);
    if (glmApiKey) internalHeaders.set("x-qxb-glm-key-internal", glmApiKey);
    const internalRequest = new Request(request, { headers: internalHeaders });

    return handler.fetch(internalRequest, env ?? {}, ctx);
  },
};

export default worker;
