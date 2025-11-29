import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Calendar, MapPin, Users, ArrowLeft, Clock, Star } from "lucide-react";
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
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackData, setFeedbackData] = useState({
    languageLearningScore: 3,
    culturalExchangeScore: 3,
    leaderPreparationScore: 3,
    comment: "",
  });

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

  const { data: feedbackStatus } = useQuery<any>({
    queryKey: ["/api/events", id, "can-feedback"],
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

  const submitFeedbackMutation = useMutation({
    mutationFn: async (data: typeof feedbackData) => {
      await apiRequest("POST", `/api/events/${id}/feedback`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", id, "can-feedback"] });
      setIsFeedbackOpen(false);
      toast({
        title: "피드백 제출 완료",
        description: "소중한 피드백 감사합니다!",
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
          <CardContent className="pt-6 space-y-3">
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

            {feedbackStatus?.canFeedback && (
              <Dialog open={isFeedbackOpen} onOpenChange={setIsFeedbackOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full" data-testid="button-feedback">
                    <Star className="mr-2 h-4 w-4" />
                    이벤트 평가하기
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>이벤트 피드백</DialogTitle>
                    <DialogDescription>
                      이벤트는 종료 후 24시간 이내에만 평가할 수 있습니다
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label>언어 학습 기여도: {feedbackData.languageLearningScore}점</Label>
                      <Slider
                        value={[feedbackData.languageLearningScore]}
                        onValueChange={([value]) => setFeedbackData({ ...feedbackData, languageLearningScore: value })}
                        min={1}
                        max={5}
                        step={1}
                        data-testid="slider-language-learning"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>매우 낮음</span>
                        <span>매우 높음</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>문화 교류 만족도: {feedbackData.culturalExchangeScore}점</Label>
                      <Slider
                        value={[feedbackData.culturalExchangeScore]}
                        onValueChange={([value]) => setFeedbackData({ ...feedbackData, culturalExchangeScore: value })}
                        min={1}
                        max={5}
                        step={1}
                        data-testid="slider-cultural-exchange"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>매우 불만족</span>
                        <span>매우 만족</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>리더의 준비도 및 성실도: {feedbackData.leaderPreparationScore}점</Label>
                      <Slider
                        value={[feedbackData.leaderPreparationScore]}
                        onValueChange={([value]) => setFeedbackData({ ...feedbackData, leaderPreparationScore: value })}
                        min={1}
                        max={5}
                        step={1}
                        data-testid="slider-leader-preparation"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>매우 낮음</span>
                        <span>매우 높음</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="comment">추가 코멘트 (선택사항)</Label>
                      <Textarea
                        id="comment"
                        value={feedbackData.comment}
                        onChange={(e) => setFeedbackData({ ...feedbackData, comment: e.target.value })}
                        placeholder="이벤트에 대한 의견을 자유롭게 작성해주세요"
                        rows={4}
                        data-testid="textarea-comment"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={() => submitFeedbackMutation.mutate(feedbackData)}
                      disabled={submitFeedbackMutation.isPending}
                      data-testid="button-submit-feedback"
                    >
                      {submitFeedbackMutation.isPending ? "제출 중..." : "피드백 제출"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
