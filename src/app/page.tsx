"use client";

import { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';
import { generatePoemFromImage } from '@/ai/flows/generate-poem-from-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Heart, ImageUp, Loader2, Sparkles, BookOpen, ClipboardCopy } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { FavoritePoem } from '@/types';

export default function Home() {
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const [poem, setPoem] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [favorites, setFavorites] = useLocalStorage<FavoritePoem[]>('verse-vision-favorites', []);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPoem(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoDataUri(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGeneratePoem = async () => {
    if (!photoDataUri) {
      toast({
        title: 'No Photo Selected',
        description: 'Please upload a photo to generate a poem.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setPoem(null);
    try {
      const result = await generatePoemFromImage({ photoDataUri });
      setPoem(result.poem);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error Generating Poem',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveFavorite = () => {
    if (!poem || !photoDataUri) return;
    
    const isAlreadyFavorited = favorites.some(fav => fav.poem === poem);
    if (isAlreadyFavorited) {
      toast({
        title: 'Already Saved',
        description: 'This poem is already in your favorites.',
      });
      return;
    }

    const newFavorite: FavoritePoem = {
      id: crypto.randomUUID(),
      photoDataUri,
      poem,
    };
    setFavorites([...favorites, newFavorite]);
    toast({
      title: 'Poem Saved!',
      description: 'You can view it in your favorites.',
    });
  };

  const handleCopyPoem = () => {
    if (!poem) return;
    navigator.clipboard.writeText(poem);
    toast({
      title: 'Poem Copied!',
      description: 'The poem has been copied to your clipboard.',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-headline text-primary mb-4">
          Where Your Photos Become Poetry
        </h2>
        <p className="text-lg text-muted-foreground mb-8">
          Upload a photo and let our AI craft a unique poem just for you. Capture the moment, then capture the verse.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
        <Card className="shadow-lg rounded-xl">
          <CardContent className="p-6 flex flex-col items-center justify-center gap-6 min-h-[400px]">
            {photoDataUri ? (
              <Image
                src={photoDataUri}
                alt="Uploaded preview"
                width={500}
                height={500}
                className="rounded-lg object-contain max-h-[350px] w-auto"
                data-ai-hint="user uploaded image"
              />
            ) : (
              <div className="text-center text-muted-foreground flex flex-col items-center">
                 <ImageUp className="w-16 h-16 mb-4 text-primary/50" />
                <p className="font-semibold font-headline text-lg">Upload a Photo</p>
                <p className="text-sm">Click the button below to start.</p>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <div className="flex gap-4">
              <Button onClick={() => fileInputRef.current?.click()} size="sm">
                <ImageUp className="mr-2 h-4 w-4" />
                {photoDataUri ? 'Change Photo' : 'Upload Photo'}
              </Button>
              {photoDataUri && (
                <Button onClick={handleGeneratePoem} disabled={isLoading} size="sm">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Poem
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg rounded-xl min-h-[400px] relative">
          {poem && !isLoading && (
              <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-muted-foreground hover:text-foreground z-10" onClick={handleCopyPoem}>
                <ClipboardCopy className="h-5 w-5" />
                <span className="sr-only">Copy poem</span>
              </Button>
            )}
          <CardContent className="p-6">
            {isLoading && (
              <div className="space-y-4 pt-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            )}
            {poem && (
               <div className="animate-in fade-in-50 duration-500">
                 <pre className="whitespace-pre-wrap font-body text-lg leading-relaxed text-foreground">
                   {poem}
                 </pre>
               </div>
            )}
            {!isLoading && !poem && (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground min-h-[340px]">
                <BookOpen className="w-16 h-16 mb-4 text-primary/50" />
                <p className="font-semibold font-headline text-lg">Your poem will appear here</p>
                <p className="text-sm">Generate a poem from your photo to see the magic.</p>
              </div>
            )}
          </CardContent>
          {poem && !isLoading && (
            <CardFooter>
              <Button variant="outline" onClick={handleSaveFavorite}>
                <Heart className="mr-2 h-4 w-4" />
                Save to Favorites
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
