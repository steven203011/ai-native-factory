import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const nameMatch = block.match(/^name:\s*["']?([^"'\r\n]+)["']?/m);
  const hasDesc = /^description:/m.test(block);
  return {
    name: nameMatch ? nameMatch[1].trim() : null,
    hasDescription: hasDesc,
  };
}

function walkFiles(dirRel, predicate) {
  const results = [];
  const start = path.join(ROOT, dirRel);
  if (!fs.existsSync(start)) return results;
  for (const entry of fs.readdirSync(start, { withFileTypes: true })) {
    const rel = path.join(dirRel, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(rel, predicate));
    } else if (predicate(rel)) {
      results.push(rel);
    }
  }
  return results;
}

// 1. Validate specialist agents, roster, and persistent memories
const agentsDir = path.join(ROOT, '.github', 'agents');
const rosterPath = path.join(agentsDir, 'roster.json');
if (!fs.existsSync(rosterPath)) {
  errors.push('Missing .github/agents/roster.json');
} else {
  const roster = JSON.parse(fs.readFileSync(rosterPath, 'utf8'));
  const rosterNames = new Set((roster.agents ?? []).map((a) => a.name));

  const agentFiles = fs
    .readdirSync(agentsDir)
    .filter((f) => f.endsWith('.agent.md'))
    .sort();

  if (agentFiles.length === 0) {
    errors.push('No *.agent.md files found under .github/agents/');
  }

  for (const file of agentFiles) {
    const expectedName = file.replace(/\.agent\.md$/, '');
    const rel = path.join('.github', 'agents', file);
    const content = readText(rel);
    const fm = parseFrontmatter(content);

    if (!fm) {
      errors.push(`${rel}: missing YAML frontmatter`);
    } else {
      if (fm.name !== expectedName) {
        errors.push(`${rel}: frontmatter name "${fm.name}" does not match "${expectedName}"`);
      }
      if (!fm.hasDescription) {
        errors.push(`${rel}: missing description in frontmatter`);
      }
    }

    if (!rosterNames.has(expectedName)) {
      errors.push(
        `${rel}: agent "${expectedName}" is not registered in .github/agents/roster.json`,
      );
    }

    const memRel = path.join('.github', 'agent-memory', expectedName, 'MEMORY.md');
    if (!fs.existsSync(path.join(ROOT, memRel))) {
      errors.push(`${rel}: missing memory file ${memRel}`);
    } else if (readText(memRel).trim().length < 20) {
      errors.push(`${memRel}: memory file is unexpectedly empty`);
    }
  }

  for (const registered of rosterNames) {
    const expectedFile = path.join(agentsDir, `${registered}.agent.md`);
    if (!fs.existsSync(expectedFile)) {
      errors.push(
        `roster.json references "${registered}" but .github/agents/${registered}.agent.md does not exist`,
      );
    }
  }
}

// 2. Validate workflow skills
const skillsDir = path.join(ROOT, '.github', 'skills');
if (!fs.existsSync(skillsDir)) {
  errors.push('Missing .github/skills directory');
} else {
  const skillDirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (skillDirs.length === 0) {
    errors.push('No skill directories found under .github/skills/');
  }

  for (const skillName of skillDirs) {
    const rel = path.join('.github', 'skills', skillName, 'SKILL.md');
    if (!fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing SKILL.md inside .github/skills/${skillName}/`);
      continue;
    }
    const content = readText(rel);
    const fm = parseFrontmatter(content);
    if (!fm) {
      errors.push(`${rel}: missing YAML frontmatter`);
    } else {
      if (fm.name !== skillName) {
        errors.push(
          `${rel}: frontmatter name "${fm.name}" does not match directory "${skillName}"`,
        );
      }
      if (!fm.hasDescription) {
        errors.push(`${rel}: missing description in frontmatter`);
      }
    }
    if (!/##\s+(Workflow|Pre-Push Checklist)/i.test(content)) {
      errors.push(`${rel}: must contain a "## Workflow" or "## Pre-Push Checklist" section`);
    }
  }
}

// 3. Validate local markdown links across AGENTS.md, README.md (when present), and docs/
const markdownFiles = [
  'AGENTS.md',
  ...(fs.existsSync(path.join(ROOT, 'README.md')) ? ['README.md'] : []),
  ...walkFiles('docs', (p) => p.endsWith('.md')),
];
const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;

for (const relFile of markdownFiles) {
  const fullPath = path.join(ROOT, relFile);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Expected governance doc missing: ${relFile}`);
    continue;
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  const baseDir = path.dirname(fullPath);

  for (const match of content.matchAll(linkRegex)) {
    const rawTarget = match[1].trim();
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('#')
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0].split('?')[0];
    if (!cleanTarget) continue;
    const resolved = path.resolve(baseDir, cleanTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`${relFile}: broken relative link "${rawTarget}"`);
    }
  }
}

// 4. Source file size governance
const sourceFiles = walkFiles('src', (p) => /\.(ts|tsx)$/.test(p) && !p.includes('.test.'));
for (const relFile of sourceFiles) {
  const lineCount = readText(relFile).split(/\r?\n/).length;
  if (lineCount > 500) {
    errors.push(
      `${relFile}: ${lineCount} lines exceeds 500-line ceiling (split per docs/architecture.md)`,
    );
  } else if (lineCount > 300) {
    warnings.push(`${relFile}: ${lineCount} lines exceeds 300-line soft guideline`);
  }
}

for (const w of warnings) {
  console.warn(`WARN: ${w}`);
}

if (errors.length > 0) {
  console.error(`\nHarness validation FAILED (${errors.length} error(s)):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Harness validation PASSED (${markdownFiles.length} docs checked, agents/skills/memories & links verified).`,
);
