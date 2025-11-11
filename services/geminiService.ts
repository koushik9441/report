
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedReport } from '../types';

// Fix: Initialize GoogleGenAI client as per guidelines, assuming API_KEY is available in process.env.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const textModel = 'gemini-2.5-flash';
const jsonModel = 'gemini-2.5-flash';

export async function analyzeDocument(documentText: string): Promise<string> {
  const prompt = `
    As an expert compliance analyst, please analyze the following regulatory document.
    Provide a concise summary of its key objectives, scope, and main requirements.
    Use markdown for formatting.

    Document:
    ---
    ${documentText}
    ---
  `;

  const response = await ai.models.generateContent({
    model: textModel,
    contents: prompt,
  });

  return response.text;
}

export async function checkCompliance(regulatoryDoc: string, companyPolicy: string): Promise<string> {
  const prompt = `
    As an AI compliance officer, conduct a gap analysis between the provided regulatory document and the company policy.
    Identify areas where the company policy is non-compliant or has potential gaps.
    Provide specific, actionable recommendations for remediation.
    Format your response in markdown, using headings for "Compliance Gaps" and "Recommendations".

    Regulatory Document:
    ---
    ${regulatoryDoc}
    ---

    Company Policy:
    ---
    ${companyPolicy}
    ---
  `;

  const response = await ai.models.generateContent({
    model: textModel,
    contents: prompt,
  });

  return response.text;
}

const reportSchema = {
  type: Type.OBJECT,
  properties: {
    reportTitle: {
      type: Type.STRING,
      description: "A suitable title for the compliance report.",
    },
    executiveSummary: {
      type: Type.STRING,
      description: "A high-level summary of the compliance status and key findings.",
    },
    sections: {
      type: Type.ARRAY,
      description: "An array of sections detailing the compliance analysis.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "The title of the report section (e.g., 'Scope of Review', 'Regulatory Requirements', 'Compliance Findings').",
          },
          content: {
            type: Type.STRING,
            description: "The detailed content for this section, written in clear prose.",
          },
        },
        required: ["title", "content"],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      description: "A list of specific, actionable recommendations to address compliance gaps.",
      items: {
        type: Type.STRING,
      },
    },
  },
  required: ["reportTitle", "executiveSummary", "sections", "recommendations"],
};

export async function generateFullReport(regulatoryDoc: string, companyPolicy: string): Promise<GeneratedReport> {
   const prompt = `
    Generate a comprehensive compliance report based on the provided regulatory document and company policy.
    Analyze the policy against the regulations and structure the findings into a formal report format.
    The report should include a title, an executive summary, detailed sections on findings, and a list of actionable recommendations.

    Regulatory Document:
    ---
    ${regulatoryDoc}
    ---

    Company Policy:
    ---
    ${companyPolicy}
    ---
  `;

  const response = await ai.models.generateContent({
    model: jsonModel,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: reportSchema,
    },
  });

  try {
    const jsonString = response.text.trim();
    const reportData: GeneratedReport = JSON.parse(jsonString);
    return reportData;
  } catch (error) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The model returned an invalid report format.");
  }
}
