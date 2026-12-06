# Pick the Theme

A link you send to the family. Everything works on phones.

| Page | Who | What it does |
|---|---|---|
| `index.html` | Everyone | The tour of the five Christmases. It ends with the ballot. |
| `vote.html` | Everyone | The ballot on its own. Send this link for every round after the first. |
| `results.html` | Everyone | Shows who's in the round and the vote count while it's open. The bars race up when you close it. The winner sits on top once you announce it. |
| `admin.html` | You | Sign in with Google to run the vote. |

## How the vote runs

1. On `admin.html`, all five are ticked. Tap **Start round 1**. Send the family `index.html`.
2. Everyone picks one. They can change their pick until you close the round.
3. Tap **Close round 1 and show results**. The bars race up on the results page.
4. Tick whoever goes next: the leaders are ticked for you, ties included, but you can tick any two or more themes. Tap **Start round 2**. Send `vote.html`.
5. Repeat as many times as you like, for head-to-heads or tie-breakers.
6. Tick one theme and tap **Announce winner** twice. It goes on top of the results page.

Starting a new round closes the one before it. **Start over** (two taps) clears every vote.

## 1. Firebase (about 15 minutes, free Spark plan)

1. Go to console.firebase.google.com and choose **Add project**. You don't need Analytics.
2. Go to **Build → Firestore Database → Create database**. Pick `asia-southeast1` and **production mode**.
3. Go to **Firestore → Rules** and paste in the contents of `firestore.rules`. Change `host@example.com` to your Google email, then **Publish**.
4. Go to **Build → Authentication → Get started → Google**, turn it on, and save.
5. In **Authentication → Settings → Authorized domains**, add `<your-username>.github.io`.
6. Go to **Project settings → Your apps → Web (</>)** and register an app. Copy the `firebaseConfig` values into `config.js`.

The key in `config.js` is meant to be public. The rules protect the data:
- Only your email can change the round.
- A phone can vote only in the open round.
- A phone can only vote for a theme that's in the current round.

## 2. GitHub Pages

1. Make a public repo, for example `pick-the-theme`.
2. Upload this folder's contents to the root of the repo: the four `.html` files, `config.js`, `favicon.svg`, `js/`, and optionally `_source/`.
3. Go to **Settings → Pages → Deploy from a branch → main / (root)**.
4. The site will be at `https://<your-username>.github.io/pick-the-theme/`.

## Test it first

- Open `admin.html`, start round 1, vote from your phone, close it, run a head-to-head, and announce a winner.
- **Start over** wipes all the test votes.
- After you change a script, bump the `?v=` number on its `<script>` tags so phones don't keep the old copy.

## Editing the scripts (optional)

The files in `js/` are bundled from `_source/`, so the pages load nothing from outside CDNs. To rebuild them: `cd _source && npm install && npm run build`.
