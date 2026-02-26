// FIX: Implement Gemini service to fetch competitive analysis data.
import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    brand: { type: Type.STRING },
    category: { type: Type.STRING },
    country: { type: Type.STRING },
    summary: { type: Type.STRING, description: 'Un resumen ejecutivo del análisis competitivo.' },
    swot: {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
        threats: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
    },
    digitalPresence: {
      type: Type.OBJECT,
      properties: {
        websiteSEO: { type: Type.STRING, description: "Análisis del SEO del sitio web de la marca." },
        socialMedia: { type: Type.STRING, description: "Análisis de la presencia en redes sociales." },
        contentStrategy: { type: Type.STRING, description: "Análisis de la estrategia de contenidos." },
      },
      required: ['websiteSEO', 'socialMedia', 'contentStrategy'],
    },
    competitors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          mediaScores: {
            type: Type.OBJECT,
            description: "Puntuaciones de presencia en medios para cada plataforma.",
            properties: {
              google: { type: Type.NUMBER, description: "Puntuación de 1 a 10 de la presencia en Google Ads y SEO." },
              meta: { type: Type.NUMBER, description: "Puntuación de 1 a 10 de la presencia en Meta (Facebook, Instagram)." },
              tiktok: { type: Type.NUMBER, description: "Puntuación de 1 a 10 de la presencia en TikTok." },
              x: { type: Type.NUMBER, description: "Puntuación de 1 a 10 de la presencia en X (Twitter)." },
              programmatic: { type: Type.NUMBER, description: "Puntuación de 1 a 10 de la inversión en compra programática y display." },
            },
            required: ['google', 'meta', 'tiktok', 'x', 'programmatic'],
          },
          socialMediaPresence: {
            type: Type.ARRAY,
            description: "Presencia en 1-2 redes sociales clave de cada competidor.",
            items: {
              type: Type.OBJECT,
              properties: {
                platform: { type: Type.STRING, description: "Nombre de la plataforma (ej. Instagram, TikTok)." },
                followers: { type: Type.STRING, description: "Número de seguidores (ej. '1.5M', '250k')." },
                engagement: { type: Type.STRING, description: "Nivel o métrica de engagement (ej. 'Alto', '2.5%')." },
              },
              required: ['platform', 'followers', 'engagement'],
            },
          },
          geographicCoverage: {
            type: Type.ARRAY,
            description: "Cobertura geográfica clave para cada competidor.",
            items: {
              type: Type.OBJECT,
              properties: {
                location: { type: Type.STRING, description: "Ciudad o región clave." },
                influence: { type: Type.STRING, description: "Descripción cualitativa de la influencia en esa ubicación." },
              },
              required: ['location', 'influence'],
            },
          },
        },
        required: ['name', 'strengths', 'weaknesses', 'mediaScores', 'socialMediaPresence', 'geographicCoverage'],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Recomendaciones estratégicas accionables para la marca.',
    },
  },
  required: ['brand', 'category', 'country', 'summary', 'swot', 'digitalPresence', 'competitors', 'recommendations'],
};

export const getCompetitiveAnalysis = async (
  brand: string,
  category: string,
  country: string
): Promise<AnalysisData> => {
  const prompt = `
    Realiza un análisis competitivo digital exhaustivo para la marca "${brand}" en la categoría de "${category}" con un enfoque en el mercado de "${country}".
    
    Identifica 2-3 competidores principales.
    
    Para la marca principal (${brand}) y cada competidor, analiza brevemente sus fortalezas y debilidades.
    
    Realiza un análisis FODA (Fortalezas, Oportunidades, Debilidades, Amenazas) completo para la marca "${brand}".
    
    Evalúa la presencia digital de "${brand}" en términos de SEO del sitio web, redes sociales y estrategia de contenido.
    
    Para cada competidor, proporciona una puntuación de 1 a 10 para su presencia en las siguientes plataformas de medios: Google (SEO y Ads), Meta (Facebook, Instagram), TikTok, X (antes Twitter) y Compra Programática (Display, Video).

    Adicionalmente, para cada competidor, detalla su presencia en 1 o 2 redes sociales clave, incluyendo la plataforma, el número aproximado de seguidores (ej. 1.5M, 250k) y una estimación de su nivel de engagement (ej. Alto, Medio, Bajo o un porcentaje como '2.1%').

    Para cada competidor, identifica 1-2 ciudades o regiones clave en "${country}" donde tienen mayor influencia y describe brevemente su nivel de cobertura o popularidad en esas zonas (ej. "Alta presencia en Ciudad de México", "Fuerte en el norte del país").
    
    Finalmente, proporciona una lista de recomendaciones estratégicas claras y accionables para que "${brand}" mejore su posición en el mercado.

    IMPORTANTE: Los datos deben ser realistas pero pueden ser simulados para fines de demostración. La estructura de tu respuesta DEBE coincidir con el esquema JSON proporcionado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.5,
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("API response was empty.");
    }
    const data: AnalysisData = JSON.parse(jsonText);
    return data;
  } catch (error) {
    console.error('Error fetching competitive analysis:', error);
    throw new Error('No se pudo generar el análisis. Por favor, inténtelo de nuevo.');
  }
};