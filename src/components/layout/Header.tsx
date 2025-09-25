import Link from 'next/link';
import Logo from './Logo';

export default function Header() {
  return (
    <header className="container mx-auto px-4 py-4">
      <Link href="/" className="flex items-center gap-3 w-fit">
        <Logo />
        <div className="flex flex-col">
          <span className="font-bold text-xl font-headline text-foreground">StepIn</span>
          <span className="text-sm text-muted-foreground">StepIn to Credit world</span>
        </div>
      </Link>
    </header>
  );
}
