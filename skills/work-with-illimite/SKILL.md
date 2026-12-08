---
name: work-with-illimite
description: Judgement for keeping an illimité board as a project's memory while working - writing a plan the work can be checked against, choosing what to log as a decision and its class, following the board's rules and limits, shaping a request into cards, and handing work in. Use when planning work onto an illimité board, or starting, doing or finishing a task tracked there.
---

# Working with illimité well

The illimité connector already gives the app's rules. This adds the
judgement that makes the board useful to the person reading it later.

## Shaping a request into cards

- A **piece of work** is something the person would tick on its own and
  call done. Each one is a top-level card; everything else is a subtask
  inside one. A long pasted list is usually a few pieces of work with many
  steps, not many cards.
- Subtasks for steps that take their own sitting or could go to someone
  else; checklist items for quick ticks inside one sitting. Follow the
  board's own `detail` setting when it has one.
- Number steps only where one truly waits on the other (numbers become
  gates); use `-` otherwise. Standing steps go last, numbered.
- For a vague ask, write the steps you can justify now and put open
  questions in the description rather than inventing steps.

## The plan you start with

`start_work` takes a plan. Make its second half a test someone can run:

- Good: "Add rate limiting to the export endpoint with the existing
  token-bucket helper; done when a test sends 50 requests and sees 429s
  after 20, and the old export tests still pass."
- Weak: "Implement the export rate limit."

The person checks the hand-in against that test.

## What to log as a decision

Log a choice when someone might later ask "why is it like this?": an
approach picked over another, a trade-off, a value or name chosen,
something left out on purpose. Write the choice, the reason, and the
alternative you rejected, in 1 to 3 sentences, on the cards it affects (the
whole board for a convention). Skip what the code or card already makes
obvious. When a decision replaces an earlier one, say so with `replaces_id`
rather than leaving both standing.

Give each decision its class (`class` on `log_decision`, `decision_class`
beside `decision` on other calls):

- `choice` (the default): one way picked over another, and why.
- `rule`: something to always do from now on ("every list view pages at 50").
- `forbids`: something never to do ("no new dependencies in the server").
- `exception`: where this area works differently from a broader rule ("the
  admin screens may use tables, unlike the rest of the app").

Mark a rule, forbids or exception only when the person set it or it was
agreed, not for a preference of your own. Put a project-wide one on the
whole board. Limits come back first from `start_work`, `get_board` and
`get_card` (tagged RULE, FORBIDS, EXCEPTION): treat them as hard
constraints, and ask before going against one.

## Handing in

- `note`: what was done and where to see it.
- `check_first`: the 1 to 3 things you are least sure of, as real doubts
  ("the French strings are machine translated"). Honest flags point the
  review where it matters and count in the agent's favour.
- Stopping early is fine: `finish_work` with `finished: false` and where it
  stands, so the card is free and the next session knows what is left.

## Sending work back (reviewers)

A send-back note says what is missing and how to tell it is fixed, in terms
the agent can act on without asking: "The empty state still shows the old
copy at phone width; done when the 375px screenshot shows the new text."
Don't fix the work yourself while reviewing it.
