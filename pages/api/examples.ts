import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { getDb, withDbLock } from '@/lib/database';

// Reject oversized payloads before they reach the handler.
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10kb',
    },
  },
};

const createExampleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200, 'Name is too long'),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      const db = await getDb();
      const examples = db.data?.examples || [];
      return res.status(200).json(examples);
    } else if (req.method === 'POST') {
      const parsed = createExampleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message ?? 'Invalid request body',
        });
      }

      // Serialize the read-modify-write cycle to prevent duplicate IDs
      // and lost writes under concurrent requests.
      const newExample = await withDbLock(async (db) => {
        const examples = db.data.examples;
        const newId =
          examples.length > 0 ? Math.max(...examples.map((e) => e.id)) + 1 : 1;

        const example = {
          id: newId,
          name: parsed.data.name,
          createdAt: new Date().toISOString(),
        };

        db.data.examples.push(example);
        await db.write();
        return example;
      });

      return res.status(201).json(newExample);
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    // Log full details server-side only; never leak internals to the client.
    console.error('Database operation failed:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}