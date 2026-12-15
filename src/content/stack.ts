// Copy for /stack: each layer is drawn inside the part of the next one it builds.
// The order must match the figures in lib/stack-figures.ts.

export type StackLayer = {
  id: string;
  era?: string;
  title: string;
  /** Rail label, when it differs from the title. */
  label?: string;
  what: string;
  ideas: string[];
  met?: string;
  where: string;
};

export const stackLayers: StackLayer[] = [
  {
    id: "circuits",
    era: "1947",
    title: "Circuits",
    what: "The transistor is a switch with no moving parts. Wire four of them as CMOS and they already compute.",
    ideas: ["Ohm’s law", "PMOS & NMOS", "CMOS"],
    met: "B.Sc. Electronics",
    where: "Rajdhani College, DU · 2021–24",
  },
  {
    id: "digital-logic",
    era: "1937",
    title: "Digital logic",
    what: "Those four transistors are a NAND gate, and NAND alone can build every other gate.",
    ideas: ["Binary", "NAND is universal", "Flip-flops"],
    met: "B.Sc. Electronics",
    where: "Rajdhani College, DU · 2021–24",
  },
  {
    id: "processor",
    era: "1971",
    title: "The processor",
    what: "Gates become an ALU. Add registers, a clock and memory, and you have a CPU on one chip.",
    ideas: ["ALU", "Registers", "Fetch → execute"],
    met: "The bridge",
    where: "Electronics hands over to informatics",
  },
  {
    id: "operating-systems",
    era: "1969",
    title: "Operating systems",
    what: "One CPU, shared safely: processes, memory and files behind system calls.",
    ideas: ["Processes", "Scheduling", "Virtual memory"],
    met: "M.Sc. Informatics",
    where: "IIC, DU South Campus · used in Island",
  },
  {
    id: "databases",
    era: "1970",
    title: "Databases",
    what: "Tables and keys, queried with SQL, stored on the operating system’s files.",
    ideas: ["Keys", "Transactions", "Indexes"],
    met: "M.Sc. Informatics",
    where: "IIC, DU South Campus · used at Spartified",
  },
  {
    id: "machine-learning",
    era: "1959",
    title: "Machine learning",
    what: "Instead of writing rules, fit a model to examples from the data.",
    ideas: ["Regression", "Classification", "Train / test"],
    met: "M.Sc. Informatics",
    where: "IIC, DU South Campus · 2024–26",
  },
  {
    id: "deep-learning",
    era: "2012",
    title: "Deep learning",
    what: "Each neuron is a tiny model. Stack millions in layers and train them end to end.",
    ideas: ["Backprop", "Attention", "Diffusion"],
    met: "Masters’ Union",
    where: "PGP Applied AI · used in YOLO11m, StyleForge",
  },
  {
    id: "agentic-ai",
    era: "2020s",
    title: "Agentic AI",
    label: "agentic AI",
    what: "A language model in a loop: plan, call tools, observe, remember.",
    ideas: ["Tool calling", "RAG", "Evals"],
    met: "Masters’ Union",
    where: "PGP Applied AI · used in Island, BigBasket RAG",
  },
  {
    id: "nitin",
    title: "Nitin Chauhan",
    label: "your problem",
    what: "The whole stack, from transistor to agent, pointed at your problem.",
    ideas: [],
    where: "open to AI engineering roles & freelance work",
  },
];

/** Side rail: which layers belong to which degree (inclusive indexes). */
export const stackGroups = [
  { name: "B.Sc. Electronics", years: "2021–24", from: 0, to: 2 },
  { name: "M.Sc. Informatics", years: "2024–26", from: 3, to: 5 },
  { name: "Masters’ Union", years: "2026–27", from: 6, to: 7 },
  { name: "now", years: "", from: 8, to: 8 },
];
