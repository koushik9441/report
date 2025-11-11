export interface ReportSection {
  title: string;
  content: string;
}

export interface GeneratedReport {
  reportTitle: string;
  executiveSummary: string;
  sections: ReportSection[];
  recommendations: string[];
}

export interface VersionedDocument {
  id: string;
  content: string;
  timestamp: number;
}
