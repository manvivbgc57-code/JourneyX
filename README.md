# JourneyX Backend

This backend follows the same simple structure requested:

- Node.js
- Express
- MongoDB
- Mongoose
- CORS
- dotenv
- Nodemon
- Axios from the React frontend

## 1. Backend Folder Structure

```text
backend
│
├── models
│   ├── User.js
│   ├── Admin.js
│   ├── Destination.js
│   ├── Hotel.js
│   ├── Booking.js
│   ├── CustomTrip.js
│   └── Contact.js
│
├── routes
│   ├── authRoute.js
│   ├── userRoute.js
│   ├── destinationRoute.js
│   ├── hotelRoute.js
│   ├── bookingRoute.js
│   ├── customTripRoute.js
│   └── contactRoute.js
│
├── .env
├── .env.example
├── index.js
├── package.json
└── utils.js
```

## 2. Install Packages

Open terminal inside the `backend` folder:

```bash
npm install
```

Nodemon is already included in `devDependencies`.

## 3. MongoDB Connection

Install and start MongoDB locally.

Create a file named `.env` in the backend folder.

Copy:

```env
MONGO_URI=mongodb://127.0.0.1:27017/JourneyX
PORT=5000
ADMIN_EMAIL=admin1@gmail.com
ADMIN_PASSWORD=admin123
```

The database name is:

```text
JourneyX
```

You do NOT need to manually create every collection. Mongoose creates the collections when data is inserted.

## 4. Run Backend

Normal:

```bash
node index.js
```

With Nodemon:

```bash
npx nodemon index.js
```

Or:

```bash
npm run dev
```

When it works you will see:

```text
MongoDB Connected ✅
Server Running on Port 5000 🚀
API: http://localhost:5000
```

Open:

```text
http://localhost:5000
```

You should receive:

```json
{
  "message": "JourneyX Backend is running ✅"
}
```

## 5. Demo Admin

The server automatically creates the admin account the first time.

```text
Email: admin1@gmail.com
Password: admin123
```

## 6. API URLs

### User

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/users
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id
```

### Admin Login

```text
POST /api/auth/admin-login
```

### Destinations

```text
GET    /api/destinations
GET    /api/destinations/admin/all
POST   /api/destinations
PUT    /api/destinations/:id
DELETE /api/destinations/:id
```

### Hotels

```text
GET    /api/hotels
GET    /api/hotels/admin/all
POST   /api/hotels
PUT    /api/hotels/:id
DELETE /api/hotels/:id
```

### Bookings

```text
POST   /api/bookings
GET    /api/bookings
GET    /api/bookings/user/:userId
PUT    /api/bookings/:id
DELETE /api/bookings/:id
```

### Custom Trips

```text
POST   /api/custom-trips
GET    /api/custom-trips
PUT    /api/custom-trips/:id
DELETE /api/custom-trips/:id
```

### Contact

```text
POST   /api/contact
GET    /api/contact
DELETE /api/contact/:id
```

## 7. React Connection

Install Axios inside the User project:

```bash
npm install axios
```

Then:

```js
import axios from "axios";
```

Example Register:

```js
const res = await axios.post(
  "http://localhost:5000/api/auth/register",
  {
    username: name,
    email: email,
    phone: phone,
    password: password
  }
);

alert(res.data.message);
```

Example Login:

```js
const res = await axios.post(
  "http://localhost:5000/api/auth/login",
  {
    email: email,
    password: password
  }
);

alert(res.data.message);
```

Example Admin Add Destination:

```js
const res = await axios.post(
  "http://localhost:5000/api/destinations",
  {
    name: name,
    country: country,
    type: type,
    price: Number(price),
    rating: Number(rating),
    days: days,
    description: description,
    image: photo,
    status: "Active"
  }
);
```

Example Admin Update:

```js
await axios.put(
  `http://localhost:5000/api/destinations/${id}`,
  updatedData
);
```

Example Admin Delete:

```js
await axios.delete(
  `http://localhost:5000/api/destinations/${id}`
);
```

Example Get Data on User Side:

```js
const res = await axios.get(
  "http://localhost:5000/api/destinations"
);

setDestinations(res.data);
```

This is the important flow:

```text
Admin Add
   ↓
MongoDB
   ↓
GET /api/destinations
   ↓
User Side
   ↓
New Destination Visible
```

Delete and update work the same way.

## 8. Important Note About Your Current React ZIP

The supplied React projects currently use some `localStorage` and hard-coded arrays.

The backend is ready for database CRUD, but for the changes to actually appear in MongoDB and on the React screens, the corresponding React pages must call these APIs with Axios instead of only changing local state/localStorage.

For example:

```text
Current:
setDestinations([...destinations, item])

Database version:
axios.post("http://localhost:5000/api/destinations", item)
```

Then reload/get data:

```text
axios.get("http://localhost:5000/api/destinations")
```

The same conversion is required for users, hotels, bookings and custom trips.

## 9. MongoDB Compass

After registering a user, open MongoDB Compass:

```text
mongodb://127.0.0.1:27017
```

Open:

```text
JourneyX
```

Collections will appear such as:

```text
users
admins
destinations
hotels
bookings
customtrips
contacts
```

A newly created account will be visible inside:

```text
JourneyX → users
```

A new destination will be visible inside:

```text
JourneyX → destinations
```

And so on.

## 10. Responsive UI

The backend itself does not control responsive design. The User and Admin React CSS files control the responsive screens.

This backend keeps the API independent so the existing responsive React design can continue to be used.

## Custom-trip booking/status sync updates
- Submitting a custom trip now creates its corresponding `Booking` record in the same backend request. If the booking record cannot be saved, the newly created custom-trip record is removed so the user is not left with a half-created request.
- Custom-trip destination totals and `priceBreakdown` are persisted on both records and shown in the user's My Bookings area.
- Admin status changes from Custom Trips are synchronized to the linked My Bookings record (`Confirmed`, `Cancelled`/`Rejected`, `Changed`, `Changes Requested`, `Approved`, or `Pending`).
- This demo records payment method metadata only; it is not connected to a real payment gateway. Never enter real card credentials in a demo checkout.
