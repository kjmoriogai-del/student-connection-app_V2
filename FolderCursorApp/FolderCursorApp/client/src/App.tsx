import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Events from "@/pages/events";
import EventDetail from "@/pages/event-detail";
import Leaders from "@/pages/leaders";
import LeaderDetail from "@/pages/leader-detail";
import Community from "@/pages/community";
import PostDetail from "@/pages/post-detail";
import NowMatching from "@/pages/now-matching";
import Chat from "@/pages/chat";
import LeaderDashboard from "@/pages/leader-dashboard";
import LeaderCreateEvent from "@/pages/leader-create-event";
import LeaderEventManagement from "@/pages/leader-event-management";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/profile" component={Profile} />
          <Route path="/events" component={Events} />
          <Route path="/events/:id" component={EventDetail} />
          <Route path="/leaders" component={Leaders} />
          <Route path="/leaders/:id" component={LeaderDetail} />
          <Route path="/community" component={Community} />
          <Route path="/community/:id" component={PostDetail} />
          <Route path="/now-matching" component={NowMatching} />
          <Route path="/chat" component={Chat} />
          <Route path="/leader/dashboard" component={LeaderDashboard} />
          <Route path="/leader/create-event" component={LeaderCreateEvent} />
          <Route path="/leader/events/:id" component={LeaderEventManagement} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
