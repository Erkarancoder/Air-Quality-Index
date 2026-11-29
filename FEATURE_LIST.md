# Complete Feature Breakdown: Urban Air Quality Assistant

This document specifies the complete breakdown of all 13 application modules, detailing the user objective, discrete features, UI components, backend responsibilities, database needs, external API dependencies, edge-case UI states, and objective acceptance criteria.

---

## Module 1: Landing Page
- **User Objective**: Understand the platform's purpose, view nationwide/global air pollution context, explore core capabilities, and quickly transition to the live dashboard.
- **Features**:
  - Hero section with live featured city AQI badge and primary CTA ("Explore Live Dashboard").
  - Problem awareness statistics on particulate matter and public health impact.
  - Interactive feature highlight reel (Map, Analytics, AI Assistant, Predictions).
  - Search bar to directly search a city from the landing page.
  - Footer with data provider attributions, methodology disclaimers, and project documentation links.
- **UI Components**: `LandingNavbar`, `HeroSection`, `PollutionStatsBanner`, `QuickSearch`, `FeatureGrid`, `ProviderAttributionFooter`.
- **Backend Responsibilities**: Provide `/api/v1/aqi/featured` endpoint returning summary AQI for representative benchmark cities.
- **Database Requirements**: Cached readings in `AQIRecords` collection to prevent cold-load lag.
- **API Dependencies**: None directly in frontend; backend retrieves cached benchmark readings.
- **States**:
  - *Loading*: Animated skeleton placeholders for featured city metric pills.
  - *Empty/Error*: Fallback to standard educational copy if benchmark cities cannot be fetched.
- **Acceptance Criteria**: All navigational links work, search redirects cleanly to `/dashboard?city=...`, responsive down to 320px mobile viewport without horizontal scroll.

---

## Module 2: Main Dashboard
- **User Objective**: Obtain an immediate, consolidated operational view of current environmental health in the selected locality.
- **Features**:
  - Large focal AQI dial/gauge with category color and health tier description.
  - Primary pollutant indicator highlighting the dominant atmospheric hazard.
  - Current weather summary pill (temperature, humidity, wind speed, condition icon).
  - 24-hour micro-trend sparkline.
  - Actionable health advisory cards customized to the active AQI category.
  - Fast city-switching selector with recent search history.
- **UI Components**: `DashboardHeader`, `AQIGaugeCard`, `DominantPollutantCard`, `WeatherMiniWidget`, `SparklineTrend`, `HealthAdvisoryCard`, `CitySearchBar`.
- **Backend Responsibilities**: `/api/v1/aqi/current?city=...` and `/api/v1/weather/current?city=...` combined or parallel responses.
- **Database Requirements**: Read/write to `AQIRecords`, update `UserPreferences` default city if authenticated.
- **API Dependencies**: Selected AQI provider (WAQI/OpenAQ) + Weather provider (Open-Meteo).
- **States**:
  - *Loading*: Shimmer skeletons across all metric cards.
  - *Stale Data*: Amber header banner indicating data age if upstream is delayed > 2 hours.
  - *Error*: Friendly error container with "Retry" button and suggestion to pick an alternate nearby station.
- **Acceptance Criteria**: Displays verified real-world numbers with physical units ($\mu g/m^3$, $ppm$), correct timestamps, and instant updates upon city change.

---

## Module 3: Current AQI & Scale Breakdown
- **User Objective**: Deep-dive into how the overall AQI score is formulated and where it stands on standardized health classification scales.
- **Features**:
  - Full-spectrum AQI scale visualization (Good $\rightarrow$ Hazardous) highlighting current position.
  - Numerical sub-index comparison table showing how each pollutant scored against safety standards.
  - Sensitive group warnings (children, elderly, respiratory patients).
  - Last-updated timestamp and reporting station metadata (station name, reporting agency, latitude/longitude).
- **UI Components**: `AQIScaleBar`, `SubIndexTable`, `StationInfoCard`, `SensitiveGroupAdvisory`.
- **Backend Responsibilities**: Calculate sub-index calculations if raw concentrations are supplied; normalize scale ranges across US-EPA or regional AQI standards.
- **Database Requirements**: None directly beyond the active `AQIRecord`.
- **API Dependencies**: External station payload containing individual pollutant readings.
- **States**:
  - *Loading*: Pulse animation over scale slider.
  - *Error*: Clear message when station details cannot be resolved.
- **Acceptance Criteria**: Scale correctly reflects standard ranges; station reporting agency is explicitly cited.

---

## Module 4: Pollutant Details
- **User Objective**: Inspect granular concentration levels, exposure limits, and chemical sources of individual pollutants ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$).
- **Features**:
  - Dedicated cards for each of the 6 major criteria pollutants.
  - Concentration readout with exact units ($\mu g/m^3$ or $ppm$) and comparison against WHO 24-hour guidelines.
  - Informative tooltips explaining common emission sources (e.g., diesel exhaust for $NO_2$, dust/construction for $PM_{10}$).
  - Relative contribution doughnut or bar chart illustrating pollutant proportion.
- **UI Components**: `PollutantCardGrid`, `PollutantCard`, `WHOComparisonBadge`, `SourceTooltip`, `PollutantShareChart`.
- **Backend Responsibilities**: Normalize heterogeneous units from upstream APIs into standardized SI metrics.
- **Database Requirements**: Schema fields in `AQIRecord.pollutants`.
- **API Dependencies**: Upstream pollutant concentration metrics.
- **States**:
  - *Missing Value*: If a station does not monitor $SO_2$ or $CO$, display "Not Monitored" badge with a neutral gray token—**never substitute with 0.0**.
  - *Loading*: Skeleton grid.
- **Acceptance Criteria**: Verified unit consistency across all cards; no fabricated zeros for unmonitored sensors.

---

## Module 5: Interactive Map
- **User Objective**: Visually explore geographic pollution distribution, locate nearby monitoring stations, and identify regional pollution hotspots.
- **Features**:
  - Interactive map container with smooth pan and zoom controls.
  - Station markers color-coded to their respective AQI categories.
  - Station popup / detail drawer on marker click (displaying station name, AQI, dominant pollutant, and "View in Dashboard" shortcut).
  - Geolocation button ("Locate Me") with permission-safe browser handling.
  - Filter toggle to display only stations exceeding user-specified AQI thresholds.
- **UI Components**: `MapView`, `StationMarker`, `StationPopup`, `MapControls`, `MapLegend`, `MapFilterBar`, `PermissionPromptModal`.
- **Backend Responsibilities**: `/api/v1/stations?bounds=...` or `/api/v1/stations/nearby?lat=...&lon=...` returning geographically indexed stations.
- **Database Requirements**: Geospatial 2dsphere index on `MonitoringStations.location`.
- **API Dependencies**: Map tiles (OpenStreetMap / CartoDB / Mapbox) + AQI station list.
- **States**:
  - *Permission Denied*: Graceful fallback to default capital city view with non-intrusive notification.
  - *Network Failure*: Offline map notice with cached station coordinates.
- **Acceptance Criteria**: Markers accurately placed; clicking a station loads verified data into the inspection card without page reload.

---

## Module 6: Historical Analytics & Trends
- **User Objective**: Analyze environmental progression over time, detect diurnal emission patterns, and contrast multi-city historical trends.
- **Features**:
  - Multi-interval time filter (Last 24 Hours, 7 Days, 30 Days).
  - Interactive multi-line chart supporting toggleable series ($AQI, PM_{2.5}, PM_{10}, NO_2$).
  - City comparison mode: Overlay historical curves of City A vs City B.
  - Tabular data view with pagination and sorting.
  - Export functionality: Download current analytical dataset as CSV or JSON.
- **UI Components**: `AnalyticsChartContainer`, `TimeRangeSelector`, `PollutantToggleGroup`, `CityCompareDrawer`, `HistoricalDataTable`, `ExportButton`.
- **Backend Responsibilities**: `/api/v1/analytics/history?city=...&range=...` with aggregation pipelines for hourly/daily averages.
- **Database Requirements**: Fast time-series querying over `AQIRecords` indexed on `(city, timestamp)`.
- **API Dependencies**: Historical records stored in MongoDB or queried from provider historical endpoints.
- **States**:
  - *No Data Available*: High-contrast empty state graphic: "Historical logging for this location began recently; insufficient records for 30-day view."
  - *Loading*: Centered spinner with loading text.
- **Acceptance Criteria**: Charts dynamically rescale axes; tooltips accurately report timestamp and concentration value on hover; CSV download produces clean, well-formed rows.

---

## Module 7: Weather Information
- **User Objective**: Understand meteorological conditions influencing air stagnation, dispersion, or accumulation.
- **Features**:
  - Atmospheric parameters: Temperature ($^\circ C / ^\circ F$), Humidity ($\%$), Atmospheric Pressure ($hPa$), Wind Speed ($km/h$ or $m/s$), Wind Direction (compass degrees and cardinal arrow).
  - Wind vector indicator illustrating dispersion path.
  - Stagnation index indicator (evaluating high pressure + low wind speed conditions).
- **UI Components**: `WeatherOverviewCard`, `WindCompassWidget`, `AtmosphericParametersGrid`, `StagnationWarningBadge`.
- **Backend Responsibilities**: `/api/v1/weather?lat=...&lon=...` proxying Open-Meteo or equivalent open weather API.
- **Database Requirements**: `WeatherRecords` schema for historical correlation.
- **API Dependencies**: Open-Meteo Weather API (no API key required, highly reliable).
- **States**:
  - *Loading*: Shimmer placeholders.
  - *Error*: "Weather data temporarily unavailable" message while preserving AQI metrics.
- **Acceptance Criteria**: Wind speed and direction display with cardinal pointers ($N, NE, E, etc.$); temperature units conform to user preference.

---

## Module 8: AI Conversational Assistant
- **User Objective**: Inquire about environmental conditions in natural language, ask questions about health precautions, and receive context-grounded advice.
- **Features**:
  - Dedicated chat workspace with conversational message history.
  - Ingestion of live active city data into system prompt context (current AQI, dominant pollutant, weather).
  - Quick-start prompt chips ("Is it safe for a morning jog?", "Why is $PM_{2.5}$ elevated right now?", "What mask should I wear?").
  - Message controls: Copy response, retry generation, clear conversation history.
  - Medical disclaimer banner explicitly stating AI guidance is informational, not clinical advice.
- **UI Components**: `ChatWorkspace`, `ChatMessageBubble`, `PromptSuggestions`, `ChatInputBar`, `ContextDrawer`, `DisclaimerBanner`.
- **Backend Responsibilities**: `/api/v1/assistant/chat` endpoint managing conversation history, system prompt assembly, token safety, rate limiting, and external LLM API communication.
- **Database Requirements**: `Conversations` and `Messages` collections in MongoDB.
- **API Dependencies**: Server-side LLM provider (Gemini / Anthropic / OpenAI).
- **States**:
  - *Generating*: Animated typing indicator with disabled input to prevent duplicate submissions.
  - *Rate Limited*: "You've sent several queries recently. Please wait 30 seconds before asking another question."
  - *Error*: Informative failure state with "Retry" action.
- **Acceptance Criteria**: Responses accurately quote current live metrics without hallucinating arbitrary AQI figures; adheres strictly to non-clinical advice.

---

## Module 9: ML Future Prediction Module
- **User Objective**: Anticipate AQI fluctuations over the next 24 to 48 hours to plan outdoor activities, travel, or school operations.
- **Features**:
  - 24-hour and 48-hour forward-looking AQI prediction trajectory.
  - Forecast confidence band or categorical risk indicator (if supplied by the ML service).
  - Actual-vs-Predicted validation curve for past predicted intervals once actual readings are logged.
  - Model metadata badge (displaying inference model version, training horizon, and inference timestamp).
- **UI Components**: `PredictionForecastChart`, `RiskTrajectoryCard`, `ModelMetadataBadge`, `ActualVsPredictedTable`.
- **Backend Responsibilities**: `/api/v1/predictions?city=...` querying the teammate's microservice; storing results into MongoDB `PredictionRecords`.
- **Database Requirements**: `PredictionRecords` collection indexed on `(city, targetTimestamp)`.
- **API Dependencies**: Teammate's deployed ML inference API.
- **States**:
  - *ML Microservice Offline*: Cleanly handled fallback: "Predictive inference service is currently undergoing scheduled maintenance. Real-time monitoring remains fully functional."
  - *Loading*: Animated line chart skeleton.
- **Acceptance Criteria**: Express backend acts as sole proxy; ML uptime never blocks core dashboard rendering; prediction records reliably saved in MongoDB.

---

## Module 10: Alerts & Notifications
- **User Objective**: Receive immediate warnings when air quality deteriorates beyond safe personal thresholds.
- **Features**:
  - Notification drawer/bell icon in the application navigation with unread badge counter.
  - Customizable alert thresholds (e.g., alert when AQI crosses Moderate $>100$ or Unhealthy $>150$).
  - Actionable alert items detailing the trigger event, timestamp, and recommended response.
  - Mark-as-read, Mark-all-read, and Delete alert operations.
- **UI Components**: `NotificationBell`, `AlertsDrawer`, `AlertCard`, `ThresholdConfigModal`, `EmptyAlertsState`.
- **Backend Responsibilities**: `/api/v1/alerts` (GET, PATCH mark read, DELETE); background threshold checker running during data ingestion.
- **Database Requirements**: `Alerts` collection referenced to `User` or stored in local storage for public sessions.
- **API Dependencies**: None (internal business logic triggered by AQI updates).
- **States**:
  - *Empty*: Illustrated clean air state: "No active alerts. Air quality in your saved locations is within safe parameters."
- **Acceptance Criteria**: Modifying thresholds updates alert evaluation immediately; dismissing an alert updates state without page reload.

---

## Module 11: Saved Locations
- **User Objective**: Bookmark frequently checked locations (home, office, school, parents' hometown) for rapid single-click switching.
- **Features**:
  - Quick-access location strip at top of dashboard or navigation.
  - "Add Current City to Saved" one-click button.
  - Location manager modal with search, reorder, delete, and "Set as Default" options.
  - Mini-card view displaying current AQI badge for each saved city simultaneously.
- **UI Components**: `SavedLocationStrip`, `LocationCard`, `ManageLocationsModal`, `AddLocationButton`.
- **Backend Responsibilities**: `/api/v1/users/locations` CRUD endpoints (or client-side persistent storage fallback).
- **Database Requirements**: `User.savedLocations` array or `Locations` collection.
- **API Dependencies**: None directly.
- **States**:
  - *Empty*: "No saved locations yet. Star your favorite cities to monitor them at a glance."
- **Acceptance Criteria**: Saving a city updates the strip instantly; default city automatically loads when navigating to `/dashboard`.

---

## Module 12: User Preferences & Settings
- **User Objective**: Tailor application behavior, interface aesthetic, measurement units, and notification criteria to personal needs.
- **Features**:
  - Theme selector: Light Mode, Dark Mode, or System Default with persistent preference storage.
  - Unit preferences: Temperature ($^\circ C$ vs $^\circ F$), Wind Speed ($km/h$ vs $m/s$), Pollutant Units ($\mu g/m^3$ vs $ppm$).
  - Default landing location selector.
  - Notification frequency and threshold controls.
- **UI Components**: `SettingsPage`, `ThemeToggleRadioGroup`, `UnitsSelectorDropdown`, `SavePreferencesButton`, `SuccessToast`.
- **Backend Responsibilities**: `/api/v1/users/preferences` (GET, PUT).
- **Database Requirements**: `UserPreferences` embedded in or referenced by `User`.
- **API Dependencies**: None.
- **States**:
  - *Save Feedback*: Instant visual confirmation toast upon updating preferences.
- **Acceptance Criteria**: Theme switches without page refresh or CSS flash; unit conversions immediately recalculate throughout active views.

---

## Module 13: Authentication (Conditional / Approved Scope)
- **User Objective**: Securely create an account to synchronize saved locations, custom alert rules, and AI conversation histories across devices.
- **Features**:
  - Email and password registration with strict input validation.
  - Secure login with JWT issuance (stored securely with refresh token rotation).
  - Password visibility toggles and strength meters.
  - "Continue as Guest" public option so non-authenticated users are never blocked from viewing critical public health data.
- **UI Components**: `LoginForm`, `RegisterForm`, `ForgotPasswordModal`, `PasswordInputWithToggle`, `AuthStatusBadge`.
- **Backend Responsibilities**: `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/refresh`, `/api/v1/auth/me`. Password hashing with `bcryptjs`.
- **Database Requirements**: `Users` collection with hashed passwords, unique emails, and session timestamps.
- **API Dependencies**: None.
- **States**:
  - *Validation Failure*: Clear inline field errors ("Invalid email address", "Password must contain at least 8 characters").
  - *Unauthorized*: Protected routes redirect cleanly to login with return path preserved.
- **Acceptance Criteria**: Passwords never returned in API payloads; guest users enjoy full access to public dashboard, map, and analytics.
