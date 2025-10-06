import { useState, useEffect } from 'react'

export interface Pokemon {
  id: number
  name: string
  sprites: {
    front_default: string
    other: {
      'official-artwork': {
        front_default: string
      }
    }
  }
  types: Array<{
    type: {
      name: string
    }
  }>
}

export function usePokemon() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRandomPokemon = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Generate random Pokemon ID (1-1010 covers all generations)
      const randomId = Math.floor(Math.random() * 1010) + 1
      
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch Pokemon')
      }
      
      const data = await response.json()
      setPokemon(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch Pokemon')
      console.error('Pokemon fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  return {
    pokemon,
    loading,
    error,
    fetchRandomPokemon,
  }
}
