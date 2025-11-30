# Financial Playground - AI-Powered Financial Analysis

## Overview
The Financial Playground is a new feature that allows users to interact with their financial data using Google's Gemini AI. Users can ask questions about their finances and receive personalized, AI-generated advice based on their actual transaction history and financial context.

## Features

### 🎯 **User Profile Display**
- Shows current balance and user information
- Real-time financial status overview

### 💰 **Financial Context Configuration**
- **Monthly Salary**: Set your monthly income
- **Loan Amount**: Current outstanding loan balance
- **Loan Interest Rate**: Annual interest rate on loans
- **Savings Goal**: Target savings amount
- **Monthly Expenses**: Expected monthly spending

### 🤖 **AI-Powered Financial Advisor**
- Ask questions about your finances
- Get personalized advice based on your data
- Receive actionable recommendations
- Understand spending patterns and trends

### 📊 **Transaction Analysis**
- View recent transactions (last 10)
- Categorized spending breakdown
- Income vs. expense tracking
- 30-day expense calculation

### 📈 **Quick Financial Stats**
- Real-time expense calculations
- Category-based spending analysis
- Transaction count and patterns

## How to Use

### 1. **Access the Playground**
- Navigate to `/playground` in your browser
- Only available to regular users (not human agents)

### 2. **Configure Financial Context**
- Fill in your financial details in the left sidebar
- These values help Gemini provide more accurate advice
- Update values as your situation changes

### 3. **Ask Financial Questions**
- Type your question in the text area
- Examples:
  - "How can I save more money?"
  - "What's my spending pattern?"
  - "Should I pay off my loan early?"
  - "How can I reduce my monthly expenses?"

### 4. **Get AI Responses**
- Gemini analyzes your:
  - Transaction history
  - Current balance
  - Financial context settings
  - Spending patterns
- Provides personalized, actionable advice

## Technical Details

### Frontend
- **Location**: `frontend/src/pages/Playground.tsx`
- **Navigation**: Added to Navbar with Play icon
- **Routing**: Protected route at `/playground`
- **Styling**: Tailwind CSS with responsive design

### Backend
- **API Router**: `backend/api/playground.py`
- **Endpoint**: `POST /api/playground/gemini`
- **Health Check**: `GET /api/playground/health`
- **Integration**: Added to main FastAPI app

### Data Flow
1. User enters question and financial context
2. Frontend sends data to `/api/playground/gemini`
3. Backend processes financial data and builds context
4. Gemini API generates personalized response
5. Response displayed to user with context summary

## API Endpoints

### POST `/api/playground/gemini`
**Request Body:**
```json
{
  "user_query": "How can I save more money?",
  "user_profile": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "balance": 1500.00,
    "user_type": "user"
  },
  "financial_context": {
    "salary": 5000.00,
    "loan_amount": 25000.00,
    "loan_interest": 5.5,
    "savings_goal": 10000.00,
    "monthly_expenses": 2000.00
  },
  "transactions": [...],
  "current_balance": 1500.00
}
```

**Response:**
```json
{
  "success": true,
  "response": "Based on your financial situation...",
  "context_used": {...}
}
```

### GET `/api/playground/health`
**Response:**
```json
{
  "status": "healthy",
  "gemini_configured": true,
  "service": "playground"
}
```

## Security & Privacy

- **Protected Route**: Only authenticated users can access
- **User Isolation**: Users can only see their own data
- **Data Validation**: Input sanitization and validation
- **API Key Protection**: Gemini API key stored in environment variables

## Dependencies

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- React Toastify for notifications

### Backend
- FastAPI with Pydantic models
- Google Generative AI (Gemini)
- SQLAlchemy for database operations
- Environment variable configuration

## Environment Variables

```bash
# Required for Gemini AI functionality
GEMINI_API_KEY=your_gemini_api_key_here
```

## Future Enhancements

- **Financial Goals Tracking**: Set and monitor progress
- **Budget Planning**: AI-assisted budget creation
- **Investment Advice**: Portfolio analysis and recommendations
- **Expense Forecasting**: Predict future spending patterns
- **Financial Health Score**: Overall financial wellness metric
- **Export Reports**: Download financial insights as PDF/CSV

## Troubleshooting

### Common Issues

1. **"Gemini API not configured"**
   - Check if `GEMINI_API_KEY` is set in environment
   - Verify API key is valid and has proper permissions

2. **"Failed to load user data"**
   - Ensure user is authenticated
   - Check if user profile exists in database
   - Verify transaction data is available

3. **"AI response generation failed"**
   - Check network connectivity
   - Verify Gemini API service status
   - Check server logs for detailed error messages

### Debug Endpoints

- **Routes**: `GET /debug/routes` - List all available endpoints
- **Health**: `GET /api/playground/health` - Check playground service status

## Contributing

When adding new features to the playground:

1. **Frontend**: Add new components to `Playground.tsx`
2. **Backend**: Extend `playground.py` with new endpoints
3. **Types**: Update TypeScript interfaces as needed
4. **Styling**: Use consistent Tailwind CSS classes
5. **Testing**: Test with various financial scenarios

## Support

For issues or questions about the Financial Playground:
- Check server logs for error details
- Verify environment variable configuration
- Test API endpoints individually
- Review transaction data integrity
