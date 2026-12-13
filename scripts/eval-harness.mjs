import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CASES_PATH = path.join(ROOT, 'evals', 'cases.json');
const jsonMode = process.argv.includes('--json');

const suite = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
const results = [];

for (const testCase of suite.cases) {
  let passed = true;
  const details = [];

  if (testCase.checkType === 'all-agents-read-memory') {
    const roster = JSON.parse(
      fs.readFileSync(path.join(ROOT, '.github', 'agents', 'roster.json'), 'utf8'),
    );
    for (const agent of roster.agents) {
      const agentFile = path.join(ROOT, '.github', 'agents', `${agent.name}.agent.md`);
      const content = fs.readFileSync(agentFile, 'utf8');
      if (!content.includes(agent.memory)) {
        passed = false;
        details.push(`${agent.name}.agent.md does not reference ${agent.memory}`);
      }
    }
  } else {
    for (const target of testCase.targets ?? []) {
      const fullPath = path.join(ROOT, target);
      if (!fs.existsSync(fullPath)) {
        passed = false;
        details.push(`Missing target file: ${target}`);
        continue;
      }
      const content = fs.readFileSync(fullPath, 'utf8');
      const lower = content.toLowerCase();
      for (const token of testCase.mustMatchAll ?? []) {
        if (!lower.includes(token.toLowerCase())) {
          passed = false;
          details.push(`${target} missing required invariant token "${token}"`);
        }
      }
    }
  }

  results.push({
    id: testCase.id,
    description: testCase.description,
    passed,
    details,
  });
}

const passCount = results.filter((r) => r.passed).length;
const totalCount = results.length;
const scorePct = Math.round((passCount / totalCount) * 100);

if (jsonMode) {
  console.log(
    JSON.stringify(
      {
        evaluatedAt: new Date().toISOString(),
        passCount,
        totalCount,
        scorePct,
        results,
      },
      null,
      2,
    ),
  );
} else {
  console.log(`Harness Self-Eval Report (${passCount}/${totalCount} passed — ${scorePct}%):`);
  for (const r of results) {
    console.log(`  ${r.passed ? 'PASS' : 'FAIL'}  ${r.id} — ${r.description}`);
    for (const d of r.details) {
      console.log(`        -> ${d}`);
    }
  }
}

if (passCount < totalCount) {
  process.exit(1);
}
