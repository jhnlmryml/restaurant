import { link, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

const uuidV4 = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

/** Publish a complete kitchen slip exactly once, including concurrent retries. */
export async function saveSlip(kind: "orders" | "reservations", requestId: string, details: object) {
  if (!uuidV4.test(requestId)) throw new Error("Invalid request ID");
  const dir = path.resolve(process.env.SALOOB_DATA_DIR || ".saloob-data", kind);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const destination = path.join(dir, requestId + ".json");
  const draft = path.join(dir, randomUUID() + ".tmp");
  const content = JSON.stringify({ receivedAt: new Date().toISOString(), details });
  try {
    await writeFile(draft, content, { flag: "wx", mode: 0o600, flush: true });
    try {
      await link(draft, destination);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      const existing = JSON.parse(await readFile(destination, "utf8"));
      if (JSON.stringify(existing.details) !== JSON.stringify(details)) {
        throw new Error("This request ID has already been used");
      }
    }
  } finally {
    await unlink(draft).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}
