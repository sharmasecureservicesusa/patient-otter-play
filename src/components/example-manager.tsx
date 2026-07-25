'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus } from 'lucide-react';

type Example = {
  id: number;
  name: string;
  createdAt: string;
};

export function ExampleManager() {
  const [examples, setExamples] = useState<Example[]>([]);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExamples = async () => {
    try {
      const response = await fetch('/api/examples');
      if (!response.ok) throw new Error('Failed to fetch examples');
      const data = await response.json();
      setExamples(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load examples');
    }
  };

  useEffect(() => {
    fetchExamples();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/examples', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create example');
      }

      setName('');
      await fetchExamples();
    } catch (err: any) {
      setError(err.message || 'Failed to create example');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/examples?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete example');
      }

      await fetchExamples();
    } catch (err: any) {
      setError(err.message || 'Failed to delete example');
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Examples</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <div className="flex-1 space-y-2">
            <Label htmlFor="example-name">Name</Label>
            <Input
              id="example-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a name"
              disabled={isLoading}
            />
          </div>
          <Button type="submit" disabled={isLoading || !name.trim()}>
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </form>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {examples.length === 0 ? (
          <p className="text-sm text-muted-foreground">No examples yet.</p>
        ) : (
          <ul className="space-y-2">
            {examples.map((example) => (
              <li
                key={example.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{example.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(example.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(example.id)}
                  aria-label={`Delete ${example.name}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}