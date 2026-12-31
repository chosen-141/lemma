const fs = require("node:fs");
process.chdir(__dirname);
function part(path, stop) {
  const text = fs.readFileSync(path, "utf8");
  if (stop && !text.includes(stop)) throw Error("Missing boundary in " + path);
  return stop ? text.split(stop)[0] : text;
}
fs.writeFileSync(
  "lemma-mcp.cjs",
  [
    "'use strict';\n// Local only. Charts are omitted from text responses.\nconst bars=()=>'',networkPair=()=>'',esc=String;",
    part("data.js"),
    part("projects.js", "const featured"),
    part("catalog.js", "// One sheet per field"),
    part("insights.js"),
    part("briefs.js"),
    part("references.js"),
    part("labs.js", "const workingInputs"),
    part("experiments.js", "const collectionOrder"),
    part("challenges.js"),
    part("connector.cjs"),
  ].join("\n"),
);
