import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, MapPin, Users, ArrowLeft, Clock } from "lucide-react";
import { Link } from "wouter";
import type { Event, User as UserType } from "@shared/schema";
import { LANGUAGES, LANGUAGE_LEVELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/dateUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EventDetail() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: event, isLoading } = useQuery<Event>({
    queryKey: ["/api/events", id],
  });

  const { data: host } = useQuery<UserType>({
    queryKey: ["/api/users", event?.hostId],
    enabled: !!event?.hostId,
  });

  const { data: participants } = useQuery<any[]>({
    queryKey: ["/api/events", id, "participants"],
    enabled: !!id,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/events/${id}/join`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", id, "participants"] });
      toast({
        title: "신청 완료",
        description: "이벤트 참가 신청이 완료되었습니다. 리더의 승인을 기다려주세요.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "오류",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const isParticipant = participants?.some((p) => p.userId === user?.id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-64 w-full rounded-lg mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">이벤트를 찾을 수 없습니다</p>
            <Button className="mt-4" onClick={() => navigate("/events")}>
              이벤트 목록으로
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Link href="/events">
          <Button variant="ghost" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            뒤로가기
          </Button>
        </Link>

        <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
          <Calendar className="h-24 w-24 text-primary" />
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-bold font-heading">{event.title}</h1>
            <Badge variant={event.type === 'pair_week' ? 'secondary' : 'default'}>
              {event.type === 'pair_week' ? 'Pair Week' : '월간 이벤트'}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {formatDateTime(event.startDate)}
            </div>
            {event.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {event.location}
              </div>
            )}
            {event.maxParticipants && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                최대 {event.maxParticipants}명
              </div>
            )}
            {event.duration && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {event.duration}분
              </div>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>이벤트 설명</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{event.description || "설명이 없습니다"}</p>
          </CardContent>
        </Card>

        {(event.requiredLanguages && event.requiredLanguages.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle>필수 언어</CardTitle>
              <CardDescription>이 이벤트에 참가하려면 다음 언어 중 하나를 학습하고 있어야 합니다</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {event.requiredLanguages.map((lang) => (
                  <Badge key={lang} variant="secondary">
                    {LANGUAGES[lang as keyof typeof LANGUAGES]}
                  </Badge>
                ))}
              </div>
              {event.requiredLevel && (
                <p className="text-sm text-muted-foreground mt-2">
                  권장 레벨: {LANGUAGE_LEVELS[event.requiredLevel as keyof typeof LANGUAGE_LEVELS]}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {host && (
          <Card>
            <CardHeader>
              <CardTitle>주최자</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={host.profileImageUrl || undefined} />
                  <AvatarFallback className="text-lg">
                    {host.firstName?.[0]}{host.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">
                    {host.firstName} {host.lastName}
                  </p>
                  {host.bio && (
                    <p className="text-sm text-muted-foreground">{host.bio}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-6">
            {user?.id === event.hostId ? (
              <Link href={`/leader/events/${id}`}>
                <Button className="w-full" data-testid="button-manage-event">
                  이벤트 관리
                </Button>
              </Link>
            ) : isParticipant ? (
              <Button className="w-full" disabled data-testid="button-already-joined">
                이미 참가 신청함
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => joinMutation.mutate()}
                disabled={joinMutation.isPending}
                data-testid="button-join-event"
              >
                {joinMutation.isPending ? "신청 중..." : "참가 신청하기"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
