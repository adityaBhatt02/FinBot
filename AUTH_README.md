# Frontend Authentication System

This document explains how to use the authentication system implemented in the frontend.

## Features

- **User Type Support**: Regular users and human agents
- **Separate Authentication**: Different tables for users and agents
- **Role-based Access**: Agents get access to agent dashboard, users get chatbot access
- **Protected Routes**: Authentication required for certain pages
- **Automatic Redirects**: Users are redirected based on their type after login

## User Types

### 1. Regular Users (`user_type: "user"`)
- Access to chatbot functionality
- Dashboard and chat features
- Cannot access agent features

### 2. Human Agents (`user_type: "agent"`)
- Access to agent dashboard
- WebSocket escalation system
- Real-time chat with users
- Cannot access regular user features

## Authentication Flow

### Signup Process
1. User selects user type (user or agent)
2. Fills in email, name, and optional balance (for users)
3. System creates entry in appropriate table
4. User can then login

### Login Process
1. User enters email (password optional for demo)
2. System checks both user tables
3. Redirects based on user type:
   - **Users** → `/chat` (chatbot interface)
   - **Agents** → `/agent-dashboard` (agent dashboard)

## File Structure

```
frontend/src/
├── components/auth/
│   ├── SignupForm.tsx      # User registration form
│   ├── LoginForm.tsx       # User login form
│   └── ProtectedRoute.tsx  # Route protection component
├── context/
│   └── AuthContext.tsx     # Authentication state management
├── api/
│   └── auth.ts            # Authentication API calls
├── types/
│   └── auth.ts            # TypeScript interfaces
└── pages/
    ├── Auth.tsx           # Main authentication page
    └── AgentDashboard.tsx # Agent dashboard page
```

## Usage

### Starting the Frontend
```bash
cd frontend
npm install
npm run dev
```

### Accessing Authentication
- Navigate to `/auth` for login/signup
- Or click "Login" button in navbar

### Testing Different User Types

#### Test Regular User
1. Go to `/auth`
2. Select "Regular User"
3. Enter email: `alice@example.com`
4. Enter name: `Alice`
5. Set balance: `100.0`
6. Click "Sign Up"
7. Login with same email
8. Redirected to `/chat`

#### Test Human Agent
1. Go to `/auth`
2. Select "Human Agent"
3. Enter email: `john.smith@bank.com`
4. Enter name: `John Smith`
5. Click "Sign Up"
6. Login with same email
7. Redirected to `/agent-dashboard`

## API Endpoints

The frontend communicates with the backend on port 8000:

- `POST /register` - User registration
- `POST /login` - User login
- `GET /user/profile` - Get user profile

## WebSocket Integration

### For Agents
- Access WebSocket dashboard via `/agent-dashboard.html`
- Connect to escalation rooms
- Real-time chat with users

### For Users
- Chat with bot via regular chatbot interface
- Escalation requests handled by backend
- WebSocket connection when escalation is needed

## Security Features

- **Route Protection**: Unauthenticated users redirected to `/auth`
- **Role-based Access**: Agents cannot access user features and vice versa
- **Session Management**: User state stored in localStorage
- **Automatic Logout**: Logout clears all authentication data

## Configuration

### Backend URL
Update the API base URL in `src/api/auth.ts`:
```typescript
const API_BASE_URL = 'http://localhost:8000'; // Change as needed
```

### WebSocket URL
Update WebSocket URLs in agent dashboard:
```javascript
const wsUrl = `ws://localhost:8001/ws/escalation/${roomId}?user_type=agent&user_id=${agentId}`;
```

## Troubleshooting

### Common Issues

1. **Backend Connection Failed**
   - Ensure backend is running on port 8000
   - Check CORS settings

2. **WebSocket Connection Failed**
   - Ensure WebSocket server is running on port 8001
   - Check firewall settings

3. **Authentication Errors**
   - Clear localStorage and try again
   - Check browser console for error messages

### Debug Mode
Enable debug logging in browser console:
```javascript
localStorage.setItem('debug', 'true');
```

## Next Steps

1. **Integration with Chatbot**: Connect escalation logic to main chatbot
2. **User Chat Interface**: Create WebSocket interface for users during escalation
3. **Enhanced Security**: Add JWT tokens and proper password authentication
4. **Real-time Updates**: Add live status updates for agents and escalations


