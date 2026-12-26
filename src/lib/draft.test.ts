import { describe, expect, it } from "vitest";
import { draftFromBill, emptyDraft, loadDraft, loadQuick, saveDraft, withoutPerson, type Draft } from "./draft";

const draft: Draft = {
  people: [
    { name: "Brandon", order: "30000" },
    { name: "민준", order: "" },
    { name: "서연", order: "51000" },
  ],
  dishes: [{ name: "만두", price: "20000", eaters: [1, 2] }],
  extra: "5000",
  isDiscount: true,
  paid: [true, false, false],
  me: 0,
};

describe("saved bill", () => {
  it("comes back exactly as it was typed", () => {
    expect(loadDraft(saveDraft(draft, null), null)).toEqual(draft);
    expect(loadDraft(saveDraft(emptyDraft(), null), null)).toEqual(emptyDraft());
  });

  it("only comes back for the link it was typed on", () => {
    expect(loadDraft(saveDraft(draft, "abc"), "abc")).toEqual(draft);
    expect(loadDraft(saveDraft(draft, "abc"), "xyz")).toBeNull();
    expect(loadDraft(saveDraft(draft, "abc"), null)).toBeNull();
  });

  it("ignores missing or broken data instead of crashing", () => {
    expect(loadDraft(null, null)).toBeNull();
    expect(loadDraft("not json", null)).toBeNull();
    expect(loadDraft("null", null)).toBeNull();
    expect(loadDraft('{"code":null}', null)).toBeNull();
    expect(loadDraft(saveDraft({ ...draft, people: [] }, null), null)).toBeNull();
    expect(loadDraft(saveDraft({ ...draft, me: 9 }, null), null)).toBeNull();
    expect(loadDraft(saveDraft({ ...draft, extra: "-5" }, null), null)).toBeNull();
  });

  it("turns a friend's bill into a draft, with nobody picked as me", () => {
    const d = draftFromBill({
      people: [{ name: "A", order: 0 }],
      dishes: [{ name: "x", price: 100, eaters: [0] }],
      extra: -5000,
    });
    expect(d).toMatchObject({ extra: "5000", isDiscount: true, me: null });
    expect(d.people[0].order).toBe("");
  });

  it("keeps ticks and me on the right people when someone is removed", () => {
    const d = withoutPerson({ ...draft, me: 2 }, 1);
    expect(d.dishes[0].eaters).toEqual([1]); // 서연 moved from 2 to 1
    expect(d.me).toBe(1);
    expect(d.paid).toEqual([]);
  });

  it("restores Quick Split, or falls back to three people", () => {
    expect(loadQuick('{"total":"100000","people":4}')).toEqual({ total: "100000", people: 4 });
    expect(loadQuick(null)).toEqual({ total: "", people: 3 });
    expect(loadQuick('{"total":"1","people":0}')).toEqual({ total: "", people: 3 });
  });
});
