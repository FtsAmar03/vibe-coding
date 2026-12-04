# Product Requirements Document (PRD)
# Sports Academy Management System

**Project Type:** Vibe Coding Challenge 2.0  
**Product:** Sports Academy Management System  
**Version:** 1.0  
**Status:** MVP  
**Technology Stack:** Next.js, MongoDB, React, Tailwind CSS

---

## 1. Project Overview

The Sports Academy Management System is a web-based application designed to help sports academy coaches manage players, attendance, matches, and player performance digitally.

Currently, many small sports academies maintain player records, attendance, and match scores in physical notebooks. This process is time-consuming, difficult to maintain, and makes it challenging to identify eligible players for scouting.

This application will replace manual record-keeping with a centralized digital platform.

The system will support three types of users:

1. **Coach:** Manages players, sessions, attendance, matches, and scores.
2. **Player:** Views only their personal profile, attendance, match history, and eligibility status.
3. **Scout:** Views only players who meet the eligibility criteria.

The MVP is designed for one sports academy managed by one coach.

---

## 2. Problem Statement

The academy currently manages its operations manually using notebooks.

This creates several problems:

- Player information is difficult to organize and update.
- Attendance records are maintained manually.
- Match participation and scores are difficult to track.
- Identifying players eligible for scouting takes time.
- Players cannot easily check their own attendance and performance.
- Scouts do not have a reliable way to identify eligible players.

The system must solve these problems through a simple, reliable, and easy-to-use web application.

---

## 3. Product Goals

The primary goals are:

1. Digitize player records.
2. Simplify daily attendance management.
3. Track match participation and player scores.
4. Automatically calculate attendance percentages.
5. Automatically identify Ready players.
6. Provide role-based dashboards.
7. Ensure that users can access only the information permitted by their roles.

### Success Criteria

The MVP will be considered successful when:

- A coach can add, update, and view players.
- A coach can create and close training sessions.
- Attendance can be marked Present or Absent.
- Closed sessions cannot be modified.
- Match scores can be recorded only for eligible players.
- Ready status is calculated automatically.
- Scouts can see only Ready players.
- Players can see only their own information.

---

## 4. User Roles and Permissions

### 4.1 Coach

The coach has administrative access to the academy.

Permissions:

- View the academy dashboard.
- Add new players.
- Update player information.
- View all academy players.
- Create training sessions.
- Mark attendance.
- Close training sessions.
- Create matches.
- Record player scores.
- View player attendance and performance.
- View Ready and Not Ready players.

### 4.2 Player

Players have restricted access.

Permissions:

- View their own profile.
- View their own attendance percentage.
- View their own match history.
- View their own scores.
- View their own Ready or Not Ready status.

Restrictions:

- Cannot view other players' information.
- Cannot modify attendance.
- Cannot create matches.
- Cannot modify scores.

### 4.3 Scout

Scouts have read-only access to eligible players.

Permissions:

- View the Ready Players directory.
- View the profiles and performance information of Ready players.

Restrictions:

- Cannot view Not Ready players.
- Cannot modify player information.
- Cannot modify attendance or scores.
- Cannot access coach-only management features.

### 4.4 Role Permission Matrix

| Feature | Coach | Player | Scout |
|---|---|---|---|
| View all players | Yes | No | Only Ready |
| Add players | Yes | No | No |
| Update players | Yes | No | No |
| Create sessions | Yes | No | No |
| Mark attendance | Yes | No | No |
| Close sessions | Yes | No | No |
| Create matches | Yes | No | No |
| Record scores | Yes | No | No |
| View own performance | Yes | Yes | No |
| View Ready players | Yes | No | Yes |
| View Not Ready players | Yes | Own status only | No |

All permissions must be enforced on the server, not just by hiding frontend elements.

---

## 5. Functional Requirements

### 5.1 Authentication and Authorization

The application must provide secure login functionality.

Requirements:

- Users must log in before accessing protected pages.
- Each user must have a role: Coach, Player, or Scout.
- The system must redirect users to the appropriate dashboard after login.
- Users must not be able to access unauthorized routes.
- Passwords must be securely hashed.
- Sessions must be managed securely.

Suggested routes:

- `/login`
- `/coach/dashboard`
- `/player/dashboard`
- `/scout/dashboard`

For the MVP, the coach can create player and scout accounts or assign login credentials to them.

### 5.2 Player Management

The coach must be able to manage player records.

Each player must have:

| Field | Description |
|---|---|
| Player ID | Unique identifier |
| Full Name | Player's name |
| Age | Player's age |
| Sport | Sport played by the player |
| Academy ID | Academy to which the player belongs |
| User ID | Associated login account, if available |
| Created At | Record creation date |

Requirements:

- Coach can add a player.
- Coach can view all players.
- Coach can edit player details.
- Coach can search players by name.
- Coach can filter players by sport.
- Each player belongs to one academy.
- Each player has one primary sport in the MVP.

### 5.3 Session Management

A session represents a training session conducted by the academy.

A session must contain:

- Session ID
- Date
- Sport
- Academy ID
- Status: Open or Closed
- Created At

#### Session Workflow

1. Coach opens the Session Management page.
2. Coach clicks "Create Session".
3. Coach selects the date and sport.
4. System creates a session with Open status.
5. Coach marks attendance for players belonging to that sport.
6. Coach closes the session.
7. System changes the status to Closed.
8. Attendance records become locked.

#### Business Rules

- A session must have a date and sport.
- Only the coach can create or close sessions.
- Attendance can be marked only while a session is Open.
- A Closed session cannot be edited.
- Players should be filtered by the selected sport.
- Prevent duplicate sessions for the same academy, date, and sport in the MVP.

### 5.4 Attendance Management

The coach must be able to mark attendance for every eligible player in a session.

Each attendance record must contain:

- Attendance ID
- Session ID
- Player ID
- Status: Present or Absent
- Created At

#### Attendance Workflow

1. Coach opens an active session.
2. System displays all players belonging to the session's sport.
3. Coach marks each player Present or Absent.
4. Coach saves attendance.
5. Coach closes the session.
6. System locks the attendance records.

#### Business Rules

- Every player included in a session must have an attendance status.
- Attendance can only be marked for players belonging to the session's sport and academy.
- A player can have only one attendance record per session.
- Attendance cannot be changed after session closure.
- The system must not silently treat an unmarked player as Present.
- The session should not be closed until attendance has been recorded for all included players.

### 5.5 Match Management

The coach must be able to record matches and player scores.

Each match must contain:

- Match ID
- Match Date
- Sport
- Opponent Name
- Academy ID
- Related Session ID
-
