import { GoogleGenAI, Type } from "@google/genai";
import { LeaveType } from '../types';
import { LEAVE_TYPE_OPTIONS } from '../constants';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateJustificationSuggestions = async (
  leaveType: LeaveType,
  startDate: string,
  endDate: string,
  customDetails?: string
): Promise<string[]> => {
  const leaveLabel = LEAVE_TYPE_OPTIONS.find(opt => opt.value === leaveType)?.label || 'congé';
  
  let specificReasonPrompt = '';
  switch (leaveType) {
    case LeaveType.VACATION:
      specificReasonPrompt = "Il s'agit de congés annuels prévus pour me reposer et me ressourcer.";
      break;
    case LeaveType.SICK:
      specificReasonPrompt = "Je dois m'absenter pour des raisons de santé. Ce temps est nécessaire pour mon rétablissement.";
      break;
    case LeaveType.PERSONAL:
      specificReasonPrompt = "Je dois m'absenter pour des raisons personnelles importantes qui requièrent mon attention.";
      break;
    case LeaveType.CUSTOM:
      specificReasonPrompt = `La raison spécifique est : ${customDetails}.`;
      break;
    default:
      specificReasonPrompt = "La raison n'a pas été spécifiée.";
  }

  const prompt = `
    Rédigez une unique proposition de justification pour une demande de congé en français.
    Le texte doit être extrêmement poli, respectueux et professionnel. Il doit exprimer la demande de manière claire et courtoise.
    La justification doit impérativement inclure l'assurance que toutes les dispositions seront prises pour garantir la continuité des tâches et minimiser l'impact de mon absence.

    Informations pour la demande :
    - Type de congé : "${leaveLabel}"
    - Période de congé : du ${startDate} au ${endDate}.
    - Contexte à intégrer : "${specificReasonPrompt}"

    Instructions de format :
    - Retournez un objet JSON valide.
    - L'objet doit contenir une seule clé "suggestions".
    - La valeur de "suggestions" doit être un tableau contenant une seule chaîne de caractères, qui est la proposition de justification.
    - La proposition doit être une phrase complète et bien structurée.
    - Ne mettez pas de retour à la ligne dans la chaîne de caractères.
    - Ne pas inclure de salutations ou de formules de politesse finales.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: 'Une proposition de justification de congé.'
              }
            }
          },
          required: ['suggestions'],
        }
      }
    });
    
    const jsonResponse = JSON.parse(response.text);
    if (jsonResponse.suggestions && Array.isArray(jsonResponse.suggestions) && jsonResponse.suggestions.length > 0) {
      return jsonResponse.suggestions;
    }
    throw new Error("Invalid response format from Gemini API.");

  } catch (error) {
    console.error("Error generating justification suggestions with Gemini:", error);
    return ["Erreur lors de la génération des suggestions. Veuillez rédiger manuellement."];
  }
};
