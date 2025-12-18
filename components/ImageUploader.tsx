import React, { useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { ImageFile, Language } from '../types';
import { translations } from '../utils/translations';

interface ImageUploaderProps {
  label: string;
  image: ImageFile | null;
  onImageChange: (image: ImageFile | null) => void;
  id: string;
  language: Language;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, image, onImageChange, id, language }) => {
  const t = translations[language];

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange({
          file,
          previewUrl: URL.createObjectURL(file),
          base64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);

  const clearImage = () => {
    onImageChange(null);
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <span className="text-sm font-semibold text-slate-700 uppercase tracking-wider">{label}</span>
      
      {!image ? (
        <label 
          htmlFor={id} 
          className="flex flex-col items-center justify-center w-full h-64 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors duration-200 group"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
            <div className="p-3 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform duration-200">
                <Upload className="w-6 h-6 text-indigo-500" />
            </div>
            <p className="mb-1 text-sm text-slate-700 font-medium">
              <span className="font-bold text-indigo-600">{t.uploadMain}</span> {t.uploadDrag}
            </p>
            <p className="text-xs text-slate-500">{t.uploadFormat}</p>
          </div>
          <input 
            id={id} 
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileChange} 
          />
        </label>
      ) : (
        <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
          <img 
            src={image.previewUrl} 
            alt="Preview" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
             <button 
              onClick={clearImage}
              className="bg-white/90 p-2 rounded-full text-slate-800 hover:text-red-600 hover:bg-white transition-all shadow-lg transform hover:scale-110"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded">
            {image.file.name}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;