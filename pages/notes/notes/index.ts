import { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../../lib/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // Get all notes
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    // Convert integer IDs to strings for compatibility with frontend
    const notesWithStringIds = data?.map(note => ({
      ...note,
      id: note.id.toString()
    })) || []

    return res.status(200).json(notesWithStringIds)
  }

  if (req.method === 'POST') {
    // Create a new note
    const { title, content, tags, tasks, pokemon } = req.body

    const { data, error } = await supabase
      .from('notes')
      .insert([
        {
          title,
          content,
          tags: tags || [],
          tasks: tasks || [],
          pokemon: pokemon || null,
        }
      ])
      .select()

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    // Convert integer ID to string for compatibility
    const noteWithStringId = {
      ...data[0],
      id: data[0].id.toString()
    }

    return res.status(201).json(noteWithStringId)
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
