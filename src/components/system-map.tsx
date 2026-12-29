interface Box {
  x: number;
  y: number;
  w: number;
  title: string;
  text: string;
  colour: string;
  ink?: string;
}

const H = 74;
const BOXES: Box[] = [
  { x: 0, y: 20, w: 190, title: "Daily timer", text: "every morning", colour: "#2b2e3b", ink: "#f5efe6" },
  { x: 0, y: 206, w: 190, title: "The button", text: "Find new companies", colour: "#2b2e3b", ink: "#f5efe6" },
  { x: 270, y: 113, w: 180, title: "The engine", text: "read, clean, save", colour: "var(--coral)" },
  { x: 270, y: 262, w: 180, title: "Job search", text: "open API, freehire.me", colour: "var(--mint)" },
  { x: 530, y: 113, w: 180, title: "Database", text: "Postgres", colour: "var(--blue)", ink: "#fff" },
  { x: 530, y: 262, w: 180, title: "Skill sheet", text: "31 skills with proof", colour: "var(--cream)" },
  { x: 790, y: 113, w: 180, title: "The brain", text: "match, score, rank", colour: "var(--lime)" },
  { x: 1050, y: 0, w: 190, title: "Company list", text: "best match first", colour: "#2b2e3b", ink: "#f5efe6" },
  { x: 1050, y: 88, w: 190, title: "Resume", text: "one for each company", colour: "#2b2e3b", ink: "#f5efe6" },
  { x: 1050, y: 176, w: 190, title: "First message", text: "in their own words", colour: "#2b2e3b", ink: "#f5efe6" },
  { x: 1050, y: 264, w: 190, title: "Missing skills", text: "what Pazy could add", colour: "#2b2e3b", ink: "#f5efe6" },
];

const LINES = [
  "M190 57 H230 V138 H262",
  "M190 243 H230 V162 H262",
  "M360 262 V195",
  "M450 150 H522",
  "M710 150 H782",
  "M710 299 H880 V195",
  "M970 150 H1010 V37 H1042",
  "M970 150 H1010 V125 H1042",
  "M970 150 H1010 V213 H1042",
  "M970 150 H1010 V301 H1042",
];

/** What runs where, and who talks to whom. */
export function SystemMap() {
  return (
    <div className="map" tabIndex={0} role="img" aria-label="A timer or the button starts the engine. The engine reads the job search and saves companies in the database. The brain compares them with the skill sheet and makes the company list, the resumes, the first messages and the missing skills.">
      <svg viewBox="-4 -4 1248 348" aria-hidden="true">
        <defs>
          <marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#a9adba" />
          </marker>
        </defs>
        {LINES.map((line) => (
          <path key={line} d={line} className="map-line" markerEnd="url(#tip)" />
        ))}
        {BOXES.map((box) => (
          <g key={box.title} fill={box.ink ?? "var(--ink)"}>
            <rect x={box.x} y={box.y} width={box.w} height={H} rx="14" fill={box.colour} />
            <text x={box.x + 16} y={box.y + 32} className="map-title">
              {box.title}
            </text>
            <text x={box.x + 16} y={box.y + 54} className="map-text">
              {box.text}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
