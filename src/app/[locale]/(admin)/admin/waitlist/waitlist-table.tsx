"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import {
  Check,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  RefreshCw,
} from "lucide-react";
import { WaitlistSubmission } from "../../../../../../db/schema";

interface WaitlistResponse {
  submissions: WaitlistSubmission[];
  total: number;
  page: number;
  perPage: number;
}

interface WaitlistTableProps {
  initialData: WaitlistResponse;
  searchParams: {
    page: number;
    search: string;
    status: string;
    perPage: number;
  };
}

const acceptSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const rejectSchema = z.object({
  reason: z.string().min(1, "Rejection reason is required"),
});

type AcceptFormData = z.infer<typeof acceptSchema>;
type RejectFormData = z.infer<typeof rejectSchema>;

export function WaitlistTable({
  initialData,
  searchParams,
}: WaitlistTableProps) {
  const t = useTranslations("admin.waitlist");
  const tGeneral = useTranslations("general");
  const router = useRouter();
  const pathname = usePathname();

  const [selectedSubmission, setSelectedSubmission] =
    useState<WaitlistSubmission | null>(null);
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const { submissions, total, page, perPage } = initialData;
  const totalPages = Math.ceil(total / perPage);

  const acceptForm = useForm<AcceptFormData>({
    resolver: zodResolver(acceptSchema),
  });

  const rejectForm = useForm<RejectFormData>({
    resolver: zodResolver(rejectSchema),
  });

  const updateURL = (params: Record<string, string | number>) => {
    const newSearchParams = new URLSearchParams();

    // Set current params
    newSearchParams.set(
      "page",
      params.page?.toString() || searchParams.page.toString()
    );
    newSearchParams.set(
      "perPage",
      params.perPage?.toString() || searchParams.perPage.toString()
    );

    if (params.search !== undefined && params.search !== "") {
      newSearchParams.set("search", params.search.toString());
    } else if (searchParams.search && params.search === undefined) {
      newSearchParams.set("search", searchParams.search);
    }

    if (params.status !== undefined && params.status !== "all") {
      newSearchParams.set("status", params.status.toString());
    } else if (
      searchParams.status &&
      searchParams.status !== "all" &&
      params.status === undefined
    ) {
      newSearchParams.set("status", searchParams.status);
    }

    router.push(`${pathname}?${newSearchParams.toString()}`);
  };

  // Handler functions
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    updateURL({ search: value, page: 1 });
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      router.refresh();
    }
  };

  const handleStatusFilterChange = (value: string) => {
    updateURL({ status: value, page: 1 });
  };

  const handleSyncSubmissions = async () => {
    setIsSyncing(true);
    router.refresh();
    setTimeout(() => {
      setIsSyncing(false);
      toast.success("Submissions synced successfully");
    }, 1000);
  };

  const clearFilters = () => {
    updateURL({ search: "", status: "all", page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    updateURL({ page: newPage });
  };

  const handlePageSizeChange = (value: string) => {
    const newPerPage = parseInt(value);
    updateURL({ perPage: newPerPage, page: 1 });
  };

  const handleAccept = async (data: AcceptFormData) => {
    if (!selectedSubmission) return;

    setIsAccepting(true);
    try {
      const response = await fetch("/api/waitlist/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: selectedSubmission.id,
          email: data.email,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("User accepted and account created successfully");
        setAcceptDialogOpen(false);
        acceptForm.reset();
        setSelectedSubmission(null);

        // Resync UI by refreshing the page data
        router.refresh();
      } else {
        // Handle duplicate email error specifically
        if (result.errorType === "DUPLICATE_EMAIL") {
          toast.error(
            "This email address is already registered. Please use a different email or check existing users.",
            {
              duration: 5000,
            }
          );
          // Focus on email field for correction
          acceptForm.setFocus("email");
        } else {
          toast.error(result.message || "Failed to accept user");
        }
      }
    } catch (error) {
      console.error("Error accepting user:", error);
      toast.error("Failed to accept user");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleReject = async (data: RejectFormData) => {
    if (!selectedSubmission) return;

    setIsRejecting(true);
    try {
      const response = await fetch("/api/waitlist/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: selectedSubmission.id,
          reason: data.reason,
        }),
      });

      if (response.ok) {
        toast.success("User rejected successfully");
        setRejectDialogOpen(false);
        rejectForm.reset();
        setSelectedSubmission(null);

        // Resync UI by refreshing the page data
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to reject user");
      }
    } catch (error) {
      console.error("Error rejecting user:", error);
      toast.error("Failed to reject user");
    } finally {
      setIsRejecting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "accepted":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Check className="w-3 h-3 mr-1" />
            Accepted
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            <X className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <>
      {/* Search and Filter Controls */}
      <div className="flex flex-col gap-4">
        {/* Search Input - Full width on mobile */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder={t("search.placeholder")}
            defaultValue={searchParams.search}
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
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select
                value={searchParams.status}
                onValueChange={handleStatusFilterChange}
              >
                <SelectTrigger className="w-full sm:w-32 bg-background border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Clear Filters Button - Full width on mobile */}
            {(searchParams.search || searchParams.status !== "all") && (
              <Button variant="outline" size="sm" onClick={clearFilters} className="w-full sm:w-auto">
                Clear Filters
              </Button>
            )}
          </div>

          {/* Sync Button - Full width on mobile */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSyncSubmissions}
            disabled={isSyncing}
            className="w-full sm:w-auto"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${isSyncing ? "animate-spin" : ""}`}
            />
            Sync Submissions
          </Button>
        </div>
      </div>

      {/* Waitlist Table */}
      <Card className="bg-card border-border">
        <CardContent className="p-0">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Submitted
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className="border-b border-border hover:bg-muted/50"
                  >
                    <td className="p-4 text-foreground">{submission.email}</td>
                    <td className="p-4 text-foreground">
                      {submission.fullName || "—"}
                    </td>
                    <td className="p-4 text-foreground">
                      {submission.role || "—"}
                    </td>
                    <td className="p-4">{getStatusBadge(submission.status)}</td>
                    <td className="p-4 text-muted-foreground">
                      {new Date(submission.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedSubmission(submission);
                            setAcceptDialogOpen(true);
                          }}
                          disabled={submission.status !== "pending"}
                          className="bg-green-600 hover:bg-green-700 disabled:opacity-50"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedSubmission(submission);
                            setRejectDialogOpen(true);
                          }}
                          disabled={submission.status !== "pending"}
                          className="disabled:opacity-50"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Table - Horizontally Scrollable */}
          <div className="md:hidden overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Submitted
                  </th>
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className="border-b border-border hover:bg-muted/50"
                  >
                    <td className="p-4 text-foreground">{submission.email}</td>
                    <td className="p-4 text-foreground">
                      {submission.fullName || "—"}
                    </td>
                    <td className="p-4 text-foreground">
                      {submission.role || "—"}
                    </td>
                    <td className="p-4">{getStatusBadge(submission.status)}</td>
                    <td className="p-4 text-muted-foreground">
                      {new Date(submission.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                       <div className="flex space-x-2">
                         <Button
                           size="sm"
                           onClick={() => {
                             setSelectedSubmission(submission);
                             setAcceptDialogOpen(true);
                           }}
                           disabled={submission.status !== "pending"}
                           className="bg-green-600 hover:bg-green-700 disabled:opacity-50"
                         >
                           <Check className="w-4 h-4 mr-1" />
                           Accept
                         </Button>
                         <Button
                           size="sm"
                           variant="destructive"
                           onClick={() => {
                             setSelectedSubmission(submission);
                             setRejectDialogOpen(true);
                           }}
                           disabled={submission.status !== "pending"}
                           className="disabled:opacity-50"
                         >
                           <X className="w-4 h-4 mr-1" />
                           Reject
                         </Button>
                       </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>

          {submissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No waitlist submissions found.
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4 p-4">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Showing {(page - 1) * perPage + 1} to{" "}
                {Math.min(page * perPage, total)} of {total} submissions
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
    </>
  );
}
