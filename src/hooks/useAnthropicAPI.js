import { useState } from 'react'

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY
const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

const SYSTEM_PROMPT = `Eres un nutricionista experto. Analiza la foto de comida y responde SOLO en JSON sin markdown. Formato: {"alimentos":[{"nombre":"string","cantidad":"string","calorias":number,"proteinas":number,"carbohidratos":number,"grasas":number,"confianza":"alta|media|baja"}],"desconocidos":["descripción de lo que no identificaste"],"nota":"comentario nutricional breve en español"}`

export function useAnthropicAPI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const analyzeFood = async (base64Image, mimeType = 'image/jpeg') => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: { type: 'base64', media_type: mimeType, data: base64Image },
                },
                { type: 'text', text: 'Analiza esta comida.' },
              ],
            },
          ],
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || 'Error en la API')
      }

      const data = await response.json()
      const text = data.content[0].text.trim()
      // Strip possible markdown fences
      const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
      return JSON.parse(clean)
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const identifyUnknown = async (description, context) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 512,
          messages: [
            {
              role: 'user',
              content: `El paciente dice que el alimento desconocido es: "${description}". ${context ? 'Contexto adicional: ' + context : ''}. Responde SOLO en JSON sin markdown con este formato: {"nombre":"string","cantidad":"string","calorias":number,"proteinas":number,"carbohidratos":number,"grasas":number,"confianza":"alta|media|baja"}`,
            },
          ],
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || 'Error en la API')
      }

      const data = await response.json()
      const text = data.content[0].text.trim()
      const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
      return JSON.parse(clean)
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { analyzeFood, identifyUnknown, loading, error }
}
