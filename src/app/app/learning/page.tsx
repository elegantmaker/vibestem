import { loadAllModulesServer } from '@/lib/learning/fetchModules.server';
import { loadMathProgressServer } from '@/lib/learning/fetchMathProgress';
import LearningClient from './LearningClient';

export const dynamic = 'force-dynamic';

export default async function LearningPage() {
  const modules = await loadAllModulesServer();
  const mathProgress = await loadMathProgressServer();
  return <LearningClient modulesBySubject={modules} mathProgress={mathProgress} />;
}