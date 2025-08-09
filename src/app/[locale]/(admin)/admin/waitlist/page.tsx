"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { WaitlistSubmission } from "../../../../../../db/schema";
import { WaitlistTable } from "./waitlist-table";

interface WaitlistResponse {
  submissions: WaitlistSubmission[];
  total: number;
  page: number;
  perPage: number;
}

export default function AdminWaitlistPage() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<WaitlistResponse>({
    submissions: [],
    total: 0,
    page: 1,
    perPage: 10,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const page = parseInt(searchParams.get("page") || "1");
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "all";
  const perPage = parseInt(searchParams.get("perPage") || "10");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          page: page.toString(),
          perPage: perPage.toString(),
        });

        if (search) params.append("search", search);
        if (status && status !== "all") params.append("status", status);

        const response = await fetch(`/api/admin/waitlist?${params.toString()}`);
        
        if (response.ok) {
          const result = await response.json();
          setData(result);
        } else {
          throw new Error("Failed to fetch waitlist data");
        }
      } catch (err) {
        console.error("Error fetching waitlist data:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
        setData({ submissions: [], total: 0, page: 1, perPage: 10 });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, search, status, perPage]);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64 text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <WaitlistTable
        initialData={data}
        searchParams={{
          page,
          search,
          status,
          perPage,
        }}
      />
    </div>
  );
}
