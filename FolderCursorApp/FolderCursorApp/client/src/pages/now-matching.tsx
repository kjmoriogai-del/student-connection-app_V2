import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, MapPin, Clock, Globe, User } from "lucide-react";
import type { Event, User as UserType } from "@shared/schema";
import { LANGUAGES } from "@/lib/constants";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function NowMatching() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    language: "",
    duration: 60,
    radius: 1000,
  });
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapElement, setMapElement] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          toast({
            title: "위치 정보 오류",
            description: "위치 정보를 가져올 수 없습니다. 브라우저 설정을 확인해주세요.",
            variant: "destructive",
          });
        }
      );
    }
  }, []);

  useEffect(() => {
    if (currentLocation && mapElement && window.kakao && window.kakao.maps) {
      const container = mapElement;
      const options = {
        center: new window.kakao.maps.LatLng(currentLocation.lat, currentLocation.lng),
        level: 3,
      };
      const map = new window.kakao.maps.Map(container, options);

      const markerPosition = new window.kakao.maps.LatLng(currentLocation.lat, currentLocation.lng);
      const marker = new window.kakao.maps.Marker({
        position: markerPosition,
      });
      marker.setMap(map);

      const circle = new window.kakao.maps.Circle({
        center: markerPosition,
        radius: formData.radius,
        strokeWeight: 2,
        strokeColor: '#3b82f6',
        strokeOpacity: 0.8,
        strokeStyle: 'solid',
        fillColor: '#3b82f6',
        fillOpacity: 0.2,
      });
      circle.setMap(map);
    }
  }, [currentLocation, mapElement, formData.radius]);

  const { data: nearbyUsers } = useQuery<UserType[]>({
    queryKey: ["/api/instant-meetups/nearby", currentLocation],
    enabled: !!currentLocation,
  });

  const createMeetupMutation = useMutation({
    mutationFn: async (data: typeof formData & { latitude: number; longitude: number }) => {
      await apiRequest("POST", "/api/instant-meetups", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/instant-meetups/nearby"] });
      toast({
        title: "즉석 모임 생성 완료",
        description: "주변 사용자들에게 알림이 전송되었습니다.",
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

  const handleCreateMeetup = () => {
    if (!formData.language) {
      toast({
        title: "언어 선택 필요",
        description: "희망 언어를 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!currentLocation) {
      toast({
        title: "위치 정보 필요",
        description: "위치 정보를 확인할 수 없습니다.",
        variant: "destructive",
      });
      return;
    }

    createMeetupMutation.mutate({
      ...formData,
      latitude: currentLocation.lat,
      longitude: currentLocation.lng,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold font-heading flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            Now Matching!
          </h1>
          <p className="text-muted-foreground mt-2">
            지금 바로 근처에서 언어 교환을 시작하세요
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>즉석 모임 설정</CardTitle>
                <CardDescription>
                  원하는 조건을 선택하고 주변 친구를 찾아보세요
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>희망 언어</Label>
                  <Select
                    value={formData.language}
                    onValueChange={(value) => setFormData({ ...formData, language: value })}
                  >
                    <SelectTrigger data-testid="select-language">
                      <SelectValue placeholder="언어 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(LANGUAGES).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>모임 시간</Label>
                  <RadioGroup
                    value={formData.duration.toString()}
                    onValueChange={(value) => setFormData({ ...formData, duration: parseInt(value) })}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="30" id="duration-30" />
                      <Label htmlFor="duration-30" className="cursor-pointer">30분</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="60" id="duration-60" />
                      <Label htmlFor="duration-60" className="cursor-pointer">1시간</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="90" id="duration-90" />
                      <Label htmlFor="duration-90" className="cursor-pointer">1시간 이상</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>반경</Label>
                  <RadioGroup
                    value={formData.radius.toString()}
                    onValueChange={(value) => setFormData({ ...formData, radius: parseInt(value) })}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="500" id="radius-500" />
                      <Label htmlFor="radius-500" className="cursor-pointer">500m</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="1000" id="radius-1000" />
                      <Label htmlFor="radius-1000" className="cursor-pointer">1km</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="3000" id="radius-3000" />
                      <Label htmlFor="radius-3000" className="cursor-pointer">3km</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="5000" id="radius-5000" />
                      <Label htmlFor="radius-5000" className="cursor-pointer">3km 이상</Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button
                  className="w-full"
                  onClick={handleCreateMeetup}
                  disabled={!formData.language || !currentLocation || createMeetupMutation.isPending}
                  data-testid="button-start-matching"
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {createMeetupMutation.isPending ? "매칭 중..." : "매칭 시작하기"}
                </Button>
              </CardContent>
            </Card>

            {nearbyUsers && nearbyUsers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>근처 사용자</CardTitle>
                  <CardDescription>
                    현재 반경 내에서 활동 중인 사용자들
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {nearbyUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-3 rounded-lg border hover-elevate"
                      data-testid={`user-${user.id}`}
                    >
                      <Avatar>
                        <AvatarImage src={user.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold">
                          {user.firstName} {user.lastName}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {user.spokenLanguages && (user.spokenLanguages as string[]).slice(0, 2).map((lang) => (
                            <Badge key={lang} variant="secondary" className="text-xs">
                              {LANGUAGES[lang as keyof typeof LANGUAGES]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <Card className="lg:sticky lg:top-4 h-fit">
            <CardHeader>
              <CardTitle>내 위치</CardTitle>
              <CardDescription>
                파란색 원이 매칭 반경입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                ref={setMapElement}
                className="w-full h-96 rounded-lg bg-muted"
                data-testid="map-container"
              />
              {!currentLocation && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                  <p className="text-muted-foreground">위치 정보를 가져오는 중...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
