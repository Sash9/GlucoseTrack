# Glucose Tracker API

This API connects the Python glucose monitoring script (`glucose_test.py`) with a Node.js server and PostgreSQL database.

## Setup

1. **Environment Variables**: Create a `.env` file in the backend directory with:
   ```
   PGHOST=your-neon-host.neon.tech
   PGDATABASE=your-database-name
   PGUSER=your-username
   PGPASSWORD=your-password
   PORT=3000
   NODE_ENV=development
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start the Server**:
   ```bash
   node server.js
   ```

## API Endpoints

### Glucose Data Management

#### GET `/api/glucose`
- **Description**: Get all glucose readings with pagination
- **Query Parameters**:
  - `limit` (optional): Number of records to return (default: 100)
  - `offset` (optional): Number of records to skip (default: 0)
- **Response**: `{ success: true, data: [...], count: number }`

#### GET `/api/glucose/latest`
- **Description**: Get the most recent glucose reading
- **Response**: `{ success: true, data: {...} }`

#### GET `/api/glucose/range`
- **Description**: Get glucose readings within a date range
- **Query Parameters**:
  - `start_date` (required): Start date in ISO format
  - `end_date` (required): End date in ISO format
- **Response**: `{ success: true, data: [...], count: number }`

#### POST `/api/glucose`
- **Description**: Insert a single glucose reading
- **Body**: `{ value: number, trend_description: string, timestamp?: string }`
- **Response**: `{ success: true, data: {...} }`

#### POST `/api/glucose/batch`
- **Description**: Insert multiple glucose readings
- **Body**: `[{ value: number, trend_description: string, timestamp?: string }, ...]`
- **Response**: `{ success: true, message: string, data: [...], count: number }`

#### DELETE `/api/glucose/:id`
- **Description**: Delete a specific glucose reading by ID
- **Response**: `{ success: true, message: string }`

### Legacy Endpoints (for backward compatibility)

#### POST `/insert-glucose`
- **Description**: Legacy endpoint for single glucose reading
- **Body**: `{ value: number, trend_description: string }`

#### POST `/insert-24h-glucose`
- **Description**: Legacy endpoint for batch glucose readings (used by glucose_test.py)
- **Body**: `[{ value: number, trend_description: string, timestamp: string }, ...]`

### Health Check

#### GET `/api/health`
- **Description**: Check if the API is running
- **Response**: `{ success: true, message: string, timestamp: string }`

## Python Integration

The `glucose_test.py` script is already configured to send data to the `/insert-24h-glucose` endpoint. It:

1. Fetches 24 hours of glucose readings from Dexcom
2. Formats the data with timestamps
3. Sends all readings in a single POST request to `http://localhost:3000/insert-24h-glucose`

## Database Schema

```sql
CREATE TABLE glucose_readings (
    id SERIAL PRIMARY KEY,
    value INTEGER NOT NULL,
    trend_description TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Error Handling

All endpoints return consistent JSON responses:
- **Success**: `{ success: true, data: ..., message?: string }`
- **Error**: `{ success: false, error: string }`

## Testing the API

1. **Health Check**:
   ```bash
   curl http://localhost:3000/api/health
   ```

2. **Insert Single Reading**:
   ```bash
   curl -X POST http://localhost:3000/api/glucose \
     -H "Content-Type: application/json" \
     -d '{"value": 120, "trend_description": "Stable"}'
   ```

3. **Get All Readings**:
   ```bash
   curl http://localhost:3000/api/glucose
   ```

4. **Run Python Script**:
   ```bash
   cd background
   python glucose_test.py
   ``` 


   function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900">GlucoseTrack</h1>
              </div>
            </div>
            <nav className="flex space-x-8">
              <a href="/" className="text-gray-900 hover:text-gray-500 px-3 py-2 rounded-md text-sm font-medium">
                Dashboard
              </a>
              <a href="/recommendations" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Food Recommendations
              </a>
            </nav>
          </div>
        </div>
      </header>
      
      <main className="w-full py-6 px-4 sm:px-6 lg:px-8">
        <div className="w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Glucose Dashboard</h1>
            <p className="text-gray-600">Monitor your glucose levels and view forecasts</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Glucose Stats Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">G</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Current Glucose</dt>
                      <dd className="text-lg font-medium text-gray-900">120 mg/dL</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    Food Recommendations
                  </button>
                  <button className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
                    Log Glucose Reading
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Forecast Section */}
          <div className="mt-8">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Glucose Forecast</h3>
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-gray-600">Forecast data will be displayed here once components are installed.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}