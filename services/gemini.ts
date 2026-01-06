
import { GoogleGenAI } from "@google/genai";
import { InputValues, CalculationResult } from "../types";

export const getFinancialSummary = async (inputs: InputValues, result: CalculationResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Eres un asesor financiero experto en hipotecas inversas en España/Latinoamérica. 
    Analiza estos datos:
    - Valor propiedad: ${inputs.propertyValue}€
    - Edad: ${inputs.ownerAge} años
    - Porcentaje liberado: ${inputs.releasePercentage}%
    - Renta mensual calculada: ${result.monthlyRent.toFixed(2)}€
    
    Genera un resumen corto (máximo 3 párrafos) en tono profesional y empático para una persona mayor. 
    Explica de forma sencilla por qué este monto puede ayudarle a mantener su calidad de vida sin perder la propiedad.
    No uses lenguaje demasiado técnico.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Consulte con un profesional financiero para un análisis detallado.";
  }
};
