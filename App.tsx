import React, { useState, useCallback, useEffect } from 'react';
import { analyzeDocument, checkCompliance, generateFullReport } from './services/geminiService';
import { GeneratedReport, VersionedDocument } from './types';
import DocumentInput from './components/DocumentInput';
import ResultDisplay from './components/ResultDisplay';
import ReportOutput from './components/ReportOutput';
import { DocumentIcon, CheckIcon, ReportIcon, AiIcon, LoadingIcon } from './components/icons/Icons';

type View = 'analysis' | 'compliance' | 'reporting';

const App: React.FC = () => {
  const [regulatoryDoc, setRegulatoryDoc] = useState('');
  const [companyPolicy, setCompanyPolicy] = useState('');
  const [activeView, setActiveView] = useState<View>('analysis');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [analysisResult, setAnalysisResult] = useState('');
  const [complianceResult, setComplianceResult] = useState('');
  const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);

  const [docVersions, setDocVersions] = useState<VersionedDocument[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedVersions = localStorage.getItem('regulatoryDocVersions');
      if (storedVersions) {
        const parsedVersions: VersionedDocument[] = JSON.parse(storedVersions);
        setDocVersions(parsedVersions);
        if (parsedVersions.length > 0) {
          setSelectedVersionId(parsedVersions[0].id);
          setRegulatoryDoc(parsedVersions[0].content);
        }
      }
    } catch (error) {
      console.error("Failed to load document versions from localStorage", error);
      setError("Could not load document history.");
    }
  }, []);

  const handleRunAnalysis = useCallback(async () => {
    if (!regulatoryDoc) {
      setError('Please provide a regulatory document to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult('');
    
    const trimmedContent = regulatoryDoc.trim();
    if (trimmedContent) {
        const existingVersion = docVersions.find(v => v.content.trim() === trimmedContent);
        if (!existingVersion) {
            const newVersion: VersionedDocument = {
                id: `doc-${Date.now()}`,
                content: trimmedContent,
                timestamp: Date.now(),
            };
            const updatedVersions = [newVersion, ...docVersions];
            setDocVersions(updatedVersions);
            setSelectedVersionId(newVersion.id);
            localStorage.setItem('regulatoryDocVersions', JSON.stringify(updatedVersions));
        } else if (existingVersion.id !== selectedVersionId) {
            setSelectedVersionId(existingVersion.id);
        }
    }

    try {
      const result = await analyzeDocument(regulatoryDoc);
      setAnalysisResult(result);
    } catch (e) {
      console.error(e);
      setError('Failed to analyze document. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [regulatoryDoc, docVersions, selectedVersionId]);

  const handleRunComplianceCheck = useCallback(async () => {
    if (!regulatoryDoc || !companyPolicy) {
      setError('Please provide both a regulatory document and a company policy.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setComplianceResult('');
    try {
      const result = await checkCompliance(regulatoryDoc, companyPolicy);
      setComplianceResult(result);
    } catch (e) {
      console.error(e);
      setError('Failed to run compliance check. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [regulatoryDoc, companyPolicy]);

  const handleGenerateReport = useCallback(async () => {
    if (!regulatoryDoc || !companyPolicy) {
      setError('Please provide both a regulatory document and a company policy to generate a report.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedReport(null);
    try {
      const report = await generateFullReport(regulatoryDoc, companyPolicy);
      setGeneratedReport(report);
    } catch (e) {
      console.error(e);
      setError('Failed to generate report. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [regulatoryDoc, companyPolicy]);

  const handleVersionSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const versionId = e.target.value;
    if (versionId === 'new') {
        setSelectedVersionId(null);
        setRegulatoryDoc('');
    } else {
        const selectedVersion = docVersions.find(v => v.id === versionId);
        if (selectedVersion) {
            setSelectedVersionId(versionId);
            setRegulatoryDoc(selectedVersion.content);
        }
    }
  };

  const handleDeleteSelectedVersion = () => {
    if (!selectedVersionId) return;
    if (window.confirm('Are you sure you want to delete this document version? This action cannot be undone.')) {
        const updatedVersions = docVersions.filter(v => v.id !== selectedVersionId);
        setDocVersions(updatedVersions);
        localStorage.setItem('regulatoryDocVersions', JSON.stringify(updatedVersions));
        setSelectedVersionId(null);
        setRegulatoryDoc('');
    }
  };

  const versionSelector = (
    <div className="mb-4">
      <label htmlFor="version-selector" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Regulatory Document Version
      </label>
      <div className="flex space-x-2">
        <select
          id="version-selector"
          value={selectedVersionId ?? 'new'}
          onChange={handleVersionSelect}
          className="block w-full shadow-sm sm:text-sm border-gray-300 rounded-md bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="new">-- New Document --</option>
          {docVersions.map(v => (
            <option key={v.id} value={v.id}>
              {new Date(v.timestamp).toLocaleString()}
            </option>
          ))}
        </select>
        <button
          onClick={handleDeleteSelectedVersion}
          disabled={!selectedVersionId}
          aria-label="Delete selected version"
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Delete
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'analysis':
        return (
          <>
            {versionSelector}
            <DocumentInput
              title="Regulatory Document"
              content={regulatoryDoc}
              setContent={setRegulatoryDoc}
              placeholder="Paste the full text of the regulatory document here... A new version will be saved when you run the analysis."
            />
            <button
              onClick={handleRunAnalysis}
              disabled={isLoading || !regulatoryDoc}
              className="mt-4 w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isLoading ? <LoadingIcon /> : 'Run Analysis & Save Version'}
            </button>
            <ResultDisplay title="Analysis Results" content={analysisResult} isLoading={isLoading} />
          </>
        );
      case 'compliance':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col">
              {versionSelector}
              <DocumentInput
                title="Regulatory Document"
                content={regulatoryDoc}
                setContent={setRegulatoryDoc}
                placeholder="Select a saved version or paste a new regulatory document..."
              />
            </div>
            <DocumentInput
              title="Company Policy / Procedure"
              content={companyPolicy}
              setContent={setCompanyPolicy}
              placeholder="Paste the company policy to check for compliance..."
            />
            <div className="lg:col-span-2">
              <button
                onClick={handleRunComplianceCheck}
                disabled={isLoading || !regulatoryDoc || !companyPolicy}
                className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? <LoadingIcon /> : 'Run Compliance Check'}
              </button>
            </div>
            <ResultDisplay title="Compliance Check Results" content={complianceResult} isLoading={isLoading} className="lg:col-span-2" />
          </div>
        );
      case 'reporting':
        return (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <div className="flex flex-col">
                  {versionSelector}
                  <DocumentInput
                    title="Regulatory Document"
                    content={regulatoryDoc}
                    setContent={setRegulatoryDoc}
                    placeholder="The regulatory document to base the report on..."
                  />
                </div>
                <DocumentInput
                  title="Company Policy / Procedure"
                  content={companyPolicy}
                  setContent={setCompanyPolicy}
                  placeholder="The company policy to be audited in the report..."
                />
            </div>
            <button
              onClick={handleGenerateReport}
              disabled={isLoading || !regulatoryDoc || !companyPolicy}
              className="mt-6 w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isLoading ? <LoadingIcon /> : 'Generate Compliance Report'}
            </button>
            <ReportOutput report={generatedReport} isLoading={isLoading} />
          </>
        );
    }
  };

  // Fix: Changed icon prop type from JSX.Element to React.ReactNode to resolve "Cannot find namespace 'JSX'" error.
  const NavItem: React.FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
    <li>
      <button
        onClick={() => setActiveView(view)}
        className={`flex items-center p-3 w-full text-base font-normal rounded-lg transition duration-75 group ${
          activeView === view
            ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        {icon}
        <span className="ml-3">{label}</span>
      </button>
    </li>
  );

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <aside className="w-64 flex-shrink-0" aria-label="Sidebar">
        <div className="overflow-y-auto h-full py-4 px-3 bg-white dark:bg-gray-800 shadow-lg">
          <div className="flex items-center pl-2.5 mb-5">
            <AiIcon />
            <span className="self-center text-xl font-semibold whitespace-nowrap dark:text-white ml-2">AI Compliance Officer</span>
          </div>
          <ul className="space-y-2">
            <NavItem view="analysis" label="Document Analysis" icon={<DocumentIcon />} />
            <NavItem view="compliance" label="Compliance Check" icon={<CheckIcon />} />
            <NavItem view="reporting" label="Automated Reporting" icon={<ReportIcon />} />
          </ul>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative mb-6" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
