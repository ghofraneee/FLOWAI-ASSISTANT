export type DocumentStatus = "processing" | "ready" | "failed";
export type DocumentFileType = "pdf" | "docx" | "txt";

export type DocumentSummary = {
  id: string;
  original_filename: string;
  file_type: DocumentFileType | string;
  size_bytes: number;
  status: DocumentStatus | string;
  created_at: string;
  updated_at: string;
  has_analysis: boolean;
  preview: string | null;
};

export type DocumentAnalysis = {
  summary: string;
  key_points: string[];
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  created_at: string;
};

export type DocumentQuestion = {
  id: string;
  question: string;
  answer: string;
  model: string;
  created_at: string;
};

export type DocumentDetail = {
  id: string;
  original_filename: string;
  file_type: DocumentFileType | string;
  mime_type: string;
  size_bytes: number;
  status: DocumentStatus | string;
  extracted_text: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  analysis: DocumentAnalysis | null;
  questions: DocumentQuestion[];
};

export type DocumentQuestionResponse = {
  question: DocumentQuestion;
  document: DocumentSummary;
};
