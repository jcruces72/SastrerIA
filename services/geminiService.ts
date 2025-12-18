import { GoogleGenAI } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFit = async (
  userImageBase64: string, 
  garmentImageBase64: string,
  userInfo?: { height?: string; weight?: string },
  productUrl?: string,
  size?: string,
  language: Language = 'es'
): Promise<string> => {
  try {
    const cleanUserImage = userImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    const cleanGarmentImage = garmentImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const isEs = language === 'es';

    let contextInfo = "";
    if (userInfo?.height) contextInfo += `\n- ${isEs ? 'Estatura' : 'Height'}: ${userInfo.height} cm`;
    if (userInfo?.weight) contextInfo += `\n- ${isEs ? 'Peso' : 'Weight'}: ${userInfo.weight} kg`;
    if (size) contextInfo += `\n- ${isEs ? 'Talla' : 'Size'}: ${size}`;
    if (productUrl) contextInfo += `\n- ${isEs ? 'Link' : 'URL'}: ${productUrl}`;

    const esPrompt = `
      Actúa como un experto en estilismo técnica y sastrería de alta precisión.
      Te proporcionaré dos imágenes:
      1. La primera imagen es la "Foto del Usuario".
      2. La segunda imagen es la "Foto de la Prenda".

      Datos críticos:${contextInfo}

      OBJETIVO PRINCIPAL: Determinar el calce EXACTO basándose en DATOS, no solo en la apariencia visual. Debes evitar contradicciones. Si un usuario prueba talla L y es pequeña, y luego prueba XL, el análisis debe reflejar la diferencia objetiva.

      Instrucciones paso a paso:

      1. **BÚSQUEDA DE GUÍA DE TALLAS (OBLIGATORIO SI HAY LINK):**
         - Si se proporciona un link (${productUrl}), USA GOOGLE SEARCH para buscar la "guía de tallas" (size chart) oficial de esa marca o producto específico.
         - Extrae las medidas de pecho, cintura, cadera, etc., para la talla '${size}'.
         - Si no hay link, usa el estándar internacional más probable para el tipo de prenda visualizado, pero sé conservador.

      2. **Análisis Biométrico y Comparación Matemática:** 
         - Estima las medidas del usuario basado en la foto y los datos provistos (${userInfo?.height || "?"}cm, ${userInfo?.weight || "?"}kg).
         - COMPARA rigurosamente: Medidas Usuario vs. Medidas Talla '${size}'.
         - **Veredicto de Objetividad:** 
           - Si las medidas del usuario superan las de la prenda: DI QUE ES PEQUEÑA/APRETADA. No digas "te queda bien" por cortesía.
           - Si las medidas de la prenda sobran mucho: DI QUE ES GRANDE/HOLGADA.
           - Solo si coinciden en el rango correcto: DI QUE ES EL CALCE CORRECTO.

      3. **Simulación de Calce:** Describe técnicamente:
         - Hombros: ¿Coinciden las costuras con el acromion del usuario?
         - Tensión de la tela: ¿Habrá "pulling" (tirones) en botones o costuras?
         - Largo: Basado en la estatura ${userInfo?.height}, ¿dónde terminará el dobladillo exactamente?

      4. **Predicción Visual:** Genera una imagen mental detallada del resultado.

      5. **Conclusión:**
         - Sé directo. Ej: "La talla L es técnicamente pequeña para tu peso de ${userInfo?.weight}kg según la guía de la marca. Sugiero XL." o "La talla es correcta según las especificaciones técnicas."

      **Personalidad:** Profesional, técnica, basada en datos, imparcial (como un sastre tomando medidas).
      **Idioma de respuesta:** Español.

      **Formato de Salida (Markdown):** Usa encabezados (##).
    `;

    const enPrompt = `
      Act as a world-class technical styling and precision tailoring expert.
      I will provide two images:
      1. The "User Photo".
      2. The "Garment Photo".

      Critical Data:${contextInfo}

      MAIN OBJECTIVE: Determine the EXACT fit based on DATA, not just visual appearance. You must avoid contradictions. If a user tries size L and it's small, and then tries XL, the analysis must reflect the objective difference.

      Step-by-step Instructions:

      1. **SIZE GUIDE LOOKUP (MANDATORY IF URL PROVIDED):**
         - If a link is provided (${productUrl}), USE GOOGLE SEARCH to find the official "size guide" or size chart for that brand or specific product.
         - Extract measurements for chest, waist, hip, etc., for size '${size}'.
         - If no link, use the most likely international standard for the garment type shown, but be conservative.

      2. **Biometric Analysis & Mathematical Comparison:**
         - Estimate the user's measurements based on the photo and provided data (${userInfo?.height || "?"}cm, ${userInfo?.weight || "?"}kg).
         - RIGOROUSLY COMPARE: User Measurements vs. Size '${size}' Measurements.
         - **Objectivity Verdict:**
           - If user measurements exceed garment measurements: STATE IT IS SMALL/TIGHT. Do not say "it fits well" out of politeness.
           - If garment measurements greatly exceed user's: STATE IT IS LARGE/LOOSE.
           - Only if they match the correct range: STATE IT IS THE CORRECT FIT.

      3. **Fit Simulation:** Describe technically:
         - Shoulders: Do seams align with the user's acromion?
         - Fabric Tension: Will there be pulling at buttons or seams?
         - Length: Based on height ${userInfo?.height}, where exactly will the hemline fall?

      4. **Visual Prediction:** Generate a detailed mental image of the result.

      5. **Conclusion:**
         - Be direct. E.g., "Size L is technically small for your weight of ${userInfo?.weight}kg according to the brand's guide. I suggest XL." or "The size is correct according to technical specifications."

      **Personality:** Professional, technical, data-driven, impartial (like a tailor taking measurements).
      **Response Language:** English.

      **Output Format (Markdown):** Use headers (##).
    `;

    const prompt = isEs ? esPrompt : enPrompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/png', data: cleanUserImage } },
          { inlineData: { mimeType: 'image/png', data: cleanGarmentImage } }
        ]
      },
      config: {
        systemInstruction: isEs 
          ? "Eres SastreIA. Tu prioridad es la precisión técnica y la consistencia en el tallaje. Responde siempre en Español."
          : "You are TailorAI. Your priority is technical precision and sizing consistency. Always respond in English.",
        thinkingConfig: { thinkingBudget: 0 },
        tools: [{ googleSearch: {} }]
      }
    });

    let text = response.text || (isEs ? "No se pudo generar el análisis textual." : "Could not generate text analysis.");

    // Append sources if available from Google Search Grounding
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks) {
      const sources = groundingChunks
        .map((chunk: any) => chunk.web?.uri)
        .filter((uri: string) => uri);
      
      if (sources.length > 0) {
        const uniqueSources = [...new Set(sources)];
        const header = isEs ? "\n\n### Fuentes de Tallas Consultadas:\n" : "\n\n### Size Sources Consulted:\n";
        text += header + uniqueSources.map(url => `- [${new URL(url).hostname}](${url})`).join("\n");
      }
    }

    return text;
  } catch (error) {
    console.error("Error calling Gemini Text:", error);
    throw new Error(language === 'es' ? "Ocurrió un error al analizar las imágenes." : "An error occurred while analyzing images.");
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
  try {
    const cleanUserImage = userImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    const cleanGarmentImage = garmentImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const { modificationInstruction, userInfo, size } = options;

    let textPrompt = "Generate a realistic image of the person in the first image wearing the garment shown in the second image. Keep the person's pose, face, and body shape exactly as they are.";

    // Add sizing context to the generation prompt
    if (userInfo || size) {
      textPrompt += " PHYSICAL CONTEXT FOR FIT:";
      if (userInfo?.height) textPrompt += ` Subject height: ${userInfo.height}cm.`;
      if (userInfo?.weight) textPrompt += ` Subject weight: ${userInfo.weight}kg.`;
      if (size) textPrompt += ` Garment Size: ${size}.`;
      
      textPrompt += " IMPORTANT: Render the fit strictly according to these metrics. ";
      textPrompt += "If the size is small for this body weight/height, show realistic tightness/stretching. ";
      textPrompt += "If the size is large, show loose fabric and folds. ";
      textPrompt += "If the size seems correct, show a tailored fit.";
    }

    textPrompt += " Adjust the lighting to make it look natural. The output must be a single image.";

    if (modificationInstruction) {
      // The modification instruction might be in Spanish, but Gemini can handle mixed languages well for generation.
      textPrompt += `\n\nAdditional Requirement: ${modificationInstruction}. Apply this modification while maintaining the person's identity and the garment's core identity.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Model optimized for image editing/generation
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: cleanUserImage } },
          { inlineData: { mimeType: 'image/png', data: cleanGarmentImage } },
          { text: textPrompt },
        ],
      },
    });

    // Iterate to find image part
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return undefined;
  } catch (error) {
    console.error("Error generating image:", error);
    return undefined; // Fail silently for image generation to not block text result
  }
}