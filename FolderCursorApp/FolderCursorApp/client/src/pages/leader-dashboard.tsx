import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, MessageSquare, Plus, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import type { Event } from "@shared/schema";
import { formatDate } from "@/lib/dateUtils";
import { Skeleton } from "@/components/ui/skeleton";

export default function LeaderDashboard() {
  const { user, isLoading: userLoading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!userLoading && user?.role !== 'leader') {
      navigate("/");
    }
  }, [user, userLoading, navigate]);

  const { data: myEvents, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/leader/events"],
  });

  const { data: stats } = useQuery<any>({
    queryKey: ["/api/leader/stats"],
  });

  const upcomingEvents = myEvents?.filter(e => new Date(e.startDate) > new Date()) || [];
  const pastEvents = myEvents?.filter(e => new Date(e.startDate) <= new Date()) || [];

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-12 w-48" />
      </div>
    );
  }

  if (user?.role !== 'leader') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold font-heading">리더 대시보드</h1>
            <p className="text-muted-foreground mt-2">
              이벤트를 관리하고 참가자를 확인하세요
            </p>
          </div>
          <Link href="/leader/create-event">
            <Button data-testid="button-create-event">
              <Plus className="mr-2 h-4 w-4" />
              새 이벤트 만들기
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 이벤트</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myEvents?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                진행 예정: {upcomingEvents.length}개
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 참가자</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalParticipants || 0}</div>
              <p className="text-xs text-muted-foreground">
                대기 중: {stats?.pendingParticipants || 0}명
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">평균 평점</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.averageRating ? stats.averageRating.toFixed(1) : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.totalReviews || 0}개 리뷰
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">다가오는 이벤트</h2>
            {eventsLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2 mt-2" />
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : upcomingEvents.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {upcomingEvents.map((event) => (
                  <Link key={event.id} href={`/leader/events/${event.id}`}>
                    <Card className="hover-elevate cursor-pointer" data-testid={`card-event-${event.id}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                            <CardDescription className="mt-2 flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDate(event.startDate)}
                            </CardDescription>
                          </div>
                          {event.type === 'pair_week' && (
                            <Badge variant="secondary">Pair Week</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{event.maxParticipants ? `최대 ${event.maxParticipants}명` : '제한 없음'}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">다가오는 이벤트가 없습니다</p>
                  <Link href="/leader/create-event">
                    <Button className="mt-4">
                      새 이벤트 만들기
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {pastEvents.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">지난 이벤트</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {pastEvents.slice(0, 4).map((event) => (
                  <Link key={event.id} href={`/leader/events/${event.id}`}>
                    <Card className="hover-elevate cursor-pointer opacity-75">
                      <CardHeader>
                        <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(event.startDate)}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
