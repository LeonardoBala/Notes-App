import { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../../lib/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query

  if (req.method === 'GET') {
    // Get a specific note
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('id', parseInt(id as string))
      .single()

    if (error) {
      return res.status(404).json({ error: 'Note not found' })
    }

    // Convert integer ID to string for compatibility
    const noteWithStringId = {
      ...data,
      id: data.id.toString()
    }

    return res.status(200).json(noteWithStringId)
  }

  if (req.method === 'PUT') {
    // Update a note
    const { title, content, tags, tasks, pokemon } = req.body

    const { data, error } = await supabase
      .from('notes')
      .update({
        title,
        content,
        tags: tags || [],
        tasks: tasks || [],
        pokemon: pokemon || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parseInt(id as string))
      .select()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    // Convert integer ID to string for compatibility
    const noteWithStringId = {
      ...data[0],
      id: data[0].id.toString()
    }

    return res.status(200).json(noteWithStringId)
  }

  if (req.method === 'DELETE') {
    // Delete a note
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', parseInt(id as string))

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    return res.status(200).json({ message: 'Note deleted successfully' })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
