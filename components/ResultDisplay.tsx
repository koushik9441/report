
import React from 'react';
import { LoadingIcon } from './icons/Icons';

// Basic markdown to HTML renderer
const renderMarkdown = (text: string) => {
  let html = text;
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-5 mb-3">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-6 mb-4">$1</h1>');
  // Bold
  html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
  // Italic
  html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');
  // List items
  html = html.replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc">$1</li>');
  html = html.replace(/^- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>');
  // Wrap list items in <ul>
  html = html.replace(/(<li.*<\/li>)+/gis, '<ul>$&</ul>');
  // Paragraphs (from newlines)
  html = html.split('\n').map(p => p.trim() ? `<p>${p}</p>` : '<br/>').join('');
  // Clean up paragraph wrappers around list tags
  html = html.replace(/<p><ul>/g, '<ul>').replace(/<\/ul><\/p>/g, '</ul>');
  return html;
};


interface ResultDisplayProps {
  title: string;
  content: string;
  isLoading: boolean;
  className?: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ title, content, isLoading, className }) => {
  return (
    <div className={`mt-6 ${className}`}>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{title}</h2>
      <div className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none p-6 bg-white dark:bg-gray-800 rounded-lg shadow min-h-[200px] border border-gray-200 dark:border-gray-700">
        {isLoading && (
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <LoadingIcon className="mx-auto h-8 w-8" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Processing...</p>
            </div>
          </div>
        )}
        {!isLoading && !content && (
          <div className="flex justify-center items-center h-full">
            <p className="text-gray-500 dark:text-gray-400">Results will be displayed here.</p>
          </div>
        )}
        {!isLoading && content && (
          <div
            className="text-gray-700 dark:text-gray-300"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
          />
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;
