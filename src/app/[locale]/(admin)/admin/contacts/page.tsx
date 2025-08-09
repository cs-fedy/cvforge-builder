"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Mail,
  MessageSquare,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { ContactSubmission } from "../../../../../../db/schema";

export default function AdminContactsPage() {
  const t = useTranslations("admin.contacts");
  const tCommon = useTranslations("admin.common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL state management
  const page = parseInt(searchParams.get("page") || "1");
  const searchTerm = searchParams.get("search") || "";
  const statusFilter = searchParams.get("status") || "";
  const perPage = parseInt(searchParams.get("perPage") || "10");

  // Component state
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);

  // URL update helper
  const updateURL = (params: Record<string, string | null>) => {
    const newSearchParams = new URLSearchParams(searchParams.toString());

    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === "" || (value === "1" && key === "page")) {
        newSearchParams.delete(key);
      } else {
        newSearchParams.set(key, value);
      }
    });

    router.push(`${pathname}?${newSearchParams.toString()}`);
  };

  useEffect(() => {
    fetchContacts();
  }, [page, searchTerm, statusFilter, perPage]);

  // Handler functions
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateURL({ search: e.target.value, page: null });
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      updateURL({ search: e.currentTarget.value.trim(), page: null });
    }
  };

  const handleStatusFilterChange = (value: string) => {
    updateURL({ status: value === "all" ? null : value, page: null });
  };

  const handlePageChange = (newPage: number) => {
    updateURL({ page: newPage.toString() });
  };

  const handlePageSizeChange = (value: string) => {
    updateURL({ perPage: value, page: null });
  };

  const clearFilters = () => {
    updateURL({ search: null, status: null, page: null, perPage: null });
  };

  const fetchContacts = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        perPage: perPage.toString(),
      });

      if (searchTerm) {
        params.append("search", searchTerm);
      }

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      const response = await fetch(`/api/admin/contacts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data.submissions || []);
        setTotal(data.total);
      } else {
        toast.error("Failed to fetch contacts");
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
      toast.error("Failed to fetch contacts");
    } finally {
      setLoading(false);
    }
  };

  const updateContactStatus = async (
    contactId: string,
    status: "reviewed"
  ) => {
    try {
      const response = await fetch("/api/admin/contacts/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: contactId, status }),
      });

      if (response.ok) {
        toast.success(`Contact marked as ${status}`);
        fetchContacts();
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to update contact");
      }
    } catch (error) {
      console.error("Error updating contact:", error);
      toast.error("Failed to update contact");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return (
          <Badge className="bg-blue-500 hover:bg-blue-600 text-white">
            New
          </Badge>
        );
      case "reviewed":
        return (
          <Badge
            variant="outline"
            className="text-yellow-400 border-yellow-400"
          >
            Reviewed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex flex-col gap-4">
            {/* Search Input - Full width on mobile */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={t("search.placeholder")}
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyPress={handleSearchKeyPress}
                className="pl-10 bg-background border-border text-foreground w-full"
              />
            </div>

            {/* Filter and Actions Row - Full width on mobile */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                {/* Status Filter - Full width on mobile */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={statusFilter || "all"}
                    onValueChange={handleStatusFilterChange}
                  >
                    <SelectTrigger className="w-full sm:w-32 bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Clear Button - Full width on mobile */}
              {(searchTerm || statusFilter || perPage !== 10) && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="bg-background border-border text-foreground hover:bg-accent w-full sm:w-auto"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-foreground">Loading...</div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Subject
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Message
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Created
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts?.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-muted-foreground text-center"
                        >
                          No contact submissions found.
                        </td>
                      </tr>
                    ) : (
                      contacts?.map((contact) => (
                        <tr
                          key={contact.id}
                          className="border-b border-border hover:bg-muted/50"
                        >
                          <td className="py-3 px-4 text-foreground">
                            {contact.email}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {contact.fullName || "-"}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {contact.subject || "-"}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground max-w-xs">
                            <div className="truncate" title={contact.message}>
                              {contact.message.split(' ').slice(0, 4).join(' ')}{contact.message.split(' ').length > 4 ? '...' : ''}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(contact.status)}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {new Date(contact.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedContact(contact);
                                  setIsReviewDialogOpen(true);
                                }}
                                className="bg-background border-border text-foreground hover:bg-accent"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              {contact.status === "new" && (
                                <Button
                                  size="sm"
                                  onClick={() => updateContactStatus(contact.id, "reviewed")}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Mark Reviewed
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Table with Horizontal Scroll */}
              <div className="md:hidden overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Subject
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Message
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Created
                      </th>
                      <th className="text-left py-3 px-4 text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts?.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-muted-foreground text-center"
                        >
                          No contact submissions found.
                        </td>
                      </tr>
                    ) : (
                      contacts?.map((contact) => (
                        <tr
                          key={contact.id}
                          className="border-b border-border hover:bg-muted/50"
                        >
                          <td className="py-3 px-4 text-foreground">
                            {contact.email}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {contact.fullName || "-"}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {contact.subject || "-"}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground max-w-xs">
                            <div className="truncate" title={contact.message}>
                              {contact.message.split(' ').slice(0, 4).join(' ')}{contact.message.split(' ').length > 4 ? '...' : ''}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(contact.status)}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {new Date(contact.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedContact(contact);
                                  setIsReviewDialogOpen(true);
                                }}
                                className="bg-background border-border text-foreground hover:bg-accent"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              {contact.status === "new" && (
                                <Button
                                  size="sm"
                                  onClick={() => updateContactStatus(contact.id, "reviewed")}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Mark Reviewed
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards - Alternative View */}
              <div className="hidden space-y-4">
                {contacts?.length === 0 ? (
                  <div className="py-8 text-muted-foreground text-center">
                    No contact submissions found.
                  </div>
                ) : (
                  contacts?.map((contact) => (
                    <Card key={contact.id} className="bg-card border-border">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {contact.email}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {contact.fullName || "No name provided"}
                              </p>
                            </div>
                            <div className="ml-2">
                              {getStatusBadge(contact.status)}
                            </div>
                          </div>
                          
                          {contact.subject && (
                            <div>
                              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                Subject
                              </p>
                              <p className="text-sm text-foreground">
                                {contact.subject}
                              </p>
                            </div>
                          )}
                          
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">
                              Message
                            </p>
                            <p className="text-sm text-foreground line-clamp-2">
                              {contact.message}
                            </p>
                          </div>
                          
                          <div className="flex items-center justify-between pt-2 border-t border-border">
                            <p className="text-xs text-muted-foreground">
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </p>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedContact(contact);
                                  setIsReviewDialogOpen(true);
                                }}
                                className="bg-background border-border text-foreground hover:bg-accent"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {contact.status === "new" && (
                                <Button
                                  size="sm"
                                  onClick={() => updateContactStatus(contact.id, "reviewed")}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Review
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Showing {(page - 1) * perPage + 1} to{" "}
                {Math.min(page * perPage, total)} of {total} results
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Show:</span>
                <Select
                  value={perPage.toString()}
                  onValueChange={handlePageSizeChange}
                >
                  <SelectTrigger className="w-20 h-8 bg-background border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">per page</span>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Contact Details
            </DialogTitle>
            <DialogDescription>
              Review and manage this contact submission
            </DialogDescription>
          </DialogHeader>
          
          {selectedContact && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-foreground">{selectedContact.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-foreground">{selectedContact.fullName || "-"}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Subject</label>
                <p className="text-foreground">{selectedContact.subject || "-"}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-muted-foreground">Message</label>
                <div className="mt-1 p-3 bg-muted/50 rounded-md border">
                  <p className="text-foreground whitespace-pre-wrap">{selectedContact.message}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedContact.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-foreground">{new Date(selectedContact.createdAt).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4 border-t">
                {selectedContact.status !== "reviewed" && (
                  <Button
                    onClick={() => {
                      updateContactStatus(selectedContact.id, "reviewed");
                      setIsReviewDialogOpen(false);
                    }}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Mark as Reviewed
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
