'use client';

import { ConfirmDeleteDialog } from '@/components/modals/confirm-delete-modal';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@/components/ui/tooltip';
import { deleteCompanyProfile } from '@/lib/company-storage';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-hot-toast';

interface CompanyActionProps {
  company: any;
}

export default function CompanyAction({ company }: CompanyActionProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      await deleteCompanyProfile(company.id);
      toast.success('Company deleted successfully');
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete company');
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* View Company */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href={`/create-company?view=${company.id}`}>
              <Button variant="outline" size="icon">
                <Eye className="h-4 w-4" />
                <span className="sr-only">View Company</span>
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent>View</TooltipContent>
        </Tooltip>

        {/* Edit Company */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href={`/create-company?edit=${company.id}`}>
              <Button variant="outline" size="icon">
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit Company</span>
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>

        {/* Delete Company */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
              <span className="sr-only">Delete Company</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </div>

      {/* Global Confirm Delete Modal */}
      <ConfirmDeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Company"
        description={`Are you sure you want to delete company ${company.name}? This action cannot be undone.`}
      />
    </>
  );
}
