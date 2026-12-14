import { describe, expect, it } from "vitest";
import { parseHash } from "@/hooks/use-hash-route";

describe("parseHash", () => {
  it("mengenali halaman statis dan beranda", () => {
    expect(parseHash("#/")).toMatchObject({ page: "home" });
    expect(parseHash("#/surah")).toMatchObject({ page: "surah" });
    expect(parseHash("#/pengaturan")).toMatchObject({ page: "settings" });
  });

  it("mengenali surah dan ayat yang valid", () => {
    expect(parseHash("#/baca/2")).toMatchObject({ page: "reader", surah: 2 });
    expect(parseHash("#/baca/2/255")).toMatchObject({ page: "reader", surah: 2, verse: 255 });
    expect(parseHash("#/baca/114/6")).toMatchObject({ page: "reader", surah: 114, verse: 6 });
  });

  it.each([
    "#/baca",
    "#/baca/0",
    "#/baca/115",
    "#/baca/02",
    "#/baca/2.5",
    "#/baca/-2",
    "#/baca/2/0",
    "#/baca/2/287",
    "#/baca/2/01",
    "#/baca/2/255/extra",
    "#/surah/extra",
    "#/tidak-ada",
    "#/baca/2?ayat=255",
    "#//baca/2",
    "#/baca//255",
  ])("menolak rute tidak ketat %s", (hash) => {
    expect(parseHash(hash).page).toBe("notfound");
  });
});
