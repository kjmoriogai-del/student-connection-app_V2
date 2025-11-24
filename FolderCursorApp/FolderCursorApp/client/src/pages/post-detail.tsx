import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageSquare, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { CommunityPost, PostComment, User as UserType } from "@shared/schema";
import { POST_CATEGORIES } from "@/lib/constants";
import { formatRelative } from "@/lib/dateUtils";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");

  const { data: post, isLoading: postLoading } = useQuery<CommunityPost & { author: UserType }>({
    queryKey: ["/api/community/posts", id],
  });

  const { data: comments } = useQuery<(PostComment & { author: UserType })[]>({
    queryKey: ["/api/community/posts", id, "comments"],
    enabled: !!id,
  });

  const { data: hasLiked } = useQuery<boolean>({
    queryKey: ["/api/community/posts", id, "like-status"],
    enabled: !!id,
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/community/posts/${id}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id, "like-status"] });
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

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/community/posts/${id}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id, "comments"] });
      setCommentText("");
      toast({
        title: "댓글 작성 완료",
        description: "댓글이 성공적으로 작성되었습니다.",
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

  if (postLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">게시글을 찾을 수 없습니다</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Link href="/community">
          <Button variant="ghost" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            뒤로가기
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {POST_CATEGORIES[post.category as keyof typeof POST_CATEGORIES]}
                </Badge>
              </div>
              <CardTitle className="text-3xl">{post.title}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={post.author?.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {post.author?.firstName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span>{post.author?.firstName} {post.author?.lastName}</span>
                </div>
                <span>{formatRelative(post.createdAt!)}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="whitespace-pre-wrap text-lg">{post.content}</p>

            <div className="flex items-center gap-4 pt-4 border-t">
              <Button
                variant={hasLiked ? "default" : "outline"}
                size="sm"
                onClick={() => likeMutation.mutate()}
                disabled={likeMutation.isPending}
                data-testid="button-like-post"
              >
                <Heart className={`mr-2 h-4 w-4 ${hasLiked ? 'fill-current' : ''}`} />
                좋아요 {post.likes || 0}
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageSquare className="h-4 w-4" />
                댓글 {comments?.length || 0}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>댓글 {comments?.length || 0}개</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Textarea
                placeholder="댓글을 작성하세요..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
                data-testid="textarea-comment"
              />
              <Button
                onClick={() => commentMutation.mutate(commentText)}
                disabled={!commentText.trim() || commentMutation.isPending}
                data-testid="button-submit-comment"
              >
                {commentMutation.isPending ? "작성 중..." : "댓글 작성"}
              </Button>
            </div>

            {comments && comments.length > 0 ? (
              <div className="space-y-4 pt-4 border-t">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3" data-testid={`comment-${comment.id}`}>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={comment.author?.profileImageUrl || undefined} />
                      <AvatarFallback>
                        {comment.author?.firstName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {comment.author?.firstName} {comment.author?.lastName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatRelative(comment.createdAt!)}
                        </span>
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                첫 댓글을 작성해보세요!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
