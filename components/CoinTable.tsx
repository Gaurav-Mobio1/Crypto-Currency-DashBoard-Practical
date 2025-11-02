'use client';

import { memo, useMemo, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAppSelector } from '@/store/hooks';
import FavoriteButton from './FavoriteButton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, AlertCircle, Search, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Coin } from '@/types/coin';

/**
 * Format number to currency string
 */
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
};

/**
 * Format number with abbreviations (K, M, B, T)
 */
const formatMarketCap = (value: number): string => {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
};

/**
 * Format percentage with sign
 */
const formatPercentage = (value: number | null): string => {
  if (value === null || value === undefined) return 'N/A';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

/**
 * Table row component for a single coin
 */
const CoinRow = memo(function CoinRow({ coin }: { coin: Coin }) {
  const priceChange = coin.price_change_percentage_24h || 0;
  const isPositive = priceChange >= 0;

  return (
    <TableRow className="hover:bg-linear-to-r hover:from-primary/5 hover:to-transparent transition-all duration-200 group border-b border-border/50 even:bg-muted/30">
      <TableCell className="font-medium py-4">
        <div className="flex items-center gap-3 min-w-[200px]">
          <FavoriteButton coinId={coin.id} />
          <Link 
            href={`/coin/${coin.id}`} 
            className="flex items-center gap-3 hover:opacity-80 transition-opacity flex-1 group-hover:translate-x-1 duration-200"
          >
            {coin.image && typeof coin.image === 'string' && coin.image.trim() !== '' ? (
              <div className="relative">
                <Image
                  src={coin.image}
                  alt={coin.name}
                  width={36}
                  height={36}
                  className="rounded-full ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all duration-200"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-background ring-1 ring-green-500/50"></div>
              </div>
            ) : (
              <div className="w-9 h-9 rounded-full bg-linear-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all duration-200">
                <span className="text-primary text-xs font-bold">
                  {coin.symbol?.charAt(0).toUpperCase() || '?'}
                </span>
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-foreground truncate text-sm group-hover:text-primary transition-colors">
                {coin.name}
              </span>
              <span className="text-xs text-muted-foreground uppercase font-medium">
                {coin.symbol}
              </span>
            </div>
          </Link>
        </div>
      </TableCell>
      <TableCell className="text-right py-4">
        <Link href={`/coin/${coin.id}`} className="hover:opacity-80 transition-opacity inline-block">
          <span className="font-semibold text-foreground text-sm">{formatCurrency(coin.current_price)}</span>
        </Link>
      </TableCell>
      <TableCell className="text-right py-4">
        <Link href={`/coin/${coin.id}`} className="hover:opacity-80 transition-opacity inline-block">
          <span
            className={cn(
              'font-semibold inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm',
              isPositive 
                ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30' 
                : 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30'
            )}
          >
            <span className="text-base">{isPositive ? '↑' : '↓'}</span>
            {formatPercentage(coin.price_change_percentage_24h)}
          </span>
        </Link>
      </TableCell>
      <TableCell className="text-right py-4">
        <Link href={`/coin/${coin.id}`} className="hover:opacity-80 transition-opacity inline-block">
          <span className="font-semibold text-foreground text-sm">{formatMarketCap(coin.market_cap)}</span>
        </Link>
      </TableCell>
      <TableCell className="text-right py-4">
        <Link href={`/coin/${coin.id}`} className="hover:opacity-80 transition-opacity inline-block">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted text-xs text-muted-foreground font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-200">
            #{coin.market_cap_rank}
          </span>
        </Link>
      </TableCell>
      <TableCell className="text-right py-4">
        <Link href={`/coin/${coin.id}`}>
          <Button
            size="sm"
            variant="outline"
            className="group-hover:bg-primary hover:bg-primary group-hover:text-primary-foreground hover:text-primary-foreground transition-all duration-200"
          >
            <span className="hidden sm:inline">View Details</span>
            <ExternalLink className="h-4 w-4 sm:ml-2" />
          </Button>
        </Link>
      </TableCell>
    </TableRow>
  );
});

/**
 * Main coin table component with sorting and filtering using shadcn/ui Table
 */
export default function CoinTable() {
  const { filteredList, loading, error } = useAppSelector(
    (state) => state.coins
  );
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Calculate pagination
  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedList = filteredList.slice(startIndex, endIndex);

  // Reset to page 1 when filteredList changes or itemsPerPage changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredList.length, itemsPerPage]);

  // Handle items per page change
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
  };

  // Generate page numbers to display
  const getPageNumbers = useCallback(() => {
    const pages: (number | 'ellipsis')[] = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('ellipsis');
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        }
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('ellipsis');
      }
      
      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }
    
    return pages;
  }, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of table
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Memoize table content for performance
  const tableContent = useMemo(() => {
    if (loading) {
      return (
        <TableRow>
          <TableCell colSpan={6} className="h-64">
            <div className="flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading coins...</p>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (error) {
      return (
        <TableRow>
          <TableCell colSpan={6} className="h-64">
            <div className="flex flex-col items-center justify-center gap-3 text-destructive">
              <AlertCircle className="h-8 w-8" />
              <div className="text-center">
                <p className="font-semibold">Error loading coins</p>
                <p className="text-sm mt-1 text-muted-foreground">{error}</p>
              </div>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (filteredList.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={6} className="h-64">
            <div className="flex flex-col items-center justify-center gap-2">
              <Search className="h-12 w-12 text-muted-foreground opacity-50" />
              <p className="text-sm text-muted-foreground">No coins found. Try adjusting your search.</p>
            </div>
          </TableCell>
        </TableRow>
      );
    }

    // Return paginated list of coins
    return paginatedList.map((coin) => <CoinRow key={coin.id} coin={coin} />);
  }, [paginatedList, loading, error, filteredList.length]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border/50 bg-card shadow-lg overflow-hidden backdrop-blur-sm">
        <div className="relative overflow-x-auto max-h-[650px] overflow-y-auto scrollbar-thin">
          <div className="min-w-full inline-block">
            <Table className="min-w-full">
              <TableHeader className="sticky top-0 z-20 bg-linear-to-b from-muted/95 via-muted/90 to-muted/95 backdrop-blur-md border-b border-border/50 shadow-lg">
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="w-[300px] h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center gap-2">
                      <span>Coin</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center justify-end gap-2">
                      <span>Price</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center justify-end gap-2">
                      <span>24h Change</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center justify-end gap-2">
                      <span>Market Cap</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center justify-end gap-2">
                      <span>Rank</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right h-14 text-xs font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/95">
                    <div className="flex items-center justify-end gap-2">
                      <span>Actions</span>
                      <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/30">{tableContent}</TableBody>
            </Table>
          </div>
        </div>
      </div>
      
      {/* Pagination */}
      {!loading && !error && filteredList.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 px-3 sm:px-4 py-3 sm:py-4 bg-card/50 rounded-lg border border-border/30 backdrop-blur-sm">
          {/* Pagination controls on the left */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
            {totalPages > 1 && (
              <Pagination className="w-full sm:w-auto justify-start mx-0">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      className={cn(
                        currentPage === 1 && "pointer-events-none opacity-50"
                      )}
                    />
                  </PaginationItem>
                  
                  {getPageNumbers().map((page, index) => (
                    <PaginationItem key={index}>
                      {page === 'ellipsis' ? (
                        <PaginationEllipsis />
                      ) : (
                        <PaginationLink
                          onClick={() => handlePageChange(page as number)}
                          isActive={currentPage === page}
                        >
                          {page}
                        </PaginationLink>
                      )}
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      className={cn(
                        currentPage === totalPages && "pointer-events-none opacity-50"
                      )}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
            
            {/* Showing info - visible on mobile or when no pagination controls */}
            <div className="text-xs sm:text-sm text-muted-foreground font-medium sm:hidden">
              Showing <span className="text-primary font-bold">{startIndex + 1}</span> to{' '}
              <span className="text-primary font-bold">{Math.min(endIndex, filteredList.length)}</span> of{' '}
              <span className="text-primary font-bold">{filteredList.length}</span>
            </div>
            {totalPages <= 1 && (
              <div className="text-xs sm:text-sm text-muted-foreground font-medium hidden sm:block">
                Showing <span className="text-primary font-bold">{filteredList.length}</span> coin{filteredList.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Page size selector on the right */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="text-xs sm:text-sm text-muted-foreground font-medium hidden sm:block">
              {totalPages > 1 ? (
                <>
                  Showing <span className="text-primary font-bold">{startIndex + 1}</span> to{' '}
                  <span className="text-primary font-bold">{Math.min(endIndex, filteredList.length)}</span> of{' '}
                  <span className="text-primary font-bold">{filteredList.length}</span> coins
                </>
              ) : (
                <>
                  <span className="text-primary font-bold">{filteredList.length}</span> coin{filteredList.length !== 1 ? 's' : ''}
                </>
              )}
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              <label htmlFor="items-per-page" className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
                Per page:
              </label>
              <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger id="items-per-page" className="w-[70px] sm:w-[80px] h-9 sm:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

