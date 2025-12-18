npm install @google/generative-ai
import { GoogleGenAI } from "@google/generative-ai";

// 1. CORRECCIÓN CRÍTICA: Usar import.meta.env para Vite
// Si no encuentra la llave, usa un string vacío para evitar que explote al inicio
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

if (!apiKey) {
  console.error("❌ ERROR: No se encontró la VITE_GEMINI_API_KEY. Revisa tu archivo .env.local");
}

const genAI = new GoogleGenAI(apiKey);

// Definimos tipos básicos si no los tienes importados
export type Language = 'es' | 'en';

export const analyzeFit = async (
  userImageBase64: string,
  garmentImageBase64: string,
  userInfo?: { height?: string; weight?: string },
  productUrl?: string,
  size?: string,
  language: Language = 'es'
): Promise<string> => {
  try {
    // Limpieza de base64 (Header removal)
    const cleanUser = userImageBase64.split(',')[1] || userImageBase64;
    const cleanGarment = garmentImageBase64.split(',')[1] || garmentImageBase64;

    const isEs = language === 'es';

    // Construcción del contexto
    let contextInfo = "";
    if (userInfo?.height) contextInfo += `\n- ${isEs ? 'Estatura' : 'Height'}: ${userInfo.height} cm`;
    if (userInfo?.weight) contextInfo += `\n- ${isEs ? 'Peso' : 'Weight'}: ${userInfo.weight} kg`;
    if (size) contextInfo += `\n- ${isEs ? 'Talla' : 'Size'}: ${size}`;

    // Prompt del Sastre
    const basePrompt = isEs 
      ? `Actúa como un sastre experto. Analiza técnicamente si la prenda le quedará bien al usuario.
         DATOS: ${contextInfo}
         
         Instrucciones:
         1. Compara la morfología del usuario con la prenda.
         2. Si hay datos de peso/altura, úsalos para validar la talla ${size || "seleccionada"}.
         3. Sé honesto: Si es muy chica, dilo. Si es grande, dilo.
         4. Estructura la respuesta con encabezados (##).`
      : `Act as an expert tailor. Analyze technically if the garment fits the user.
         DATA: ${contextInfo}
         Instruction: Compare user morphology with garment shape. Be honest about fit.`;

    // 2. CORRECCIÓN DE MODELO: Usamos gemini-1.5-flash (rápido, barato y estable)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent([
      basePrompt,
      { inlineData: { mimeType: "image/png", data: cleanUser } },
      { inlineData: { mimeType: "image/png", data: cleanGarment } }
    ]);

    const response = await result.response;
    return response.text();

  } catch (error) {
    console.error("Error en Gemini Analyze:", error);
    return language === 'es' 
      ? "Error al contactar al sastre virtual. Verifica tu conexión o intenta de nuevo." 
      : "Error contacting the virtual tailor. Please try again.";
  }
};

export const generateTryOnImage = async (
  userImageBase64: string,
  garmentImageBase64: string,
  options: {
    modificationInstruction?: string;
    userInfo?: { height?: string; weight?: string };
    size?: string;
  } = {}
): Promise<string | undefined> => {
  
  // NOTA: Gemini estándar no genera imágenes "Try-On" realistas (pixel-perfect) fácilmente.
  // Esta función suele requerir modelos de difusión complejos (como Imagen 3 o Stable Diffusion).
  // Para evitar errores en tu demo, devolveremos undefined por ahora para que no rompa la app,
  // o podrías conectar aquí una API externa de Try-On si consigues una en el futuro.
  
  console.warn("La generación de imagen Try-On requiere permisos especiales de Imagen 3.");
  return undefined; 
}
