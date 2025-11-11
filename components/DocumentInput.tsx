
import React from 'react';

interface DocumentInputProps {
  title: string;
  content: string;
  setContent: (content: string) => void;
  placeholder: string;
}

const DocumentInput: React.FC<DocumentInputProps> = ({ title, content, setContent, placeholder }) => {
  return (
    <div className="flex flex-col h-full">
      <label htmlFor={title} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {title}
      </label>
      <textarea
        id={title}
        rows={15}
        className="block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 flex-grow"
        placeholder={placeholder}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
    </div>
  );
};

export default DocumentInput;
