const contests = {
  sums: {
    title: "Six weights, 64 readings",
    rule: "Choose six different positive whole numbers. All 64 subset sums must be distinct. Minimize the largest number.",
    example: "1, 2, 4, 8, 16, 32",
    direction: 1,
  },
  sorting: {
    title: "The sorting gap",
    rule: "Arrange the integers 1 through 10 once each. Maximize the number of comparisons insertion sort makes beyond merge sort.",
    example: "8, 2, 5, 10, 4, 1, 6, 9, 3, 7",
    direction: -1,
  },
};
function score(id, s) {
  if (
    !Object.hasOwn(contests, id) ||
    typeof s !== "string" ||
    s.length > 130 ||
    !/^[0-9, ]+$/.test(s)
  )
    throw Error("Enter positive integers separated by commas.");
  const a = numbers(s, 10);
  check(new Set(a).size === a.length, "Use each number only once.");
  if (id === "sums") {
    check(a.length === 6, "Use exactly six weights.");
    let sums = [0];
    for (const v of a) sums.push(...sums.map((x) => x + v));
    check(
      new Set(sums).size === 64,
      "At least two subsets have the same sum. Try another set.",
    );
    return Math.max(...a);
  }
  check(
    a.length === 10 && Math.max(...a) === 10,
    "Use the integers 1 through 10 exactly once.",
  );
  const [ins, mer] = comparisonCounts(a);
  return ins - mer;
}
