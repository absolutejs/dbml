// Package-owned offline checks. Only static call metadata is inspected.
const targets = Array.of({ from: "@absolutejs/dbml", name: "groupByPrefix" });
const inspect = (input, { absent, unknown }) => {
  const dbml = (review) => {
    for (const table of list(review, 0) ?? [])
      validate(review, table.literal("name"), "a table name", nonblank);
    if (arg(review, 1) !== absent)
      validate(review, arg(review, 1), "a positive prefix group minimum", numberIn(1));
  }
  const list = (review, index, key = "$self") => {
    const items = review.call.argumentMembers?.(index, key, "list");
    if (!items) {
      const label = key === "$self" ? `argument ${  index + 1}` : key;
      if (
        review.call.argumentLiteral?.(index, key === "$self" ? undefined : key) ===
          unknown &&
        !review.call.argumentMembers?.(index, key, "registry") &&
        review.call.argumentCallback?.(index) !== true
      )
        review.pending.add(label);
      else review.errors.add(`Supply an array for ${  label}`);
    }
    return items;
  }
  const validate = (review, value, label, valid) => {
    if (value === unknown) review.pending.add(label);
    else if (!valid(value)) review.errors.add(`Provide ${  label}`);
  }
  const nonblank = (value) => typeof value === "string" && value.trim().length > 0;
  const arg = (review, index, key) => review.call.argumentLiteral
      ? review.call.argumentLiteral(index, key)
      : unknown
  const numberIn = (min, max = Number.MAX_SAFE_INTEGER, integer = true) => (value) =>
      typeof value === "number" &&
      Number.isFinite(value) &&
      (!integer || Number.isSafeInteger(value)) &&
      value >= min &&
      value <= max
  dbml(input);
}
// Doctor contract v1 loads the default export.
// eslint-disable-next-line import/no-default-export
export default {
  contract: 1,
  check(context) {
    if (!context.reviewSource)
      return [
        {
          detail: "Use Doctor 0.147.0 or later for package source checks.", id: "source", label: "dbml diagnostics", status: "skip",
        },
      ];
    return context.reviewSource(targets, inspect);
  },
};
