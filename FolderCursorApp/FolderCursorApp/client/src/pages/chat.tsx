import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Search } from "lucide-react";
import type { ChatMessage, User as UserType } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { formatRelative } from "@/lib/dateUtils";
import { LANGUAGES } from "@/lib/constants";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Chat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useQuery<any[]>({
    queryKey: ["/api/chat/conversations"],
  });

  const { data: messages, refetch: refetchMessages } = useQuery<(ChatMessage & { sender: UserType; receiver: UserType })[]>({
    queryKey: ["/api/chat/messages", selectedUserId],
    enabled: !!selectedUserId,
  });

  const { data: allUsers } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("WebSocket connected");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_message") {
        queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] });
        if (selectedUserId === data.senderId || selectedUserId === data.receiverId) {
          refetchMessages();
        }
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [selectedUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", "/api/chat/messages", {
        receiverId: selectedUserId,
        content,
      });
    },
    onSuccess: () => {
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/chat/conversations"] });
      setMessageText("");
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

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim() && selectedUserId) {
      sendMessageMutation.mutate(messageText);
    }
  };

  const filteredUsers = allUsers?.filter((u) =>
    u.id !== user?.id &&
    (u.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     u.lastName?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Group users by role
  const leaders = filteredUsers?.filter((u) => u.role === 'leader') || [];
  const students = filteredUsers?.filter((u) => u.role === 'student') || [];

  const selectedUser = allUsers?.find((u) => u.id === selectedUserId);

  return (
    <div className="h-screen bg-background flex">
      <div className="w-80 border-r flex flex-col">
        <CardHeader className="border-b">
          <CardTitle>메시지</CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="사용자 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-users"
            />
          </div>
        </CardHeader>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-4">
            {leaders.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground px-3 mb-2">
                  리더 (멘토)
                </p>
                <div className="space-y-1">
                  {leaders.map((u) => (
                    <div
                      key={u.id}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover-elevate ${selectedUserId === u.id ? 'bg-accent' : ''}`}
                      onClick={() => setSelectedUserId(u.id)}
                      data-testid={`user-conversation-${u.id}`}
                    >
                      <Avatar>
                        <AvatarImage src={u.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">
                            {u.firstName} {u.lastName}
                          </p>
                          <Badge variant="default" className="text-xs">Leader</Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {u.spokenLanguages && (u.spokenLanguages as string[]).slice(0, 2).map((lang) => (
                            <Badge key={lang} variant="secondary" className="text-xs">
                              {LANGUAGES[lang as keyof typeof LANGUAGES]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {students.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground px-3 mb-2">
                  학생 (멘티)
                </p>
                <div className="space-y-1">
                  {students.map((u) => (
                    <div
                      key={u.id}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover-elevate ${selectedUserId === u.id ? 'bg-accent' : ''}`}
                      onClick={() => setSelectedUserId(u.id)}
                      data-testid={`user-conversation-${u.id}`}
                    >
                      <Avatar>
                        <AvatarImage src={u.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {u.firstName} {u.lastName}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {u.spokenLanguages && (u.spokenLanguages as string[]).slice(0, 2).map((lang) => (
                            <Badge key={lang} variant="secondary" className="text-xs">
                              {LANGUAGES[lang as keyof typeof LANGUAGES]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {leaders.length === 0 && students.length === 0 && (
              <p className="text-center text-muted-foreground p-4 text-sm">
                사용자가 없습니다
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <CardHeader className="border-b">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={selectedUser.profileImageUrl || undefined} />
                  <AvatarFallback>
                    {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                  {selectedUser.role === 'leader' && (
                    <Badge variant="secondary" className="text-xs">Leader</Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages && messages.length > 0 ? (
                  messages.map((message) => {
                    const isMe = message.senderId === user?.id;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        data-testid={`message-${message.id}`}
                      >
                        <div className={`max-w-[70%] ${isMe ? 'bg-primary text-primary-foreground' : 'bg-muted'} rounded-lg p-3`}>
                          <p className="break-words">{message.content}</p>
                          <p className={`text-xs mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                            {formatRelative(message.createdAt!)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-muted-foreground">
                    메시지가 없습니다. 첫 메시지를 보내보세요!
                  </p>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <form onSubmit={handleSendMessage} className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  data-testid="input-message"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!messageText.trim() || sendMessageMutation.isPending}
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">
              대화할 사용자를 선택하세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
