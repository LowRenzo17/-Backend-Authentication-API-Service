# Backend Authentication & API Service

A robust Node.js and Express backend service providing secure user authentication, authorization, and post management functionalities. Built with MongoDB for data persistence and JSON Web Tokens (JWT) for secure session handling.

## 🚀 Tech Stack

- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB & Mongoose**: NoSQL database and object data modeling
- **JWT (jsonwebtoken)**: Secure authentication
- **Bcrypt.js**: Password hashing
- **Nodemailer**: Email service for verification and password resets
- **Joi**: Object schema validation
- **Helmet**: Securing Express apps by setting various HTTP headers
- **Cors**: Cross-Origin Resource Sharing

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

## 🛠️ Installation & Setup

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file in the root of the `backend` directory and add the following variables. (Make sure to replace the placeholder values with your actual configuration):

   ```env
   PORT=8000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   TOKEN_EXP=jwt_expiration_time (e.g., 1d)
   NODE_ENV=development
   
   # Email Configuration (Nodemailer)
   EMAIL_USER=your_email_address
   EMAIL_PASS=your_email_password
   ```

4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The server will start using `nodemon` and listen on the port specified in your `.env` file.

## 📡 API Endpoints

### 👤 User Authentication & Management

Base URL: `/api/users`

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/signup` | Register a new user | ❌ |
| `POST` | `/signin` | Authenticate an existing user | ❌ |
| `POST` | `/signout` | Sign out user (clear cookies/token) | ❌ |
| `PATCH`| `/sendverificationcode` | Send account verification code via email | ❌ |
| `PATCH`| `/verificationcode` | Verify the user's account using the code | ❌ |
| `PATCH`| `/changepassword` | Change current logged-in user's password | ✅ |
| `PATCH`| `/forgetpasswordcode` | Send password reset code via email | ❌ |
| `PATCH`| `/forgetpasswordverification` | Verify reset code and update password | ❌ |

### 📝 Posts Management

Base URL: `/api/post`

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/getpost` | Retrieve all posts / list of posts | ❌ |
| `GET` | `/singlepost` | Retrieve a single specific post | ❌ |
| `POST` | `/createpost` | Create a new post | ✅ |
| `PUT` | `/updatepost` | Update an existing post | ✅ |
| `DELETE`| `/delete` | Delete a post | ✅ |

> **Note**: Endpoints marked with ✅ require a valid JWT token to be passed (usually via cookies or `Authorization` header, handled by the `identifier` middleware).

## 🔒 Security Features

- **Helmet**: Mitigates common web vulnerabilities by setting appropriate HTTP response headers.
- **CORS**: Configured to restrict cross-origin requests securely.
- **Password Hashing**: Protects user credentials using `bcryptjs`.
- **JWT**: Stateless, tamper-proof token based authentication.

## 📜 License

ISC
