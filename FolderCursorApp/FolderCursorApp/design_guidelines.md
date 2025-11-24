# Design Guidelines: Student Connection Platform
## 한국인-유학생 언어 교환 및 이벤트 매칭 플랫폼

### Design Approach
**Reference-Based:** Drawing inspiration from Meetup (event discovery), Airbnb Experiences (visual event cards), and Discord (community/chat). The design should feel modern, energetic, and welcoming to college students while maintaining professionalism for educational context.

**Core Principles:**
- Social-first: Emphasize human connection through photos and profiles
- Clarity: Clear event information hierarchy
- Accessibility: International audience requires clear visual language
- Mobile-optimized: Students primarily use mobile devices

---

## Typography System

**Font Stack:**
- Primary: 'Inter' for UI elements, navigation, buttons
- Secondary: 'Noto Sans KR' for Korean text support
- Accent: 'Poppins' for headings and emphasis

**Type Scale:**
- Hero Headings: text-5xl md:text-6xl font-bold
- Section Headings: text-3xl md:text-4xl font-semibold
- Card Titles: text-xl font-semibold
- Body Text: text-base leading-relaxed
- Captions/Meta: text-sm text-gray-600
- Buttons: text-base font-medium

---

## Layout & Spacing System

**Container Strategy:**
- Full-width sections with max-w-7xl centered containers
- Content areas: max-w-6xl
- Reading content: max-w-4xl

**Spacing Primitives (Tailwind):**
- Micro spacing: 2, 3, 4 (gaps, padding within components)
- Standard spacing: 6, 8 (component margins, section padding mobile)
- Large spacing: 12, 16, 20 (section padding desktop, major separations)
- Extra large: 24, 32 (hero sections, major page divisions)

**Grid System:**
- Mobile: Single column (grid-cols-1)
- Tablet: 2 columns for cards (md:grid-cols-2)
- Desktop: 3-4 columns for event/leader cards (lg:grid-cols-3, xl:grid-cols-4)

---

## Page-Specific Layouts

### 1. Login/Landing Page
**Structure:**
- Split-screen design (50/50 on desktop)
- Left: Hero image showcasing diverse students interacting
- Right: Login card with social auth buttons (Google, Kakao, Naver)
- Mobile: Stacked, image at top (h-64), form below

**Login Card:**
- Centered vertically and horizontally
- max-w-md with generous padding (p-8)
- Social login buttons stacked vertically, full width
- Each button with provider icon + text

### 2. Home/Dashboard
**Hero Section:**
- Large banner carousel showcasing upcoming events (h-96 md:h-[500px])
- 3-5 promotional slides with event images
- Overlay with event title, date, CTA button with blurred background
- Navigation dots and arrows

**Leader Showcase:**
- Section heading + "View All Leaders" link
- 4-column grid of leader cards (responsive: 1→2→3→4)
- Each card: Circle profile photo (w-32 h-32), name, one-line bio, language badges
- Hover: Subtle lift effect, click navigates to detailed profile

**Quick Actions Bar:**
- Sticky horizontal scroll on mobile, flexbox on desktop
- "Now Matching!", "Browse Events", "Community Board", "My Profile" buttons
- Icon + text, prominent styling

### 3. Pair Week (Weekly Events)
**Layout:**
- Page header with week selector (prev/current/next week)
- List view with date separators
- Each event: Horizontal card with small thumbnail, title, time, location, capacity indicator
- "Join" button aligned right

### 4. Monthly Calendar
**Calendar Component:**
- Full-width calendar grid
- Event dots/chips on dates
- Click date: Shows day's events in sidebar/modal
- Mobile: Agenda list view with date headers

**Event Detail Modal:**
- Large event image at top
- Title, date/time, location (with map preview)
- Description, leader info, language requirements, participant count
- "Apply to Join" CTA button at bottom

### 5. "Now Matching!" Instant Meetup
**Creation Flow:**
- Modal/full-screen form on mobile
- Form sections: Language selection, Time limit (chips), Location radius (slider)
- Live map showing current location with radius overlay
- "Start Matching" button

**Active Matching View:**
- Split: Map on left (60%), nearby users list on right (40%)
- Map markers for nearby users who match criteria
- User cards: Photo, name, languages, distance away
- "Send Request" button per user

### 6. User Profile
**Layout:**
- Cover photo area (optional)
- Profile section: Large photo (w-40 h-40), name, role badge (Student/Leader)
- Language section: "Speaks" and "Learning" with level badges
- Stats: Events hosted/attended, rating (if leader)
- Edit profile button (own profile only)

**Language Settings Form:**
- Multi-select dropdowns for languages
- Level sliders for each selected language (Beginner/Intermediate/Advanced)
- Save button

### 7. Leader Dashboard
**Navigation:**
- Sidebar with sections: Events Management, Participants, Analytics
- Main content area

**Event Management:**
- Table view of events with quick actions (Edit, View, Cancel)
- "Create Event" button (prominent, top-right)
- Filter/sort controls

**Participant Management:**
- Tabs: Pending Applications, Approved, Rejected
- List with profile photo, name, language match score, Approve/Reject buttons

### 8. Community Board
**Layout:**
- Tabs: "Q&A", "Study Resources", "All Posts"
- Two-column: Post list (left 60%), Trending/Popular sidebar (right 40%)
- Create post floating action button (bottom-right mobile)

**Post Card:**
- User avatar + name, timestamp
- Post title (large, bold), preview text (2 lines)
- Tags, like count, comment count
- Interaction bar at bottom

**Post Detail:**
- Full post content
- Comment section below with nested replies
- Like button, share button, comment input

### 9. Chat Interface
**Layout:**
- Three-column: Conversations list (25%), active chat (50%), user info sidebar (25%)
- Mobile: Full-screen chat, back to list

**Conversation List:**
- Search bar at top
- List items: Avatar, name, last message preview, timestamp, unread badge
- Sticky "New Chat" button at top

**Chat Window:**
- Header: User name, language badges, video call icon
- Message area: Scrollable, sender on right, recipient on left
- Input: Text field + emoji picker + send button
- Typing indicator

---

## Component Library

### Buttons
- Primary: Rounded-lg, px-6 py-3, font-medium
- Secondary: Outline variant with border-2
- Text button: No background, underline on hover
- Icon button: Square/circle, padding equal all sides
- Floating Action Button: Fixed bottom-right, rounded-full, shadow-lg

### Cards
- Event Card: Rounded-xl, shadow-md, overflow-hidden
  - Image at top (aspect-[16/9])
  - Content padding: p-6
  - Title, metadata, description
  - Action buttons at bottom
- Profile Card: Rounded-lg, text-center
  - Avatar centered, content below
  - Compact padding: p-4

### Forms
- Input fields: Rounded-lg, border-2, px-4 py-3
- Dropdowns: Same styling as inputs, chevron icon
- Multi-select: Pill-style tags, removable
- Sliders: Modern thumb design, track with markers
- Form sections: Grouped with subtle background, rounded-lg, p-6

### Badges
- Language badges: Rounded-full, px-3 py-1, text-sm
- Level indicators: Circular progress or color-coded pills
- Role badges: Small, rounded, next to name
- Status indicators: Dot + text ("Online", "Busy")

### Navigation
- Top navbar: Fixed, backdrop-blur, shadow-sm
  - Logo left, nav links center, user menu right
  - Mobile: Hamburger menu
- Tab navigation: Underline active tab, smooth transition
- Breadcrumbs: For nested pages (Dashboard > Events > Edit)

### Modals
- Overlay: Semi-transparent backdrop
- Content: Centered, max-w-2xl, rounded-xl, shadow-2xl
- Header: Title + close button (X)
- Body: Scrollable if needed
- Footer: Action buttons right-aligned

### Maps
- Kakao Map embed: rounded-lg, shadow-md
- Markers: Custom icons for users/events
- Info window on marker click

---

## Images

**Hero Images:**
- Login page: Diverse group of students studying/chatting together, warm and inviting
- Event banners: High-quality photos of cultural activities, food, gatherings
- "Now Matching!" section: Map with location pins background

**Profile Photos:**
- Circular crops throughout
- Placeholder: Friendly avatar icons for users without photos

**Event Thumbnails:**
- Consistent aspect ratio: 16:9 or 4:3
- Overlay gradients for text readability

**Icon Usage:**
- Heroicons for UI elements
- Language flags (subtle, next to language names)
- Event type icons (meal, study, activity)

---

## Responsive Strategy

**Breakpoints:**
- Mobile: < 768px (single column, stacked layouts)
- Tablet: 768px - 1024px (2 columns, simplified navigation)
- Desktop: > 1024px (full multi-column layouts)

**Mobile Optimizations:**
- Bottom tab bar for main navigation
- Collapsible sections with accordions
- Full-width cards with horizontal scroll for compact lists
- Reduced padding: Scale down from desktop (py-20 → py-12)

---

## Accessibility

- Focus states: Visible ring on all interactive elements
- Alt text for all images
- ARIA labels for icon-only buttons
- Keyboard navigation support
- Sufficient contrast ratios (verified per WCAG AA)
- Form labels always visible (not just placeholders)