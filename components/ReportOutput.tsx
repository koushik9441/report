
import React from 'react';
import { GeneratedReport } from '../types';
import { LoadingIcon } from './icons/Icons';

interface ReportOutputProps {
  report: GeneratedReport | null;
  isLoading: boolean;
}

const ReportOutput: React.FC<ReportOutputProps> = ({ report, isLoading }) => {
  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Generated Report</h2>
      <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow min-h-[300px] border border-gray-200 dark:border-gray-700">
        {isLoading && (
          <div className="flex justify-center items-center h-full">
             <div className="text-center">
              <LoadingIcon className="mx-auto h-8 w-8" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Generating report...</p>
            </div>
          </div>
        )}
        {!isLoading && !report && (
          <div className="flex justify-center items-center h-full">
            <p className="text-gray-500 dark:text-gray-400">Your generated report will appear here.</p>
          </div>
        )}
        {!isLoading && report && (
          <article className="prose prose-sm sm:prose lg:prose-lg max-w-none dark:prose-invert">
            <h1>{report.reportTitle}</h1>
            
            <h2>Executive Summary</h2>
            <p>{report.executiveSummary}</p>
            
            {report.sections.map((section, index) => (
              <div key={index}>
                <h2>{section.title}</h2>
                <p>{section.content}</p>
              </div>
            ))}
            
            <h2>Recommendations</h2>
            <ul>
              {report.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </article>
        )}
      </div>
    </div>
  );
};

export default ReportOutput;
