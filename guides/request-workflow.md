# Handling game requests (for the maintainer)

While this is a test, every requested game is built by hand with Claude.

1. **Set up the form once.** Create a free [Formspree](https://formspree.io) form and paste its URL into `REQUEST_ENDPOINT` near the bottom of `index.html` (or put your email in `REQUEST_EMAIL` for the simple email fallback).
2. **When a request comes in,** paste the parent's answers into the [template prompt](../prompts/template.md) and build the game with Claude. Follow the [8 rules](../RULES.md).
3. **Deliver** within about a week: the game link (it opens on a phone or iPad and can be added to the home screen), plus the parent note below.
4. **Follow up** after 1 week and 1 month: ask for a [bravery check](bravery-check.md) rating and how real life went.
5. **Keep a simple log** (a private spreadsheet): date, age, fear, delivered, ratings, would they pay. Don't store anything about the child beyond age and fear, and delete requests you no longer need.

After about 10 requests, look at: how many parents played it more than once, how ratings changed, which fears repeat (those become free templates), and whether anyone asked to pay.

## Parent note (send with every game)

> Here's your child's game: [link]
>
> **How to play:** sit together for the first session and keep it to 5 to 15 minutes. Let your child choose every step. Tap STOP whenever they want, it always works. Praise every brave step, even the small ones.
>
> **Go slowly:** if they freeze or look away, go back one step or make it sillier. Never push.
>
> **Bravery check:** before the first play, rate how scared they are of the real thing from 1 to 5 ([bravery check](https://brave-play-kit.vercel.app/tools/bravery-check/)). We'll check in after a week and a month.
>
> This is a playful tool, not therapy. If the fear has lasted months, gets in the way of school or sleep, causes panic or is getting worse, please talk to your pediatrician.
