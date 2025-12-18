export type Language = 'es' | 'en';

export const translations = {
  es: {
    appTitle: "SastreIA",
    appSubtitle: "Tu Estilista Virtual",
    version: "v1.4 Global",
    heroTitle: "Descubre tu calce perfecto <br/> sin probarte la ropa.",
    heroSubtitle: "Sube tu foto, la prenda, tus medidas y la talla. Nuestra IA simulará exactamente cómo te quedaría.",
    step1: "Tu Perfil",
    step2: "La Prenda",
    uploadBody: "Foto de cuerpo o torso",
    uploadGarment: "Foto del producto",
    height: "Estatura (cm)",
    weight: "Peso (kg)",
    size: "Talla a Probar",
    productUrl: "Link del producto (Opcional)",
    analyzeBtn: "Simular Calce con Talla",
    analyzingBtn: "Analizando talla y generando...",
    errorGeneric: "Ocurrió un error inesperado.",
    footer: "© 2024 SastreIA. Hecho con estilo.",
    privacy: "Privacidad",
    terms: "Términos",
    
    // Image Uploader
    uploadMain: "Sube una foto",
    uploadDrag: "o arrastra",
    uploadFormat: "PNG, JPG hasta 5MB",

    // Result Display
    analysisTitle: "Análisis de Estilo y Calce",
    visualSim: "Simulación Visual",
    magicEditor: "Editor Mágico",
    writePrompt: "Ej. 'Más ajustado', 'Con corbata roja'...",
    editorHint: "*Escribe cómo quieres ver la prenda y la IA la ajustará.",
    applying: "Aplicando cambios...",
    generating: "Generando nueva versión...",
    failedImage: "No se pudo generar la imagen simulada.",
    disclaimer: "Este análisis es una simulación basada en IA. Las medidas exactas varían según la marca.",
    
    // Variations
    variations: [
      "Más holgado (Oversized)",
      "Desabotonado",
      "Fajado (Tucked in)",
      "Con Jeans Azules",
      "Con Pantalón Negro",
      "Look Formal"
    ]
  },
  en: {
    appTitle: "TailorAI",
    appSubtitle: "Your Virtual Stylist",
    version: "v1.4 Global",
    heroTitle: "Find your perfect fit <br/> without trying it on.",
    heroSubtitle: "Upload your photo, the garment, your measurements, and the size. Our AI will simulate exactly how it fits.",
    step1: "Your Profile",
    step2: "The Garment",
    uploadBody: "Full body or torso photo",
    uploadGarment: "Product photo",
    height: "Height (cm)",
    weight: "Weight (kg)",
    size: "Size to Try",
    productUrl: "Product Link (Optional)",
    analyzeBtn: "Simulate Fit with Size",
    analyzingBtn: "Analyzing fit and generating...",
    errorGeneric: "An unexpected error occurred.",
    footer: "© 2024 TailorAI. Styled with intelligence.",
    privacy: "Privacy",
    terms: "Terms",

    // Image Uploader
    uploadMain: "Upload a photo",
    uploadDrag: "or drag & drop",
    uploadFormat: "PNG, JPG up to 5MB",

    // Result Display
    analysisTitle: "Style & Fit Analysis",
    visualSim: "Visual Simulation",
    magicEditor: "Magic Editor",
    writePrompt: "Ex. 'Tighter fit', 'With red tie'...",
    editorHint: "*Describe how you want to see the garment and AI will adjust it.",
    applying: "Applying changes...",
    generating: "Generating new version...",
    failedImage: "Could not generate simulated image.",
    disclaimer: "This analysis is an AI simulation. Exact measurements vary by brand.",

    // Variations
    variations: [
      "Looser fit (Oversized)",
      "Unbuttoned",
      "Tucked in",
      "With Blue Jeans",
      "With Black Pants",
      "Formal Look"
    ]
  }
};