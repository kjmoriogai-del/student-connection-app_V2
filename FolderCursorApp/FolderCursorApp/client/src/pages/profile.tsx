import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Edit2, Save, X } from "lucide-react";
import { LANGUAGES, LANGUAGE_LEVELS } from "@/lib/constants";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    bio: user?.bio || "",
    nationality: user?.nationality || "",
    major: user?.major || "",
    spokenLanguages: (user?.spokenLanguages as string[]) || [],
    learningLanguages: (user?.learningLanguages as string[]) || [],
    languageLevels: (user?.languageLevels as Record<string, string>) || {},
  });

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("PATCH", "/api/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
      toast({
        title: "프로필 업데이트 완료",
        description: "프로필이 성공적으로 업데이트되었습니다.",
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

  const handleLanguageToggle = (type: 'spoken' | 'learning', language: string) => {
    const key = type === 'spoken' ? 'spokenLanguages' : 'learningLanguages';
    const current = formData[key];
    const newLanguages = current.includes(language)
      ? current.filter((l) => l !== language)
      : [...current, language];
    
    setFormData((prev) => ({ ...prev, [key]: newLanguages }));
  };

  const handleLevelChange = (language: string, level: string) => {
    setFormData((prev) => ({
      ...prev,
      languageLevels: { ...prev.languageLevels, [language]: level },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl md:text-4xl font-bold font-heading">내 프로필</h1>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} data-testid="button-edit-profile">
              <Edit2 className="mr-2 h-4 w-4" />
              수정하기
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => setIsEditing(false)} data-testid="button-cancel-edit">
              <X className="mr-2 h-4 w-4" />
              취소
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="text-2xl">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-muted-foreground">{user?.email}</p>
                <Badge className="mt-2" variant={user?.role === 'leader' ? 'default' : 'secondary'}>
                  {user?.role === 'leader' ? 'Leader' : 'Student'}
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bio">자기소개</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  disabled={!isEditing}
                  placeholder="간단한 자기소개를 작성해주세요"
                  rows={4}
                  data-testid="input-bio"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nationality">국적</Label>
                  <Input
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => setFormData((prev) => ({ ...prev, nationality: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="예: 한국, 미국, 중국"
                    data-testid="input-nationality"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="major">전공</Label>
                  <Input
                    id="major"
                    value={formData.major}
                    onChange={(e) => setFormData((prev) => ({ ...prev, major: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="예: 컴퓨터공학"
                    data-testid="input-major"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>구사 가능 언어</CardTitle>
              <CardDescription>자신있게 구사할 수 있는 언어를 선택하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {Object.entries(LANGUAGES).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      id={`spoken-${key}`}
                      checked={formData.spokenLanguages.includes(key)}
                      onCheckedChange={() => handleLanguageToggle('spoken', key)}
                      disabled={!isEditing}
                      data-testid={`checkbox-spoken-${key}`}
                    />
                    <Label htmlFor={`spoken-${key}`} className="cursor-pointer">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>학습 목표 언어</CardTitle>
              <CardDescription>배우고 싶은 언어를 선택하고 레벨을 설정하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {Object.entries(LANGUAGES).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-2">
                    <Checkbox
                      id={`learning-${key}`}
                      checked={formData.learningLanguages.includes(key)}
                      onCheckedChange={() => handleLanguageToggle('learning', key)}
                      disabled={!isEditing}
                      data-testid={`checkbox-learning-${key}`}
                    />
                    <Label htmlFor={`learning-${key}`} className="cursor-pointer">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>

              {formData.learningLanguages.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <Label>각 언어별 현재 레벨</Label>
                  {formData.learningLanguages.map((lang) => (
                    <div key={lang} className="flex items-center gap-4">
                      <span className="w-24 text-sm font-medium">
                        {LANGUAGES[lang as keyof typeof LANGUAGES]}
                      </span>
                      <Select
                        value={formData.languageLevels[lang] || ''}
                        onValueChange={(value) => handleLevelChange(lang, value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger data-testid={`select-level-${lang}`}>
                          <SelectValue placeholder="레벨 선택" />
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
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {isEditing && (
            <Card>
              <CardContent className="pt-6">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-profile"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {updateMutation.isPending ? "저장 중..." : "저장하기"}
                </Button>
              </CardContent>
            </Card>
          )}
        </form>
      </div>
    </div>
  );
}
