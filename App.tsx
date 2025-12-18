import React, { useState, useRef, useEffect } from 'react';
import { ImageFile, AnalysisStatus, Language } from './types';
import { translations } from './utils/translations';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import { analyzeFit, generateTryOnImage } from './services/geminiService';
import { Shirt, ArrowRight, Loader2, Sparkles, Link as LinkIcon, Ruler, Weight, Tag, Globe } from 'lucide-react';

const App: React.FC = () => {
  // Initialize language from browser settings or default to 'es'
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof navigator !== 'undefined' && navigator.language && navigator.language.startsWith('en')) {
      return 'en';
    }
    return 'es';
  });

  const t = translations[language];

  const [userImage, setUserImage] = useState<ImageFile | null>(null);
  const [garmentImage, setGarmentImage] = useState<ImageFile | null>(null);
  
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [size, setSize] = useState<string>('');
  const [productUrl, setProductUrl] = useState<string>('');

  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [resultText, setResultText] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  
  const [isModifying, setIsModifying] = useState(false);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'es' ? 'en' : 'es');
  };

  const handleAnalyze = async () => {
    if (!userImage || !garmentImage) return;

    setStatus(AnalysisStatus.ANALYZING);
    setError(null);
    setResultText('');
    setGeneratedImage(undefined);

    try {
      const [analysisText, genImage] = await Promise.all([
        analyzeFit(userImage.base64, garmentImage.base64, { height, weight }, productUrl, size, language),
        generateTryOnImage(userImage.base64, garmentImage.base64, {
          userInfo: { height, weight },
          size
        })
      ]);

      setResultText(analysisText);
      setGeneratedImage(genImage);
      setStatus(AnalysisStatus.SUCCESS);
      
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError(err.message || t.errorGeneric);
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleModifyImage = async (instruction: string) => {
    if (!userImage || !garmentImage) return;
    
    setIsModifying(true);
    try {
      const newImage = await generateTryOnImage(userImage.base64, garmentImage.base64, {
        modificationInstruction: instruction,
        userInfo: { height, weight },
        size
      });
      if (newImage) {
        setGeneratedImage(newImage);
      }
    } catch (err) {
      console.error("Failed to modify image", err);
    } finally {
      setIsModifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 bg-opacity-80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Shirt className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.appTitle} <span className="text-indigo-600 hidden sm:inline text-base font-normal">| {t.appSubtitle}</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
             <button 
               onClick={toggleLanguage}
               className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors text-sm font-medium text-slate-700"
             >
               <Globe className="w-4 h-4 text-slate-500" />
               <span>{language === 'es' ? 'ES' : 'EN'}</span>
             </button>
             <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full hidden sm:block">
               {t.version}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight" dangerouslySetInnerHTML={{__html: t.heroTitle}} />
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t.heroSubtitle}
          </p>
        </div>

        {/* Input Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-12 relative">
          
          {/* Connector Icon (Desktop) */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md border border-slate-100">
            <ArrowRight className="w-6 h-6 text-slate-400" />
          </div>

          {/* User Column */}
          <div className="flex flex-col gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">1</div>
                <h3 className="font-semibold text-lg">{t.step1}</h3>
              </div>
              
              <ImageUploader 
                id="user-upload"
                label={t.uploadBody}
                image={userImage}
                onImageChange={setUserImage}
                language={language}
              />
              
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="height" className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                    <Ruler className="w-3 h-3" /> {t.height}
                  </label>
                  <input
                    type="number"
                    id="height"
                    placeholder="175"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="weight" className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                    <Weight className="w-3 h-3" /> {t.weight}
                  </label>
                  <input
                    type="number"
                    id="weight"
                    placeholder="70"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Garment Column */}
          <div className="flex flex-col gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">2</div>
                <h3 className="font-semibold text-lg">{t.step2}</h3>
              </div>
              
              <ImageUploader 
                id="garment-upload"
                label={t.uploadGarment}
                image={garmentImage}
                onImageChange={setGarmentImage}
                language={language}
              />

              <div className="mt-6 grid grid-cols-1 gap-4">
                 <div className="flex flex-col gap-1">
                    <label htmlFor="size" className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> {t.size}
                    </label>
                    <input
                      type="text"
                      id="size"
                      placeholder={language === 'es' ? "Ej. M, 42, L" : "Ex. M, 42, L"}
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                 </div>
                 <div className="flex flex-col gap-1">
                    <label htmlFor="productUrl" className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                      <LinkIcon className="w-3 h-3" /> {t.productUrl}
                    </label>
                    <input
                      type="url"
                      id="productUrl"
                      placeholder="https://store.com/product..."
                      value={productUrl}
                      onChange={(e) => setProductUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex flex-col items-center justify-center mb-16">
          <button
            onClick={handleAnalyze}
            disabled={!userImage || !garmentImage || status === AnalysisStatus.ANALYZING}
            className={`
              relative overflow-hidden group px-10 py-4 rounded-full font-bold text-lg shadow-xl transition-all duration-300 transform
              ${(!userImage || !garmentImage) 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 hover:shadow-2xl ring-4 ring-indigo-100'}
            `}
          >
            <div className="flex items-center gap-3 relative z-10">
              {status === AnalysisStatus.ANALYZING ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{t.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  <span>{t.analyzeBtn} {size ? `(${size})` : ''}</span>
                </>
              )}
            </div>
          </button>
          
          {status === AnalysisStatus.ERROR && (
             <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-center gap-2 max-w-md animate-fade-in">
                <span className="font-bold">Error:</span> {error}
             </div>
          )}
        </div>

        {/* Results Section */}
        {status === AnalysisStatus.SUCCESS && resultText && (
          <div ref={resultRef} className="animate-fade-in-up">
            <ResultDisplay 
              content={resultText} 
              generatedImage={generatedImage} 
              onModifyImage={handleModifyImage}
              isModifying={isModifying}
              language={language}
            />
          </div>
        )}

      </main>

       {/* Footer */}
       <footer className="border-t border-slate-200 bg-white py-12 mt-12">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
          <p>{t.footer}</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span>{t.privacy}</span>
            <span>{t.terms}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;