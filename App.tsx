import React, { useState, useEffect } from 'react';
import { FlyerForm } from './components/FlyerForm';
import { generateFlyerImage } from './services/gemini';
import { FlyerConfig } from './types';
import { AlertCircle, CheckCircle, Download, Key } from 'lucide-react';

const App: React.FC = () => {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setApiKeySelected(hasKey);
      } else {
        // Fallback for dev environments where window.aistudio might not be mocked
        // In production/actual runner, this should exist.
        setApiKeySelected(true); 
      }
    } catch (e) {
      console.error("Error checking API key status:", e);
      setApiKeySelected(false);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        // Assume success after dialog interaction, or poll
        setApiKeySelected(true);
        setError(null);
      } catch (e) {
        console.error("Error selecting API key:", e);
        setError("Impossibile selezionare la chiave API. Riprova.");
      }
    }
  };

  const handleGenerate = async (config: FlyerConfig) => {
    if (!apiKeySelected) {
      setError("Seleziona una chiave API per continuare.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateFlyerImage(config);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("Requested entity was not found")) {
        setApiKeySelected(false);
        setError("La chiave API non è valida o non è stata trovata. Selezionane una nuova.");
      } else {
        setError("Errore durante la generazione. Prova a semplificare il testo o riprova più tardi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `volantino-natale-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            <span className="text-red-600">Natale</span> Triathlon Flyer
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Crea volantini festosi e professionali per i tuoi allenamenti natalizi utilizzando l'intelligenza artificiale di Google Gemini.
          </p>
        </div>

        {/* API Key Warning/Action */}
        {!apiKeySelected && (
           <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md shadow-sm">
             <div className="flex items-center justify-between">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Key className="h-5 w-5 text-yellow-400" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      Per utilizzare la generazione di immagini ad alta risoluzione, è necessaria una chiave API abilitata per la fatturazione.
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline ml-1 font-medium hover:text-yellow-800">Leggi di più sulla fatturazione.</a>
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleSelectKey}
                  className="ml-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                >
                  Seleziona Chiave API
                </button>
             </div>
           </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Form Section */}
          <div className="space-y-6">
            <FlyerForm isLoading={isLoading} onSubmit={handleGenerate} />
            
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                    {!apiKeySelected && (
                         <button onClick={handleSelectKey} className="mt-2 text-sm font-medium text-red-700 underline hover:text-red-800">
                           Riseleziona chiave API
                         </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            <div className={`relative w-full aspect-[4/5] bg-gray-200 rounded-2xl overflow-hidden shadow-inner border-4 border-white ${!generatedImage ? 'flex items-center justify-center' : ''}`}>
              {!generatedImage && !isLoading && (
                <div className="text-center p-8 text-gray-400">
                   <div className="mx-auto w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mb-3">
                     <ImageIconPlaceholder />
                   </div>
                   <p className="text-sm font-medium">L'anteprima apparirà qui</p>
                </div>
              )}
              
              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 bg-opacity-80 z-10 backdrop-blur-sm">
                   <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent mb-4"></div>
                   <p className="text-gray-600 font-medium animate-pulse">Creazione immagine...</p>
                </div>
              )}

              {generatedImage && (
                <img 
                  src={generatedImage} 
                  alt="Generated Flyer" 
                  className="w-full h-full object-contain bg-gray-900" 
                />
              )}
            </div>

            {generatedImage && (
              <div className="flex flex-col sm:flex-row gap-4">
                 <button
                  onClick={handleDownload}
                  className="flex-1 flex items-center justify-center space-x-2 bg-gray-900 text-white py-3 rounded-xl hover:bg-gray-800 transition-colors shadow-lg"
                 >
                   <Download size={18} />
                   <span>Scarica Immagine</span>
                 </button>
                 <div className="flex-1 flex items-center justify-center space-x-2 bg-green-50 text-green-700 py-3 rounded-xl border border-green-200">
                    <CheckCircle size={18} />
                    <span className="text-sm font-medium">Generazione completata</span>
                 </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

const ImageIconPlaceholder = () => (
  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

export default App;