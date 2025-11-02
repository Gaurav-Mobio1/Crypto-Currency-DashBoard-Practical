import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * Not found page for coin detail
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Coin Not Found</h1>
        <p className="text-gray-600 mb-8">
          The cryptocurrency you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild variant="default">
          <Link href="/">
            <svg
              className="h-5 w-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}

