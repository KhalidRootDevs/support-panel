'use client';

import { Button } from '@/components/ui/button';
import { CompanyProfile } from '@/types/company';
import type { ColumnDef } from '@tanstack/react-table';
import { Copy, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { DataTableColumnHeader } from '../data-table-column-header';
import CompanyAction from './cell-action';

function CopyableCell({ text, label }: { text: string; label: string }) {
  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied!`);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="max-w-[200px] truncate">{text}</span>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => copyToClipboard(text)}
        title={`Copy ${label}`}
      >
        <Copy className="h-4 w-4" />
        <span className="sr-only">Copy {label}</span>
      </Button>
    </div>
  );
}

export const columns: ColumnDef<CompanyProfile>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Company" />
    ),
    cell: ({ row }) => {
      const company = row.original;
      return (
        <div className="flex items-center gap-3">
          {company.logo ? (
            <img
              src={company.logo}
              alt={company.name}
              className="h-8 w-8 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-200 text-xs font-bold">
              {company.name.charAt(0)}
            </div>
          )}
          <span className="font-medium">{company.name}</span>
        </div>
      );
    }
  },
  {
    accessorKey: 'email',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Contact" />
    ),
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.email}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.phone}
        </div>
      </div>
    )
  },
  {
    accessorKey: 'address',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Address" />
    ),
    cell: ({ row }) => (
      <span className="line-clamp-2 text-sm">{row.original.address}</span>
    )
  },
  {
    accessorKey: 'website',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Website" />
    ),
    cell: ({ row }) =>
      row.original.website ? (
        <Link
          href={row.original.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-blue-600 hover:underline"
        >
          <ExternalLink className="h-4 w-4" />
          {row.original.website.replace(/^https?:\/\//, '')}
        </Link>
      ) : (
        <span className="text-muted-foreground">N/A</span>
      )
  },
  {
    accessorKey: 'taxId',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tax ID" />
    ),
    cell: ({ row }) =>
      row.original.taxId ? (
        <CopyableCell text={row.original.taxId} label="Tax ID" />
      ) : (
        <span className="text-muted-foreground">N/A</span>
      )
  },
  {
    accessorKey: 'bankName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Bank Info" />
    ),
    cell: ({ row }) => {
      const { bankName, accountNumber } = row.original;
      if (!bankName || !accountNumber) {
        return <span className="text-muted-foreground">N/A</span>;
      }
      return (
        <div>
          <div className="font-medium">{bankName}</div>
          <div className="text-xs text-muted-foreground">
            Account: {accountNumber}
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created At" />
    ),
    cell: ({ row }) => (
      <span>{new Date(row.original.createdAt).toLocaleDateString()}</span>
    )
  },
  {
    id: 'actions',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Actions" />
    ),
    cell: ({ row }) => <CompanyAction company={row.original} />
  }
];
