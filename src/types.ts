export interface PlanStep {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  notes: string;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO DateTime string
  urgency: 'low' | 'medium' | 'high' | 'critical';
  impact: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: string;
  roadmap: PlanStep[] | null;
}

export interface Habit {
  id: string;
  title: string;
  completedDates: string[]; // YYYY-MM-DD
  streak: number;
}

export interface FocusProfile {
  id: 'hyper' | 'slow' | 'anxious' | 'chunking';
  name: string;
  description: string;
  tips: string[];
}

export interface AIRecommendation {
  id: string;
  title: string;
  type: 'urgency' | 'method' | 'rescue';
  content: string;
  taskId?: string; // Opt association
}

export interface CrisisResponse {
  tacticalSprint: {
    title: string;
    duration: string;
    guidance: string;
  }[];
  emailTemplate: {
    subject: string;
    recipientType: string;
    body: string;
  };
  calmingScript: string;
  error?: string;
}
