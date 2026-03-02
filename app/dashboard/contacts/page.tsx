"use client";

import { DashboardLayout } from "@/components/dashboard-layout";
import { ContactMessagesTable } from "@/components/contact-messages-table";
import { PermissionGuard } from "@/components/permission-guard";

export default function ContactsPage() {
  return (
    <DashboardLayout>
      <PermissionGuard
        permissions={["manage_messages"]}
        resourceName="CONTACT_MESSAGES"
      >
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Contact Messages
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage and respond to contact messages from all your panels
            </p>
          </div>
          <ContactMessagesTable />
        </div>
      </PermissionGuard>
    </DashboardLayout>
  );
}
