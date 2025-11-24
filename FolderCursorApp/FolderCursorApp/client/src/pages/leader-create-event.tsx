import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { LANGUAGES, LANGUAGE_LEVELS } from "@/lib/constants";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function LeaderCreateEvent() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "monthly" as const,
    startDate: "",
    location: "",
    requiredLanguages: [] as string[],
    requiredLevel: "",
    maxParticipants: "",
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        ...data,
        maxParticipants: data.maxParticipants ? parseInt(data.maxParticipants) : undefined,
        startDate: new Date(data.startDate),
        requiredLevel: data.requiredLevel || undefined,
      };
      await apiRequest("POST", "/api/leader/events", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leader/events"] });
      toast({
        title: "이벤트 생성 완료",
        description: "새 이벤트가 성공적으로 생성되었습니다.",
      });
      navigate("/leader/dashboard");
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

  const handleLanguageToggle = (language: string) => {
    const current = formData.requiredLanguages;
    const newLanguages = current.includes(language)
      ? current.filter((l) => l !== language)
      : [...current, language];
    setFormData({ ...formData, requiredLanguages: newLanguages });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.startDate) {
      toast({
        title: "필수 항목 누락",
        description: "제목과 날짜는 필수 입력 항목입니다.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Link href="/leader/dashboard">
          <Button variant="ghost" className="mb-6" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            뒤로가기
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold font-heading">새 이벤트 만들기</h1>
          <p className="text-muted-foreground mt-2">
            학생들이 참여할 수 있는 이벤트를 만들어보세요
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">이벤트 제목 *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="예: 한국 문화 체험의 날"
                  required
                  data-testid="input-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">설명</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="이벤트에 대한 자세한 설명을 작성하세요"
                  rows={5}
                  data-testid="textarea-description"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">이벤트 유형</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: any) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger id="type" data-testid="select-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pair_week">Pair Week</SelectItem>
                      <SelectItem value="monthly">월간 이벤트</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate">시작 날짜 *</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                    data-testid="input-start-date"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">장소</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="예: 학생회관 3층"
                    data-testid="input-location"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxParticipants">최대 참가자 수</Label>
                  <Input
                    id="maxParticipants"
                    type="number"
                    value={formData.maxParticipants}
                    onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                    placeholder="제한 없음"
                    min="1"
                    data-testid="input-max-participants"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>언어 요구사항</CardTitle>
              <CardDescription>
                참가자가 학습하고 있어야 하는 언어를 선택하세요 (선택사항)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {Object.entries(LANGUAGES).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      id={`lang-${key}`}
                      checked={formData.requiredLanguages.includes(key)}
                      onCheckedChange={() => handleLanguageToggle(key)}
                      data-testid={`checkbox-lang-${key}`}
                    />
                    <Label htmlFor={`lang-${key}`} className="cursor-pointer">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>

              {formData.requiredLanguages.length > 0 && (
                <div className="space-y-2 pt-4 border-t">
                  <Label htmlFor="requiredLevel">권장 레벨</Label>
                  <Select
                    value={formData.requiredLevel}
                    onValueChange={(value) => setFormData({ ...formData, requiredLevel: value })}
                  >
                    <SelectTrigger id="requiredLevel" data-testid="select-required-level">
                      <SelectValue placeholder="레벨 선택 (선택사항)" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(LANGUAGE_LEVELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 flex gap-3">
              <Link href="/leader/dashboard" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  취소
                </Button>
              </Link>
              <Button
                type="submit"
                className="flex-1"
                disabled={createMutation.isPending}
                data-testid="button-create"
              >
                {createMutation.isPending ? "생성 중..." : "이벤트 만들기"}
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
