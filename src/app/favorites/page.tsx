"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Trash2, Frown } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { FavoritePoem } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useLocalStorage<FavoritePoem[]>('verse-vision-favorites', []);
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleRemoveFavorite = (id: string) => {
    setFavorites(favorites.filter(fav => fav.id !== id));
  };
  
  if (!isClient) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto mb-8">
            <Skeleton className="h-12 w-1/2 mb-4" />
            <Skeleton className="h-6 w-3/4" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
                <Card key={i} className="shadow-lg flex flex-col">
                    <CardContent className="p-4 flex-grow">
                        <Skeleton className="aspect-square w-full mb-4 rounded-md" />
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-5/6 mb-2" />
                        <Skeleton className="h-4 w-full" />
                    </CardContent>
                    <CardFooter>
                         <Skeleton className="h-10 w-28" />
                    </CardFooter>
                </Card>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto mb-8">
        <h2 className="text-4xl md:text-5xl font-headline text-primary mb-4">
          Your Favorite Verses
        </h2>
        <p className="text-lg text-muted-foreground">
          A collection of the beautiful poems you've saved.
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
          <Frown className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-headline text-primary">No Favorites Yet</h3>
          <p className="mt-2 text-muted-foreground">Start by generating a poem and saving it.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {favorites.map(fav => (
            <Card key={fav.id} className="shadow-lg flex flex-col animate-in fade-in-50 duration-500 rounded-xl overflow-hidden">
              <CardContent className="p-4 flex-grow flex flex-col">
                <div className="aspect-square relative w-full mb-4">
                    <Image
                      src={fav.photoDataUri}
                      alt="Favorite poem's image"
                      fill
                      className="rounded-md object-cover"
                      data-ai-hint="user saved image"
                    />
                </div>
                <pre className="whitespace-pre-wrap font-body text-base leading-relaxed text-foreground flex-grow">
                  {fav.poem}
                </pre>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleRemoveFavorite(fav.id)}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
