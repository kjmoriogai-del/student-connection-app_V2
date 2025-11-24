import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Check, X, Calendar } from "lucide-react";
import { Link } from "wouter";
import type { Event, EventParticipant, User as UserType } from "@shared/schema";
import { formatDate } from "@/lib/dateUtils";
import { LANGUAGES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function LeaderEventManagement() {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: event, isLoading: eventLoading } = useQuery<Event>({
    queryKey: ["/api/leader/events", id],
  });

  const { data: participants } = useQuery<(EventParticipant & { user: UserType })[]>({
    queryKey: ["/api/leader/events", id, "participants"],
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ participantId, status }: { participantId: string; status: string }) => {
      await apiRequest("PATCH", `/api/leader/events/${id}/participants/${participantId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leader/events", id, "participants"] });
      toast({
        title: "상태 업데이트 완료",
        description: "참가자 상태가 업데이트되었습니다.",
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

  const pendingParticipants = participants?.filter((p) => p.status === 'pending') || [];
  const approvedParticipants = participants?.filter((p) => p.status === 'approved') || [];
  const rejectedParticipants = participants?.filter((p) => p.status === 'rejected') || [];

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-48 w-full" />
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
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Link href="/leader/dashboard">
          <Button variant="ghost" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            대시보드로
          </Button>
        </Link>

        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-heading mb-2">{event.title}</h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {formatDate(event.startDate)}
          </div>
        </div>

        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-participants">
            <TabsTrigger value="pending">
              대기 중 ({pendingParticipants.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              승인됨 ({approvedParticipants.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              거절됨 ({rejectedParticipants.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4 mt-6">
            {pendingParticipants.length > 0 ? (
              pendingParticipants.map((participant) => (
                <Card key={participant.id} data-testid={`participant-${participant.id}`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={participant.user?.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {participant.user?.firstName?.[0]}{participant.user?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {participant.user?.firstName} {participant.user?.lastName}
                        </h3>
                        {participant.user?.bio && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {participant.user.bio}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {participant.user?.learningLanguages && 
                            (participant.user.learningLanguages as string[]).map((lang) => (
                            <Badge key={lang} variant="secondary" className="text-xs">
                              학습: {LANGUAGES[lang as keyof typeof LANGUAGES]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({
                            participantId: participant.id,
                            status: 'approved',
                          })}
                          disabled={updateStatusMutation.isPending}
                          data-testid={`button-approve-${participant.id}`}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          승인
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatusMutation.mutate({
                            participantId: participant.id,
                            status: 'rejected',
                          })}
                          disabled={updateStatusMutation.isPending}
                          data-testid={`button-reject-${participant.id}`}
                        >
                          <X className="h-4 w-4 mr-1" />
                          거절
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">대기 중인 참가자가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="approved" className="space-y-4 mt-6">
            {approvedParticipants.length > 0 ? (
              approvedParticipants.map((participant) => (
                <Card key={participant.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={participant.user?.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {participant.user?.firstName?.[0]}{participant.user?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {participant.user?.firstName} {participant.user?.lastName}
                        </h3>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {participant.user?.spokenLanguages && 
                            (participant.user.spokenLanguages as string[]).slice(0, 3).map((lang) => (
                            <Badge key={lang} variant="secondary" className="text-xs">
                              {LANGUAGES[lang as keyof typeof LANGUAGES]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Badge variant="default">승인됨</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">승인된 참가자가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="rejected" className="space-y-4 mt-6">
            {rejectedParticipants.length > 0 ? (
              rejectedParticipants.map((participant) => (
                <Card key={participant.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={participant.user?.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {participant.user?.firstName?.[0]}{participant.user?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {participant.user?.firstName} {participant.user?.lastName}
                        </h3>
                      </div>
                      <Badge variant="secondary">거절됨</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">거절된 참가자가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
