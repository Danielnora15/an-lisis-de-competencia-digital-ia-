import React, { useState } from 'react';
import InputForm from './components/InputForm';
import ResultsDisplay from './components/ResultsDisplay';
import { getCompetitiveAnalysis } from './services/geminiService';
import type { AnalysisData } from './types';

const App: React.FC = () => {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentBrand, setCurrentBrand] = useState('');

  const handleAnalyze = async (brand: string, category: string, country: string) => {
    setIsLoading(true);
    setError(null);
    setAnalysisData(null);
    setCurrentBrand(brand);

    try {
      const data = await getCompetitiveAnalysis(brand, category, country);
      setAnalysisData(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-brand-background min-h-screen font-sans text-brand-text-dark flex flex-col">
       <header className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <h1 className="text-3xl md:text-4xl font-bold text-brand-text-light font-display tracking-tight text-center">
                Análisis Competitivo Digital con IA
            </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        <InputForm onAnalyze={handleAnalyze} isLoading={isLoading} />
        
        {error && (
            <div className="mt-8 bg-red-100 border-l-4 border-brand-danger text-red-700 p-4 rounded-md" role="alert">
                <p className="font-bold">Ocurrió un error</p>
                <p>{error}</p>
            </div>
        )}

        <ResultsDisplay analysisData={analysisData} isLoading={isLoading} brandName={currentBrand} />
      </main>
      
      <footer className="bg-brand-surface mt-auto py-4 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
             <p>&copy; {new Date().getFullYear()} mediática. Todos los derechos reservados.</p>
             <p className="mt-1">Powered by Google Gemini. Los datos son simulados y tienen fines ilustrativos.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
