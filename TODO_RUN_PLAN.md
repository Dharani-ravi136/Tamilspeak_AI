# TODO_RUN_PLAN (tamilAI)

## Step 1 — Backend: complete task by challenge

- [ ] Edit `backend/src/routes/tasks.ts`
- [ ] Add `POST /api/tasks/complete-by-challenge/:challengeId`
- [ ] Implement `balloon-pop` mapping by matching Task title "Complete balloon pop challenge"
- [ ] Mark corresponding TaskAssignment as completed

## Step 2 — Frontend: call new endpoint on completion

- [ ] Edit `frontend/src/pages/DailyChallenges.tsx`
- [ ] On `payload.complete === true`, call new backend endpoint
- [ ] Remove/stop calling in-memory `completeTask("balloon-pop")`

## Step 3 — Run & verify in browser

- [ ] Start backend
- [ ] Start frontend
- [ ] Open DailyChallenges page
- [ ] Complete balloon pop and verify task completion request succeeds
