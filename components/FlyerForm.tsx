import React, { useState, useEffect } from 'react';
import { FlyerConfig, ImageSize, AspectRatio } from '../types';
import { Upload, ImageIcon, Type, Sparkles } from 'lucide-react';

interface FlyerFormProps {
  isLoading: boolean;
  onSubmit: (config: FlyerConfig) => void;
}

const DEFAULT_TEXT = `allenamenti di Natale:

• sabato 20 ore 11:00 allenamento BIKE autodromo di Imola

• mercoledì 24 ore 15:00 allenamento RUN corsa di Natale alla serra più vin brulé di nonno e panettone per gli auguri`;

export const FlyerForm: React.FC<FlyerFormProps> = ({ isLoading, onSubmit }) => {
  const [promptText, setPromptText] = useState(DEFAULT_TEXT);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('4:5'); // Good for social media
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (logo) {
      const objectUrl = URL.createObjectURL(logo);
      setLogoPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setLogoPreview(null);
    }
  }, [logo]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogo(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      promptText,
      imageSize,
      aspectRatio,
      logo
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
      
      {/* Text Input */}
      <div>
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
          <Type size={18} className="text-blue-500" />
          <span>Contenuto del Volantino</span>
        </label>
        <textarea
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          rows={6}
          className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none text-sm leading-relaxed"
          placeholder="Inserisci il testo qui..."
        />
        <p className="mt-2 text-xs text-gray-500">
          Il modello proverà a includere questo testo nell'immagine.
        </p>
      </div>

      {/* Configuration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Risoluzione
          </label>
          <div className="flex bg-gray-50 p-1 rounded-lg border border-gray-200">
            {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setImageSize(size)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  imageSize === size
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Formato
          </label>
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          >
            <option value="1:1">Quadrato (1:1)</option>
            <option value="4:5">Social Verticale (4:5)</option>
            <option value="9:16">Storia (9:16)</option>
            <option value="16:9">Orizzontale (16:9)</option>
            <option value="3:4">Ritratto (3:4)</option>
          </select>
        </div>
      </div>

      {/* Logo Upload */}
      <div>
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
          <ImageIcon size={18} className="text-blue-500" />
          <span>Logo Squadra (Opzionale)</span>
        </label>
        
        <div className="flex items-center space-x-4">
          <label className="flex-1 cursor-pointer group">
            <div className="flex items-center justify-center w-full h-24 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-lg group-hover:border-blue-500 group-hover:bg-blue-50">
               <div className="flex flex-col items-center space-y-2 pt-2 pb-3">
                 <Upload size={20} className="text-gray-400 group-hover:text-blue-500" />
                 <span className="text-xs text-gray-500 group-hover:text-blue-600">
                   Clicca per caricare logo
                 </span>
               </div>
               <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} />
            </div>
          </label>

          {logoPreview && (
            <div className="relative h-24 w-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
              <img src={logoPreview} alt="Logo preview" className="h-full w-full object-contain p-1" />
              <button 
                type="button"
                onClick={() => { setLogo(null); setLogoPreview(null); }}
                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 rounded-xl font-semibold shadow-lg shadow-red-200 transform transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Generazione in corso... (potrebbe richiedere tempo)</span>
          </>
        ) : (
          <>
            <Sparkles size={20} />
            <span>Genera Volantino</span>
          </>
        )}
      </button>
    </form>
  );
};