# Mathangi's portfolio + AI assistant

```
public/                 your portfolio (index.html) + chatbot/ (chatbot.css, chatbot.js)
netlify/functions/
  chat.js               secure backend — holds the API key, calls Claude
  knowledge.js          EVERYTHING the bot knows about you (edit this)
netlify.toml            deploy config
tests/                  backend + UI tests
```

## 1. Update what the bot knows
Edit `netlify/functions/knowledge.js`. Fill in `certifications`, `internships`, `resume`,
project `link`s and more projects. Anything left empty makes the bot say the information
isn't currently available — it never guesses.

## 2. Get an API key
Create one at https://console.anthropic.com and set a monthly spend limit.
The key is only ever used inside `chat.js` — never put it in any file in `public/`.

## 3. Deploy (GitHub + Netlify)
1. Push this whole folder to a GitHub repo.
2. In Netlify: Add new site -> Import an existing project -> pick the repo (settings are read from `netlify.toml`).
3. Site configuration -> Environment variables -> add `ANTHROPIC_API_KEY` = your key.
   (Optional: `CLAUDE_MODEL` to change the model; default is `claude-haiku-5-5`.)
4. Deploy. Any later change you push to GitHub updates the live site automatically.

Note: the chatbot needs the backend function, so dragging only `index.html` onto Netlify Drop
will show the widget but it won't be able to answer.

## Run locally
```
npm i -g netlify-cli
echo ANTHROPIC_API_KEY=your-key > .env
netlify dev
```

## Tests
```
node tests/chat.test.js        # backend (mocked API, no key needed)
python3 tests/ui_test.py       # UI on desktop + iPhone (needs playwright; serve public/ on :8765)
```
