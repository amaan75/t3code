import { assert, describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";

import { acpClientCapabilityMeta } from "./clientCapabilityMeta.ts";

describe("acp client capability meta", () => {
  it.effect("parses JSON values and ignores an empty row", () =>
    Effect.gen(function* () {
      assert.deepEqual(
        yield* acpClientCapabilityMeta([
          { name: " parameterizedModelPicker ", value: "true" },
          { name: "", value: "  " },
          { name: "label", value: '"cursor"' },
        ]),
        { parameterizedModelPicker: true, label: "cursor" },
      );
    }),
  );

  it.effect("fails when a value is not JSON", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        acpClientCapabilityMeta([{ name: "parameterizedModelPicker", value: "yes" }]),
      );
      assert.equal(
        error.detail,
        'Client capability meta "parameterizedModelPicker" is not JSON. Use a value such as true, false, or "text".',
      );
    }),
  );

  it.effect("fails when a named entry is repeated", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        acpClientCapabilityMeta([
          { name: "parameterizedModelPicker", value: "true" },
          { name: "parameterizedModelPicker", value: "false" },
        ]),
      );
      assert.equal(
        error.detail,
        'Client capability meta "parameterizedModelPicker" is listed more than once.',
      );
    }),
  );
});
