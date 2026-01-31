export enum UserLevel {
  Beginner = "Beginner",
  Intermediate = "Intermediate",
  Advanced = "Advanced"
}

export interface Container {
  id: string;
  name: string;
  type: string;
  contents: string[];
  temperature: string;
  observations: string[];
}

export interface LabNotebook {
  title: string;
  objective: string;
  materials: string[];
  procedure: string[];
  observations: string[];
  results: string[];
  conclusion: string;
}

export interface NotebookReviewItem {
  section: string;
  issue: string;
  explanation: string;
  correction: string;
}

export interface AppliedCorrection {
  section: string;
  original: string;
  corrected: string;
}

export interface LabState {
  containers: Container[];
  notebook: LabNotebook;
  lastReview: NotebookReviewItem[] | null; // Persists for Hand-in mode
}

export interface AnimationFrame {
  id: number;
  content: string;
  description: string;
}

export interface SimulationResult {
  currentState: LabState;
  actionSummary: string;
  toolUsed?: string;
  assistantMessage?: string;
  notebookReview?: NotebookReviewItem[]; 
  appliedCorrections?: AppliedCorrection[]; // For Hand-in confirmation
  animation?: {
    frames: AnimationFrame[];
  };
  intermediateResult?: {
    changes: string;
    progress: "None" | "Partial" | "Complete";
    products?: string;
  };
  safety: {
    warnings: string[];
    notes: string[];
  };
  nextActions: string[];
}

export interface ExperimentInput {
  actionDescription: string;
  previousState?: LabState | null;
}
