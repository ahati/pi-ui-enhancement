import assert from "node:assert/strict";
import test from "node:test";
import { formatBashTruncationHints } from "../src/tool-overrides/formatting.ts";

/** Pass-through theme that returns text unchanged. */
const theme = {
	fg: (_color: string, text: string): string => text,
	bold: (text: string): string => text,
} as never;

test("formatBashTruncationHints reports the saved full-output path", () => {
	const out = formatBashTruncationHints(
		{ truncation: { truncated: true }, fullOutputPath: "/tmp/full.txt" } as never,
		theme,
	);
	assert.match(out, /output truncated/);
	assert.match(out, /full output: \/tmp\/full\.txt/);
});

test("formatBashTruncationHints reports why the full output could not be saved", () => {
	// pi 1.8.0: full_output_error is set when truncated output could not be
	// written to a temp file, so the path is absent.
	const out = formatBashTruncationHints(
		{
			truncation: { truncated: true },
			fullOutputError: "ENOSPC: no space left on device",
		} as never,
		theme,
	);
	assert.match(out, /output truncated/);
	assert.match(out, /full output not saved: ENOSPC: no space left on device/);
});

test("formatBashTruncationHints stays empty without truncation or a save error", () => {
	assert.equal(formatBashTruncationHints({} as never, theme), "");
	assert.equal(formatBashTruncationHints(undefined, theme), "");
});
