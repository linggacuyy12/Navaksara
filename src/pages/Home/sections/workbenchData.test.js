import { describe, expect, it } from "vitest";
import { MAX_SYLLABLES } from "@/lib/balineseEngine";
import { resolveWorkbenchSyllables, toggleWorkbenchTile } from "./workbenchData";

describe("hero workbench tile selection", () => {
	it("allows at most three base letters but lets a selected tile be removed", () => {
		const fullSelection = ["ba", "sa", "ka"];
		expect(toggleWorkbenchTile(fullSelection, "ra")).toEqual(fullSelection);
		expect(toggleWorkbenchTile(fullSelection, "sa")).toEqual(["ba", "ka"]);
		expect(MAX_SYLLABLES).toBe(3);
	});

	it("keeps one vowel mark and one ending mark selected at a time", () => {
		const withVowel = toggleWorkbenchTile(["ba", "la", "ulu"], "suku");
		expect(withVowel).toEqual(["ba", "la", "suku"]);
		expect(toggleWorkbenchTile(withVowel, "surang")).toEqual(["ba", "la", "suku", "surang"]);
	});

	it("uses preset syllables until a learner changes the selected tiles", () => {
		expect(resolveWorkbenchSyllables("bali", ["ba", "la", "ulu"], false)).toEqual([
			{ wianjanaId: "ba", suaraId: "a", tengenanId: "none" },
			{ wianjanaId: "la", suaraId: "i", tengenanId: "none" }
		]);
	});
});
