import { test, expect } from '@playwright/test';
import { BasePage } from '../src/pages/BasePage';

const ws = process.env.WORKSPACE_ID || '2';

const BUILD_MODULES = [
  { name: 'Agents', path: `/app/agent-builder?workspace=${ws}&page=1&tab=all`, heading: /agent builder/i, search: /search ai agents/i },
  { name: 'Libraries', path: `/app/library?workspace=${ws}&page=1`, heading: /libraries/i, search: /search libraries/i },
  { name: 'MCP servers', path: `/app/ai-tools/mcp?workspace=${ws}&page=1`, heading: /mcp servers/i, search: /search mcp server/i },
  { name: 'API connections', path: `/app/ai-tools/api-connections?workspace=${ws}&page=1`, heading: /api connections/i, search: /search for api connections/i },
  { name: 'Skills', path: `/app/skills?workspace=${ws}`, heading: /skills/i, search: /search skills/i },
  { name: 'Decision models', path: `/app/decision-models?workspace=${ws}&page=1`, heading: /decision models/i, search: /search by agent name/i },
  { name: 'Categories', path: `/app/categories?workspace=${ws}`, heading: /categories/i, search: /search/i },
  { name: 'Responsible AI', path: `/app/responsible-ai?workspace=${ws}&page=1`, heading: /responsible ai/i, search: /search policies/i },
];

test.describe('Build Modules', () => {
  for (const mod of BUILD_MODULES) {
    test(`Build > ${mod.name} loads heading, search, and layout`, async ({ page }) => {
      const base = new BasePage(page);
      await base.gotoPath(mod.path);
      test.skip(page.url().includes('/account/app/Login'), 'Requires authenticated session');

      await base.expectHeading(mod.heading);
      await base.searchInBox(mod.search, 'test');
      await base.expectNoHorizontalOverflow();
    });
  }
});
