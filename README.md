# Chat Backend API

A RESTful chat backend built using Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, and Firebase Firestore.

## 1. Features

### User Management

- Create users with name, and email.
- Unique email.
- Fetch a user's chats.

### Direct Chat

- Create or retrieve an existing one-to-one chat.
- Identify users using either email or database UUID.
- Prevent users from creating chats with themselves.
- Fetch chat messages.
- Send messages.

### Message Management

- Mark messages as read.
- Update the last-seen message.
- Edit messages.
- Delete messages.

### Group Chat

- Create group chats.
- Add group members.
- Remove group members.
- Fetch group members.

## 2. Tech Stack

| Technology         | Purpose                                      |
| ------------------ | -------------------------------------------- |
| Node.js            | JavaScript runtime                           |
| Express.js         | REST API framework                           |
| TypeScript         | Type safety                                  |
| PostgreSQL         | Relational database                          |
| Prisma ORM         | Database access and migrations               |
| Firebase Firestore | Message storage / related chat functionality |
| CORS               | Cross-origin requests                        |
| dotenv             | Environment variables                        |

## 3. Project Structure

```text
chat-backend/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── config/
│   │   ├── prisma.ts
│   │   └── firebase.ts
│   │
│   ├── controllers/
│   │   ├── user.controller.ts
│   │   ├── chat.controller.ts
│   │   ├── groupChat.controller.ts
│   │   └── messageManagement.controller.ts
│   │
│   ├── services/
│   │   ├── user.service.ts
│   │   ├── chat.service.ts
│   │   ├── groupChat.service.ts
│   │   └── messageManagement.service.ts
│   │
│   ├── routes/
│   │   ├── user.routes.ts
│   │   ├── chat.routes.ts
│   │   ├── groupChat.routes.ts
│   │   └── messageManagement.routes.ts
│   │
│   ├── types/
│   │
│   ├── app.ts
│   └── index.ts
│
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 4. Prerequisites

Install the following before running the project:

- Node.js
- npm
- PostgreSQL
- pgAdmin (optional, for database management)
- Firebase project with Firestore enabled

## 5. Installation

Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd chat-backend
```

Install dependencies:

```bash
npm install
```

## 6. Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000

DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/chat_database"

# Firebase configuration
# Add the configuration required by your Firebase Admin SDK setup.
```

Replace the PostgreSQL credentials with your local database credentials.

**Important:** Keep your `.env` file and Firebase service account credentials private. Never commit them to GitHub.

## 7. Database Setup

Create a PostgreSQL database named:

```sql
CREATE DATABASE chat_database;
```

Configure the database connection in your `.env` file.

Generate the Prisma Client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev --name init
```

To open Prisma Studio:

```bash
npx prisma studio
```

You can also inspect the database using pgAdmin.

## 8. Run the Project

Start the development server:

```bash
npm run dev
```

Build the TypeScript project:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

The API will be available at:

```text
http://localhost:5000
```

## 9. API Documentation

Base URL:

```text
http://localhost:5000
```

### A. User APIs

| Method | Endpoint              | Description             |
| ------ | --------------------- | ----------------------- |
| POST   | `/user/create`        | Create a new user       |
| GET    | `/user/:userId/chats` | Get all chats of a user |

#### Create User

```http
POST /user/create
Content-Type: application/json
```

Request:

```json
{
  "name": "Swapnil",
  "username": "swapnil",
  "email": "swapnil@example.com"
}
```

### B. Direct Chat APIs

| Method | Endpoint                                | Description                      |
| ------ | --------------------------------------- | -------------------------------- |
| POST   | `/chat/create`                          | Create or retrieve a direct chat |
| GET    | `/chat/:chatId/messages`                | Fetch chat messages              |
| POST   | `/chat/:chatId/message/send`            | Send a message                   |
| POST   | `/chat/:chatId/message/:messageId/read` | Mark a message as read           |
| POST   | `/chat/:chatId/lastseen`                | Update last-seen message         |

#### Create or Get Chat

```http
POST /chat/create
Content-Type: application/json
```

Request:

```json
{
  "userAId": "user-uuid-or-email",
  "userBId": "user-uuid-or-email"
}
```

Both users can be identified using their database UUID or email address.

The backend resolves both values to database IDs before creating the chat.

#### Send Message

```http
POST /chat/:chatId/message/send
Content-Type: application/json
```

Request:

```json
{
  "senderId": "USER_UUID",
  "text": "Hello! How are you?"
}
```

#### Get Messages

```http
GET /chat/:chatId/messages?userId=USER_UUID&limit=50
```

#### Mark Message as Read

```http
POST /chat/:chatId/message/:messageId/read
Content-Type: application/json
```

Request:

```json
{
  "userId": "USER_UUID"
}
```

#### Update Last Seen

```http
POST /chat/:chatId/lastseen
Content-Type: application/json
```

Request:

```json
{
  "userId": "USER_UUID",
  "messageId": "MESSAGE_ID"
}
```

### C. Group Chat APIs

| Method | Endpoint                                     | Description       |
| ------ | -------------------------------------------- | ----------------- |
| POST   | `/chat/group/create`                         | Create a group    |
| GET    | `/chat/group/:chatId/members`                | Get group members |
| POST   | `/chat/group/:chatId/members/add`            | Add group members |
| DELETE | `/chat/group/:chatId/members/:userId/remove` | Remove a member   |

#### Create Group

```http
POST /chat/group/create
Content-Type: application/json
```

Request:

```json
{
  "name": "Development Team",
  "createdBy": "USER_UUID",
  "memberIds": ["USER_A_UUID", "USER_B_UUID"]
}
```

#### Add Group Members

```http
POST /chat/group/:chatId/members/add
Content-Type: application/json
```

Request:

```json
{
  "requesterId": "USER_UUID",
  "memberIds": ["USER_B_UUID"]
}
```

#### Remove Group Member

```http
DELETE /chat/group/:chatId/members/:userId/remove
Content-Type: application/json
```

Request:

```json
{
  "requesterId": "USER_UUID"
}
```

#### Get Group Members

```http
GET /chat/group/:chatId/members
```

### D. Message Management APIs

| Method | Endpoint                                  | Description      |
| ------ | ----------------------------------------- | ---------------- |
| PUT    | `/chat/:chatId/message/:messageId/edit`   | Edit a message   |
| DELETE | `/chat/:chatId/message/:messageId/delete` | Delete a message |

#### Edit Message

```http
PUT /chat/:chatId/message/:messageId/edit
Content-Type: application/json
```

Request:

```json
{
  "senderId": "USER_UUID",
  "text": "Updated message"
}
```

#### Delete Message

```http
DELETE /chat/:chatId/message/:messageId/delete
Content-Type: application/json
```

Request:

```json
{
  "senderId": "USER_UUID"
}
```

## 10. Testing APIs

You can test the APIs using:

- VS Code REST Client extension
- Postman
- Thunder Client

A REST Client test file can be created as:

```text
requests.http
```

Recommended testing sequence:

1. Check server status.
2. Create User A.
3. Create User B.
4. Create or retrieve a direct chat.
5. Send a message.
6. Fetch messages.
7. Mark a message as read.
8. Update last-seen message.
9. Fetch User A's chats.
10. Fetch User B's chats.
11. Create a group chat.
12. Add group members.
13. Fetch group members.
14. Remove a group member.
15. Edit a message.
16. Delete a message.

**Important:** Use the IDs returned by the APIs instead of hardcoding IDs. Keep separate variables for the direct chat ID and group chat ID when testing.

## 11. Important Implementation Notes

- PostgreSQL stores relational application data such as users, chats, and memberships.
- Prisma handles database queries and migrations.
- Firebase Admin SDK is used for backend Firebase integration.
- Direct chats are identified by a unique key generated from the two database user IDs.
- Sorting the two user IDs ensures that the same pair of users cannot create duplicate direct chats.
- Message IDs should be treated according to the storage system that generates them.
- REST APIs are used for communication; real-time messaging through WebSockets or Socket.IO is not included in the current implementation.
- Registration creates a user record; it does not by itself implement authentication or email verification.

## 12. Git Ignore

Make sure the following files are excluded from Git:

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
serviceAccountKey.json
*.log
```

## 13. Future Improvements

- Authentication and authorization.
- Pagination for messages.
- Message attachments and media uploads.
- Push notifications.
- Real-time messaging using Socket.IO.
- Online/offline user status.
- Message reactions.
- Group admin and permission management.

---

**Project:** Chat Backend API  
**Architecture:** Controller → Service → Database  
**Communication:** REST API  
**Database:** PostgreSQL + Prisma  
**Additional Service:** Firebase Firestore
