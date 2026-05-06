import { readFileSync, writeFileSync } from 'fs';

const filePath = './src/pages/admin/AdminModuleSetupPage.tsx';
let content = readFileSync(filePath, 'utf-8');

// Find where we define module and add the new variable declarations
const moduleDefPattern = /(\s+const module = setModule\(found as ModuleRecord\);[\s\S]*?)(useEffect\(\(\) => \{)/;
const beforeUseEffect = /(\s+\}\)\(\);[\s\n]+)(useEffect\(\(\) => \{[\s\S]*?\}, \[moduleId\]\);)/;

// Insert the variable declarations right after the function signature and before the first useEffect
const insertPoint = content.indexOf('  useEffect(() => {');
const before = content.substring(0, insertPoint);
const after = content.substring(insertPoint);

// Check if variables already exist
if (!content.includes('const moduleConfig =')) {
  const newVars = `  const moduleConfig = moduleId ? getModuleConfig(moduleId) : undefined;
  const steps = moduleConfig?.setupSteps ?? [];
  const moduleIcon = moduleConfig?.icon || module?.icon;
  const primaryColor = config.primaryColor || '#CC0000';

  `;
  content = before + newVars + after;
}

writeFileSync(filePath, content);
console.log('✅ Variables added to AdminModuleSetupPage.tsx');
