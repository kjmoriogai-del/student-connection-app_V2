import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Plus } from "lucide-react";
import { Link } from "wouter";
import type { Event } from "@shared/schema";
import { formatDate } from "@/lib/dateUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

export default function Events() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const filteredEvents = events?.filter((event) => {
    if (activeTab === "all") return true;
    if (activeTab === "pair_week") return event.type === "pair_week";
    if (activeTab === "monthly") return event.type === "monthly";
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold font-heading">이벤트</h1>
            <p className="text-muted-foreground mt-2">
              다양한 언어 교환 및 문화 교류 이벤트에 참여하세요
            </p>
          </div>
          {user?.role === 'leader' && (
            <Link href="/leader/create-event">
              <Button data-testid="button-create-event">
                <Plus className="mr-2 h-4 w-4" />
                이벤트 만들기
              </Button>
            </Link>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList data-testid="tabs-event-filter">
            <TabsTrigger value="all">전체</TabsTrigger>
            <TabsTrigger value="pair_week">Pair Week</TabsTrigger>
            <TabsTrigger value="monthly">월간 이벤트</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i}>
                    <Skeleton className="h-48 w-full rounded-t-lg" />
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2 mt-2" />
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : filteredEvents && filteredEvents.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
                  <Link key={event.id} href={`/events/${event.id}`}>
                    <Card className="hover-elevate cursor-pointer h-full" data-testid={`card-event-${event.id}`}>
                      <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-lg flex items-center justify-center">
                        <Calendar className="h-12 w-12 text-primary" />
                      </div>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="line-clamp-2">{event.title}</CardTitle>
                          <Badge variant={event.type === 'pair_week' ? 'secondary' : 'default'}>
                            {event.type === 'pair_week' ? 'Pair Week' : '월간'}
                          </Badge>
                        </div>
                        <CardDescription className="space-y-2">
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
                          {event.maxParticipants && (
                            <div className="flex items-center gap-1 text-sm">
                              <Users className="h-3.5 w-3.5" />
                              최대 {event.maxParticipants}명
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
                  <p className="text-muted-foreground">
                    {activeTab === "all" ? "등록된 이벤트가 없습니다" : "해당하는 이벤트가 없습니다"}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
