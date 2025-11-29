import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { eq, and, or, desc, sql, gte, lte } from "drizzle-orm";
import * as schema from "@shared/schema";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Map<string, WebSocket>();

  wss.on("connection", (ws: WebSocket, req: any) => {
    const userId = req.session?.user?.id;
    if (userId) {
      clients.set(userId, ws);
    }

    ws.on("close", () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  // Helper function to broadcast message
  function broadcastMessage(userId: string, message: any) {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  }

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.user?.id) {
      return res.status(401).send("Unauthorized");
    }
    next();
  };

  // Middleware to check leader role
  const requireLeader = async (req: any, res: any, next: any) => {
    if (!req.session?.user?.id) {
      return res.status(401).send("Unauthorized");
    }
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, req.session.user.id),
    });
    if (user?.role !== 'leader') {
      return res.status(403).send("Forbidden: Leader role required");
    }
    next();
  };

  // ==================== AUTH ROUTES ====================
  
  // Get current user
  app.get("/api/auth/user", requireAuth, async (req, res) => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, req.session.user.id),
      });
      res.json(user);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // ==================== USER ROUTES ====================
  
  // Update user profile
  app.patch("/api/profile", requireAuth, async (req, res) => {
    try {
      const updateData = req.body;
      const [updated] = await db
        .update(schema.users)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(schema.users.id, req.session.user.id))
        .returning();
      res.json(updated);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Get all users (for chat)
  app.get("/api/users", requireAuth, async (req, res) => {
    try {
      // Get all users except the current user
      const allUsers = await db.query.users.findMany();
      res.json(allUsers);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get user by ID
  app.get("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, req.params.id),
      });
      if (!user) {
        return res.status(404).send("User not found");
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get user's hosted events
  app.get("/api/users/:id/events", requireAuth, async (req, res) => {
    try {
      const events = await db.query.events.findMany({
        where: eq(schema.events.hostId, req.params.id),
        orderBy: [desc(schema.events.startDate)],
      });
      res.json(events);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get user feedback statistics
  app.get("/api/users/:id/feedback", requireAuth, async (req, res) => {
    try {
      const feedbacks = await db.query.eventFeedback.findMany({
        where: eq(schema.eventFeedback.leaderId, req.params.id),
      });
      
      if (feedbacks.length === 0) {
        return res.json({ averageRating: 0, totalReviews: 0 });
      }

      const avgLanguage = feedbacks.reduce((acc, f) => acc + f.languageLearningScore, 0) / feedbacks.length;
      const avgCultural = feedbacks.reduce((acc, f) => acc + f.culturalExchangeScore, 0) / feedbacks.length;
      const avgPreparation = feedbacks
        .filter(f => f.leaderPreparationScore)
        .reduce((acc, f) => acc + (f.leaderPreparationScore || 0), 0) / feedbacks.length;
      
      const averageRating = (avgLanguage + avgCultural + avgPreparation) / 3;

      res.json({
        averageRating: averageRating,
        totalReviews: feedbacks.length,
      });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get all leaders
  app.get("/api/leaders", requireAuth, async (req, res) => {
    try {
      const leaders = await db.query.users.findMany({
        where: eq(schema.users.role, 'leader'),
      });
      res.json(leaders);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // ==================== EVENT ROUTES ====================
  
  // Get all events
  app.get("/api/events", requireAuth, async (req, res) => {
    try {
      const events = await db.query.events.findMany({
        where: or(
          eq(schema.events.type, 'pair_week'),
          eq(schema.events.type, 'monthly')
        ),
        orderBy: [desc(schema.events.startDate)],
      });
      res.json(events);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get upcoming events
  app.get("/api/events/upcoming", requireAuth, async (req, res) => {
    try {
      const events = await db.query.events.findMany({
        where: and(
          gte(schema.events.startDate, new Date()),
          or(
            eq(schema.events.type, 'pair_week'),
            eq(schema.events.type, 'monthly')
          )
        ),
        orderBy: [schema.events.startDate],
        limit: 10,
      });
      res.json(events);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get event by ID
  app.get("/api/events/:id", requireAuth, async (req, res) => {
    try {
      const event = await db.query.events.findFirst({
        where: eq(schema.events.id, req.params.id),
      });
      if (!event) {
        return res.status(404).send("Event not found");
      }
      res.json(event);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get event participants
  app.get("/api/events/:id/participants", requireAuth, async (req, res) => {
    try {
      const participants = await db.query.eventParticipants.findMany({
        where: eq(schema.eventParticipants.eventId, req.params.id),
        with: {
          user: true,
        },
      });
      res.json(participants);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Join an event
  app.post("/api/events/:id/join", requireAuth, async (req, res) => {
    try {
      const eventId = req.params.id;
      const userId = req.session.user.id;

      // Check if already joined
      const existing = await db.query.eventParticipants.findFirst({
        where: and(
          eq(schema.eventParticipants.eventId, eventId),
          eq(schema.eventParticipants.userId, userId)
        ),
      });

      if (existing) {
        return res.status(400).send("Already joined this event");
      }

      // Get event details
      const event = await db.query.events.findFirst({
        where: eq(schema.events.id, eventId),
      });

      if (!event) {
        return res.status(404).send("Event not found");
      }

      // Get user details for language matching
      const user = await db.query.users.findFirst({
        where: eq(schema.users.id, userId),
      });

      if (!user) {
        return res.status(404).send("User not found");
      }

      // Check language requirements
      if (event.requiredLanguages && event.requiredLanguages.length > 0) {
        const userLearningLanguages = (user.learningLanguages as string[]) || [];
        const hasMatchingLanguage = event.requiredLanguages.some((lang) =>
          userLearningLanguages.includes(lang)
        );

        if (!hasMatchingLanguage) {
          return res.status(400).send(
            "Your learning languages do not match the event's required languages. Please update your profile."
          );
        }

        // Check level requirement if specified
        if (event.requiredLevel) {
          const levelOrder = { beginner: 1, intermediate: 2, advanced: 3 };
          const requiredLevelValue = levelOrder[event.requiredLevel as keyof typeof levelOrder];
          
          // Check if user has appropriate level for at least one matching language
          const userLanguageLevels = (user.languageLevels as Record<string, string>) || {};
          const hasAppropriateLevel = event.requiredLanguages.some((lang) => {
            if (!userLearningLanguages.includes(lang)) return false;
            const userLevel = userLanguageLevels[lang];
            if (!userLevel) return false;
            const userLevelValue = levelOrder[userLevel as keyof typeof levelOrder];
            return userLevelValue >= requiredLevelValue;
          });

          if (!hasAppropriateLevel) {
            return res.status(400).send(
              `This event requires at least ${event.requiredLevel} level. Please improve your language level or choose another event.`
            );
          }
        }
      }

      const [participant] = await db
        .insert(schema.eventParticipants)
        .values({
          eventId,
          userId,
          status: 'pending',
        })
        .returning();

      res.json(participant);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // ==================== COMMUNITY ROUTES ====================
  
  // Get all community posts
  app.get("/api/community/posts", requireAuth, async (req, res) => {
    try {
      const posts = await db.query.communityPosts.findMany({
        orderBy: [desc(schema.communityPosts.createdAt)],
        with: {
          author: true,
        },
      });
      res.json(posts);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get post by ID
  app.get("/api/community/posts/:id", requireAuth, async (req, res) => {
    try {
      const post = await db.query.communityPosts.findFirst({
        where: eq(schema.communityPosts.id, req.params.id),
        with: {
          author: true,
        },
      });
      if (!post) {
        return res.status(404).send("Post not found");
      }
      res.json(post);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Create a community post
  app.post("/api/community/posts", requireAuth, async (req, res) => {
    try {
      const { title, content, category } = req.body;
      const [post] = await db
        .insert(schema.communityPosts)
        .values({
          authorId: req.session.user.id,
          title,
          content,
          category: category || 'general',
        })
        .returning();
      res.json(post);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Get post comments
  app.get("/api/community/posts/:id/comments", requireAuth, async (req, res) => {
    try {
      const comments = await db.query.postComments.findMany({
        where: eq(schema.postComments.postId, req.params.id),
        orderBy: [schema.postComments.createdAt],
        with: {
          author: true,
        },
      });
      res.json(comments);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Add comment to post
  app.post("/api/community/posts/:id/comments", requireAuth, async (req, res) => {
    try {
      const { content } = req.body;
      const [comment] = await db
        .insert(schema.postComments)
        .values({
          postId: req.params.id,
          authorId: req.session.user.id,
          content,
        })
        .returning();
      res.json(comment);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Like/unlike a post
  app.post("/api/community/posts/:id/like", requireAuth, async (req, res) => {
    try {
      const postId = req.params.id;
      const userId = req.session.user.id;

      const existing = await db.query.postLikes.findFirst({
        where: and(
          eq(schema.postLikes.postId, postId),
          eq(schema.postLikes.userId, userId)
        ),
      });

      if (existing) {
        // Unlike
        await db
          .delete(schema.postLikes)
          .where(eq(schema.postLikes.id, existing.id));
        
        await db
          .update(schema.communityPosts)
          .set({ likes: sql`${schema.communityPosts.likes} - 1` })
          .where(eq(schema.communityPosts.id, postId));
      } else {
        // Like
        await db
          .insert(schema.postLikes)
          .values({ postId, userId });
        
        await db
          .update(schema.communityPosts)
          .set({ likes: sql`${schema.communityPosts.likes} + 1` })
          .where(eq(schema.communityPosts.id, postId));
      }

      res.json({ success: true });
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Check if user liked a post
  app.get("/api/community/posts/:id/like-status", requireAuth, async (req, res) => {
    try {
      const existing = await db.query.postLikes.findFirst({
        where: and(
          eq(schema.postLikes.postId, req.params.id),
          eq(schema.postLikes.userId, req.session.user.id)
        ),
      });
      res.json(!!existing);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // ==================== CHAT ROUTES ====================
  
  // Get conversations
  app.get("/api/chat/conversations", requireAuth, async (req, res) => {
    try {
      const userId = req.session.user.id;
      
      // Get all messages involving the user
      const messages = await db.query.chatMessages.findMany({
        where: or(
          eq(schema.chatMessages.senderId, userId),
          eq(schema.chatMessages.receiverId, userId)
        ),
        orderBy: [desc(schema.chatMessages.createdAt)],
      });

      // Get unique conversation partners
      const partners = new Set<string>();
      messages.forEach(msg => {
        if (msg.senderId !== userId) partners.add(msg.senderId);
        if (msg.receiverId !== userId) partners.add(msg.receiverId);
      });

      res.json(Array.from(partners));
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get messages with a specific user
  app.get("/api/chat/messages/:userId", requireAuth, async (req, res) => {
    try {
      const currentUserId = req.session.user.id;
      const otherUserId = req.params.userId;

      const messages = await db.query.chatMessages.findMany({
        where: or(
          and(
            eq(schema.chatMessages.senderId, currentUserId),
            eq(schema.chatMessages.receiverId, otherUserId)
          ),
          and(
            eq(schema.chatMessages.senderId, otherUserId),
            eq(schema.chatMessages.receiverId, currentUserId)
          )
        ),
        orderBy: [schema.chatMessages.createdAt],
        with: {
          sender: true,
          receiver: true,
        },
      });

      res.json(messages);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Send a message
  app.post("/api/chat/messages", requireAuth, async (req, res) => {
    try {
      const { receiverId, content } = req.body;
      const [message] = await db
        .insert(schema.chatMessages)
        .values({
          senderId: req.session.user.id,
          receiverId,
          content,
        })
        .returning();

      // Broadcast via WebSocket
      broadcastMessage(receiverId, {
        type: "new_message",
        senderId: req.session.user.id,
        receiverId,
        message,
      });

      res.json(message);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // ==================== LEADER ROUTES ====================
  
  // Get leader's events
  app.get("/api/leader/events", requireLeader, async (req, res) => {
    try {
      const events = await db.query.events.findMany({
        where: eq(schema.events.hostId, req.session.user.id),
        orderBy: [desc(schema.events.startDate)],
      });
      res.json(events);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get leader stats
  app.get("/api/leader/stats", requireLeader, async (req, res) => {
    try {
      const userId = req.session.user.id;
      
      const participants = await db.query.eventParticipants.findMany({
        with: {
          event: true,
        },
      });

      const myParticipants = participants.filter(p => p.event.hostId === userId);
      const totalParticipants = myParticipants.filter(p => p.status === 'approved').length;
      const pendingParticipants = myParticipants.filter(p => p.status === 'pending').length;

      const feedbacks = await db.query.eventFeedback.findMany({
        where: eq(schema.eventFeedback.leaderId, userId),
      });

      let averageRating = 0;
      if (feedbacks.length > 0) {
        const total = feedbacks.reduce((acc, f) => {
          return acc + (f.languageLearningScore + f.culturalExchangeScore + (f.leaderPreparationScore || 0)) / 3;
        }, 0);
        averageRating = total / feedbacks.length;
      }

      res.json({
        totalParticipants,
        pendingParticipants,
        averageRating,
        totalReviews: feedbacks.length,
      });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Create event
  app.post("/api/leader/events", requireLeader, async (req, res) => {
    try {
      const eventData = {
        ...req.body,
        hostId: req.session.user.id,
      };

      const [event] = await db
        .insert(schema.events)
        .values(eventData)
        .returning();

      res.json(event);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Get specific event for leader
  app.get("/api/leader/events/:id", requireLeader, async (req, res) => {
    try {
      const event = await db.query.events.findFirst({
        where: and(
          eq(schema.events.id, req.params.id),
          eq(schema.events.hostId, req.session.user.id)
        ),
      });

      if (!event) {
        return res.status(404).send("Event not found");
      }

      res.json(event);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Get event participants for leader
  app.get("/api/leader/events/:id/participants", requireLeader, async (req, res) => {
    try {
      const participants = await db.query.eventParticipants.findMany({
        where: eq(schema.eventParticipants.eventId, req.params.id),
        with: {
          user: true,
        },
      });
      res.json(participants);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Update participant status
  app.patch("/api/leader/events/:eventId/participants/:participantId", requireLeader, async (req, res) => {
    try {
      const { status } = req.body;
      const [updated] = await db
        .update(schema.eventParticipants)
        .set({ status })
        .where(eq(schema.eventParticipants.id, req.params.participantId))
        .returning();

      res.json(updated);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // ==================== INSTANT MEETUP ROUTES ====================
  
  // Create instant meetup
  app.post("/api/instant-meetups", requireAuth, async (req, res) => {
    try {
      const { language, duration, radius, latitude, longitude } = req.body;

      const [meetup] = await db
        .insert(schema.events)
        .values({
          title: `Instant Meetup - ${language}`,
          type: 'instant_meetup',
          hostId: req.session.user.id,
          startDate: new Date(),
          duration,
          radius,
          latitude,
          longitude,
          requiredLanguages: [language],
        })
        .returning();

      res.json(meetup);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Get nearby users (simplified - just return all users for now)
  app.get("/api/instant-meetups/nearby", requireAuth, async (req, res) => {
    try {
      const users = await db.query.users.findMany({
        where: eq(schema.users.role, 'student'),
        limit: 10,
      });
      res.json(users);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // ==================== FEEDBACK ROUTES ====================
  
  // Check if user can submit feedback for an event
  app.get("/api/events/:id/can-feedback", requireAuth, async (req, res) => {
    try {
      const eventId = req.params.id;
      const userId = req.session.user.id;

      // Check if user participated in the event
      const participation = await db.query.eventParticipants.findFirst({
        where: and(
          eq(schema.eventParticipants.eventId, eventId),
          eq(schema.eventParticipants.userId, userId),
          eq(schema.eventParticipants.status, 'approved')
        ),
        with: {
          event: true,
        },
      });

      if (!participation) {
        return res.json({ canFeedback: false, reason: "not_participant" });
      }

      // Check if event ended
      const eventEndTime = participation.event.endDate || participation.event.startDate;
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      if (eventEndTime > now) {
        return res.json({ canFeedback: false, reason: "event_not_ended" });
      }

      if (eventEndTime < twentyFourHoursAgo) {
        return res.json({ canFeedback: false, reason: "feedback_period_expired" });
      }

      // Check if already submitted feedback
      const existingFeedback = await db.query.eventFeedback.findFirst({
        where: and(
          eq(schema.eventFeedback.eventId, eventId),
          eq(schema.eventFeedback.reviewerId, userId)
        ),
      });

      if (existingFeedback) {
        return res.json({ canFeedback: false, reason: "already_submitted" });
      }

      res.json({ 
        canFeedback: true, 
        leaderId: participation.event.hostId 
      });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Submit feedback for an event
  app.post("/api/events/:id/feedback", requireAuth, async (req, res) => {
    try {
      const eventId = req.params.id;
      const userId = req.session.user.id;
      const { languageLearningScore, culturalExchangeScore, leaderPreparationScore, comment } = req.body;

      // Verify user can submit feedback
      const participation = await db.query.eventParticipants.findFirst({
        where: and(
          eq(schema.eventParticipants.eventId, eventId),
          eq(schema.eventParticipants.userId, userId),
          eq(schema.eventParticipants.status, 'approved')
        ),
        with: {
          event: true,
        },
      });

      if (!participation) {
        return res.status(403).send("You did not participate in this event");
      }

      const [feedback] = await db
        .insert(schema.eventFeedback)
        .values({
          eventId,
          reviewerId: userId,
          leaderId: participation.event.hostId,
          languageLearningScore,
          culturalExchangeScore,
          leaderPreparationScore,
          comment,
        })
        .returning();

      res.json(feedback);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // Get event feedback
  app.get("/api/events/:id/feedback", requireAuth, async (req, res) => {
    try {
      const feedbacks = await db.query.eventFeedback.findMany({
        where: eq(schema.eventFeedback.eventId, req.params.id),
        with: {
          reviewer: true,
        },
      });
      res.json(feedbacks);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  return httpServer;
}
