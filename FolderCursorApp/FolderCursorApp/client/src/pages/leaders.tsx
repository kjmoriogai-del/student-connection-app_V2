import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users } from "lucide-react";
import { Link } from "wouter";
import type { User as UserType } from "@shared/schema";
import { LANGUAGES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaders() {
  const { data: leaders, isLoading } = useQuery<UserType[]>({
    queryKey: ["/api/leaders"],
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold font-heading">리더 소개</h1>
          <p className="text-muted-foreground mt-2">
            다양한 언어와 문화를 나누는 리더들을 만나보세요
          </p>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
            {leaders.map((leader) => (
              <Link key={leader.id} href={`/leaders/${leader.id}`}>
                <Card className="hover-elevate cursor-pointer h-full" data-testid={`card-leader-${leader.id}`}>
                  <CardContent className="pt-6 text-center space-y-3">
                    <Avatar className="h-24 w-24 mx-auto">
                      <AvatarImage src={leader.profileImageUrl || undefined} />
                      <AvatarFallback className="text-2xl">
                        {leader.firstName?.[0]}{leader.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {leader.firstName} {leader.lastName}
                      </h3>
                      {leader.nationality && (
                        <p className="text-sm text-muted-foreground">{leader.nationality}</p>
                      )}
                    </div>
                    {leader.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {leader.bio}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1 justify-center pt-2">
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
              <p className="text-muted-foreground">등록된 리더가 없습니다</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
