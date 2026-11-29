# Database Design Specification: Urban Air Quality Assistant

## 1. Overview & Database Choice
- **Database Engine**: MongoDB only (hosted on MongoDB Atlas, database name: `airc_pro`).
- **Object Data Modeling (ODM)**: Mongoose (v9.x).
- **Prohibited Technologies**: Relational databases (PostgreSQL, MySQL), Firebase Realtime, and flat files are strictly disallowed.

---

## 2. Logical Collection Schemas

### 1. `Users` Collection
Stores user credentials and profile state when authentication is active.
```javascript
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatarUrl: { type: String, default: null },
  defaultCity: { type: String, default: 'Delhi' },
  savedLocations: [{
    city: { type: String, required: true },
    country: { type: String, default: 'India' },
    coordinates: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true }
    },
    addedAt: { type: Date, default: Date.now }
  }],
  lastLogin: { type: Date, default: null }
}, { timestamps: true });
```

---

### 2. `UserPreferences` Collection
Stores personal preferences, theme configurations, and unit systems.
```javascript
const UserPreferencesSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, index: true },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
  units: {
    temperature: { type: String, enum: ['C', 'F'], default: 'C' },
    windSpeed: { type: String, enum: ['km/h', 'm/s'], default: 'km/h' },
    pollutant: { type: String, enum: ['µg/m³', 'ppm'], default: 'µg/m³' }
  },
  notifications: {
    emailAlertsEnabled: { type: Boolean, default: false },
    inAppAlertsEnabled: { type: Boolean, default: true },
    aqiThreshold: { type: Number, default: 150 } // Trigger alert when AQI exceeds this
  }
}, { timestamps: true });
```

---

### 3. `AQIRecords` Collection
Persistent time-series collection storing verified environmental snapshots.
```javascript
const AQIRecordSchema = new mongoose.Schema({
  city: { type: String, required: true, index: true },
  country: { type: String, default: 'India' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  stationId: { type: String, default: null, index: true },
  stationName: { type: String, default: null },
  aqi: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', 'Very Unhealthy', 'Hazardous'], 
    required: true 
  },
  dominantPollutant: { type: String, required: true },
  pollutants: {
    pm25: { value: { type: Number, default: null }, unit: { type: String, default: 'µg/m³' } },
    pm10: { value: { type: Number, default: null }, unit: { type: String, default: 'µg/m³' } },
    no2:  { value: { type: Number, default: null }, unit: { type: String, default: 'µg/m³' } },
    so2:  { value: { type: Number, default: null }, unit: { type: String, default: 'µg/m³' } },
    co:   { value: { type: Number, default: null }, unit: { type: String, default: 'mg/m³' } },
    o3:   { value: { type: Number, default: null }, unit: { type: String, default: 'µg/m³' } }
  },
  source: { type: String, required: true },
  measuredAt: { type: Date, required: true, index: true },
  retrievedAt: { type: Date, default: Date.now },
  isStale: { type: Boolean, default: false }
}, { timestamps: true });

// Compound index for rapid historical queries
AQIRecordSchema.index({ city: 1, measuredAt: -1 });
// Geospatial index for geographic proximity queries
AQIRecordSchema.index({ location: '2dsphere' });
```

---

### 4. `MonitoringStations` Collection
Registry of physical monitoring stations with geospatial metadata.
```javascript
const MonitoringStationSchema = new mongoose.Schema({
  stationId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  city: { type: String, required: true, index: true },
  agency: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  active: { type: Boolean, default: true },
  lastAqi: { type: Number, default: null },
  lastCategory: { type: String, default: null },
  lastMeasuredAt: { type: Date, default: null }
}, { timestamps: true });

MonitoringStationSchema.index({ location: '2dsphere' });
```

---

### 5. `WeatherRecords` Collection
Stores meteorological parameters co-located with air monitoring stations.
```javascript
const WeatherRecordSchema = new mongoose.Schema({
  city: { type: String, required: true, index: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true },
  pressure: { type: Number, default: null },
  windSpeed: { type: Number, required: true },
  windDirection: { type: Number, required: true },
  windDirectionCardinal: { type: String, default: 'N' },
  condition: { type: String, default: 'Clear' },
  source: { type: String, default: 'Open-Meteo' },
  measuredAt: { type: Date, required: true }
}, { timestamps: true });

WeatherRecordSchema.index({ city: 1, measuredAt: -1 });
```

---

### 6. `Alerts` Collection
Audit log of triggered environmental alerts for users.
```javascript
const AlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  city: { type: String, required: true },
  aqiValue: { type: Number, required: true },
  severity: { type: String, enum: ['info', 'warning', 'critical'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date, default: null }
}, { timestamps: true });

AlertSchema.index({ userId: 1, createdAt: -1 });
```

---

### 7. `Conversations` & `Messages` Collections
Maintains chat context for the AI Assistant.
```javascript
const ConversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  sessionId: { type: String, required: true, unique: true, index: true },
  title: { type: String, default: 'New Air Quality Query' },
  activeCity: { type: String, default: 'Delhi' }
}, { timestamps: true });

const MessageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  contextUsed: {
    aqi: { type: Number },
    dominantPollutant: { type: String },
    temperature: { type: Number },
    weatherCondition: { type: String }
  }
}, { timestamps: true });
```

---

### 8. `PredictionRecords` Collection
Stores ML forecast curves returned by the teammate's microservice.
```javascript
const PredictionRecordSchema = new mongoose.Schema({
  city: { type: String, required: true, index: true },
  modelVersion: { type: String, required: true },
  generatedAt: { type: Date, required: true, index: true },
  forecastHorizonHours: { type: Number, default: 48 },
  confidenceScore: { type: Number, default: null },
  forecast: [{
    targetTimestamp: { type: Date, required: true },
    predictedAqi: { type: Number, required: true },
    predictedCategory: { type: String, required: true },
    confidenceLower: { type: Number, default: null },
    confidenceUpper: { type: Number, default: null },
    primaryDriver: { type: String, default: 'pm25' },
    actualAqi: { type: Number, default: null } // Back-filled when actual data arrives
  }]
}, { timestamps: true });

PredictionRecordSchema.index({ city: 1, generatedAt: -1 });
```

---

## 3. Data Integrity & Provenance Rules
1. **No Null Coercion**: A missing sensor value (e.g., station missing $O_3$) must remain `null`. Never convert missing data to `0.0`.
2. **Strict Geocoding Index**: All spatial queries use standard GeoJSON `[longitude, latitude]` syntax governed by `2dsphere` indexes.
3. **Compound Query Indexing**: Time-series charts leverage `{ city: 1, measuredAt: -1 }` to guarantee sub-50ms query execution across thousands of historical records.
