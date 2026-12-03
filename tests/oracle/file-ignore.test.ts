import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { readFiles } from "../../src/oracle/files.js";

test("file expansion honors slash-qualified ignores and preserves explicit reads", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "oracle-file-ignore-"));
  try {
    await mkdir(path.join(root, "excluded"));
    await mkdir(path.join(root, "notes"));
    await writeFile(path.join(root, ".gitignore"), "excluded/\nnotes/exact.md\nnotes/draft-*.md\n");
    for (const relative of [
      "excluded/fixture.md",
      "notes/exact.md",
      "notes/draft-one.md",
      "notes/keep.md",
      "top.md",
    ]) {
      await writeFile(path.join(root, relative), "fixture");
    }

    const kept = [path.join("notes", "keep.md"), "top.md"];
    if (path.sep === "/") {
      const literal = "excluded\\literal.md";
      await writeFile(path.join(root, literal), "fixture");
      kept.push(literal);
    }

    const expanded = await readFiles(["**/*.md"], { cwd: root });
    expect(expanded.map((file) => path.relative(root, file.path)).sort()).toEqual(kept.sort());

    const explicitlyRequested = path.join(root, "notes", "exact.md");
    const explicit = await readFiles(["notes/exact.md"], { cwd: root });
    expect(explicit.map((file) => file.path)).toEqual([explicitlyRequested]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
