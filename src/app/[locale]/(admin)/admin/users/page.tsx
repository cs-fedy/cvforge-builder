"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Users,
  Mail,
  UserPlus,
  Settings,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Search,
  Filter,
  RefreshCw,
} from "lucide-react";
import { createClient } from "../../../../../../lib/supabase/client";

interface AuthUser {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  app_metadata: {
    role?: string;
    [key: string]: any;
  };
  user_metadata: {
    [key: string]: any;
  };
}

interface UsersResponse {
  users: AuthUser[];
  total: number;
  page: number;
  perPage: number;
}

const createUserSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["user", "admin"]),
});

const updateUserSchema = z.object({
  role: z.enum(["user", "admin"]),
});

type CreateUserFormData = z.infer<typeof createUserSchema>;
type UpdateUserFormData = z.infer<typeof updateUserSchema>;

export default function AdminUsersPage() {
  const t = useTranslations("admin.users");
  const tCommon = useTranslations("admin.common");
  const tGeneral = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // URL state management
  const page = parseInt(searchParams.get("page") || "1");
  const searchTerm = searchParams.get("search") || "";
  const roleFilter = searchParams.get("role") || "";
  const perPage = parseInt(searchParams.get("perPage") || "10");

  // Component state
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AuthUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<AuthUser | null>(null);
  // Form instances
  const createForm = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "user",
    },
  });

  const updateForm = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      role: "user",
    },
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [isInviting, setIsInviting] = useState(false);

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
    fetchCurrentUser();
    fetchUsers();
  }, [page, searchTerm, roleFilter, perPage]);

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch("/api/auth/user");
      if (response.ok) {
        const data = await response.json();
        setCurrentUserId(data.user?.id);
      }
    } catch (error) {
      console.error("Error fetching current user:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        perPage: perPage.toString(),
      });

      if (searchTerm) {
        params.append("search", searchTerm);
      }

      if (roleFilter) {
        params.append("role", roleFilter);
      }

      const response = await fetch(`/api/admin/users?${params.toString()}`);
      if (response.ok) {
        const data: UsersResponse = await response.json();
        setUsers(data.users);
        setTotal(data.total);
      } else {
        toast.error(t("errors.fetchFailed"));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error(t("errors.fetchFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (data: CreateUserFormData) => {
    try {
      const response = await fetch("/api/admin/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(t("success.userCreated"));
        setInviteDialogOpen(false);
        createForm.reset();
        fetchUsers();
      } else {
        const error = await response.json();
        toast.error(error.message || t("errors.createFailed"));
      }
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error(t("errors.createFailed"));
    }
  };

  const handleUpdateUser = async (data: UpdateUserFormData) => {
    if (!selectedUser) return;

    try {
      const response = await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          role: data.role,
        }),
      });

      if (response.ok) {
        toast.success(t("success.userUpdated"));
        setUpdateDialogOpen(false);
        updateForm.reset();
        setSelectedUser(null);
        fetchUsers();
      } else {
        const error = await response.json();
        toast.error(error.message || t("errors.updateFailed"));
      }
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error(t("errors.updateFailed"));
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch("/api/admin/users/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userToDelete.id,
        }),
      });

      if (response.ok) {
        toast.success(t("success.userDeleted"));
        setDeleteDialogOpen(false);
        setUserToDelete(null);

        if (userToDelete.id === currentUserId) {
          await supabase.auth.signOut();
          router.push("/login");
          return;
        }

        fetchUsers();
      } else {
        const error = await response.json();
        toast.error(error.error || t("errors.deleteFailed"));
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error(t("errors.deleteFailed"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleInviteUser = async (email: string) => {
    setIsInviting(true);
    try {
      const response = await fetch("/api/admin/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(t("success.inviteSent") || "Invite sent successfully");
      } else {
        const error = await response.json();
        toast.error(error.message || t("errors.inviteFailed") || "Failed to send invite");
      }
    } catch (error) {
      console.error("Error inviting user:", error);
      toast.error(t("errors.inviteFailed") || "Failed to send invite");
    } finally {
      setIsInviting(false);
    }
  };

  const getRoleBadge = (role: string | undefined) => {
    switch (role) {
      case "admin":
        return (
          <Badge className="bg-red-600 text-white">{t("roles.admin")}</Badge>
        );
      case "user":
        return (
          <Badge variant="outline" className="text-blue-400 border-blue-400">
            {t("roles.user")}
          </Badge>
        );
      default:
        return (
          <Badge
            variant="outline"
            className="text-muted-foreground border-muted-foreground"
          >
            {t("roles.noRole")}
          </Badge>
        );
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    updateURL({ search: value || null, page: null });
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      const trimmedSearch = (e.target as HTMLInputElement).value.trim();
      updateURL({ search: trimmedSearch || null, page: null });
    }
  };

  const handleRoleFilterChange = (value: string) => {
    const newRole = value === "all" ? null : value;
    updateURL({ role: newRole, page: null });
  };

  const handleSyncUsers = async () => {
    setSyncLoading(true);
    try {
      const response = await fetch("/api/admin/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.message || "Users synced successfully");
        fetchUsers(); // Refresh the users list
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to sync users");
      }
    } catch (error) {
      console.error("Error syncing users:", error);
      toast.error("Failed to sync users");
    } finally {
      setSyncLoading(false);
    }
  };

  const clearFilters = () => {
    updateURL({ search: null, role: null, page: null, perPage: null });
  };

  const handlePageChange = (newPage: number) => {
    updateURL({ page: newPage.toString() });
  };

  const handlePageSizeChange = (newPerPage: string) => {
    updateURL({ perPage: newPerPage === "10" ? null : newPerPage, page: null });
  };

  const totalPages = Math.ceil(total / perPage);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foreground">{tGeneral("loading")}</div>
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder={t("search.placeholder") || "Search by email..."}
            value={searchTerm}
            onChange={handleSearchChange}
            onKeyPress={handleSearchKeyPress}
            className="pl-10 bg-background border-border text-foreground w-full"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select
                value={roleFilter || "all"}
                onValueChange={handleRoleFilterChange}
              >
                <SelectTrigger className="w-full sm:w-32 bg-background border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("filter.allRoles") || "All Roles"}
                  </SelectItem>
                  <SelectItem value="admin">
                    {t("roles.admin") || "Admin"}
                  </SelectItem>
                  <SelectItem value="user">
                    {t("roles.user") || "User"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(searchTerm || roleFilter || perPage !== 10) && (
              <Button
                onClick={clearFilters}
                variant="ghost"
                size="sm"
                className="w-full sm:w-auto"
              >
                Clear
              </Button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button
              onClick={handleSyncUsers}
              disabled={syncLoading}
              variant="outline"
              className="border-blue-600 h-full text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 w-full sm:w-auto"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${syncLoading ? "animate-spin" : ""}`}
              />
              {syncLoading ? "Syncing..." : "Sync Users"}
            </Button>
            <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
                  <UserPlus className="w-4 h-4 mr-2" />
                  {t("actions.invite")}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-foreground">
                    {t("invite.title")}
                  </DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form
                    onSubmit={createForm.handleSubmit(handleCreateUser)}
                    className="space-y-4"
                  >
                    <FormField
                      control={createForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-muted-foreground">
                            {tCommon("email")}
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="email"
                              placeholder={t("invite.emailPlaceholder")}
                              className="bg-background border-border text-foreground"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-muted-foreground">
                            {tCommon("password")}
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="password"
                              placeholder="••••••••"
                              className="bg-background border-border text-foreground"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={createForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-muted-foreground">
                            {tCommon("role")}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full bg-background border-border text-foreground">
                                <SelectValue
                                  placeholder={t("create.selectRole")}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-background border-border">
                              <SelectItem value="user">
                                {t("roles.user")}
                              </SelectItem>
                              <SelectItem value="admin">
                                {t("roles.admin")}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setInviteDialogOpen(false)}
                      >
                        {tGeneral("cancel")}
                      </Button>
                      <Button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        {t("create.createUser")}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardContent>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-foreground font-medium">
                    Email
                  </th>
                  <th className="text-left p-3 text-foreground font-medium">
                    Role
                  </th>
                  <th className="text-left p-3 text-foreground font-medium">
                    Created
                  </th>
                  <th className="text-left p-3 text-foreground font-medium">
                    Last Sign In
                  </th>
                  <th className="text-left p-3 text-foreground font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="p-3 text-foreground">{user.email}</td>
                    <td className="p-3">
                      <Badge
                        variant={
                          user.app_metadata?.role === "admin"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          user.app_metadata?.role === "admin"
                            ? "bg-purple-600 text-white"
                            : "bg-gray-600 text-white"
                        }
                      >
                        {user.app_metadata?.role || "user"}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground text-sm">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-muted-foreground text-sm">
                      {user.last_sign_in_at
                        ? new Date(user.last_sign_in_at).toLocaleDateString()
                        : "Never"}
                    </td>
                    <td className="p-3">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedUser(user);
                            setUpdateDialogOpen(true);
                          }}
                        >
                          Update
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleInviteUser(user.email!)}
                          disabled={isInviting}
                        >
                          Invite
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden overflow-x-auto">
            <table className="w-full border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">
                    {tCommon("email")}
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground">
                    {tCommon("role")}
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground">
                    {t("table.created")}
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground">
                    {t("table.lastSignIn")}
                  </th>
                  <th className="text-left py-3 px-4 text-muted-foreground">
                    {tCommon("actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border hover:bg-muted/50"
                  >
                    <td className="py-3 px-4 text-foreground">{user.email}</td>
                    <td className="py-3 px-4">
                      {getRoleBadge(user.app_metadata?.role)}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {user.last_sign_in_at
                        ? new Date(user.last_sign_in_at).toLocaleDateString()
                        : t("table.never")}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <Dialog
                          open={updateDialogOpen}
                          onOpenChange={setUpdateDialogOpen}
                        >
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user);
                                updateForm.setValue(
                                  "role",
                                  (user.app_metadata?.role || "user") as any
                                );
                              }}
                            >
                              <Settings className="w-4 h-4 mr-1" />
                              {t("actions.update")}
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">
                                {t("update.title")}
                              </DialogTitle>
                            </DialogHeader>
                            <Form {...updateForm}>
                              <form
                                onSubmit={updateForm.handleSubmit(
                                  handleUpdateUser
                                )}
                                className="space-y-4"
                              >
                                <div>
                                  <Label className="text-muted-foreground mb-2 block">
                                    {tCommon("email")}
                                  </Label>
                                  <Input
                                    value={selectedUser?.email || ""}
                                    disabled
                                    className="bg-background border-border text-muted-foreground"
                                  />
                                </div>
                                <FormField
                                  control={updateForm.control}
                                  name="role"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-muted-foreground">
                                        {tCommon("role")}
                                      </FormLabel>
                                      <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                      >
                                        <FormControl>
                                          <SelectTrigger className="w-full bg-background border-border text-foreground">
                                            <SelectValue
                                              placeholder={t(
                                                "update.selectRole"
                                              )}
                                            />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-background border-border">
                                          <SelectItem value="user">
                                            {t("roles.user")}
                                          </SelectItem>
                                          <SelectItem value="admin">
                                            {t("roles.admin")}
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <div className="flex justify-end space-x-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setUpdateDialogOpen(false)}
                                  >
                                    {tGeneral("cancel")}
                                  </Button>
                                  <Button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    {t("update.updateRole")}
                                  </Button>
                                </div>
                              </form>
                            </Form>
                          </DialogContent>
                        </Dialog>

                        <AlertDialog
                          open={deleteDialogOpen}
                          onOpenChange={setDeleteDialogOpen}
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={user.id === currentUserId}
                              onClick={() => {
                                setUserToDelete(user);
                              }}
                              title={
                                user.id === currentUserId
                                  ? "You cannot delete your own account"
                                  : ""
                              }
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              {t("actions.delete")}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-foreground">
                                {t("delete.title")}
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-muted-foreground">
                                {userToDelete &&
                                  t("delete.description", {
                                    email: userToDelete.email,
                                  })}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel
                                onClick={() => {
                                  setDeleteDialogOpen(false);
                                  setUserToDelete(null);
                                }}
                              >
                                {tGeneral("cancel")}
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleDeleteUser}
                                disabled={isDeleting}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                {isDeleting
                                  ? t("delete.deleting")
                                  : t("delete.confirm")}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                {t("pagination.showing", {
                  start: (page - 1) * perPage + 1,
                  end: Math.min(page * perPage, total),
                  total: total,
                })}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {t("pagination.show")}:
                </span>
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
                <span className="text-sm text-muted-foreground">
                  {t("pagination.perPage")}
                </span>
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
                  {t("pagination.previous")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                >
                  {t("pagination.next")}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
