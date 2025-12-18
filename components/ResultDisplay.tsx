import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, AlertCircle, ImageIcon, Wand2, Loader2, RefreshCw } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../utils/translations';

interface ResultDisplayProps {
  content: string;
  generatedImage?: string;
  onModifyImage: (instruction: string) => void;
  isModifying: boolean;
  language: Language;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ content, generatedImage, onModifyImage, isModifying, language }) => {
  const [prompt, setPrompt] = useState('');
  const t = translations[language];

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onModifyImage(prompt);
      setPrompt('');
    }
  };

  const handleVariationClick = (variation: string) => {
    onModifyImage(variation);
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 grid md:grid-cols-5">
      
      {/* Sidebar / Left Column for Image */}
      <div className="md:col-span-2 bg-slate-50 border-r border-slate-100 flex flex-col">
        <div className="bg-slate-900 px-6 py-4 flex items-center gap-3 md:hidden">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">{t.analysisTitle}</h2>
        </div>
        
        <div className="p-6 flex flex-col h-full">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-600" />
            {t.visualSim}
          </h3>
          
          {/* Image Container - Fixed for Widescreen */}
          <div className="relative flex-grow w-full bg-slate-200 rounded-xl overflow-hidden shadow-inner min-h-[400px] md:min-h-[500px] flex items-center justify-center group">
             {generatedImage ? (
               <>
                 {/* Blurred background for fill effect */}
                 <div 
                    className="absolute inset-0 bg-cover bg-center blur-xl opacity-30 scale-110"
                    style={{ backgroundImage: `url(${generatedImage})` }}
                 />
                 {/* Main Image - Object Contain ensures full visibility */}
                 <img 
                   src={generatedImage} 
                   alt="Simulación de calce generada por IA" 
                   className="relative z-10 max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500"
                 />
                 {isModifying && (
                    <div className="absolute inset-0 z-20 bg-black/50 backdrop-blur-sm flex items-center justify-center flex-col text-white animate-fade-in">
                       <Loader2 className="w-10 h-10 animate-spin mb-3" />
                       <p className="font-medium text-sm">{t.applying}</p>
                    </div>
                 )}
               </>
             ) : (
               <div className="text-center p-6 text-slate-400">
                 {isModifying ? (
                    <div className="flex flex-col items-center">
                      <Loader2 className="w-8 h-8 animate-spin mb-2 text-indigo-500" />
                      <p className="text-sm text-slate-500">{t.generating}</p>
                    </div>
                 ) : (
                    <>
                      <Sparkles className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">{t.failedImage}</p>
                    </>
                 )}
               </div>
             )}
          </div>
          
          {/* Modification Controls */}
          {generatedImage && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Wand2 className="w-4 h-4 text-purple-600" />
                <span>{t.magicEditor}</span>
              </div>
              
              {/* Quick Variations */}
              <div className="flex flex-wrap gap-2">
                {t.variations.map((v) => (
                  <button
                    key={v}
                    onClick={() => handleVariationClick(v)}
                    disabled={isModifying}
                    className="text-xs bg-white border border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-slate-600 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                  >
                    {v}
                  </button>
                ))}
              </div>

              {/* Custom Input */}
              <form onSubmit={handleModifySubmit} className="relative">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isModifying}
                  placeholder={t.writePrompt}
                  className="w-full pl-4 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all shadow-sm"
                />
                <button 
                  type="submit"
                  disabled={!prompt.trim() || isModifying}
                  className="absolute right-1.5 top-1.5 p-1.5 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isModifying ? <Loader2 className="w-4 h-4 animate-spin"/> : <RefreshCw className="w-4 h-4" />}
                </button>
              </form>
            </div>
          )}

          <p className="text-xs text-slate-400 mt-4 text-center italic">
            {t.editorHint}
          </p>
        </div>
      </div>

      {/* Main Content / Right Column */}
      <div className="md:col-span-3 flex flex-col max-h-[1200px] overflow-y-auto custom-scrollbar">
        <div className="hidden md:flex bg-slate-900 px-6 py-4 items-center gap-3 sticky top-0 z-30">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">{t.analysisTitle}</h2>
        </div>
        
        <div className="p-8 prose prose-slate max-w-none prose-headings:font-bold prose-h2:text-indigo-900 prose-h3:text-slate-800 prose-strong:text-slate-900 prose-p:text-slate-600 prose-li:text-slate-600 flex-grow">
          <ReactMarkdown
            components={{
              h2: ({node, ...props}) => <h2 className="text-xl font-bold text-indigo-950 mt-6 mb-3 flex items-center gap-2 border-b border-indigo-100 pb-2" {...props} />,
              h3: ({node, ...props}) => <h3 className="text-lg font-semibold text-slate-800 mt-4 mb-2" {...props} />,
              ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-1 my-3 bg-slate-50 p-4 rounded-lg border border-slate-100" {...props} />,
              li: ({node, ...props}) => <li className="text-slate-700 leading-relaxed" {...props} />,
              p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-slate-600" {...props} />,
              strong: ({node, ...props}) => <strong className="font-semibold text-indigo-700" {...props} />,
            }}
          >
            {content}
          </ReactMarkdown>
        </div>

        <div className="bg-indigo-50 px-6 py-4 border-t border-indigo-100 flex gap-3 items-start mt-auto sticky bottom-0 z-30">
          <AlertCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-800">
            <strong>Nota:</strong> {t.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;