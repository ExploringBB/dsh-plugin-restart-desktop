/* Hand-written Typert host face for dsh-plugin-restart-desktop.
 * Registered automatically by `@deepseek-ai/dsh-typert-loader` because this
 * package exports `./typert`. Keep this in sync with the service method in
 * `lib/index.js` and the client descriptors in `lib/client.js`. */
import { z } from "zod";

const restartResultSchema = z.union([
  z.object({ ok: z.literal(true) }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);

export const TYPERT = {
  package: "dsh-plugin-restart-desktop",
  face: "host",
  schemas: [],
  invocations: [
    {
      id: "dsh-plugin-restart-desktop#restartDesktop/restart",
      service: "restartDesktop",
      namespace: "restartDesktop",
      method: "restart",
      invocation: { kind: "direct" },
      parameters: [],
      result: {
        mode: "strict",
        typeSymbol: "dsh-plugin-restart-desktop#restartDesktop/restart:result",
        schema: restartResultSchema,
      },
      sourceLocation: { file: "src/index.ts", line: 1, column: 1 },
    },
  ],
  model: { services: [], events: [], objects: [] },
};
