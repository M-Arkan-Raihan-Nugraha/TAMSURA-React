import { describe, expect, it } from "vitest";
import { nextFocusIndex } from "@/components/ui/focus-trap";

describe("nextFocusIndex", () => {
  it("bergerak maju dan berputar dari elemen terakhir ke pertama", () => {
    expect(nextFocusIndex(0, 3, false)).toBe(1);
    expect(nextFocusIndex(2, 3, false)).toBe(0);
  });

  it("bergerak mundur dan berputar dari elemen pertama ke terakhir", () => {
    expect(nextFocusIndex(2, 3, true)).toBe(1);
    expect(nextFocusIndex(0, 3, true)).toBe(2);
  });

  it("memilih ujung yang tepat bila fokus belum berada di dalam dialog", () => {
    expect(nextFocusIndex(-1, 3, false)).toBe(0);
    expect(nextFocusIndex(-1, 3, true)).toBe(2);
  });

  it("mengembalikan -1 bila dialog tidak memiliki elemen fokus", () => {
    expect(nextFocusIndex(0, 0, false)).toBe(-1);
  });
});
