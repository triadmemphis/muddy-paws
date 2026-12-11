# Due back list: implementation plan

Solves "Regulars drift away" from the feature brief. The front desk gets a list of regular dogs that are
overdue against their own visit rhythm, grouped by household so one phone call covers every dog. From
each row they can rebook in one click, snooze the household after a "not now", or mark a dog as not
coming back.

Each phase ends in a working, tested state and gets reviewed before the next one starts.

## Decisions so far

| Topic | Decision |
| --- | --- |
| Usual gap | Median days between a dog's **completed** visits; needs at least 3 completed visits (brief) |
| Due back | No upcoming booked appointment, and last completed visit more than 1.5 × usual gap ago (brief) |
| Layout | Grouped by client: one row per household, with each overdue dog and its own Rebook button |
| Follow-up | Snooze ("called, try again in N weeks") and dismiss ("not coming back"), stored on the dog |
| Inactive dogs | Stay bookable everywhere. Booking one clears its "not coming back" mark |
| Cards | Dismissing asks for a reason; a passed-away dog gets a condolence card reminder, any other reason a thank-you card reminder |
| Card per | One card per household. If any of the household's pending dogs passed away, the card is a condolence card |
| Addresses | Clients get a mailing address, so the reminder shows where to send the card |
| Extras | Count badge on the "Due back" nav link, and due info per dog on the client page |
| Where the rule lives | In the API, in one Ruby class, so /due, the badge and the client page always agree |

With today's seed data, 15 dogs in 11 households are due back.

## Phase 1: Due-back calculation and API

The rule and its tests, with no UI yet.

- `api/app/models/due_back.rb`: a plain Ruby class. It loads all completed visits and all upcoming
  booked appointments in two queries, then for each dog works out:
  `usual_gap_days`, `last_visit`, `expected_on` (last visit + usual gap), `overdue_days`,
  `last_service`, `last_groomer`, `due?`.
- `GET /api/due_backs`: households with at least one due dog, most overdue household first (a
  household's rank is its most overdue dog). Each entry holds the client (id, name, phone) and its due
  dogs.
- `GET /api/due_backs/count`: just the number, for the nav badge (or a `count` field on the list
  response; decide in review).
- Tests in `api/test/models/due_back_test.rb`, using `travel_to`:
  fewer than 3 visits, exactly at the 1.5× line, cancelled and no-show visits ignored, an upcoming booking
  removes the dog, a past `booked` appointment does not count as upcoming, median with an even number of
  gaps, households sorted by their most overdue dog.

**Questions for this phase**

1. "Overdue by" in the mockup is ambiguous. I propose *days since the visit was expected*, that is
   today − (last visit + usual gap). The other reading is days past the 1.5× trigger, which would make
   every new entry show about half a gap.
2. Status hygiene: a past appointment still marked `booked` (never set to completed or no-show) is
   treated as not a visit and not upcoming. OK?

## Phase 2: /due page, nav badge, prefilled booking

- `web/src/DueBack.tsx` at `/due`: a table with one row per household. It shows the client name and
  phone once, then a line per due dog: name and breed, usually every N weeks, last visit, overdue by,
  last booking (service with groomer), **Rebook**.
- Empty state: "Nobody is overdue."
- Nav: "Due back" link between Clients and Book appointment, with a count badge (number of dogs, not
  households). The count reloads when the route changes.
- Rebook links to `/book?dog_id=…&service_id=…&groomer_id=…`. `BookingForm` reads these query params
  and preselects the client (from the dog), the dog, the service and the groomer. Date and time stay
  empty, as in the mockup.
- After booking, the dog has an upcoming appointment and drops off the list. The form goes to the day
  view as it does today.
- Test: a vitest unit test for the weeks/overdue formatting helpers in `dates.ts`.

**Questions for this phase**

3. When a household has several due dogs, is one Rebook per dog enough? Or do you want a "Book all"
   that books them back to back? That would be a sizeable addition to the booking form. I suggest per dog
   for now.
4. Show gaps and overdue in weeks (as in the mockup, rounded) or in days?

## Phase 3: Snooze, dismiss and card reminders

- Client addresses:
  - Migration on `clients`: `street`, `city`, `state`, `zip` (strings, optional). Separate fields so
    they can be printed on an envelope or a label sheet later.
  - Allow them in `ClientsController#client_params`. Show the address on `/clients/:id` with a
    small **Edit address** form, since the client page is read-only today.
  - Add made-up addresses to `db/seeds/clients.csv` (fictional streets, one town), leaving a few blank
    so the "no address" state can be demoed.
- Migration on `dogs`:
  - `due_snoozed_until` (date)
  - `inactive_at` (datetime)
  - `inactive_reason` (string): one of `passed_away`, `moved_away`, `switched_groomer`, `other`
  - `card_sent_at` (datetime)

  `DueBack` skips dogs snoozed until a future date and inactive dogs.
- Row actions on `/due`:
  - **Snooze**, with options for 2, 4 or 8 weeks. It applies to the whole household, since it records
    one phone call, and sets `due_snoozed_until` on each of its due dogs.
  - **Not coming back**, per dog. A small dialog asks for the reason (required), then sets
    `inactive_at` and `inactive_reason`.
- Inactive dogs stay in the booking form's dropdown and everywhere else. Creating an appointment for
  an inactive dog clears `inactive_at` and `inactive_reason` in the same transaction (an
  `Appointment` callback), so the dog is a regular again. If its card hasn't been sent yet, the reminder
  goes away too.
- **Cards to send**: a section at the top of `/due`, shown only when it has entries. One row per
  household with inactive dogs that have no `card_sent_at`, oldest first: client, mailing address,
  the dogs and their reasons, and the card type. The card is a **condolence** card if any of those dogs
  passed away, and a **thank-you** card otherwise. A missing address shows "No address" with a link to
  the client page. **Mark sent** sets `card_sent_at` on all of that household's pending dogs at
  once. The nav badge counts these rows as well.
- A dog marked "not coming back" after its household's card was already sent starts a new card
  reminder. That covers a household that loses a second dog months later.
- API: `snooze` and `deactivate` member actions on dogs, and a `card_sent` member action on clients
  (the card is per household). These are clearer and easier to test than extending the params lists.
  `GET /api/due_backs` also returns the pending cards.
- Tests: snoozed dogs are hidden until the date passes, inactive dogs are hidden, a reason is required,
  two pending dogs in one household make one card, a passed-away dog makes it a condolence card, Mark
  sent clears the household's reminder, and booking an inactive dog reactivates it and drops its unsent
  reminder.

**Questions for this phase**

5. Snooze scope: whole household (proposed) or per dog?
6. Do you want a short note with a snooze ("on vacation until Jan")? It would mean one more text column.

## Phase 4: Due info on the client page

- `clients#show` (or a small `GET /api/clients/:id/due` endpoint) returns each dog's due status from
  `DueBack`.
- Under each dog on `/clients/:id`, one line: "Usually every 4 weeks · last visit Sep 12 · **8 weeks
  overdue**" with a Rebook link. Or "Snoozed until Jan 8" with Unsnooze, or "Not coming back
  (moved away) · thank-you card sent Dec 14" with Reactivate. Dogs with fewer than 3 visits show "Not
  enough visits yet".

## Later, not planned

- Texting or emailing reminders (the brief assumes the front desk phones).
- A "nearly due" view for booking ahead before a dog lapses.
- Recording who made the call and when, as a contact history.
