import Link from 'next/link';
import { BookHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Header() {
  return (
    <header className="py-4 px-6 md:px-8 border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <h1 className="text-3xl font-headline text-primary">VerseVision</h1>
        </Link>
        <Link href="/favorites" passHref>
          <Button variant="ghost">
            <BookHeart className="mr-2 h-5 w-5 text-accent hover:text-white" />
            My Favorites
          </Button>
        </Link>
      </div>
    </header>
  );
}
