export type MaterialType = 'theory' | 'practice';

export interface Subject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface Material {
  id: string;
  subjectId: string;
  type: MaterialType;
  title: string;
  content: string;
  tags?: string;
  difficulty?: number;
  solved: boolean;
  firstSolvedAt?: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface Attachment {
  id: string;
  materialId: string;
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
  createdAt: number;
}

export interface Profile {
  id: 1;
  level: number;
  xp: number;
  streak: number;
  lastActivity: number | null;
}

export interface ProgressEvent {
  id: string;
  materialId: string;
  event: 'solved' | 'viewed';
  value?: number;
  createdAt: number;
}
