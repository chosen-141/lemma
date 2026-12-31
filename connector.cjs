// This file is bundled with the same data and calculators as the site by build-connector.cjs.
const calculators = Object.keys(experiments);
const ids = [
  ...briefs.map((p) => p.id),
  ...calculators,
  ...prompts.map((p) => p.id),
];
const slug = { type: "string", enum: ids };
const tool = (name, description, properties = {}, required = []) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
});
const tools = [
  tool("list_projects", "List Lemma starter projects."),
  tool(
    "project_brief",
    "Read the question, tasks, example inputs and background reference.",
    { project: slug },
    ["project"],
  ),
  tool(
    "run_experiment",
    "Run the project calculator on the ordered input values from project_brief. Defaults are examples.",
    {
      project: { type: "string", enum: calculators },
      values: {
        type: "array",
        items: { type: ["string", "number"] },
        maxItems: 4,
      },
    },
    ["project"],
  ),
  tool(
    "score_entry",
    "Score a competition entry locally. No submission.",
    {
      project: { type: "string", enum: ["sums", "sorting"] },
      answer: { type: "string" },
    },
    ["project", "answer"],
  ),
  tool(
    "draft_note",
    "Format a private research note for human review. Return the text and a link to the workspace. Nothing is sent.",
    {
      project: slug,
      title: { type: "string", maxLength: 95 },
      body: { type: "string", maxLength: 1300 },
    },
    ["project", "title", "body"],
  ),
];
function run(name, args) {
  const id = args.project;
  if (name === "list_projects")
    return ids.map((k) => ({
      id: k,
      title: problems.find((p) => p.id === k).title,
      interactive: calculators.includes(k),
      field: fields[problems.find((p) => p.id === k).f],
    }));
  check(ids.includes(id), "Choose a project from list_projects.");
  const p = problems.find((p) => p.id === id),
    spec = labs[id],
    url = "https://chosen-141.github.io/lemma/#project/" + id;
  if (name === "project_brief")
    return {
      question: p.question,
      context: p.context || insights[id][0],
      source: p.source,
      check: p.tip,
      output: p.output,
      reference:
        p.url ||
        "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title),
      url,
      tasks: [
        ...(p.next ? [p.start, p.next] : spec.tasks),
        p.output || "Check a result independently.",
      ],
      inputs: spec?.inputs || [],
      examples: experiments[id]?.choices || [],
      competition: contests[id],
    };
  if (name === "score_entry")
    return { score: score(id, args.answer), rules: contests[id].rule };
  if (name === "draft_note") {
    check(
      typeof args.title === "string" &&
        typeof args.body === "string" &&
        args.title.trim() &&
        args.title.length <= 95 &&
        args.body.trim() &&
        args.body.length <= 1300,
      "Supply a short title and a body of 1–1300 characters.",
    );
    return {
      title: args.title,
      body: args.body + "\n\nAI-assisted draft. Review before sharing.",
      workspace: url + "/lab",
    };
  }
  check(name === "run_experiment", "Unknown tool.");
  check(
    !!spec,
    "This guided project has a research plan instead of a calculator. See project_brief.",
  );
  const values = args.values ?? spec.inputs.map((i) => i.value);
  check(
    Array.isArray(values) && values.length === spec.inputs.length,
    "Use project_brief to check the required input count.",
  );
  spec.inputs.forEach(({ label, value, min, max, step }, i) => {
    const v = values[i],
      steps = (v - min) / step;
    check(
      typeof value === "string"
        ? typeof v === "string" && v.length <= 450
        : Number.isFinite(v) &&
            v >= min &&
            v <= max &&
            Math.abs(steps - Math.round(steps)) < 0.002,
      "Invalid input for " + label,
    );
  });
  const [result, detail] = spec.run(...values);
  return {
    project: id,
    values,
    result,
    detail,
    workspace: experimentLink(id, values),
  };
}
const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
function reply(msg) {
  if (!Object.hasOwn(msg, "id")) return;
  const { id, method, params = {} } = msg;
  let result;
  if (method === "initialize")
    result = {
      protocolVersion: versions.includes(params.protocolVersion)
        ? params.protocolVersion
        : versions[0],
      capabilities: { tools: {} },
      serverInfo: { name: "lemma", version: "1.0.0" },
    };
  else if (method === "ping") result = {};
  else if (method === "tools/list") result = { tools };
  else if (method === "tools/call") {
    try {
      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify(run(params.name, params.arguments || {})),
          },
        ],
      };
    } catch (error) {
      result = {
        isError: true,
        content: [{ type: "text", text: error.message }],
      };
    }
  } else
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: "Unknown method" },
    };
  return { jsonrpc: "2.0", id, result };
}
require("node:readline")
  .createInterface({ input: process.stdin, crlfDelay: Infinity })
  .on("line", (line) => {
    try {
      const result = reply(JSON.parse(line));
      if (result) console.log(JSON.stringify(result));
    } catch {
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Invalid message" },
        }),
      );
    }
  });
