import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Star, MapPin, GraduationCap, Globe, ArrowLeft, Calendar } from "lucide-react";
import { Link } from "wouter";
import type { User as UserType, Event } from "@shared/schema";
import { LANGUAGES, LANGUAGE_LEVELS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dateUtils";

export default function LeaderDetail() {
  const { id } = useParams();

  const { data: leader, isLoading } = useQuery<UserType>({
    queryKey: ["/api/users", id],
  });

  const { data: hostedEvents } = useQuery<Event[]>({
    queryKey: ["/api/users", id, "events"],
    enabled: !!id,
  });

  const { data: feedback } = useQuery<any>({
    queryKey: ["/api/users", id, "feedback"],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-48 w-full rounded-lg mb-6" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!leader) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">리더 정보를 찾을 수 없습니다</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const avgRating = feedback?.averageRating || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Link href="/leaders">
          <Button variant="ghost" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            뒤로가기
          </Button>
        </Link>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <Avatar className="h-32 w-32">
                <AvatarImage src={leader.profileImageUrl || undefined} />
                <AvatarFallback className="text-4xl">
                  {leader.firstName?.[0]}{leader.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-3xl font-bold font-heading">
                      {leader.firstName} {leader.lastName}
                    </h1>
                    <Badge>Leader</Badge>
                  </div>
                  {avgRating > 0 && (
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{avgRating.toFixed(1)}</span>
                      <span className="text-muted-foreground">
                        ({feedback?.totalReviews || 0} 리뷰)
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {leader.nationality && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {leader.nationality}
                    </div>
                  )}
                  {leader.major && (
                    <div className="flex items-center gap-1">
                      <GraduationCap className="h-4 w-4" />
                      {leader.major}
                    </div>
                  )}
                </div>

                {leader.bio && (
                  <p className="text-muted-foreground">{leader.bio}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {leader.spokenLanguages && (leader.spokenLanguages as string[]).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                구사 가능 언어
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(leader.spokenLanguages as string[]).map((lang) => (
                  <Badge key={lang} variant="secondary">
                    {LANGUAGES[lang as keyof typeof LANGUAGES]}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {hostedEvents && hostedEvents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>진행한 이벤트</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {hostedEvents.slice(0, 5).map((event) => (
                  <Link key={event.id} href={`/events/${event.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover-elevate cursor-pointer border">
                      <Calendar className="h-5 w-5 text-primary" />
                      <div className="flex-1">
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(event.startDate)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
