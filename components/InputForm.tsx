import React, { useState } from 'react';

interface InputFormProps {
  onAnalyze: (brand: string, category: string, country: string) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onAnalyze, isLoading }) => {
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand || !category || !country) {
      setError('Todos los campos son obligatorios.');
      return;
    }
    setError('');
    onAnalyze(brand, category, country);
  };

  return (
    <section className="bg-brand-surface p-6 sm:p-8 rounded-xl shadow-md border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-6">
        <h2 className="text-2xl font-bold text-brand-accent mb-2 font-display">Introduce los datos para el análisis</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-1">
              Marca
            </label>
            <input
              type="text"
              id="brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Ej: Coca-Cola"
              className="w-full px-4 py-2 bg-white text-brand-text-dark border border-gray-300 rounded-lg focus:ring-brand-secondary focus:border-brand-secondary transition duration-150 ease-in-out"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Categoría
            </label>
            <input
              type="text"
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Ej: Bebidas gaseosas"
              className="w-full px-4 py-2 bg-white text-brand-text-dark border border-gray-300 rounded-lg focus:ring-brand-secondary focus:border-brand-secondary transition duration-150 ease-in-out"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
              País de Influencia
            </label>
            <input
              type="text"
              id="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Ej: México"
              className="w-full px-4 py-2 bg-white text-brand-text-dark border border-gray-300 rounded-lg focus:ring-brand-secondary focus:border-brand-secondary transition duration-150 ease-in-out"
              disabled={isLoading}
            />
          </div>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-brand-accent hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analizando...
              </>
            ) : (
              'Generar Análisis'
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default InputForm;