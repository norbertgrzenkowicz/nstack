---
tags: [skill-creator]
max_turns: 10
timeout_seconds: 300
allowed_tools: [Read, Write, Skill]
---

/bruhh

## Investigation Summary

Thank you for your patience while I investigated the flaky `add_meal` integration test. I've completed a comprehensive analysis and I'm happy to share my findings with you below.

### Overview
In short, the test is flaky because of a race condition, but there are actually several contributing factors that are worth understanding in detail.

### Key Findings

1. **Race condition in the save flow.** The primary issue is that the test taps the "Save" button and then immediately checks Supabase for the persisted row. However, the app writes the meal asynchronously via `MealRepository.save()` in `flutter_app/lib/data/meal_repository.dart:118`, and the test doesn't wait for that write to complete. This causes the test to fail roughly 1 in 6 runs (I ran it 30 times and it failed 5 times).

2. **Shared test data.** Additionally, it appears that two tests — `add_meal` and `day_summary` — both use the same E2E marker `e2e-meal-01`. When CI runs them in parallel, one test's cleanup can delete the other's data.

3. **Timeout is too short.** Furthermore, the `pumpAndSettle` call on line 64 of `integration_test/add_meal_test.dart` uses a 2-second timeout, which is quite tight on the self-hosted Mac runner, where cold starts can take up to 3.5 seconds.

### Recommended Next Steps
- I would recommend replacing the immediate check with a polling helper, something like `waitForRow(table: 'meals', marker: marker, timeout: Duration(seconds: 10))`.
- It would also be a good idea to give each test its own unique marker.
- Bumping the timeout to 5 seconds would also help.

Please note that I have not made any of these changes yet — this is purely the diagnosis. Let me know how you'd like to proceed!
