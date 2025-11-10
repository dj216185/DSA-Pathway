# DSA-Pathway Authentication Guide 🔐

## Overview

DSA-Pathway now includes user authentication and progress tracking. Users can create accounts, login, and automatically track their learning journey.

## Features

### 1. User Authentication
- **Sign Up**: Create a new account with username, email, and password
- **Login**: Authenticate with email and password
- **Session Management**: JWT-based authentication with 7-day token expiration
- **Auto-login**: Automatically logs in users if valid token exists

### 2. Progress Tracking
- **Visited Questions**: Automatically tracks all questions you view
- **Completion Status**: Mark questions as completed
- **Learning Statistics**: View total visited/completed questions and completion rate
- **Question History**: See recent questions with platform, difficulty, and date

### 3. User Dashboard
- View learning statistics with visual cards
- See recent question history
- Track completion rate
- Access from user menu in header

## Using the Platform

### First Time Users

1. **Access the Platform**: Open the application in your browser
2. **Click "Sign Up"**: On the login page
3. **Enter Details**:
   - Username (displayed in app)
   - Email (used for login)
   - Password (minimum 6 characters)
4. **Automatic Login**: After signup, you're automatically logged in

### Returning Users

1. **Open the Application**: If you have a valid token, you'll be logged in automatically
2. **Otherwise, Login**: Enter your email and password
3. **Stay Logged In**: Token remains valid for 7 days

### Tracking Your Progress

**Automatic Tracking:**
- When you view any question, it's automatically saved to your history
- Includes: question title, platform, difficulty, and timestamp

**Manual Actions:**
- Mark questions as completed (optional feature)
- View your progress dashboard from user menu

### User Menu

Click your avatar (with your initial) in the top-right corner to:
- **My Progress**: View detailed statistics and history
- **Logout**: Sign out of your account

## Technical Details

### Authentication Flow

```
1. User signs up/logs in
   ↓
2. Server generates JWT token
   ↓
3. Token stored in localStorage
   ↓
4. Token sent with all API requests
   ↓
5. Server validates token for protected routes
```

### Data Storage

- **Location**: `data/users.json`
- **Format**: JSON file-based storage
- **Data Stored**:
  - User credentials (hashed passwords)
  - Question visit history
  - Completion status
  - Account metadata

### Security Features

- **Password Hashing**: SHA-256 hashing (not plaintext)
- **JWT Tokens**: Secure token-based authentication
- **Token Expiration**: 7-day expiration for security
- **Protected Routes**: Backend validates tokens for user data access

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Authenticate user
- `GET /api/auth/verify` - Verify token validity

### User Progress
- `GET /api/user/progress` - Get user statistics
- `POST /api/user/visit-question` - Record question visit
- `POST /api/user/complete-question` - Mark question completed

All user endpoints require `Authorization: Bearer <token>` header.

## Environment Variables

Add to your `.env` file:

```env
JWT_SECRET=your-secret-key-change-in-production-use-random-string
```

**Important**: Change the JWT secret in production to a random, secure string!

## Frontend Components

### New Components
- **Login.jsx**: Login page with email/password
- **Signup.jsx**: Registration page
- **UserProgress.jsx**: Progress dashboard
- **AuthContext.jsx**: Global authentication state

### Updated Components
- **App.jsx**: Integrated authentication flow
- **Header.jsx**: User menu with avatar and logout
- **QuestionInput.jsx**: Tracks visited questions

## Troubleshooting

### "Token is missing" Error
- You're not logged in
- Login again to get a new token

### "Invalid or expired token" Error
- Your token has expired (7 days)
- Login again to refresh

### Progress Not Saving
- Ensure you're logged in
- Check network connection
- Verify backend is running

### Can't Create Account
- Email may already be registered
- Password must be at least 6 characters
- All fields are required

## Future Enhancements

Potential improvements:
- Database integration (PostgreSQL/MongoDB)
- Email verification
- Password reset functionality
- Social authentication (Google, GitHub)
- Advanced analytics and insights
- Study streaks and achievements
- Export progress data

## Development Notes

### Adding User Data to Requests

Frontend automatically adds token to requests via axios interceptor:

```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Backend Token Validation

Use `@token_required` decorator for protected routes:

```python
@app.route('/api/protected', methods=['GET'])
@token_required
def protected_route(user_data):
    # user_data contains validated user information
    return jsonify({"user_id": user_data['user_id']})
```

### Accessing User Data

```javascript
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, logout } = useAuth();
  
  return (
    <div>
      <p>Welcome, {user.username}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Security Best Practices

1. **Production Deployment**:
   - Use strong, random JWT secret
   - Use HTTPS only
   - Implement rate limiting
   - Add CSRF protection

2. **Password Security**:
   - Current: SHA-256 hashing
   - Recommended for production: bcrypt or Argon2
   - Never log or display passwords

3. **Token Management**:
   - Store tokens in localStorage (current)
   - Consider httpOnly cookies for enhanced security
   - Implement token refresh mechanism

4. **Database Migration**:
   - Current file-based storage is for development
   - Use proper database for production
   - Implement proper backups

---

**Built with ❤️ for DSA-Pathway**
