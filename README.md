# Insurance Claims Frontend Assignment

A React-based web application for managing insurance claims with full CRUD functionality, search, filtering, and sorting capabilities.

## ✅ Requirements Status

All requirements have been successfully implemented:

### Core Features
- ✅ **Claims List Page**: Complete table with all required fields (Claim ID, Status, Amount, Holder, Policy Number, Insured Item, Description, Incident Date, Processing Fee, Total Amount, Created At)
- ✅ **Create Claim Page**: Form with all required fields and validation
- ✅ **Search Functionality**: Search by claim ID, holder name, or policy number
- ✅ **Status Filtering**: Filter by all claim statuses (Submitted, Approved, Processed, Completed, Rejected)
- ✅ **CSS Framework**: Implemented with Tailwind CSS
- ✅ **React Framework**: Built with React 18 and TypeScript
- ✅ **Third-party Integration**: React Datepicker for date selection

### Advanced Features
- ✅ **Sorting**: All sorting options implemented (newest/oldest, amount ranges, processing fees, total amounts)
- ✅ **Form Validation**: Complete validation for all fields with error handling
- ✅ **Date Validation**: Incident date validation (6 months minimum, less than tomorrow)
- ✅ **Comprehensive Testing**: Full test suite with Jest and React Testing Library

### Optional Features (Bonus)
- ✅ **Policy Lookup**: API integration for policy number validation and holder name prefill
- ✅ **Routing**: React Router implementation for navigation
- ✅ **Admin Modal**: Welcome modal triggered by `admin=true` query parameter

## 🚀 How to Run the Application

### Prerequisites
- Node.js v16.x or higher
- npm

### Step-by-Step Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Nagham-Qarqamaz/insurance-claims-frontend-assignment.git
   cd insurance-claims-frontend-assignment
   ```

2. **Setup Backend Service**
   ```bash
   cd mock
   npm install
   npm run mock
   ```
   The mock API server will start on `http://localhost:8001`

3. **Setup Frontend Application**
   ```bash
   cd claims-app
   cp .env.example .env
   npm install
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

### Testing the Application

Run the complete test suite:
```bash
cd claims-app
npm test
```

### API Testing

You can test the API endpoints using the provided Postman collection `apis.postman_collection.json` or via curl:

```bash
curl -X GET http://localhost:8001/api/v1/claims
```

Sample API Response:
```json
[
  {
    "id": 1,
    "number": "CL-16219",
    "incidentDate": "2022-08-15",
    "createdAt": "2022-08-20",
    "amount": "464.00",
    "holder": "Lola Kiehn",
    "policyNumber": "TL-18592",
    "insuredItem": "Licensed Metal Shirt",
    "description": "Deserunt non vel tempora illo magni dicta tempora eos modi repellat cumque aut perferendis voluptatem.",
    "processingFee": "118.00",
    "status": "Submitted"
  }
]
```

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **Date Picker**: React Datepicker
- **Testing**: Jest, React Testing Library
- **Backend**: JSON Server (mock API)

## 📱 Features

- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Search**: Instant search with debounced input
- **Advanced Filtering**: Multi-criteria filtering and sorting
- **Form Validation**: Client-side validation with user-friendly error messages
- **Loading States**: Loading indicators for better UX
- **Error Handling**: Comprehensive error handling and user feedback

## 🧪 Test Coverage

The application includes comprehensive tests for:
- Components (UI and interaction testing)
- Custom hooks
- API queries
- Utility functions
- Page-level functionality

Run `npm test` to execute all tests.

## 📄 API Collection

Import the provided Postman collection `apis.postman_collection.json` for API testing.

Reference: https://learning.postman.com/docs/getting-started/importing-and-exporting-data/#importing-data-into-postman