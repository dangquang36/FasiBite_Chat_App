"use client";

import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import { Compass, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getMyGroups,
  MyGroupListItemDto,
} from "@/lib/api/customer/community";
import { GroupFilterType } from "@/types/customer/group";
import { useDebounce } from "@/hooks/useDebounce";

export default function CommunitiesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const debounced = useDebounce(searchTerm, 400);

  const { ref, inView } = useInView();

  const query = useInfiniteQuery({
    queryKey: ["my-communities", { search: debounced }],
    queryFn: ({ pageParam = 1 }) =>
      getMyGroups({
        pageParam,
        pageSize: 12,
        searchTerm: debounced,
        filterType: GroupFilterType.Community,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.pageNumber < lastPage.totalPages
        ? lastPage.pageNumber + 1
        : undefined,
    initialPageParam: 1,
  });

  useEffect(() => {
    if (inView && query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [inView, query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  const items: MyGroupListItemDto[] =
    query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-6 text-center">
        <Compass className="h-12 w-12 text-gray-400 mx-auto mb-2" />
        <h1 className="text-2xl font-bold">Cộng đồng của tôi</h1>
        <p className="text-muted-foreground text-sm">
          Danh sách cộng đồng bạn đã tham gia hoặc tạo.
        </p>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Tìm cộng đồng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-28 w-full mb-3" />
                <Skeleton className="h-4 w-2/3 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <Compass className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium text-muted-foreground mb-2">
            Không tìm thấy cộng đồng nào
          </p>
          <p className="text-sm text-muted-foreground">
            Thử thay đổi từ khóa tìm kiếm hoặc khám phá các cộng đồng khác.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g) => (
            <Link key={g.groupId} href={`/communities/${g.groupId}`}>
              <Card className="hover:bg-accent/40 transition hover:shadow-md cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {g.avatarUrl ? (
                        <img
                          alt={g.groupName}
                          src={g.avatarUrl}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full grid place-items-center text-xs text-muted-foreground">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{g.groupName}</div>
                      {g.description && (
                        <div className="text-xs text-muted-foreground truncate mb-1">
                          {g.description}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
                          {g.privacy}
                        </span>
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full">
                          {g.groupType}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {query.hasNextPage && (
        <div ref={ref} className="h-8" />
      )}
    </div>
  );
}
