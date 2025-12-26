
export type QuestionType = 'binary' | 'scale' | 'text';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  required: boolean;
}

export interface Checklist {
  id: string;
  title: string;
  category: string;
  questions: Question[];
  createdAt: number;
}

export interface Answer {
  questionId: string;
  value: string | boolean | number;
  comment?: string;
  photoBase64?: string;
}

export interface ActionPlan {
  id: string;
  inspectionId: string;
  questionId: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  assignedTo: string;
}

export interface Inspection {
  id: string;
  checklistId: string;
  checklistTitle: string;
  date: number;
  answers: Answer[];
  status: 'draft' | 'completed';
  complianceScore: number;
}

export type ViewState = 'dashboard' | 'checklists' | 'inspections' | 'action-plans' | 'new-inspection' | 'edit-checklist';
