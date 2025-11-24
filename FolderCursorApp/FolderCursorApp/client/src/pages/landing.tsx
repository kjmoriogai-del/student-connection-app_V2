import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Users, Calendar, MessageCircle, Star, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        
        <div className="container relative mx-auto px-4 py-16 md:py-24">
          <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-tight">
                Student Connection
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground">
                한국인 재학생과 외국인 유학생을 위한<br />
                언어 교환 & 문화 교류 플랫폼
              </p>
            </div>

            <p className="text-lg text-muted-foreground max-w-2xl">
              다양한 이벤트와 언어 교환을 통해 새로운 친구를 만나고,
              글로벌 네트워크를 형성하세요
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                size="lg"
                onClick={() => window.location.href = '/api/login'}
                className="text-lg px-8 py-6"
                data-testid="button-login"
              >
                <Globe className="mr-2 h-5 w-5" />
                시작하기
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-6xl mx-auto">
            <Card className="hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">다양한 이벤트</h3>
                <p className="text-muted-foreground">
                  주간 소규모 모임부터 월간 대규모 행사까지,
                  다양한 문화 교류 이벤트에 참여하세요
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">실시간 매칭</h3>
                <p className="text-muted-foreground">
                  지금 바로 근처에서 언어 교환을 원하는 친구를 찾아보세요.
                  즉석 모임 기능으로 빠른 만남이 가능합니다
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">커뮤니티</h3>
                <p className="text-muted-foreground">
                  언어 학습 자료를 공유하고, Q&A를 통해
                  서로 도우며 함께 성장하세요
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-20 max-w-3xl mx-auto bg-card rounded-xl p-8 md:p-12 border">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold">1,000+</div>
                <div className="text-sm text-muted-foreground">활동 중인 멤버</div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold">500+</div>
                <div className="text-sm text-muted-foreground">진행된 이벤트</div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold">95%</div>
                <div className="text-sm text-muted-foreground">만족도</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
