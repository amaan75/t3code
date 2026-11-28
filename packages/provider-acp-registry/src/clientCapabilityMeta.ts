import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

const decodeJsonValue = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

export class AcpClientCapabilityMetaError extends Schema.TaggedError<AcpClientCapabilityMetaError>()(
  "AcpClientCapabilityMetaError",
  { detail: Schema.String },
) {
  override get message(): string {
    return this.detail;
  }
}

/** JSON values for `clientCapabilities._meta`. An empty row is ignored. */
export const acpClientCapabilityMeta = Effect.fn("acpClientCapabilityMeta")(function* (
  entries: ReadonlyArray<{ readonly name: string; readonly value: string }>,
) {
  const meta: Record<string, unknown> = {};
  const seen = new Set<string>();
  for (const entry of entries) {
    const name = entry.name.trim();
    if (name.length === 0 && entry.value.trim().length === 0) continue;
    if (name.length === 0) {
      return yield* new AcpClientCapabilityMetaError({
        detail: "A client capability meta entry needs a name.",
      });
    }
    if (seen.has(name)) {
      return yield* new AcpClientCapabilityMetaError({
        detail: `Client capability meta "${name}" is listed more than once.`,
      });
    }
    seen.add(name);
    meta[name] = yield* decodeJsonValue(entry.value).pipe(
      Effect.mapError(
        () =>
          new AcpClientCapabilityMetaError({
            detail: `Client capability meta "${name}" is not JSON. Use a value such as true, false, or "text".`,
          }),
      ),
    );
  }
  return meta;
});
