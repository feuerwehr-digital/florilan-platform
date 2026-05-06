#!/usr/bin/env node
const fs = require('fs');

const filePath = './src/pages/admin/AdminModuleSetupPage.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the entire import section with correct imports
const oldImports = `import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/client';
import { HomepageSetup } from '../../modules/homepage';`;

const newImports = `import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/client';
import { useConfigStore } from '../../store';
import { HomepageSetup } from '../../modules/homepage';
import { getModuleConfig } from '../../config/modules.config';`;

content = content.replace(oldImports, newImports);

// Remove MODULE_SETUP_STEPS constant
const stepPattern = /const MODULE_SETUP_STEPS:.*?\n\};\n\ninterface SetupStep \{[^}]+\}\n\n/s;
content = content.replace(stepPattern, '');

// Update AdminModuleSetupPage function
const oldFn = `export function AdminModuleSetupPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [module, setModule] = useState<ModuleRecord | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = moduleId ? MODULE_SETUP_STEPS[moduleId] ?? MODULE_SETUP_STEPS['intern'] : [];`;

const newFn = `export function AdminModuleSetupPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const { config } = useConfigStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [module, setModule] = useState<ModuleRecord | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const moduleConfig = moduleId ? getModuleConfig(moduleId) : undefined;
  const steps = moduleConfig?.setupSteps ?? [];
  const moduleIcon = moduleConfig?.icon || module?.icon;
  const primaryColor = config.primaryColor || '#CC0000';`;

content = content.replace(oldFn, newFn);

// Fix gradient background
content = content.replace(
  `background: 'linear-gradient(135deg, rgba(139,92,246,0.05), rgba(59,130,246,0.05))',`,
  `background: \`linear-gradient(135deg, \${primaryColor}08, \${primaryColor}05)\`,`
);

// Replace module.color references with primaryColor
content = content.replace(/\${module\.color}/g, '${primaryColor}');
content = content.replace(/module\.color/g, 'primaryColor');

// Fix icon display
content = content.replace(
  `<div style={{ fontSize: 48, marginBottom: 16 }}>{module.icon}</div>`,
  `<motion.div\n            animate={{ scale: [1, 1.05, 1] }}\n            transition={{ duration: 3, repeat: Infinity }}\n            style={{ fontSize: 72, marginBottom: 16, lineHeight: 1 }}\n          >\n            {moduleIcon}\n          </motion.div>`
);

// Fix welcome step icon animation
content = content.replace(
  `<div style={{ fontSize: 64, marginBottom: 24, animation: 'float 3s ease-in-out infinite' }}>\n                {moduleIcon}\n              </div>\n              \n              <h2`,
  `<motion.div\n                animate={{ y: [0, -10, 0] }}\n                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}\n                style={{ fontSize: 72, marginBottom: 24, lineHeight: 1 }}\n              >\n                {moduleIcon}\n              </motion.div>\n              \n              <h2`
);

// Remove the float keyframe style if present
content = content.replace(
  `<style>{\`\n                @keyframes float {\n                  0%, 100% { transform: translateY(0px); }\n                  50% { transform: translateY(-10px); }\n                }\n              \`}</style>\n              `,
  ''
);

// Fix welcome description to use moduleConfig
content = content.replace(
  `{module.id === 'homepage' && \`Gestalte deine öffentliche Website nach deinen Wünschen. Wähle ein Design, das 
                zu deiner Feuerwehr passt, und passe die Sektionen individuell an.\`}\n                {module.id === 'intern' && \`Richte den Mitgliederbereich ein und gestalte das Dashboard für deine Mitglieder.\`}\n                {module.id === 'geraetewart' && \`Verwalte deine Fahrzeuge und Geräte zentral mit Prüffristen und SyBOS-Integration.\`}\n                {!['homepage', 'intern', 'geraetewart'].includes(module.id) && \`Folgte der Schritt-für-Schritt-Anleitung, um dieses Modul zu konfigurieren.\`}`,
  `{moduleConfig?.setupSteps[0]?.description || \`Folge der Schritt-für-Schritt-Anleitung, um \${module.name} zu konfigurieren.\`}`
);

// Fix finish icon size
content = content.replace(
  `<div style={{ fontSize: 64, marginBottom: 24 }}>\n                ✅\n              </div>`,
  `<div style={{ fontSize: 72, marginBottom: 24, lineHeight: 1 }}>\n                ✅\n              </div>`
);

fs.writeFileSync(filePath, content);
console.log('✅ AdminModuleSetupPage.tsx updated successfully');
