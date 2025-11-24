import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, MapPin, Users, MessageSquare, Sparkles, LogOut } from "lucide-react";
import { Link } from "wouter";
import type { Event, User as UserType } from "@shared/schema";
import { LANGUAGES } from "@/lib/constants";
import { formatDate } from "@/lib/dateUtils";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user } = useAuth();

  const { data: upcomingEvents, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events/upcoming"],
  });

  const { data: leaders, isLoading: leadersLoading } = useQuery<UserType[]>({
    queryKey: ["/api/leaders"],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <a className="text-2xl font-bold font-heading" data-testid="link-home">
              Student Connection
            </a>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/profile">
              <a data-testid="link-profile">
                <Avatar className="h-10 w-10 hover-elevate cursor-pointer">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
              </a>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-12">
        <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-8 md:p-12">
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold font-heading mb-4">
              안녕하세요, {user?.firstName || '환영합니다'}!
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              오늘은 어떤 활동을 하고 싶으신가요?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/events">
                <Button size="lg" data-testid="button-browse-events">
                  <Calendar className="mr-2 h-5 w-5" />
                  이벤트 둘러보기
                </Button>
              </Link>
              <Link href="/now-matching">
                <Button size="lg" variant="outline" data-testid="button-now-matching">
                  <Sparkles className="mr-2 h-5 w-5" />
                  즉석 매칭
                </Button>
              </Link>
              <Link href="/community">
                <Button size="lg" variant="outline" data-testid="button-community">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  커뮤니티
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold font-heading">다가오는 이벤트</h2>
            <Link href="/events">
              <Button variant="ghost" data-testid="link-view-all-events">
                전체보기 →
              </Button>
            </Link>
          </div>

          {eventsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <Skeleton className="h-48 w-full rounded-t-lg" />
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2 mt-2" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : upcomingEvents && upcomingEvents.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.slice(0, 6).map((event) => (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <Card className="hover-elevate cursor-pointer h-full" data-testid={`card-event-${event.id}`}>
                    <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-lg flex items-center justify-center">
                      <Calendar className="h-12 w-12 text-primary" />
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                        {event.type === 'pair_week' && (
                          <Badge variant="secondary">Pair Week</Badge>
                        )}
                      </div>
                      <CardDescription className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(event.startDate)}
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="h-3.5 w-3.5" />
                            {event.location}
                          </div>
                        )}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">아직 등록된 이벤트가 없습니다</p>
              </CardContent>
            </Card>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold font-heading">리더 소개</h2>
            <Link href="/leaders">
              <Button variant="ghost" data-testid="link-view-all-leaders">
                전체보기 →
              </Button>
            </Link>
          </div>

          {leadersLoading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i}>
                  <CardContent className="pt-6 text-center">
                    <Skeleton className="h-24 w-24 rounded-full mx-auto" />
                    <Skeleton className="h-5 w-3/4 mx-auto mt-4" />
                    <Skeleton className="h-4 w-full mt-2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : leaders && leaders.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {leaders.slice(0, 8).map((leader) => (
                <Link key={leader.id} href={`/leaders/${leader.id}`}>
                  <Card className="hover-elevate cursor-pointer" data-testid={`card-leader-${leader.id}`}>
                    <CardContent className="pt-6 text-center space-y-3">
                      <Avatar className="h-24 w-24 mx-auto">
                        <AvatarImage src={leader.profileImageUrl || undefined} />
                        <AvatarFallback className="text-2xl">
                          {leader.firstName?.[0]}{leader.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">
                          {leader.firstName} {leader.lastName}
                        </h3>
                        {leader.bio && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {leader.bio}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {leader.spokenLanguages && (leader.spokenLanguages as string[]).slice(0, 3).map((lang) => (
                          <Badge key={lang} variant="secondary" className="text-xs">
                            {LANGUAGES[lang as keyof typeof LANGUAGES]}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">리더 정보가 없습니다</p>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
