import type { Tema } from '../domain';

export interface StackBadgeInfo {
  label: string;
  colorVar: string;
}

export function getStackBadge(tema: Tema, conceptId: string): StackBadgeInfo {
  if (conceptId.startsWith('c2-')) {
    return { label: 'Docker', colorVar: 'var(--stack-docker)' };
  }
  switch (tema) {
    case 'sql':
      return { label: 'SQL', colorVar: 'var(--stack-sql)' };
    case 'python':
      return { label: 'Python', colorVar: 'var(--stack-python)' };
    case 'aws':
      return { label: 'AWS', colorVar: 'var(--stack-aws)' };
    case 'cicd':
      return { label: 'CI/CD', colorVar: 'var(--stack-cicd)' };
  }
}
